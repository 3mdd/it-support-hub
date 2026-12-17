import { Router, Request, Response, RequestHandler } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';
import { isAllowedMimeType, persistStagedAttachment, resolveAttachmentPath } from '../services/storage.js';
import { config } from '../config.js';

export const checklistsRouter = Router();
const writers = ['ADMIN', 'APPROVER', 'TECHNICIAN'] as const;
const reviewers = ['ADMIN', 'APPROVER'] as const;
const stagingDir = path.join(config.storageRootPath, 'staging');
fs.mkdirSync(stagingDir, { recursive: true });

const imageTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
const upload = (allowed: Set<string>) => multer({
  dest: stagingDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => allowed.has(file.mimetype) ? cb(null, true) : cb(new Error('Invalid file type.')),
});
const imageUpload = upload(imageTypes);
const evidenceUpload = upload(new Set([...imageTypes, 'application/pdf']));

const stepSchema = z.object({
  stepOrder: z.number().int().positive(), title: z.string().trim().min(1).max(255),
  instructions: z.string().trim().min(1), expectedResult: z.string().trim().optional().default(''),
  isRequired: z.boolean().default(true),
});
const templateSchema = z.object({
  code: z.string().trim().min(1).max(50).optional(), title: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100), description: z.string().optional().nullable(),
  submitForApproval: z.boolean().default(false), steps: z.array(stepSchema).min(1),
});
const startSchema = z.object({ templateVersionId: z.string().uuid(), externalTicketRef: z.string().trim().max(100).optional().nullable(), notes: z.string().max(4000).optional().nullable() });
const reviewSchema = z.object({ decision: z.enum(['APPROVED', 'REJECTED']), rejectionReason: z.string().trim().optional() }).superRefine((v, ctx) => {
  if (v.decision === 'REJECTED' && !v.rejectionReason) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['rejectionReason'], message: 'A rejection reason is required.' });
});
const stepUpdateSchema = z.object({ status: z.enum(['PENDING', 'COMPLETED', 'SKIPPED']).optional(), technicianNotes: z.string().max(4000).optional().nullable() });
const cancelSchema = z.object({ reason: z.string().trim().max(4000).optional().nullable() });

function validationError(res: Response, error: z.ZodError): void {
  res.status(400).json({ success: false, error: 'VALIDATION_ERROR', message: error.issues.map(i => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '), issues: error.flatten().fieldErrors });
}
function stepInstructions(step: z.infer<typeof stepSchema>): string {
  return step.expectedResult ? `${step.instructions}\n\nExpected result: ${step.expectedResult}` : step.instructions;
}
function stepsData(steps: z.infer<typeof stepSchema>[]) {
  return [...steps].sort((a, b) => a.stepOrder - b.stepOrder).map(s => ({ stepOrder: s.stepOrder, title: s.title, instructions: stepInstructions(s), isRequired: s.isRequired }));
}
function templateInclude() {
  return { createdBy: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } }, versions: { orderBy: [{ createdAt: 'desc' as const }, { versionNumber: 'desc' as const }], include: { submittedBy: { select: { id: true, fullNameEn: true, fullNameAr: true } }, reviewedBy: { select: { id: true, fullNameEn: true, fullNameAr: true } }, _count: { select: { steps: true } } } } };
}
function currentVersion<T extends { versions: any[] }>(template: T) {
  return template.versions.find(v => ['APPROVED', 'PUBLISHED'].includes(v.status)) || template.versions[0] || null;
}
function versionParts(label: string): [number, number] {
  const m = /^(\d+)\.(\d+)$/.exec(label);
  return m ? [Number(m[1]), Number(m[2])] : [1, 0];
}
function nextVersion(label: string): string { const [major, minor] = versionParts(label); return `${major}.${minor + 1}`; }
function executionInclude() {
  return {
    client: { select: { id: true, code: true, nameEn: true, nameAr: true } },
    executedBy: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
    templateVersion: { include: { template: { select: { id: true, templateCode: true, category: true } } } },
    executionSteps: { orderBy: { stepOrder: 'asc' as const }, include: { evidences: { orderBy: { createdAt: 'desc' as const }, select: { id: true, originalFilename: true, mimeType: true, fileSizeBytes: true, createdAt: true, uploadedBy: { select: { id: true, fullNameEn: true, fullNameAr: true } } } } } },
  };
}
function serializeExecution<T extends { executionSteps?: any[] }>(execution: T): T {
  if (!execution.executionSteps) return execution;
  return { ...execution, executionSteps: execution.executionSteps.map(s => ({ ...s, evidences: s.evidences?.map((e: any) => ({ ...e, fileSizeBytes: e.fileSizeBytes.toString() })) })) };
}
function canMutateExecution(execution: { executedById: string }, user: { id: string; role: string }): boolean {
  return execution.executedById === user.id || user.role === 'ADMIN';
}
function executionForbidden(res: Response): void {
  res.status(403).json({
    success: false,
    error: 'FORBIDDEN',
    message: 'Only the user who started this execution or an administrator can modify it. / يُسمح فقط للمستخدم الذي بدأ هذا التنفيذ أو لمسؤول النظام بتعديله.',
  });
}
async function saveUpload(file: Express.Multer.File, folder: 'checklist-instructions' | 'checklist-evidence') {
  // persistStagedAttachment performs MIME and magic-byte validation and keeps files outside the web root.
  const saved = await persistStagedAttachment(file.path, file.originalname, file.mimetype);
  const destination = path.join(config.storageRootPath, folder, path.basename(saved.storedFilename));
  await fs.promises.mkdir(path.dirname(destination), { recursive: true });
  await fs.promises.rename(resolveAttachmentPath(saved.relativePath), destination);
  return { ...saved, relativePath: path.relative(config.storageRootPath, destination).replace(/\\/g, '/') };
}
async function serveStoredFile(relativePath: string, mimeType: string, filename: string, res: Response) {
  const filePath = resolveAttachmentPath(relativePath);
  if (!fs.existsSync(filePath)) { res.status(404).json({ success: false, message: 'File not found on disk.' }); return; }
  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);
  fs.createReadStream(filePath).pipe(res);
}
const handleUpload = (single: RequestHandler): RequestHandler => (req, res, next) => {
  single(req, res, err => {
    if (err) { res.status(400).json({ success: false, error: 'UPLOAD_FAILED', message: err.message || 'File upload failed.' }); return; }
    next();
  });
};

// Template catalog and approval lifecycle
checklistsRouter.get('/checklists/templates', requireAuth, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim(); const status = String(req.query.status || '').trim(); const category = String(req.query.category || '').trim();
    const templates = await prisma.checklistTemplate.findMany({ where: { isArchived: false, ...(category ? { category: { contains: category } } : {}), ...(q ? { OR: [{ templateCode: { contains: q } }, { category: { contains: q } }, { versions: { some: { title: { contains: q } } } }] } : {}) }, include: templateInclude(), orderBy: { updatedAt: 'desc' } });
    const result = templates.map(t => { const latest = t.versions[0] || null; const active = currentVersion(t); const canExecute = ['APPROVED', 'PUBLISHED'].includes(latest?.status || ''); return { ...t, activeVersion: active, latestVersion: latest, executableVersionId: canExecute ? latest!.id : null, canExecute, status: latest?.status || 'EMPTY', stepCount: latest?._count.steps || 0, activeStepCount: active?._count.steps || 0 }; }).filter(t => !status || t.status === status);
    res.json({ success: true, data: result });
  } catch (err) { console.error('List checklist templates failed:', err); res.status(500).json({ success: false, message: 'Failed to list checklist templates.' }); }
});

checklistsRouter.post('/checklists/templates', requireAuth, requireRole(...writers), async (req, res) => {
  const parsed = templateSchema.safeParse(req.body); if (!parsed.success) return validationError(res, parsed.error);
  const input = parsed.data;
  try {
    const code = input.code || `TPL-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const created = await prisma.$transaction(async tx => {
      const template = await tx.checklistTemplate.create({ data: { templateCode: code, category: input.category, createdById: req.user!.id } });
      const version = await tx.checklistTemplateVersion.create({ data: { templateId: template.id, versionNumber: '1.0', title: input.title, description: input.description || null, status: input.submitForApproval ? 'PENDING_APPROVAL' : 'DRAFT', ...(input.submitForApproval ? { submittedById: req.user!.id, submittedAt: new Date() } : {}), steps: { create: stepsData(input.steps) } } });
      return { template, version };
    });
    await logAuditEvent({ userId: req.user!.id, action: 'CHECKLIST_TEMPLATE_CREATED', entityType: 'ChecklistTemplate', entityId: created.template.id, details: { code, versionNumber: created.version.versionNumber, status: created.version.status }, req });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) { console.error('Create checklist template failed:', err); res.status(err.code === 'P2002' ? 409 : 500).json({ success: false, message: err.code === 'P2002' ? 'Template code already exists.' : 'Failed to create checklist template.' }); }
});

checklistsRouter.get('/checklists/templates/:id', requireAuth, async (req, res) => {
  try {
    const template = await prisma.checklistTemplate.findUnique({
      where: { id: String(req.params.id) },
      include: {
        createdBy: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
        versions: {
          orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }],
          include: {
            submittedBy: { select: { id: true, fullNameEn: true, fullNameAr: true } },
            reviewedBy: { select: { id: true, fullNameEn: true, fullNameAr: true } },
            steps: {
              orderBy: { stepOrder: 'asc' },
              include: { instructionalImages: { orderBy: { sortOrder: 'asc' }, select: { id: true, originalFilename: true, mimeType: true, fileSizeBytes: true, sortOrder: true, createdAt: true } } },
            },
          },
        },
      },
    });
    if (!template) { res.status(404).json({ success: false, message: 'Checklist template not found.' }); return; }
    // Prisma BigInt fields are not JSON serializable. Convert image sizes at
    // the API boundary while preserving the detail shape expected by clients.
    const serializedTemplate = {
      ...template,
      versions: template.versions.map(version => ({
        ...version,
        steps: version.steps.map(step => ({
          ...step,
          instructionalImages: step.instructionalImages.map(image => ({
            ...image,
            fileSizeBytes: image.fileSizeBytes.toString(),
          })),
        })),
      })),
    };
    res.json({ success: true, data: serializedTemplate });
  } catch (err) {
    console.error('Get checklist template failed:', err);
    res.status(500).json({ success: false, message: err instanceof Error ? err.message : String(err) });
  }
});

checklistsRouter.put('/checklists/templates/:id', requireAuth, requireRole(...writers), async (req, res) => {
  const parsed = templateSchema.safeParse(req.body); if (!parsed.success) return validationError(res, parsed.error);
  const input = parsed.data;
  try {
    const updated = await prisma.$transaction(async tx => {
      const template = await tx.checklistTemplate.findUnique({ where: { id: String(req.params.id) }, include: { versions: { orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }], include: { steps: true } } } });
      if (!template || template.isArchived) throw Object.assign(new Error('NOT_FOUND'), { status: 404 });
      const latest = template.versions[0]; if (latest && !['DRAFT', 'PENDING_APPROVAL', 'REJECTED', 'RETURNED_FOR_CHANGES', 'APPROVED', 'PUBLISHED'].includes(latest.status)) throw Object.assign(new Error('VERSION_LOCKED'), { status: 409 });
      await tx.checklistTemplate.update({ where: { id: template.id }, data: { templateCode: input.code || template.templateCode, category: input.category } });
      let version;
      if (!latest || ['APPROVED', 'PUBLISHED'].includes(latest.status)) {
        version = await tx.checklistTemplateVersion.create({ data: { templateId: template.id, versionNumber: nextVersion(latest?.versionNumber || '1.0'), title: input.title, description: input.description || null, status: input.submitForApproval ? 'PENDING_APPROVAL' : 'DRAFT', ...(input.submitForApproval ? { submittedById: req.user!.id, submittedAt: new Date() } : {}), steps: { create: stepsData(input.steps) } } });
      } else {
        await tx.checklistTemplateStep.deleteMany({ where: { templateVersionId: latest.id } });
        version = await tx.checklistTemplateVersion.update({ where: { id: latest.id }, data: { title: input.title, description: input.description || null, status: input.submitForApproval ? 'PENDING_APPROVAL' : 'DRAFT', reviewerComments: null, ...(input.submitForApproval ? { submittedById: req.user!.id, submittedAt: new Date() } : {}), steps: { create: stepsData(input.steps) } } });
      }
      return { templateId: template.id, version };
    });
    await logAuditEvent({ userId: req.user!.id, action: 'CHECKLIST_TEMPLATE_UPDATED', entityType: 'ChecklistTemplate', entityId: String(req.params.id), details: { versionNumber: updated.version.versionNumber, status: updated.version.status }, req });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    const message = err.message === 'NOT_FOUND' ? 'Checklist template not found.'
      : err.message === 'VERSION_LOCKED' ? 'The pending version cannot be edited.'
      : err.message || 'Failed to update checklist template.';
    console.error('Update checklist template failed:', err);
    res.status(err.status || 500).json({ success: false, message });
  }
});

checklistsRouter.post('/checklists/templates/:id/submit', requireAuth, requireRole(...writers), async (req, res) => {
  try {
    const template = await prisma.checklistTemplate.findUnique({ where: { id: String(req.params.id) }, include: { versions: { orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }], take: 1 } } });
    const version = template?.versions[0]; if (!version) { res.status(404).json({ success: false, message: 'Checklist template version not found.' }); return; }
    if (version.status === 'PENDING_APPROVAL') { res.json({ success: true, data: version }); return; }
    if (!['DRAFT', 'REJECTED', 'RETURNED_FOR_CHANGES'].includes(version.status)) { res.status(409).json({ success: false, message: 'Only draft or rejected versions can be submitted.' }); return; }
    const updated = await prisma.checklistTemplateVersion.update({ where: { id: version.id }, data: { status: 'PENDING_APPROVAL', submittedById: req.user!.id, submittedAt: new Date(), isResubmitted: version.status !== 'DRAFT' } });
    await logAuditEvent({ userId: req.user!.id, action: 'CHECKLIST_TEMPLATE_SUBMITTED', entityType: 'ChecklistTemplateVersion', entityId: version.id, details: { versionNumber: version.versionNumber }, req });
    res.json({ success: true, data: updated });
  } catch (err) { console.error('Submit checklist template failed:', err); res.status(500).json({ success: false, message: 'Failed to submit checklist template.' }); }
});

checklistsRouter.post('/checklists/templates/:id/review', requireAuth, requireRole(...reviewers), async (req, res) => {
  const parsed = reviewSchema.safeParse(req.body); if (!parsed.success) return validationError(res, parsed.error);
  try {
    const t = await prisma.checklistTemplate.findUnique({ where: { id: String(req.params.id) }, include: { versions: { orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }], take: 1 } } }); const version = t?.versions[0];
    if (!version) { res.status(404).json({ success: false, message: 'Checklist template version not found.' }); return; }
    if (version.status !== 'PENDING_APPROVAL') { res.status(409).json({ success: false, message: 'Only pending versions can be reviewed.' }); return; }
    const { decision, rejectionReason } = parsed.data;
    const updated = await prisma.checklistTemplateVersion.update({ where: { id: version.id }, data: { status: decision, reviewedById: req.user!.id, reviewedAt: new Date(), reviewerComments: decision === 'REJECTED' ? rejectionReason : null } });
    await logAuditEvent({ userId: req.user!.id, action: decision === 'APPROVED' ? 'CHECKLIST_TEMPLATE_APPROVED' : 'CHECKLIST_TEMPLATE_REJECTED', entityType: 'ChecklistTemplateVersion', entityId: version.id, details: { versionNumber: version.versionNumber, rejectionReason: decision === 'REJECTED' ? rejectionReason : undefined }, req });
    res.json({ success: true, data: updated });
  } catch (err) { console.error('Review checklist template failed:', err); res.status(500).json({ success: false, message: 'Failed to review checklist template.' }); }
});

// Instruction images (PNG/JPEG/WebP only)
checklistsRouter.post('/checklists/templates/:id/steps/:stepId/image', requireAuth, requireRole(...writers), handleUpload(imageUpload.single('file')), async (req, res) => {
  const file = req.file; if (!file) { res.status(400).json({ success: false, message: 'No image uploaded.' }); return; }
  try {
    const step = await prisma.checklistTemplateStep.findUnique({ where: { id: String(req.params.stepId) }, include: { templateVersion: { select: { templateId: true } } } });
    if (!step || step.templateVersion.templateId !== String(req.params.id)) { await fs.promises.unlink(file.path).catch(() => {}); res.status(404).json({ success: false, message: 'Checklist step not found.' }); return; }
    const saved = await saveUpload(file, 'checklist-instructions');
    const image = await prisma.checklistStepInstructionImage.create({ data: { stepId: step.id, originalFilename: saved.originalFilename, storedFilename: saved.storedFilename, relativePath: saved.relativePath, mimeType: saved.mimeType, fileSizeBytes: saved.fileSizeBytes, sha256Hash: saved.sha256Hash } });
    await logAuditEvent({ userId: req.user!.id, action: 'CHECKLIST_INSTRUCTION_IMAGE_UPLOADED', entityType: 'ChecklistStepInstructionImage', entityId: image.id, details: { templateId: String(req.params.id), stepId: step.id }, req });
    res.status(201).json({ success: true, data: { id: image.id, originalFilename: image.originalFilename, mimeType: image.mimeType, fileSizeBytes: image.fileSizeBytes.toString() } });
  } catch (err: any) { if (file.path) await fs.promises.unlink(file.path).catch(() => {}); console.error('Instruction image upload failed:', err); res.status(400).json({ success: false, message: err.message || 'Image upload failed.' }); }
});
checklistsRouter.get('/checklist-instruction-images/:id', requireAuth, async (req, res) => {
  try { const image = await prisma.checklistStepInstructionImage.findUnique({ where: { id: String(req.params.id) } }); if (!image) { res.status(404).json({ success: false, message: 'Instruction image not found.' }); return; } await serveStoredFile(image.relativePath, image.mimeType, image.originalFilename, res); }
  catch (err) { console.error('Serve instruction image failed:', err); res.status(500).json({ success: false, message: 'Failed to serve instruction image.' }); }
});

// Client execution catalogs and snapshots
checklistsRouter.get('/clients/:clientId/checklist-executions', requireAuth, async (req, res) => {
  try {
    const executions = await prisma.checklistExecution.findMany({ where: { clientId: String(req.params.clientId) }, include: { ...executionInclude(), executionSteps: { select: { status: true } } }, orderBy: { startedAt: 'desc' } });
    res.json({ success: true, data: executions.map(e => ({ ...e, completedStepCount: e.executionSteps.filter(s => s.status === 'COMPLETED').length, totalStepCount: e.executionSteps.length, executionSteps: undefined })) });
  } catch (err) { console.error('List client checklist executions failed:', err); res.status(500).json({ success: false, message: 'Failed to list checklist executions.' }); }
});
checklistsRouter.get('/checklists/executions', requireAuth, async (_req, res) => {
  try {
    const executions = await prisma.checklistExecution.findMany({ include: { ...executionInclude(), executionSteps: { select: { status: true } } }, orderBy: { startedAt: 'desc' } });
    res.json({ success: true, data: executions.map(e => ({ ...e, completedStepCount: e.executionSteps.filter(s => s.status === 'COMPLETED').length, totalStepCount: e.executionSteps.length, executionSteps: undefined })) });
  } catch (err) { console.error('List checklist executions failed:', err); res.status(500).json({ success: false, message: 'Failed to list checklist executions.' }); }
});

checklistsRouter.post('/clients/:clientId/checklist-executions', requireAuth, requireRole(...writers), async (req, res) => {
  const parsed = startSchema.safeParse(req.body); if (!parsed.success) return validationError(res, parsed.error);
  try {
    const client = await prisma.client.findFirst({ where: { id: String(req.params.clientId), isDeleted: false } });
    if (!client) { res.status(404).json({ success: false, message: 'Client not found.' }); return; }
    const version = await prisma.checklistTemplateVersion.findUnique({
      where: { id: parsed.data.templateVersionId },
      include: {
        steps: { orderBy: { stepOrder: 'asc' } },
        template: { include: { versions: { orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }], take: 1 } } },
      },
    });
    const latestVersion = version?.template.versions[0];
    if (!version || !latestVersion || !['APPROVED', 'PUBLISHED'].includes(latestVersion.status)) {
      res.status(400).json({ success: false, message: 'Cannot execute a checklist template while its latest version is pending approval or unapproved.' });
      return;
    }
    if (!['APPROVED', 'PUBLISHED'].includes(version.status)) { res.status(400).json({ success: false, message: 'An approved checklist template version is required.' }); return; }
    const execution = await prisma.$transaction(tx => tx.checklistExecution.create({ data: { executionCode: `EX-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, clientId: client.id, templateVersionId: version.id, executedById: req.user!.id, status: 'IN_PROGRESS', executionSteps: { create: version.steps.map(s => ({ templateStepId: s.id, stepOrder: s.stepOrder, titleSnapshot: s.title, instructionsSnapshot: s.instructions, isRequiredSnapshot: s.isRequired, status: 'PENDING' })) } }, include: executionInclude() }));
    await logAuditEvent({ userId: req.user!.id, clientId: client.id, action: 'CHECKLIST_EXECUTION_STARTED', entityType: 'ChecklistExecution', entityId: execution.id, details: { executionCode: execution.executionCode, templateVersionId: version.id, externalTicketRef: parsed.data.externalTicketRef || null, notes: parsed.data.notes || null }, req });
    res.status(201).json({ success: true, data: serializeExecution(execution) });
  } catch (err) { console.error('Start checklist execution failed:', err); res.status(500).json({ success: false, message: 'Failed to start checklist execution.' }); }
});
checklistsRouter.get('/checklist-executions/:id', requireAuth, async (req, res) => {
  try { const e = await prisma.checklistExecution.findUnique({ where: { id: String(req.params.id) }, include: executionInclude() }); if (!e) { res.status(404).json({ success: false, message: 'Checklist execution not found.' }); return; } res.json({ success: true, data: serializeExecution(e) }); }
  catch (err) { console.error('Get checklist execution failed:', err); res.status(500).json({ success: false, message: 'Failed to load checklist execution.' }); }
});
checklistsRouter.patch('/checklist-executions/:id/steps/:stepId', requireAuth, requireRole(...writers), async (req, res) => {
  const parsed = stepUpdateSchema.safeParse(req.body); if (!parsed.success) return validationError(res, parsed.error);
  if (!parsed.data.status && parsed.data.technicianNotes === undefined) { res.status(400).json({ success: false, message: 'At least one step field is required.' }); return; }
  try {
    const execution = await prisma.checklistExecution.findUnique({ where: { id: String(req.params.id) } });
    if (!execution) { res.status(404).json({ success: false, message: 'Active checklist execution not found.' }); return; }
    if (!canMutateExecution(execution, req.user!)) { executionForbidden(res); return; }
    if (execution.status !== 'IN_PROGRESS') { res.status(404).json({ success: false, message: 'Active checklist execution not found.' }); return; }
    const step = await prisma.checklistExecutionStep.findFirst({ where: { id: String(req.params.stepId), executionId: execution.id } }); if (!step) { res.status(404).json({ success: false, message: 'Execution step not found.' }); return; }
    const updated = await prisma.checklistExecutionStep.update({ where: { id: step.id }, data: { ...(parsed.data.status ? { status: parsed.data.status, completedAt: parsed.data.status === 'COMPLETED' ? new Date() : null } : {}), ...(parsed.data.technicianNotes !== undefined ? { technicianNotes: parsed.data.technicianNotes } : {}) } });
    await logAuditEvent({ userId: req.user!.id, clientId: execution.clientId, action: 'CHECKLIST_EXECUTION_STEP_UPDATED', entityType: 'ChecklistExecutionStep', entityId: step.id, details: { executionId: execution.id, status: updated.status, completedById: updated.status === 'COMPLETED' ? req.user!.id : null }, req });
    res.json({ success: true, data: updated });
  } catch (err) { console.error('Update execution step failed:', err); res.status(500).json({ success: false, message: 'Failed to update execution step.' }); }
});

checklistsRouter.post('/checklist-executions/:id/steps/:stepId/evidence', requireAuth, requireRole(...writers), handleUpload(evidenceUpload.single('file')), async (req, res) => {
  const file = req.file; if (!file) { res.status(400).json({ success: false, message: 'No evidence file uploaded.' }); return; }
  try {
    const step = await prisma.checklistExecutionStep.findFirst({ where: { id: String(req.params.stepId), executionId: String(req.params.id) }, include: { execution: true } });
    if (!step) { await fs.promises.unlink(file.path).catch(() => {}); res.status(404).json({ success: false, message: 'Active execution step not found.' }); return; }
    if (!canMutateExecution(step.execution, req.user!)) { await fs.promises.unlink(file.path).catch(() => {}); executionForbidden(res); return; }
    if (step.execution.status !== 'IN_PROGRESS') { await fs.promises.unlink(file.path).catch(() => {}); res.status(404).json({ success: false, message: 'Active execution step not found.' }); return; }
    const saved = await saveUpload(file, 'checklist-evidence');
    const evidence = await prisma.checklistExecutionEvidence.create({ data: { executionStepId: step.id, uploadedById: req.user!.id, originalFilename: saved.originalFilename, storedFilename: saved.storedFilename, relativePath: saved.relativePath, mimeType: saved.mimeType, fileSizeBytes: saved.fileSizeBytes, sha256Hash: saved.sha256Hash } });
    await logAuditEvent({ userId: req.user!.id, clientId: step.execution.clientId, action: 'CHECKLIST_EXECUTION_EVIDENCE_UPLOADED', entityType: 'ChecklistExecutionEvidence', entityId: evidence.id, details: { executionId: step.execution.id, stepId: step.id }, req });
    res.status(201).json({ success: true, data: { id: evidence.id, originalFilename: evidence.originalFilename, mimeType: evidence.mimeType, fileSizeBytes: evidence.fileSizeBytes.toString(), createdAt: evidence.createdAt } });
  } catch (err: any) { await fs.promises.unlink(file.path).catch(() => {}); console.error('Execution evidence upload failed:', err); res.status(400).json({ success: false, message: err.message || 'Evidence upload failed.' }); }
});
checklistsRouter.get('/checklist-evidence/:id', requireAuth, async (req, res) => {
  try { const evidence = await prisma.checklistExecutionEvidence.findUnique({ where: { id: String(req.params.id) } }); if (!evidence) { res.status(404).json({ success: false, message: 'Checklist evidence not found.' }); return; } await serveStoredFile(evidence.relativePath, evidence.mimeType, evidence.originalFilename, res); }
  catch (err) { console.error('Serve checklist evidence failed:', err); res.status(500).json({ success: false, message: 'Failed to serve checklist evidence.' }); }
});
checklistsRouter.post('/checklist-executions/:id/complete', requireAuth, requireRole(...writers), async (req, res) => {
  try {
    const execution = await prisma.checklistExecution.findUnique({ where: { id: String(req.params.id) }, include: { executionSteps: true } });
    if (!execution) { res.status(404).json({ success: false, message: 'Active checklist execution not found.' }); return; }
    if (!canMutateExecution(execution, req.user!)) { executionForbidden(res); return; }
    if (execution.status !== 'IN_PROGRESS') { res.status(404).json({ success: false, message: 'Active checklist execution not found.' }); return; }
    const incomplete = execution.executionSteps.filter(s => s.isRequiredSnapshot && s.status !== 'COMPLETED').map(s => ({ id: s.id, stepOrder: s.stepOrder, title: s.titleSnapshot, status: s.status }));
    if (incomplete.length) { res.status(400).json({ success: false, error: 'REQUIRED_STEPS_INCOMPLETE', message: 'Complete all required steps before finishing this checklist.', incompleteSteps: incomplete }); return; }
    const updated = await prisma.checklistExecution.update({ where: { id: execution.id }, data: { status: 'COMPLETED', completedOrStoppedAt: new Date() } });
    await logAuditEvent({ userId: req.user!.id, clientId: execution.clientId, action: 'CHECKLIST_EXECUTION_COMPLETED', entityType: 'ChecklistExecution', entityId: execution.id, details: { executionCode: execution.executionCode }, req });
    res.json({ success: true, data: updated });
  } catch (err) { console.error('Complete checklist execution failed:', err); res.status(500).json({ success: false, message: 'Failed to complete checklist execution.' }); }
});

checklistsRouter.post('/checklist-executions/:id/cancel', requireAuth, requireRole(...writers), async (req, res) => {
  const parsed = cancelSchema.safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  try {
    const execution = await prisma.checklistExecution.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!execution) {
      res.status(404).json({ success: false, message: 'Checklist execution not found.' });
      return;
    }
    if (!canMutateExecution(execution, req.user!)) {
      executionForbidden(res);
      return;
    }
    if (execution.status !== 'IN_PROGRESS') {
      res.status(400).json({
        success: false,
        error: 'INVALID_STATUS',
        message: 'Only in-progress checklist executions can be cancelled.',
      });
      return;
    }
    const reason = parsed.data.reason || null;
    const updated = await prisma.checklistExecution.update({
      where: { id: execution.id },
      data: {
        status: 'CANCELLED',
        stopReason: reason,
        completedOrStoppedAt: new Date(),
      },
    });
    await logAuditEvent({
      userId: req.user!.id,
      clientId: execution.clientId,
      action: 'CHECKLIST_EXECUTION_CANCELLED',
      entityType: 'ChecklistExecution',
      entityId: execution.id,
      details: {
        executionCode: execution.executionCode,
        reason: reason || undefined,
      },
      req,
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Cancel checklist execution failed:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel checklist execution.' });
  }
});

checklistsRouter.delete('/checklist-executions/:id', requireAuth, requireRole(...writers), async (req, res) => {
  try {
    const execution = await prisma.checklistExecution.findUnique({
      where: { id: String(req.params.id) },
      include: {
        executionSteps: {
          include: {
            evidences: true,
          },
        },
      },
    });
    if (!execution) {
      res.status(404).json({ success: false, message: 'Checklist execution not found.' });
      return;
    }
    if (execution.status === 'COMPLETED') {
      res.status(400).json({
        success: false,
        error: 'COMPLETED_EXECUTION_IMMUTABLE',
        message: 'Completed checklist executions cannot be deleted to preserve audit integrity.',
      });
      return;
    }
    if (!canMutateExecution(execution, req.user!)) {
      executionForbidden(res);
      return;
    }

    // Clean up physical evidence files stored on disk
    for (const step of execution.executionSteps) {
      for (const ev of step.evidences) {
        try {
          const filePath = resolveAttachmentPath(ev.relativePath);
          if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath).catch(() => {});
          }
        } catch {
          // ignore unlink error
        }
      }
    }

    // Cleanly delete in transaction
    await prisma.$transaction(async (tx) => {
      await tx.checklistExecution.delete({
        where: { id: execution.id },
      });
    });

    await logAuditEvent({
      userId: req.user!.id,
      clientId: execution.clientId,
      action: 'CHECKLIST_EXECUTION_DELETED',
      entityType: 'ChecklistExecution',
      entityId: execution.id,
      details: {
        executionCode: execution.executionCode,
        status: execution.status,
      },
      req,
    });

    res.json({ success: true, message: 'Checklist execution deleted successfully.' });
  } catch (err) {
    console.error('Delete checklist execution failed:', err);
    res.status(500).json({ success: false, message: 'Failed to delete checklist execution.' });
  }
});

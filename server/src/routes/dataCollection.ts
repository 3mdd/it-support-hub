import { Router, Request, Response } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';
import {
  isAllowedMimeType,
  persistStagedAttachment,
  resolveAttachmentPath,
} from '../services/storage.js';
import { config } from '../config.js';

export const dataCollectionRouter = Router();

// Multer staging configuration
const stagingDir = path.join(config.storageRootPath, 'staging');
fs.mkdirSync(stagingDir, { recursive: true });

const upload = multer({
  dest: stagingDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max file size
  },
  fileFilter: (req, file, cb) => {
    if (isAllowedMimeType(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PNG, JPEG, WebP, PDF.'));
    }
  },
});

// Validation Schemas
const dataCollectionItemSchema = z.object({
  id: z.string().optional(),
  itemName: z.string().trim().min(1, 'Item name is required'),
  itemType: z.string().trim().min(1, 'Item type is required'),
  description: z.string().trim().max(500).optional().nullable(),
  originalSourcePath: z.string().trim().min(1, 'Original source path is required'),
  estimatedSizeBytes: z.union([z.number(), z.string(), z.bigint()]).optional().nullable(),
  estimatedSizeDisplay: z.string().trim().max(50).optional().nullable(),
  sortOrder: z.number().int().default(0),
});

const dataCollectionRecordSchema = z.object({
  reason: z.string().trim().min(2, 'Reason for collection is required'),
  externalTicketRef: z.string().trim().max(100).optional().nullable(),
  recordState: z.enum(['DRAFT', 'SAVED']).default('DRAFT'),
  verificationStatus: z.enum(['NOT_CHECKED', 'VERIFIED', 'FAILED']).default('NOT_CHECKED'),
  verificationNotes: z.string().max(4000).optional().nullable(),
  sourceDeviceName: z.string().trim().min(1, 'Source device name is required'),
  sourceOs: z.string().trim().max(100).optional().nullable(),
  sourceDomainOrEnv: z.string().trim().max(150).optional().nullable(),
  sourceNotes: z.string().max(4000).optional().nullable(),
  storageType: z.enum([
    'TECHNICIAN_PC',
    'SUPPORT_TEAM_PC',
    'SHARED_NETWORK',
    'EXTERNAL_STORAGE',
    'OTHER',
  ]).default('SHARED_NETWORK'),
  destinationDeviceName: z.string().trim().min(1, 'Destination device is required'),
  destinationFolderPath: z.string().trim().min(1, 'Destination path is required'),
  custodianNameOrTeam: z.string().trim().min(1, 'Custodian technician or team is required'),
  generalNotes: z.string().max(4000).optional().nullable(),
  items: z.array(dataCollectionItemSchema).min(1, 'At least one collected item is required'),
});

/**
 * Generate sequential Record Code: DC-YYYY-XXXX
 */
async function generateNextRecordCode(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `DC-${currentYear}-`;

  const lastRecord = await prisma.dataCollectionRecord.findFirst({
    where: { recordCode: { startsWith: prefix } },
    orderBy: { createdAt: 'desc' },
    select: { recordCode: true },
  });

  if (!lastRecord) {
    return `${prefix}0001`;
  }

  const parts = lastRecord.recordCode.split('-');
  const lastSeq = parseInt(parts[2], 10);
  const nextSeq = isNaN(lastSeq) ? 1 : lastSeq + 1;
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

/**
 * GET /api/clients/:clientId/data-collections
 * Search & filter data collection history for a client
 */
dataCollectionRouter.get(
  '/clients/:clientId/data-collections',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { clientId } = req.params as { clientId: string };
    const search = (req.query.search as string)?.trim();
    const reason = req.query.reason as string;
    const technicianId = req.query.technicianId as string;
    const verificationStatus = req.query.verificationStatus as string;
    const recordState = req.query.recordState as string;
    const dateFrom = req.query.dateFrom as string;
    const dateTo = req.query.dateTo as string;

    const whereClause: any = { clientId };

    if (recordState && recordState !== 'ALL') {
      whereClause.recordState = recordState;
    }

    if (verificationStatus && verificationStatus !== 'ALL') {
      whereClause.verificationStatus = verificationStatus;
    }

    if (reason && reason !== 'ALL') {
      whereClause.reason = { contains: reason };
    }

    if (technicianId && technicianId !== 'ALL') {
      whereClause.technicianId = technicianId;
    }

    if (dateFrom || dateTo) {
      whereClause.collectedAt = {};
      if (dateFrom) whereClause.collectedAt.gte = new Date(dateFrom);
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        whereClause.collectedAt.lte = toDate;
      }
    }

    if (search) {
      whereClause.OR = [
        { recordCode: { contains: search } },
        { sourceDeviceName: { contains: search } },
        { destinationDeviceName: { contains: search } },
        { destinationFolderPath: { contains: search } },
        { reason: { contains: search } },
        { externalTicketRef: { contains: search } },
        { items: { some: { itemName: { contains: search } } } },
        { items: { some: { originalSourcePath: { contains: search } } } },
      ];
    }

    try {
      const records = await prisma.dataCollectionRecord.findMany({
        where: whereClause,
        orderBy: { collectedAt: 'desc' },
        include: {
          technician: {
            select: {
              id: true,
              fullNameEn: true,
              fullNameAr: true,
              username: true,
            },
          },
          items: {
            orderBy: { sortOrder: 'asc' },
            select: {
              id: true,
              itemName: true,
              itemType: true,
              originalSourcePath: true,
              estimatedSizeBytes: true,
              estimatedSizeDisplay: true,
            },
          },
          _count: {
            select: { attachments: true },
          },
        },
      });

      // Calculate aggregated volume
      let totalVolumeBytes = BigInt(0);
      records.forEach((rec) => {
        rec.items.forEach((item) => {
          if (item.estimatedSizeBytes) {
            totalVolumeBytes += item.estimatedSizeBytes;
          }
        });
      });

      // Serialize BigInt safely for JSON
      const serializedRecords = records.map((rec) => ({
        ...rec,
        items: rec.items.map((it) => ({
          ...it,
          estimatedSizeBytes: it.estimatedSizeBytes ? it.estimatedSizeBytes.toString() : null,
        })),
      }));

      res.json({
        success: true,
        records: serializedRecords,
        totalCount: records.length,
        totalVolumeBytes: totalVolumeBytes.toString(),
      });
    } catch (error) {
      console.error('Error listing data collections:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch data collections' });
    }
  }
);

/**
 * POST /api/clients/:clientId/data-collections
 * Create a new Data Collection record (Draft or Saved)
 */
dataCollectionRouter.post(
  '/clients/:clientId/data-collections',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { clientId } = req.params as { clientId: string };
    const parseResult = dataCollectionRecordSchema.safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: parseResult.error.issues[0]?.message || 'Invalid data collection payload',
      });
      return;
    }

    const data = parseResult.data;

    try {
      const client = await prisma.client.findUnique({ where: { id: clientId } });
      if (!client) {
        res.status(404).json({ success: false, message: 'Client not found' });
        return;
      }

      const recordCode = await generateNextRecordCode();

      // Create record with nested items in transaction
      const record = await prisma.$transaction(async (tx) => {
        const createdRecord = await tx.dataCollectionRecord.create({
          data: {
            recordCode,
            clientId,
            technicianId: req.user!.id, // Set automatically from logged-in user
            reason: data.reason,
            externalTicketRef: data.externalTicketRef || null,
            recordState: data.recordState,
            verificationStatus: data.verificationStatus,
            verificationNotes: data.verificationNotes || null,
            sourceDeviceName: data.sourceDeviceName,
            sourceOs: data.sourceOs || null,
            sourceDomainOrEnv: data.sourceDomainOrEnv || null,
            sourceNotes: data.sourceNotes || null,
            storageType: data.storageType,
            destinationDeviceName: data.destinationDeviceName,
            destinationFolderPath: data.destinationFolderPath,
            custodianNameOrTeam: data.custodianNameOrTeam,
            generalNotes: data.generalNotes || null,
            revisionCount: 1,
            collectedAt: new Date(),
          },
        });

        const itemsData = data.items.map((item, index) => ({
          recordId: createdRecord.id,
          itemName: item.itemName,
          itemType: item.itemType,
          description: item.description || null,
          originalSourcePath: item.originalSourcePath,
          estimatedSizeBytes: item.estimatedSizeBytes ? BigInt(item.estimatedSizeBytes) : null,
          estimatedSizeDisplay: item.estimatedSizeDisplay || null,
          sortOrder: item.sortOrder ?? index,
        }));

        await tx.dataCollectionItem.createMany({
          data: itemsData,
        });

        return createdRecord;
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId,
        action: 'DATA_COLLECTION_CREATED',
        entityType: 'DataCollectionRecord',
        entityId: record.id,
        details: {
          recordCode: record.recordCode,
          state: record.recordState,
          itemCount: data.items.length,
          reason: record.reason,
        },
        req,
      });

      res.status(201).json({
        success: true,
        recordId: record.id,
        recordCode: record.recordCode,
      });
    } catch (error) {
      console.error('Error creating data collection record:', error);
      res.status(500).json({ success: false, message: 'Failed to create data collection record' });
    }
  }
);

/**
 * GET /api/data-collections/:id
 * Retrieve complete details of a data collection record
 */
dataCollectionRouter.get(
  '/data-collections/:id',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    try {
      const record = await prisma.dataCollectionRecord.findUnique({
        where: { id },
        include: {
          client: {
            select: {
              id: true,
              code: true,
              nameEn: true,
              nameAr: true,
              location: true,
              contactName: true,
              contactPhone: true,
            },
          },
          technician: {
            select: {
              id: true,
              fullNameEn: true,
              fullNameAr: true,
              username: true,
              role: true,
            },
          },
          items: {
            orderBy: { sortOrder: 'asc' },
          },
          attachments: {
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              originalFilename: true,
              mimeType: true,
              fileSizeBytes: true,
              createdAt: true,
              uploadedBy: {
                select: {
                  id: true,
                  fullNameEn: true,
                  fullNameAr: true,
                  username: true,
                },
              },
            },
          },
        },
      });

      if (!record) {
        res.status(404).json({ success: false, message: 'Data collection record not found' });
        return;
      }

      // Convert BigInt to string for JSON serialization
      const serialized = {
        ...record,
        items: record.items.map((it) => ({
          ...it,
          estimatedSizeBytes: it.estimatedSizeBytes ? it.estimatedSizeBytes.toString() : null,
        })),
        attachments: record.attachments.map((at) => ({
          ...at,
          fileSizeBytes: at.fileSizeBytes.toString(),
        })),
      };

      res.json({
        success: true,
        record: serialized,
      });
    } catch (error) {
      console.error('Error fetching data collection record:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch record' });
    }
  }
);

/**
 * PUT /api/data-collections/:id
 * Update an existing data collection record (Draft or Saved)
 */
dataCollectionRouter.put(
  '/data-collections/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const parseResult = dataCollectionRecordSchema.safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: parseResult.error.issues[0]?.message || 'Invalid input data',
      });
      return;
    }

    const data = parseResult.data;

    try {
      const existing = await prisma.dataCollectionRecord.findUnique({
        where: { id },
      });

      if (!existing) {
        res.status(404).json({ success: false, message: 'Record not found' });
        return;
      }

      // If existing was SAVED and staying SAVED, increment revision count
      const nextRevision = existing.recordState === 'SAVED' ? existing.revisionCount + 1 : existing.revisionCount;

      await prisma.$transaction(async (tx) => {
        // Update header
        await tx.dataCollectionRecord.update({
          where: { id },
          data: {
            reason: data.reason,
            externalTicketRef: data.externalTicketRef || null,
            recordState: data.recordState,
            verificationStatus: data.verificationStatus,
            verificationNotes: data.verificationNotes || null,
            sourceDeviceName: data.sourceDeviceName,
            sourceOs: data.sourceOs || null,
            sourceDomainOrEnv: data.sourceDomainOrEnv || null,
            sourceNotes: data.sourceNotes || null,
            storageType: data.storageType,
            destinationDeviceName: data.destinationDeviceName,
            destinationFolderPath: data.destinationFolderPath,
            custodianNameOrTeam: data.custodianNameOrTeam,
            generalNotes: data.generalNotes || null,
            revisionCount: nextRevision,
          },
        });

        // Replace items cleanly
        await tx.dataCollectionItem.deleteMany({ where: { recordId: id } });

        const itemsData = data.items.map((item, index) => ({
          recordId: id,
          itemName: item.itemName,
          itemType: item.itemType,
          description: item.description || null,
          originalSourcePath: item.originalSourcePath,
          estimatedSizeBytes: item.estimatedSizeBytes ? BigInt(item.estimatedSizeBytes) : null,
          estimatedSizeDisplay: item.estimatedSizeDisplay || null,
          sortOrder: item.sortOrder ?? index,
        }));

        await tx.dataCollectionItem.createMany({ data: itemsData });
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId: existing.clientId,
        action: 'DATA_COLLECTION_UPDATED',
        entityType: 'DataCollectionRecord',
        entityId: id,
        details: {
          revisionCount: nextRevision,
          state: data.recordState,
          itemCount: data.items.length,
        },
        req,
      });

      res.json({
        success: true,
        message: 'Record updated successfully',
      });
    } catch (error) {
      console.error('Error updating data collection record:', error);
      res.status(500).json({ success: false, message: 'Failed to update record' });
    }
  }
);

/**
 * POST /api/data-collections/:id/attachments
 * Upload verification evidence screenshot/file (max 10MB, strictly validated)
 */
dataCollectionRouter.post(
  '/data-collections/:id/attachments',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const file = req.file;

    if (!file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    try {
      const record = await prisma.dataCollectionRecord.findUnique({ where: { id } });
      if (!record) {
        await fs.promises.unlink(file.path).catch(() => {});
        res.status(404).json({ success: false, message: 'Data collection record not found' });
        return;
      }

      // Move from staging to permanent secure storage outside web root
      const stored = await persistStagedAttachment(file.path, file.originalname, file.mimetype);

      const attachment = await prisma.dataCollectionAttachment.create({
        data: {
          recordId: id,
          uploadedById: req.user!.id,
          originalFilename: stored.originalFilename,
          storedFilename: stored.storedFilename,
          relativePath: stored.relativePath,
          mimeType: stored.mimeType,
          fileSizeBytes: stored.fileSizeBytes,
          sha256Hash: stored.sha256Hash,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId: record.clientId,
        action: 'ATTACHMENT_UPLOADED',
        entityType: 'DataCollectionAttachment',
        entityId: attachment.id,
        details: {
          recordCode: record.recordCode,
          originalFilename: attachment.originalFilename,
          fileSizeBytes: attachment.fileSizeBytes.toString(),
        },
        req,
      });

      res.status(201).json({
        success: true,
        attachment: {
          id: attachment.id,
          originalFilename: attachment.originalFilename,
          mimeType: attachment.mimeType,
          fileSizeBytes: attachment.fileSizeBytes.toString(),
          createdAt: attachment.createdAt,
        },
      });
    } catch (error: any) {
      if (file?.path) {
        await fs.promises.unlink(file.path).catch(() => {});
      }
      console.error('Error uploading attachment:', error);
      res.status(400).json({ success: false, message: error.message || 'File upload failed' });
    }
  }
);

/**
 * GET /api/attachments/:id
 * Authenticated download/stream of verification evidence attachment
 */
dataCollectionRouter.get(
  '/attachments/:id',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    try {
      const attachment = await prisma.dataCollectionAttachment.findUnique({
        where: { id },
      });

      if (!attachment) {
        res.status(404).json({ success: false, message: 'Attachment not found' });
        return;
      }

      const filePath = resolveAttachmentPath(attachment.relativePath);

      if (!fs.existsSync(filePath)) {
        res.status(404).json({ success: false, message: 'Attachment file not found on disk' });
        return;
      }

      res.setHeader('Content-Type', attachment.mimeType);
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${encodeURIComponent(attachment.originalFilename)}"`
      );

      const stream = fs.createReadStream(filePath);
      stream.pipe(res);
    } catch (error) {
      console.error('Error serving attachment:', error);
      res.status(500).json({ success: false, message: 'Failed to stream attachment' });
    }
  }
);

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';

export const knowledgeRouter = Router();

const optionalText = (schema: z.ZodTypeAny) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional().nullable()
  );

// =====================================================================
// HELPER FUNCTIONS
// =====================================================================

async function generateNextEntryCode(entryType: 'GUIDE_ARTICLE' | 'PROBLEM_SOLUTION'): Promise<string> {
  const prefix = entryType === 'GUIDE_ARTICLE' ? 'KB' : 'PRB';
  const lastEntry = await prisma.knowledgeEntry.findFirst({
    where: { entryCode: { startsWith: `${prefix}-` } },
    orderBy: { createdAt: 'desc' },
    select: { entryCode: true },
  });

  if (!lastEntry) {
    return `${prefix}-1001`;
  }

  const match = lastEntry.entryCode.match(new RegExp(`^${prefix}-(\\d+)$`));
  if (match && match[1]) {
    const nextNum = parseInt(match[1], 10) + 1;
    return `${prefix}-${nextNum}`;
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomNum}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// =====================================================================
// 1. KNOWLEDGE ENTRIES (GUIDES & ARTICLES + PROBLEMS & SOLUTIONS)
// =====================================================================

const knowledgeEntrySchema = z.object({
  entryType: z.enum(['GUIDE_ARTICLE', 'PROBLEM_SOLUTION']),
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(255),
  category: z.string().trim().min(2, 'Category is required').max(100),
  summary: optionalText(z.string().max(500)),
  bodyMarkdown: optionalText(z.string()),
  symptoms: optionalText(z.string()),
  possibleCauses: optionalText(z.string()),
  diagnosticSteps: optionalText(z.string()),
  resolutionSteps: optionalText(z.string()),
  affectedSystem: optionalText(z.string().trim().max(150)),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
  tags: z.array(z.string()).optional(),
});

const updateKnowledgeEntrySchema = knowledgeEntrySchema.partial();

/**
 * GET /api/knowledge/categories
 * Distinct categories across knowledge entries
 */
knowledgeRouter.get('/categories', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const type = req.query.type as string; // 'GUIDE_ARTICLE' | 'PROBLEM_SOLUTION' | undefined

  try {
    const entries = await prisma.knowledgeEntry.findMany({
      where: {
        isDeleted: false,
        ...(type ? { entryType: type } : {}),
      },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    res.json({
      success: true,
      data: entries.map((e) => e.category),
    });
  } catch (error) {
    console.error('Error fetching knowledge categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
});

/**
 * GET /api/knowledge/entries
 * Search and filter knowledge entries (both articles and troubleshooting problems)
 */
knowledgeRouter.get('/entries', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string)?.trim();
  const type = req.query.type as string; // 'GUIDE_ARTICLE' | 'PROBLEM_SOLUTION'
  const category = (req.query.category as string)?.trim();
  const status = (req.query.status as string)?.trim();
  const tag = (req.query.tag as string)?.trim();

  const whereClause: any = {
    isDeleted: false,
  };

  if (type) {
    whereClause.entryType = type;
  }

  if (category) {
    whereClause.category = category;
  }

  if (status) {
    whereClause.status = status;
  }

  if (tag) {
    whereClause.tags = {
      some: {
        tag: {
          slug: tag.toLowerCase(),
        },
      },
    };
  }

  if (q) {
    whereClause.OR = [
      { entryCode: { contains: q } },
      { title: { contains: q } },
      { summary: { contains: q } },
      { bodyMarkdown: { contains: q } },
      { symptoms: { contains: q } },
      { possibleCauses: { contains: q } },
      { diagnosticSteps: { contains: q } },
      { resolutionSteps: { contains: q } },
      { affectedSystem: { contains: q } },
      { category: { contains: q } },
    ];
  }

  try {
    const entries = await prisma.knowledgeEntry.findMany({
      where: whereClause,
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        author: {
          select: { id: true, username: true, fullNameEn: true, fullNameAr: true },
        },
        reviewedBy: {
          select: { id: true, username: true, fullNameEn: true, fullNameAr: true },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: entries.map((entry) => ({
        ...entry,
        tags: entry.tags.map((t) => t.tag),
      })),
      total: entries.length,
    });
  } catch (error) {
    console.error('Error querying knowledge entries:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch knowledge entries.' });
  }
});

/**
 * GET /api/knowledge/articles
 * Direct shortcut for Guides & Articles
 */
knowledgeRouter.get('/articles', requireAuth, async (req: Request, res: Response): Promise<void> => {
  req.query.type = 'GUIDE_ARTICLE';
  const q = (req.query.q as string)?.trim();
  const category = (req.query.category as string)?.trim();

  const whereClause: any = {
    entryType: 'GUIDE_ARTICLE',
    isDeleted: false,
  };

  if (category) whereClause.category = category;
  if (q) {
    whereClause.OR = [
      { entryCode: { contains: q } },
      { title: { contains: q } },
      { summary: { contains: q } },
      { bodyMarkdown: { contains: q } },
      { affectedSystem: { contains: q } },
      { category: { contains: q } },
    ];
  }

  try {
    const articles = await prisma.knowledgeEntry.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' },
      include: {
        author: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
        tags: { include: { tag: true } },
      },
    });

    res.json({
      success: true,
      data: articles.map((a) => ({ ...a, tags: a.tags.map((t) => t.tag) })),
      total: articles.length,
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch articles.' });
  }
});

/**
 * GET /api/knowledge/troubleshooting
 * Direct shortcut for Problems & Solutions
 */
knowledgeRouter.get('/troubleshooting', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string)?.trim();
  const category = (req.query.category as string)?.trim();

  const whereClause: any = {
    entryType: 'PROBLEM_SOLUTION',
    isDeleted: false,
  };

  if (category) whereClause.category = category;
  if (q) {
    whereClause.OR = [
      { entryCode: { contains: q } },
      { title: { contains: q } },
      { summary: { contains: q } },
      { symptoms: { contains: q } },
      { possibleCauses: { contains: q } },
      { resolutionSteps: { contains: q } },
      { affectedSystem: { contains: q } },
      { category: { contains: q } },
    ];
  }

  try {
    const issues = await prisma.knowledgeEntry.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' },
      include: {
        author: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
        tags: { include: { tag: true } },
      },
    });

    res.json({
      success: true,
      data: issues.map((i) => ({ ...i, tags: i.tags.map((t) => t.tag) })),
      total: issues.length,
    });
  } catch (error) {
    console.error('Error fetching troubleshooting issues:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch troubleshooting issues.' });
  }
});

/**
 * GET /api/knowledge/entries/:id
 * Get single knowledge entry detail
 */
knowledgeRouter.get('/entries/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };

  try {
    const entry = await prisma.knowledgeEntry.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
        reviewedBy: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
        tags: { include: { tag: true } },
      },
    });

    if (!entry || entry.isDeleted) {
      res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Knowledge entry not found.' });
      return;
    }

    res.json({
      success: true,
      data: {
        ...entry,
        tags: entry.tags.map((t) => t.tag),
      },
    });
  } catch (error) {
    console.error('Error fetching knowledge entry:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch knowledge entry.' });
  }
});

/**
 * POST /api/knowledge/entries
 * Create new Knowledge Entry (Guide or Troubleshooting Problem)
 */
knowledgeRouter.post(
  '/entries',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const parseResult = knowledgeEntrySchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    const {
      entryType,
      title,
      category,
      summary,
      bodyMarkdown,
      symptoms,
      possibleCauses,
      diagnosticSteps,
      resolutionSteps,
      affectedSystem,
      status,
      tags,
    } = parseResult.data;

    try {
      const entryCode = await generateNextEntryCode(entryType);

      const entry = await prisma.knowledgeEntry.create({
        data: {
          entryCode,
          entryType,
          title,
          category,
          summary: summary || null,
          bodyMarkdown: bodyMarkdown || null,
          symptoms: symptoms || null,
          possibleCauses: possibleCauses || null,
          diagnosticSteps: diagnosticSteps || null,
          resolutionSteps: resolutionSteps || null,
          affectedSystem: affectedSystem || null,
          status: status || 'DRAFT',
          authorId: req.user!.id,
        },
      });

      // Handle tags if provided
      if (tags && tags.length > 0) {
        for (const tagName of tags) {
          const trimmed = tagName.trim();
          if (!trimmed) continue;
          const slug = slugify(trimmed);
          const tag = await prisma.tag.upsert({
            where: { slug },
            create: { nameEn: trimmed, nameAr: trimmed, slug },
            update: {},
          });
          await prisma.knowledgeEntryTag.create({
            data: { knowledgeEntryId: entry.id, tagId: tag.id },
          }).catch(() => {});
        }
      }

      await logAuditEvent({
        userId: req.user!.id,
        action: 'KNOWLEDGE_ENTRY_CREATED',
        entityType: 'KnowledgeEntry',
        entityId: entry.id,
        details: { entryCode, entryType, title, category },
        req,
      });

      const fullEntry = await prisma.knowledgeEntry.findUnique({
        where: { id: entry.id },
        include: {
          author: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
          tags: { include: { tag: true } },
        },
      });

      res.status(201).json({
        success: true,
        data: {
          ...fullEntry,
          tags: fullEntry?.tags.map((t) => t.tag) || [],
        },
      });
    } catch (error) {
      console.error('Error creating knowledge entry:', error);
      res.status(500).json({ success: false, message: 'Failed to create knowledge entry.' });
    }
  }
);

/**
 * PUT /api/knowledge/entries/:id
 * Update Knowledge Entry
 */
knowledgeRouter.put(
  '/entries/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    const parseResult = updateKnowledgeEntrySchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    try {
      const existing = await prisma.knowledgeEntry.findUnique({
        where: { id },
      });

      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Knowledge entry not found.' });
        return;
      }

      const updateData: any = {};
      const fields = [
        'title',
        'category',
        'summary',
        'bodyMarkdown',
        'symptoms',
        'possibleCauses',
        'diagnosticSteps',
        'resolutionSteps',
        'affectedSystem',
        'status',
      ];

      for (const field of fields) {
        if ((parseResult.data as any)[field] !== undefined) {
          updateData[field] = (parseResult.data as any)[field];
        }
      }

      // If status is being marked PUBLISHED by an APPROVER or ADMIN, record reviewer
      if (parseResult.data.status === 'PUBLISHED' && ['ADMIN', 'APPROVER'].includes(req.user!.role)) {
        updateData.reviewedById = req.user!.id;
      }

      const updated = await prisma.knowledgeEntry.update({
        where: { id },
        data: updateData,
      });

      // Update tags if passed
      if (parseResult.data.tags !== undefined) {
        await prisma.knowledgeEntryTag.deleteMany({ where: { knowledgeEntryId: id } });
        for (const tagName of parseResult.data.tags) {
          const trimmed = tagName.trim();
          if (!trimmed) continue;
          const slug = slugify(trimmed);
          const tag = await prisma.tag.upsert({
            where: { slug },
            create: { nameEn: trimmed, nameAr: trimmed, slug },
            update: {},
          });
          await prisma.knowledgeEntryTag.create({
            data: { knowledgeEntryId: id, tagId: tag.id },
          }).catch(() => {});
        }
      }

      await logAuditEvent({
        userId: req.user!.id,
        action: 'KNOWLEDGE_ENTRY_UPDATED',
        entityType: 'KnowledgeEntry',
        entityId: id,
        details: { title: updated.title, entryCode: updated.entryCode, status: updated.status },
        req,
      });

      const fullEntry = await prisma.knowledgeEntry.findUnique({
        where: { id },
        include: {
          author: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
          reviewedBy: { select: { id: true, username: true, fullNameEn: true, fullNameAr: true } },
          tags: { include: { tag: true } },
        },
      });

      res.json({
        success: true,
        data: {
          ...fullEntry,
          tags: fullEntry?.tags.map((t) => t.tag) || [],
        },
      });
    } catch (error) {
      console.error('Error updating knowledge entry:', error);
      res.status(500).json({ success: false, message: 'Failed to update knowledge entry.' });
    }
  }
);

/**
 * DELETE /api/knowledge/entries/:id
 * Soft delete Knowledge Entry
 */
knowledgeRouter.delete(
  '/entries/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    try {
      const existing = await prisma.knowledgeEntry.findUnique({ where: { id } });
      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Knowledge entry not found.' });
        return;
      }

      await prisma.knowledgeEntry.update({
        where: { id },
        data: { isDeleted: true },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'KNOWLEDGE_ENTRY_DELETED',
        entityType: 'KnowledgeEntry',
        entityId: id,
        details: { entryCode: existing.entryCode, title: existing.title },
        req,
      });

      res.json({ success: true, message: 'Knowledge entry deleted successfully.' });
    } catch (error) {
      console.error('Error deleting knowledge entry:', error);
      res.status(500).json({ success: false, message: 'Failed to delete knowledge entry.' });
    }
  }
);

// =====================================================================
// 2. SOFTWARE & TOOLS
// =====================================================================

const softwareSchema = z.object({
  name: z.string().trim().min(2, 'Software name must be at least 2 characters').max(200),
  category: z.string().trim().min(2, 'Category is required').max(100),
  version: optionalText(z.string().trim().max(50)),
  vendor: optionalText(z.string().trim().max(150)),
  downloadLocation: optionalText(z.string().trim().max(1000)),
  installNotes: optionalText(z.string()),
  purpose: optionalText(z.string()),
});

const updateSoftwareSchema = softwareSchema.partial();

/**
 * GET /api/knowledge/software/categories
 * Distinct categories for software items
 */
knowledgeRouter.get('/software/categories', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const items = await prisma.softwareItem.findMany({
      where: { isDeleted: false },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    res.json({
      success: true,
      data: items.map((i) => i.category),
    });
  } catch (error) {
    console.error('Error fetching software categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch software categories.' });
  }
});

/**
 * GET /api/knowledge/software
 * Search and list software items
 */
knowledgeRouter.get('/software', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string)?.trim();
  const category = (req.query.category as string)?.trim();

  const whereClause: any = { isDeleted: false };
  if (category) whereClause.category = category;
  if (q) {
    whereClause.OR = [
      { name: { contains: q } },
      { vendor: { contains: q } },
      { category: { contains: q } },
      { purpose: { contains: q } },
      { installNotes: { contains: q } },
      { downloadLocation: { contains: q } },
    ];
  }

  try {
    const items = await prisma.softwareItem.findMany({
      where: whereClause,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });

    res.json({
      success: true,
      data: items,
      total: items.length,
    });
  } catch (error) {
    console.error('Error fetching software items:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch software items.' });
  }
});

/**
 * GET /api/knowledge/software/:id
 * Software item detail
 */
knowledgeRouter.get('/software/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };

  try {
    const item = await prisma.softwareItem.findUnique({ where: { id } });
    if (!item || item.isDeleted) {
      res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Software item not found.' });
      return;
    }

    res.json({ success: true, data: item });
  } catch (error) {
    console.error('Error fetching software item:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch software item.' });
  }
});

/**
 * POST /api/knowledge/software
 * Create software item
 */
knowledgeRouter.post(
  '/software',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const parseResult = softwareSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    try {
      const item = await prisma.softwareItem.create({
        data: {
          name: parseResult.data.name,
          category: parseResult.data.category,
          version: parseResult.data.version || null,
          vendor: parseResult.data.vendor || null,
          downloadLocation: parseResult.data.downloadLocation || null,
          installNotes: parseResult.data.installNotes || null,
          purpose: parseResult.data.purpose || null,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SOFTWARE_ITEM_CREATED',
        entityType: 'SoftwareItem',
        entityId: item.id,
        details: { name: item.name, category: item.category, version: item.version },
        req,
      });

      res.status(201).json({ success: true, data: item });
    } catch (error) {
      console.error('Error creating software item:', error);
      res.status(500).json({ success: false, message: 'Failed to create software item.' });
    }
  }
);

/**
 * PUT /api/knowledge/software/:id
 * Update software item
 */
knowledgeRouter.put(
  '/software/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    const parseResult = updateSoftwareSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    try {
      const existing = await prisma.softwareItem.findUnique({ where: { id } });
      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Software item not found.' });
        return;
      }

      const updated = await prisma.softwareItem.update({
        where: { id },
        data: {
          ...(parseResult.data.name !== undefined ? { name: parseResult.data.name } : {}),
          ...(parseResult.data.category !== undefined ? { category: parseResult.data.category } : {}),
          ...(parseResult.data.version !== undefined ? { version: parseResult.data.version || null } : {}),
          ...(parseResult.data.vendor !== undefined ? { vendor: parseResult.data.vendor || null } : {}),
          ...(parseResult.data.downloadLocation !== undefined
            ? { downloadLocation: parseResult.data.downloadLocation || null }
            : {}),
          ...(parseResult.data.installNotes !== undefined
            ? { installNotes: parseResult.data.installNotes || null }
            : {}),
          ...(parseResult.data.purpose !== undefined ? { purpose: parseResult.data.purpose || null } : {}),
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SOFTWARE_ITEM_UPDATED',
        entityType: 'SoftwareItem',
        entityId: id,
        details: { name: updated.name, category: updated.category },
        req,
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Error updating software item:', error);
      res.status(500).json({ success: false, message: 'Failed to update software item.' });
    }
  }
);

/**
 * DELETE /api/knowledge/software/:id
 * Soft delete software item
 */
knowledgeRouter.delete(
  '/software/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    try {
      const existing = await prisma.softwareItem.findUnique({ where: { id } });
      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Software item not found.' });
        return;
      }

      await prisma.softwareItem.update({
        where: { id },
        data: { isDeleted: true },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SOFTWARE_ITEM_DELETED',
        entityType: 'SoftwareItem',
        entityId: id,
        details: { name: existing.name },
        req,
      });

      res.json({ success: true, message: 'Software item deleted successfully.' });
    } catch (error) {
      console.error('Error deleting software item:', error);
      res.status(500).json({ success: false, message: 'Failed to delete software item.' });
    }
  }
);

// =====================================================================
// 3. SQL SNIPPETS
// =====================================================================

const sqlSnippetSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
  commandType: z.enum(['SQL', 'CMD']).optional().default('SQL'),
  category: z.string().trim().min(2, 'Category is required').max(100),
  description: optionalText(z.string().max(500)),
  targetSystem: optionalText(z.string().trim().max(150)),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional().default('LOW'),
  sqlCode: z.string().trim().min(1, 'Command code is required'),
  parametersAndPrecautions: optionalText(z.string()),
});

const updateSqlSnippetSchema = sqlSnippetSchema.partial();

/**
 * GET /api/knowledge/sql-snippets/categories
 * Distinct categories for SQL snippets
 */
knowledgeRouter.get('/sql-snippets/categories', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const commandType = (req.query.commandType as string)?.trim().toUpperCase();
  const whereClause: any = { isDeleted: false };
  if (commandType === 'SQL' || commandType === 'CMD') {
    whereClause.commandType = commandType;
  }

  try {
    const snippets = await prisma.sqlSnippet.findMany({
      where: whereClause,
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    res.json({
      success: true,
      data: snippets.map((s) => s.category),
    });
  } catch (error) {
    console.error('Error fetching SQL snippet categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch SQL snippet categories.' });
  }
});

/**
 * GET /api/knowledge/sql-snippets
 * Search and list SQL snippets
 */
knowledgeRouter.get('/sql-snippets', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string)?.trim();
  const commandType = (req.query.commandType as string)?.trim().toUpperCase();
  const category = (req.query.category as string)?.trim();
  const riskLevel = (req.query.riskLevel as string)?.trim();

  const whereClause: any = { isDeleted: false };
  if (commandType === 'SQL' || commandType === 'CMD') {
    whereClause.commandType = commandType;
  }
  if (category) whereClause.category = category;
  if (riskLevel) whereClause.riskLevel = riskLevel;
  if (q) {
    whereClause.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { targetSystem: { contains: q } },
      { category: { contains: q } },
      { sqlCode: { contains: q } },
      { parametersAndPrecautions: { contains: q } },
    ];
  }

  try {
    const snippets = await prisma.sqlSnippet.findMany({
      where: whereClause,
      orderBy: [{ category: 'asc' }, { title: 'asc' }],
    });

    res.json({
      success: true,
      data: snippets,
      total: snippets.length,
    });
  } catch (error) {
    console.error('Error fetching SQL snippets:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch SQL snippets.' });
  }
});

/**
 * GET /api/knowledge/sql-snippets/:id
 * SQL snippet detail
 */
knowledgeRouter.get('/sql-snippets/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };

  try {
    const snippet = await prisma.sqlSnippet.findUnique({ where: { id } });
    if (!snippet || snippet.isDeleted) {
      res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'SQL snippet not found.' });
      return;
    }

    res.json({ success: true, data: snippet });
  } catch (error) {
    console.error('Error fetching SQL snippet:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch SQL snippet.' });
  }
});

/**
 * POST /api/knowledge/sql-snippets
 * Create SQL snippet
 */
knowledgeRouter.post(
  '/sql-snippets',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const parseResult = sqlSnippetSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    try {
      const snippet = await prisma.sqlSnippet.create({
        data: {
          title: parseResult.data.title,
          commandType: parseResult.data.commandType || 'SQL',
          category: parseResult.data.category,
          description: parseResult.data.description || null,
          targetSystem: parseResult.data.targetSystem || null,
          riskLevel: parseResult.data.riskLevel || 'LOW',
          sqlCode: parseResult.data.sqlCode,
          parametersAndPrecautions: parseResult.data.parametersAndPrecautions || null,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SQL_SNIPPET_CREATED',
        entityType: 'SqlSnippet',
        entityId: snippet.id,
        details: { title: snippet.title, commandType: snippet.commandType, category: snippet.category, riskLevel: snippet.riskLevel },
        req,
      });

      res.status(201).json({ success: true, data: snippet });
    } catch (error) {
      console.error('Error creating SQL snippet:', error);
      res.status(500).json({ success: false, message: 'Failed to create SQL snippet.' });
    }
  }
);

/**
 * PUT /api/knowledge/sql-snippets/:id
 * Update SQL snippet
 */
knowledgeRouter.put(
  '/sql-snippets/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    const parseResult = updateSqlSnippetSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    try {
      const existing = await prisma.sqlSnippet.findUnique({ where: { id } });
      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'SQL snippet not found.' });
        return;
      }

      const updated = await prisma.sqlSnippet.update({
        where: { id },
        data: {
          ...(parseResult.data.title !== undefined ? { title: parseResult.data.title } : {}),
          ...(parseResult.data.commandType !== undefined ? { commandType: parseResult.data.commandType } : {}),
          ...(parseResult.data.category !== undefined ? { category: parseResult.data.category } : {}),
          ...(parseResult.data.description !== undefined
            ? { description: parseResult.data.description || null }
            : {}),
          ...(parseResult.data.targetSystem !== undefined
            ? { targetSystem: parseResult.data.targetSystem || null }
            : {}),
          ...(parseResult.data.riskLevel !== undefined ? { riskLevel: parseResult.data.riskLevel } : {}),
          ...(parseResult.data.sqlCode !== undefined ? { sqlCode: parseResult.data.sqlCode } : {}),
          ...(parseResult.data.parametersAndPrecautions !== undefined
            ? { parametersAndPrecautions: parseResult.data.parametersAndPrecautions || null }
            : {}),
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SQL_SNIPPET_UPDATED',
        entityType: 'SqlSnippet',
        entityId: id,
        details: { title: updated.title, commandType: updated.commandType, riskLevel: updated.riskLevel },
        req,
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Error updating SQL snippet:', error);
      res.status(500).json({ success: false, message: 'Failed to update SQL snippet.' });
    }
  }
);

/**
 * DELETE /api/knowledge/sql-snippets/:id
 * Soft delete SQL snippet
 */
knowledgeRouter.delete(
  '/sql-snippets/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    try {
      const existing = await prisma.sqlSnippet.findUnique({ where: { id } });
      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'SQL snippet not found.' });
        return;
      }

      await prisma.sqlSnippet.update({
        where: { id },
        data: { isDeleted: true },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'SQL_SNIPPET_DELETED',
        entityType: 'SqlSnippet',
        entityId: id,
        details: { title: existing.title },
        req,
      });

      res.json({ success: true, message: 'SQL snippet deleted successfully.' });
    } catch (error) {
      console.error('Error deleting SQL snippet:', error);
      res.status(500).json({ success: false, message: 'Failed to delete SQL snippet.' });
    }
  }
);

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';

export const clientsRouter = Router();

// Validation Schemas
const optionalText = (schema: z.ZodTypeAny) => z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  schema.optional().nullable()
);

const createClientSchema = z.object({
  code: optionalText(z.string().trim().min(2).max(50)),
  nameEn: z.string().trim().min(2, 'English name is required').max(200),
  nameAr: z.string().trim().min(2, 'Arabic name is required').max(200),
  contactName: optionalText(z.string().trim().max(150)),
  contactPhone: optionalText(z.string().trim().max(50)),
  contactEmail: optionalText(z.string().trim().email('Invalid email address').max(255)),
  location: optionalText(z.string().trim().max(255)),
  supportTier: optionalText(z.string().trim().max(100)),
  technicalNotes: optionalText(z.string().max(4000)),
});

const updateClientSchema = createClientSchema.partial().extend({
  isActive: z.boolean().optional(),
});

/**
 * Generate next client code if omitted (e.g., CL-9043)
 */
async function generateNextClientCode(): Promise<string> {
  const lastClient = await prisma.client.findFirst({
    where: { code: { startsWith: 'CL-' } },
    orderBy: { createdAt: 'desc' },
    select: { code: true },
  });

  if (!lastClient) {
    return 'CL-9001';
  }

  const match = lastClient.code.match(/^CL-(\d+)$/);
  if (match && match[1]) {
    const nextNum = parseInt(match[1], 10) + 1;
    return `CL-${String(nextNum).padStart(4, '0')}`;
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CL-${randomNum}`;
}

/**
 * GET /api/clients
 * Search and list technical client profiles
 */
clientsRouter.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const search = (req.query.search as string)?.trim();
  const status = req.query.status as string; // 'all' | 'active' | 'inactive'

  const whereClause: any = {
    isDeleted: false,
  };

  if (status === 'active') {
    whereClause.isActive = true;
  } else if (status === 'inactive') {
    whereClause.isActive = false;
  }

  if (search) {
    whereClause.OR = [
      { code: { contains: search } },
      { nameEn: { contains: search } },
      { nameAr: { contains: search } },
      { location: { contains: search } },
      { contactName: { contains: search } },
      { contactEmail: { contains: search } },
    ];
  }

  try {
    const clients = await prisma.client.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        code: true,
        nameEn: true,
        nameAr: true,
        contactName: true,
        contactPhone: true,
        contactEmail: true,
        location: true,
        supportTier: true,
        technicalNotes: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            dataCollections: true,
            credentials: { where: { isDeleted: false } },
            checklistExecutions: true,
          },
        },
      },
    });

    res.json({
      success: true,
      clients,
      total: clients.length,
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch clients list' });
  }
});

/**
 * POST /api/clients
 * Create lightweight client technical profile
 */
clientsRouter.post(
  '/',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const parseResult = createClientSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: parseResult.error.issues.map((issue) => `${issue.path.join('.') || 'client'}: ${issue.message}`).join('; ') || 'Invalid client data',
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((issue) => [issue.path.join('.') || 'client', issue.message])),
      });
      return;
    }

    const data = parseResult.data;

    try {
      const code = data.code || (await generateNextClientCode());

      // Ensure code is unique
      const existing = await prisma.client.findUnique({ where: { code } });
      if (existing) {
        res.status(409).json({
          success: false,
          error: 'CODE_EXISTS',
          message: `Client code "${code}" already exists.`,
        });
        return;
      }

      const client = await prisma.client.create({
        data: {
          code,
          nameEn: data.nameEn,
          nameAr: data.nameAr,
          contactName: data.contactName || null,
          contactPhone: data.contactPhone || null,
          contactEmail: data.contactEmail || null,
          location: data.location || null,
          supportTier: data.supportTier || null,
          technicalNotes: data.technicalNotes || null,
          isActive: true,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId: client.id,
        action: 'CLIENT_CREATED',
        entityType: 'Client',
        entityId: client.id,
        details: { code: client.code, nameEn: client.nameEn, nameAr: client.nameAr },
        req,
      });

      res.status(201).json({
        success: true,
        client,
      });
    } catch (error) {
      console.error('Error creating client:', error);
      res.status(500).json({ success: false, message: 'Failed to create client' });
    }
  }
);

/**
 * GET /api/clients/:id
 * Retrieve client details, recent data collections, and client technical audit events
 */
clientsRouter.get('/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };

  try {
    const client = await prisma.client.findFirst({
      where: { id, isDeleted: false },
      include: {
        _count: {
          select: {
            dataCollections: true,
            credentials: { where: { isDeleted: false } },
            checklistExecutions: true,
          },
        },
        dataCollections: {
          take: 5,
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
              take: 3,
              select: {
                id: true,
                itemName: true,
                itemType: true,
                estimatedSizeDisplay: true,
              },
            },
            _count: {
              select: { items: true, attachments: true },
            },
          },
        },
        auditLogs: {
          take: 8,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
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

    if (!client) {
      res.status(404).json({ success: false, message: 'Client not found' });
      return;
    }

    res.json({
      success: true,
      client,
    });
  } catch (error) {
    console.error('Error fetching client details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch client details' });
  }
});

/**
 * PATCH /api/clients/:id
 * Update lightweight technical client profile
 */
clientsRouter.patch(
  '/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const parseResult = updateClientSchema.safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: parseResult.error.issues.map((issue) => `${issue.path.join('.') || 'client'}: ${issue.message}`).join('; ') || 'Invalid input data',
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((issue) => [issue.path.join('.') || 'client', issue.message])),
      });
      return;
    }

    try {
      const existing = await prisma.client.findFirst({ where: { id, isDeleted: false } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Client not found' });
        return;
      }

      const client = await prisma.client.update({
        where: { id },
        data: parseResult.data,
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId: client.id,
        action: 'CLIENT_UPDATED',
        entityType: 'Client',
        entityId: client.id,
        details: { changes: parseResult.data },
        req,
      });

      res.json({
        success: true,
        client,
      });
    } catch (error) {
      console.error('Error updating client:', error);
      res.status(500).json({ success: false, message: 'Failed to update client' });
    }
  }
);

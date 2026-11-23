import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as argon2 from 'argon2';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';

export const adminRouter = Router();

const optionalText = (schema: z.ZodTypeAny) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional().nullable()
  );

// =====================================================================
// 1. AUDIT LOGS ENDPOINTS
// =====================================================================

/**
 * GET /api/audit-logs
 * Searchable and filterable paginated audit log feed
 */
adminRouter.get('/audit-logs', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string)?.trim();
  const action = (req.query.action as string)?.trim();
  const entityType = (req.query.entityType as string)?.trim();
  const userId = (req.query.userId as string)?.trim();
  const clientId = (req.query.clientId as string)?.trim();

  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (action) whereClause.action = action;
  if (entityType) whereClause.entityType = entityType;
  if (userId) whereClause.userId = userId;
  if (clientId) whereClause.clientId = clientId;

  if (q) {
    whereClause.OR = [
      { action: { contains: q } },
      { entityType: { contains: q } },
      { entityId: { contains: q } },
      { details: { contains: q } },
      { ipAddress: { contains: q } },
      {
        user: {
          OR: [
            { username: { contains: q } },
            { fullNameEn: { contains: q } },
            { fullNameAr: { contains: q } },
          ],
        },
      },
      {
        client: {
          OR: [
            { code: { contains: q } },
            { nameEn: { contains: q } },
            { nameAr: { contains: q } },
          ],
        },
      },
    ];
  }

  try {
    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where: whereClause }),
      prisma.auditLog.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              fullNameEn: true,
              fullNameAr: true,
              role: true,
            },
          },
          client: {
            select: {
              id: true,
              code: true,
              nameEn: true,
              nameAr: true,
            },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        logs: logs.map((log) => ({
          ...log,
          detailsParsed: (() => {
            if (!log.details) return null;
            try {
              return JSON.parse(log.details);
            } catch {
              return log.details;
            }
          })(),
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch audit logs.' });
  }
});

// =====================================================================
// 2. USER MANAGEMENT ENDPOINTS (STRICTLY ADMIN ROLE ONLY)
// =====================================================================

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(100)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username can only contain alphanumeric characters, dots, underscores, and dashes'),
  email: z.string().trim().email('Invalid email address').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullNameEn: z.string().trim().min(2, 'English full name must be at least 2 characters').max(150),
  fullNameAr: z.string().trim().min(2, 'Arabic full name must be at least 2 characters').max(150),
  role: z.enum(['ADMIN', 'APPROVER', 'TECHNICIAN', 'READ_ONLY']),
  preferredLanguage: z.enum(['EN', 'AR']).optional().default('EN'),
  isActive: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  fullNameEn: optionalText(z.string().trim().min(2).max(150)),
  fullNameAr: optionalText(z.string().trim().min(2).max(150)),
  email: optionalText(z.string().trim().email().max(255)),
  role: z.enum(['ADMIN', 'APPROVER', 'TECHNICIAN', 'READ_ONLY']).optional(),
  preferredLanguage: z.enum(['EN', 'AR']).optional(),
  isActive: z.boolean().optional(),
  password: optionalText(z.string().min(8, 'Password must be at least 8 characters')),
});

/**
 * GET /api/admin/users
 * List all users with account metadata and usage stats
 */
adminRouter.get(
  '/admin/users',
  requireAuth,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const q = (req.query.q as string)?.trim();
    const role = (req.query.role as string)?.trim();
    const isActiveQuery = req.query.isActive as string;

    const whereClause: any = {};
    if (role) whereClause.role = role;
    if (isActiveQuery !== undefined) {
      whereClause.isActive = isActiveQuery === 'true';
    }

    if (q) {
      whereClause.OR = [
        { username: { contains: q } },
        { email: { contains: q } },
        { fullNameEn: { contains: q } },
        { fullNameAr: { contains: q } },
      ];
    }

    try {
      const users = await prisma.user.findMany({
        where: whereClause,
        orderBy: [{ isActive: 'desc' }, { username: 'asc' }],
        select: {
          id: true,
          username: true,
          email: true,
          fullNameEn: true,
          fullNameAr: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              sessions: true,
              auditLogs: true,
              checklistExecutions: true,
              authoredKnowledgeEntries: true,
              dataCollections: true,
            },
          },
        },
      });

      res.json({
        success: true,
        data: users,
        total: users.length,
      });
    } catch (error) {
      console.error('Error fetching admin users list:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch users.' });
    }
  }
);

/**
 * POST /api/admin/users
 * Create a new user with Argon2id password hash
 */
adminRouter.post(
  '/admin/users',
  requireAuth,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const parseResult = createUserSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    const { username, email, password, fullNameEn, fullNameAr, role, preferredLanguage, isActive } =
      parseResult.data;

    try {
      // Check existing username or email
      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ username }, { email }],
        },
      });

      if (existing) {
        res.status(409).json({
          success: false,
          error: 'USER_EXISTS',
          message:
            existing.username === username
              ? `Username "${username}" is already taken.`
              : `Email "${email}" is already registered.`,
        });
        return;
      }

      // Hash password with Argon2id
      const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
      });

      const user = await prisma.user.create({
        data: {
          username,
          email,
          passwordHash,
          fullNameEn,
          fullNameAr,
          role,
          preferredLanguage: preferredLanguage || 'EN',
          isActive: isActive !== undefined ? isActive : true,
        },
        select: {
          id: true,
          username: true,
          email: true,
          fullNameEn: true,
          fullNameAr: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
          createdAt: true,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'USER_CREATED',
        entityType: 'User',
        entityId: user.id,
        details: { username: user.username, role: user.role, email: user.email },
        req,
      });

      res.status(201).json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ success: false, message: 'Failed to create user.' });
    }
  }
);

/**
 * PATCH /api/admin/users/:id
 * Update user details, role, status, or reset password
 */
adminRouter.patch(
  '/admin/users/:id',
  requireAuth,
  requireRole('ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    const parseResult = updateUserSchema.safeParse(req.body);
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
      const existing = await prisma.user.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'User not found.' });
        return;
      }

      // Safeguard: Prevent admin from deactivating or demoting themselves
      if (existing.id === req.user!.id) {
        if (parseResult.data.isActive === false) {
          res.status(400).json({
            success: false,
            error: 'SELF_DEACTIVATION_DENIED',
            message: 'You cannot deactivate your own administrative account.',
          });
          return;
        }
        if (parseResult.data.role && parseResult.data.role !== 'ADMIN') {
          res.status(400).json({
            success: false,
            error: 'SELF_DEMOTION_DENIED',
            message: 'You cannot remove the administrator role from your own account.',
          });
          return;
        }
      }

      const updateData: any = {};
      if (parseResult.data.fullNameEn) updateData.fullNameEn = parseResult.data.fullNameEn;
      if (parseResult.data.fullNameAr) updateData.fullNameAr = parseResult.data.fullNameAr;
      if (parseResult.data.email) updateData.email = parseResult.data.email;
      if (parseResult.data.role) updateData.role = parseResult.data.role;
      if (parseResult.data.preferredLanguage) updateData.preferredLanguage = parseResult.data.preferredLanguage;
      if (parseResult.data.isActive !== undefined) updateData.isActive = parseResult.data.isActive;

      // Check if password should be updated
      if (parseResult.data.password) {
        updateData.passwordHash = await argon2.hash(parseResult.data.password, {
          type: argon2.argon2id,
          memoryCost: 65536,
          timeCost: 3,
          parallelism: 4,
        });

        // Invalidate active sessions when password is reset
        await prisma.session.deleteMany({ where: { userId: id } });
      }

      const updated = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          username: true,
          email: true,
          fullNameEn: true,
          fullNameAr: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
          updatedAt: true,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'USER_UPDATED',
        entityType: 'User',
        entityId: id,
        details: {
          username: updated.username,
          updatedFields: Object.keys(updateData).filter((k) => k !== 'passwordHash'),
          passwordReset: !!parseResult.data.password,
        },
        req,
      });

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ success: false, message: 'Failed to update user.' });
    }
  }
);

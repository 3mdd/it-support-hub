import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';

export const networkPathsRouter = Router();

const optionalText = (schema: z.ZodTypeAny) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional().nullable()
  );

const networkPathSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
  path: z.string().trim().min(1, 'Network path is required').max(1000),
  description: optionalText(z.string().max(4000)),
  pathType: optionalText(z.string().trim().max(50)),
  username: optionalText(z.string().trim().max(150)),
  isActive: z.boolean().optional(),
});

const updateNetworkPathSchema = networkPathSchema.partial();

/**
 * GET /api/clients/:clientId/network-paths
 * List all network paths configured for a specific client
 */
networkPathsRouter.get(
  '/clients/:clientId/network-paths',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { clientId } = req.params as { clientId: string };
    const includeInactive = req.query.includeInactive === 'true';

    try {
      const client = await prisma.client.findUnique({
        where: { id: clientId, isDeleted: false },
        select: { id: true, code: true, nameEn: true, nameAr: true },
      });

      if (!client) {
        res.status(404).json({
          success: false,
          error: 'CLIENT_NOT_FOUND',
          message: 'Client does not exist.',
        });
        return;
      }

      const paths = await prisma.clientNetworkPath.findMany({
        where: {
          clientId,
          ...(includeInactive ? {} : { isActive: true }),
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: {
          client,
          paths,
          total: paths.length,
        },
      });
    } catch (error) {
      console.error('Error fetching client network paths:', error);
      res.status(500).json({
        success: false,
        error: 'FETCH_ERROR',
        message: 'Failed to fetch network paths for client.',
      });
    }
  }
);

/**
 * POST /api/clients/:clientId/network-paths
 * Create a new network path for a client
 */
networkPathsRouter.post(
  '/clients/:clientId/network-paths',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { clientId } = req.params as { clientId: string };

    const parseResult = networkPathSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: parseResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        fieldErrors: Object.fromEntries(parseResult.error.issues.map((i) => [i.path.join('.'), i.message])),
      });
      return;
    }

    const { title, path, description, pathType, username, isActive } = parseResult.data;

    try {
      const client = await prisma.client.findUnique({
        where: { id: clientId, isDeleted: false },
      });

      if (!client) {
        res.status(404).json({
          success: false,
          error: 'CLIENT_NOT_FOUND',
          message: 'Client does not exist.',
        });
        return;
      }

      const networkPath = await prisma.clientNetworkPath.create({
        data: {
          clientId,
          title,
          path,
          description: description || null,
          pathType: pathType || 'UNC',
          username: username || null,
          isActive: isActive !== undefined ? isActive : true,
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId,
        action: 'NETWORK_PATH_CREATED',
        entityType: 'ClientNetworkPath',
        entityId: networkPath.id,
        details: { title, path, pathType: networkPath.pathType },
        req,
      });

      res.status(201).json({
        success: true,
        data: networkPath,
      });
    } catch (error) {
      console.error('Error creating network path:', error);
      res.status(500).json({
        success: false,
        error: 'CREATE_ERROR',
        message: 'Failed to create network path.',
      });
    }
  }
);

/**
 * PUT /api/network-paths/:id
 * Update an existing network path
 */
networkPathsRouter.put(
  '/network-paths/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };

    const parseResult = updateNetworkPathSchema.safeParse(req.body);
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
      const existing = await prisma.clientNetworkPath.findUnique({
        where: { id },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'Network path not found.',
        });
        return;
      }

      const updated = await prisma.clientNetworkPath.update({
        where: { id },
        data: {
          ...(parseResult.data.title !== undefined ? { title: parseResult.data.title } : {}),
          ...(parseResult.data.path !== undefined ? { path: parseResult.data.path } : {}),
          ...(parseResult.data.description !== undefined ? { description: parseResult.data.description || null } : {}),
          ...(parseResult.data.pathType !== undefined ? { pathType: parseResult.data.pathType || 'UNC' } : {}),
          ...(parseResult.data.username !== undefined ? { username: parseResult.data.username || null } : {}),
          ...(parseResult.data.isActive !== undefined ? { isActive: parseResult.data.isActive } : {}),
        },
      });

      await logAuditEvent({
        userId: req.user!.id,
        clientId: existing.clientId,
        action: 'NETWORK_PATH_UPDATED',
        entityType: 'ClientNetworkPath',
        entityId: id,
        details: { title: updated.title, path: updated.path, isActive: updated.isActive },
        req,
      });

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      console.error('Error updating network path:', error);
      res.status(500).json({
        success: false,
        error: 'UPDATE_ERROR',
        message: 'Failed to update network path.',
      });
    }
  }
);

/**
 * DELETE /api/network-paths/:id
 * Soft-delete (deactivate) or delete cleanly
 */
networkPathsRouter.delete(
  '/network-paths/:id',
  requireAuth,
  requireRole('ADMIN', 'APPROVER', 'TECHNICIAN'),
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const permanent = req.query.permanent === 'true';

    try {
      const existing = await prisma.clientNetworkPath.findUnique({
        where: { id },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'Network path not found.',
        });
        return;
      }

      if (permanent) {
        await prisma.clientNetworkPath.delete({ where: { id } });
      } else {
        await prisma.clientNetworkPath.update({
          where: { id },
          data: { isActive: false },
        });
      }

      await logAuditEvent({
        userId: req.user!.id,
        clientId: existing.clientId,
        action: 'NETWORK_PATH_DELETED',
        entityType: 'ClientNetworkPath',
        entityId: id,
        details: {
          title: existing.title,
          path: existing.path,
          type: permanent ? 'PERMANENT' : 'DEACTIVATED',
        },
        req,
      });

      res.json({
        success: true,
        message: permanent ? 'Network path permanently deleted.' : 'Network path deactivated.',
      });
    } catch (error) {
      console.error('Error deleting network path:', error);
      res.status(500).json({
        success: false,
        error: 'DELETE_ERROR',
        message: 'Failed to delete network path.',
      });
    }
  }
);

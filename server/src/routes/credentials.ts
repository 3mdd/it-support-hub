/**
 * IT Support Hub - Credentials Routes
 * Module 2: Access Credentials (Encrypted Vault)
 *
 * RBAC:
 *   ADMIN, APPROVER, TECHNICIAN  → full access (list, view, create, edit, reveal, copy)
 *   READ_ONLY                    → non-secret metadata only; 403 on create/edit/reveal/copy
 *
 * SECURITY RULES:
 *   - encryptedPassword, encryptionIv, encryptionAuthTag are NEVER returned to the client
 *     except through the controlled /reveal and /copy endpoints.
 *   - Plaintext passwords are never logged to audit_logs or console.
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { logAuditEvent } from '../services/audit.js';
import { encryptSecret, decryptSecret } from '../utils/vault.js';

export const credentialsRouter = Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const WRITE_ROLES = ['ADMIN', 'APPROVER', 'TECHNICIAN'] as const;

function isWriteRole(role: string): boolean {
  return (WRITE_ROLES as readonly string[]).includes(role);
}

function forbidden403(res: Response): void {
  res.status(403).json({
    success: false,
    error: 'FORBIDDEN',
    message: 'You do not have permission to perform this action.',
  });
}

/** Non-secret columns safe to return to any authenticated user */
const SAFE_SELECT = {
  id: true,
  clientId: true,
  systemName: true,
  username: true,
  serverOrUrl: true,
  purpose: true,
  additionalNotes: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: { id: true, username: true, fullNameEn: true, fullNameAr: true },
  },
  updatedBy: {
    select: { id: true, username: true, fullNameEn: true, fullNameAr: true },
  },
} as const;

// ---------------------------------------------------------------------------
// Zod Schemas
// ---------------------------------------------------------------------------

const createCredentialSchema = z.object({
  systemName: z.string().trim().min(1, 'systemName is required').max(150),
  username: z.string().trim().min(1, 'username is required').max(150),
  password: z.string().min(1, 'password is required'),
  serverOrUrl: z.string().trim().min(1, 'serverOrUrl is required').max(500),
  purpose: z.string().trim().min(1, 'purpose is required').max(255),
  additionalNotes: z.string().max(4000).optional().nullable(),
});

const updateCredentialSchema = z.object({
  systemName: z.string().trim().min(1).max(150).optional(),
  username: z.string().trim().min(1).max(150).optional(),
  password: z.string().optional(), // non-empty triggers re-encryption; absent/empty preserves existing
  serverOrUrl: z.string().trim().min(1).max(500).optional(),
  purpose: z.string().trim().min(1).max(255).optional(),
  additionalNotes: z.string().max(4000).optional().nullable(),
});

// ---------------------------------------------------------------------------
// GET /api/clients/:clientId/credentials
// List non-deleted credentials (non-secret metadata only, searchable)
// ---------------------------------------------------------------------------
credentialsRouter.get(
  '/clients/:clientId/credentials',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { clientId } = req.params as { clientId: string };
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

      // Verify client exists
      const client = await prisma.client.findUnique({
        where: { id: clientId },
        select: { id: true, isDeleted: true },
      });
      if (!client || client.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Client not found.' });
        return;
      }

      const whereClause: any = {
        clientId,
        isDeleted: false,
        ...(q
          ? {
              OR: [
                { systemName: { contains: q } },
                { username: { contains: q } },
                { serverOrUrl: { contains: q } },
                { purpose: { contains: q } },
              ],
            }
          : {}),
      };

      // CRITICAL: select ONLY non-secret columns — never select encrypted fields
      const credentials = await prisma.clientCredential.findMany({
        where: whereClause,
        select: SAFE_SELECT,
        orderBy: [{ systemName: 'asc' }, { createdAt: 'desc' }],
      });

      res.json({ success: true, data: credentials });
    } catch (error) {
      console.error('GET credentials list error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

// ---------------------------------------------------------------------------
// POST /api/clients/:clientId/credentials
// Create a new credential (ADMIN, APPROVER, TECHNICIAN only)
// ---------------------------------------------------------------------------
credentialsRouter.post(
  '/clients/:clientId/credentials',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    if (!isWriteRole(req.user!.role)) {
      forbidden403(res);
      return;
    }

    try {
      const { clientId } = req.params as { clientId: string };

      const parseResult = createCredentialSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          issues: parseResult.error.flatten().fieldErrors,
        });
        return;
      }

      const { systemName, username, password, serverOrUrl, purpose, additionalNotes } =
        parseResult.data;

      // Verify client exists
      const client = await prisma.client.findUnique({
        where: { id: clientId },
        select: { id: true, isDeleted: true },
      });
      if (!client || client.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Client not found.' });
        return;
      }

      const { encryptedPassword, encryptionIv, encryptionAuthTag, keyVersion } =
        encryptSecret(password);

      const credential = await prisma.clientCredential.create({
        data: {
          clientId,
          systemName,
          username,
          encryptedPassword,
          encryptionIv,
          encryptionAuthTag,
          keyVersion,
          serverOrUrl,
          purpose,
          additionalNotes: additionalNotes ?? null,
          createdById: req.user!.id,
          updatedById: req.user!.id,
        },
        select: SAFE_SELECT,
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'CREDENTIAL_CREATED',
        entityType: 'ClientCredential',
        entityId: credential.id,
        clientId,
        details: { systemName, username },
        req,
      });

      res.status(201).json({ success: true, data: credential });
    } catch (error) {
      console.error('POST create credential error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

// ---------------------------------------------------------------------------
// GET /api/credentials/:id
// Retrieve single credential metadata (non-secret only)
// ---------------------------------------------------------------------------
credentialsRouter.get(
  '/credentials/:id',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params as { id: string };

      const credential = await prisma.clientCredential.findUnique({
        where: { id },
        select: SAFE_SELECT,
      });

      if (!credential) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Credential not found.' });
        return;
      }

      res.json({ success: true, data: credential });
    } catch (error) {
      console.error('GET credential by id error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

// ---------------------------------------------------------------------------
// PUT /api/credentials/:id
// Update credential metadata; re-encrypts password only if a new one is supplied
// ---------------------------------------------------------------------------
credentialsRouter.put(
  '/credentials/:id',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    if (!isWriteRole(req.user!.role)) {
      forbidden403(res);
      return;
    }

    try {
      const { id } = req.params as { id: string };

      const parseResult = updateCredentialSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          issues: parseResult.error.flatten().fieldErrors,
        });
        return;
      }

      const existing = await prisma.clientCredential.findUnique({
        where: { id },
        select: {
          id: true,
          clientId: true,
          isDeleted: true,
          systemName: true,
          username: true,
        },
      });

      if (!existing || existing.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Credential not found.' });
        return;
      }

      const { password, ...metaFields } = parseResult.data;

      // Build update payload
      const updateData: Record<string, any> = {
        ...metaFields,
        updatedById: req.user!.id,
      };

      // Re-encrypt only when a non-empty password string is provided
      if (password && password.trim().length > 0) {
        const { encryptedPassword, encryptionIv, encryptionAuthTag, keyVersion } =
          encryptSecret(password);
        updateData.encryptedPassword = encryptedPassword;
        updateData.encryptionIv = encryptionIv;
        updateData.encryptionAuthTag = encryptionAuthTag;
        updateData.keyVersion = keyVersion;
      }

      const updated = await prisma.clientCredential.update({
        where: { id },
        data: updateData,
        select: SAFE_SELECT,
      });

      await logAuditEvent({
        userId: req.user!.id,
        action: 'CREDENTIAL_UPDATED',
        entityType: 'ClientCredential',
        entityId: id,
        clientId: existing.clientId,
        details: {
          updatedFields: Object.keys(metaFields),
          passwordChanged: !!(password && password.trim().length > 0),
        },
        req,
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('PUT update credential error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

// ---------------------------------------------------------------------------
// POST /api/credentials/:id/reveal
// Decrypt and return the password; write immutable audit entry
// ---------------------------------------------------------------------------
credentialsRouter.post(
  '/credentials/:id/reveal',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    if (!isWriteRole(req.user!.role)) {
      forbidden403(res);
      return;
    }

    try {
      const { id } = req.params as { id: string };

      const credential = await prisma.clientCredential.findUnique({
        where: { id },
        select: {
          id: true,
          clientId: true,
          isDeleted: true,
          systemName: true,
          username: true,
          encryptedPassword: true,
          encryptionIv: true,
          encryptionAuthTag: true,
          keyVersion: true,
        },
      });

      if (!credential || credential.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Credential not found.' });
        return;
      }

      const plainText = decryptSecret({
        encryptedPassword: credential.encryptedPassword,
        encryptionIv: credential.encryptionIv,
        encryptionAuthTag: credential.encryptionAuthTag,
        keyVersion: credential.keyVersion,
      });

      // Immutable audit entry — log action without plaintext
      await logAuditEvent({
        userId: req.user!.id,
        action: 'CREDENTIAL_REVEALED',
        entityType: 'ClientCredential',
        entityId: credential.id,
        clientId: credential.clientId,
        details: { systemName: credential.systemName, username: credential.username },
        req,
      });

      res.json({ success: true, data: { password: plainText } });
    } catch (error) {
      console.error('POST reveal credential error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

// ---------------------------------------------------------------------------
// POST /api/credentials/:id/copy
// Decrypt for clipboard copy; write immutable audit entry
// ---------------------------------------------------------------------------
credentialsRouter.post(
  '/credentials/:id/copy',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    if (!isWriteRole(req.user!.role)) {
      forbidden403(res);
      return;
    }

    try {
      const { id } = req.params as { id: string };

      const credential = await prisma.clientCredential.findUnique({
        where: { id },
        select: {
          id: true,
          clientId: true,
          isDeleted: true,
          systemName: true,
          username: true,
          encryptedPassword: true,
          encryptionIv: true,
          encryptionAuthTag: true,
          keyVersion: true,
        },
      });

      if (!credential || credential.isDeleted) {
        res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Credential not found.' });
        return;
      }

      const plainText = decryptSecret({
        encryptedPassword: credential.encryptedPassword,
        encryptionIv: credential.encryptionIv,
        encryptionAuthTag: credential.encryptionAuthTag,
        keyVersion: credential.keyVersion,
      });

      // Immutable audit entry — log action without plaintext
      await logAuditEvent({
        userId: req.user!.id,
        action: 'CREDENTIAL_COPIED',
        entityType: 'ClientCredential',
        entityId: credential.id,
        clientId: credential.clientId,
        details: { systemName: credential.systemName, username: credential.username },
        req,
      });

      res.json({ success: true, data: { password: plainText } });
    } catch (error) {
      console.error('POST copy credential error:', error);
      res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR' });
    }
  }
);

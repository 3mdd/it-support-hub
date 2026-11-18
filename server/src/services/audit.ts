import { prisma } from '../db.js';
import { Request } from 'express';

export interface AuditLogParams {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  clientId?: string | null;
  details?: Record<string, any> | string | null;
  req?: Request;
}

/**
 * Record an append-only audit event in the database
 */
export async function logAuditEvent(params: AuditLogParams): Promise<void> {
  try {
    const ipAddress = params.req
      ? (params.req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
        params.req.socket.remoteAddress ||
        null
      : null;

    const userAgent = params.req?.headers['user-agent'] || null;

    const detailsStr =
      params.details && typeof params.details === 'object'
        ? JSON.stringify(params.details)
        : params.details || null;

    await prisma.auditLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        clientId: params.clientId || null,
        details: detailsStr,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    // Non-blocking catch to ensure audit logging failure never crashes primary request
    console.error('Failed to write audit log:', error);
  }
}

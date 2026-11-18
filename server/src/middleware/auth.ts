import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db.js';
import { hashToken } from '../utils/crypto.js';
import { config } from '../config.js';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string;
  fullNameEn: string;
  fullNameAr: string;
  role: string;
  preferredLanguage: string;
  isActive: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      sessionToken?: string;
      sessionId?: string;
    }
  }
}

/**
 * Middleware: Verify stateful session from cookie, perform sliding expiration
 */
export async function authenticateSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[config.sessionCookieName];

  if (!token) {
    return next();
  }

  try {
    const tokenHash = hashToken(token);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            fullNameEn: true,
            fullNameAr: true,
            role: true,
            preferredLanguage: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) {
      res.clearCookie(config.sessionCookieName);
      return next();
    }

    const now = new Date();

    // Check expiration or inactive user
    if (session.expiresAt < now || session.absoluteExpiresAt < now || !session.user.isActive) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      res.clearCookie(config.sessionCookieName);
      return next();
    }

    // Sliding expiry: extend expiresAt up to absoluteExpiresAt
    const newExpiresAt = new Date(now.getTime() + config.sessionSlidingDurationMs);
    const effectiveExpiresAt = newExpiresAt > session.absoluteExpiresAt ? session.absoluteExpiresAt : newExpiresAt;

    // Update if more than 5 minutes have elapsed since last check to avoid constant DB writes
    if (session.expiresAt.getTime() - now.getTime() < config.sessionSlidingDurationMs - 5 * 60 * 1000) {
      await prisma.session.update({
        where: { id: session.id },
        data: { expiresAt: effectiveExpiresAt },
      }).catch(() => {});
    }

    req.user = session.user;
    req.sessionId = session.id;
    req.sessionToken = token;

    next();
  } catch (error) {
    console.error('Session authentication error:', error);
    next();
  }
}

/**
 * Middleware: Require authenticated user
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'AUTHENTICATION_REQUIRED',
      message: 'You must be signed in to perform this action.',
    });
    return;
  }
  next();
}

/**
 * Middleware: Require one of the specified roles
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'You must be signed in to access this resource.',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'You do not have permission to perform this action.',
      });
      return;
    }

    next();
  };
}

import { Router, Request, Response } from 'express';
import * as argon2 from 'argon2';
import { z } from 'zod';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { generateSessionToken, hashToken } from '../utils/crypto.js';
import { logAuditEvent } from '../services/audit.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * POST /api/auth/login
 * Stateful session authentication using Argon2id and SHA-256 token hashing
 */
authRouter.post('/login', async (req: Request, res: Response): Promise<void> => {
  const parseResult = loginSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({
      success: false,
      error: 'INVALID_INPUT',
      message: parseResult.error.issues[0]?.message || 'Invalid username or password format',
    });
    return;
  }

  const { username, password } = parseResult.data;

  try {
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.isActive) {
      // Failed login attempt
      await logAuditEvent({
        action: 'USER_LOGIN_FAILED',
        entityType: 'User',
        entityId: username,
        details: { reason: !user ? 'User not found' : 'User account inactive' },
        req,
      });

      res.status(401).json({
        success: false,
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password',
      });
      return;
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, password);
    if (!isPasswordValid) {
      await logAuditEvent({
        userId: user.id,
        action: 'USER_LOGIN_FAILED',
        entityType: 'User',
        entityId: user.id,
        details: { reason: 'Password mismatch' },
        req,
      });

      res.status(401).json({
        success: false,
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password',
      });
      return;
    }

    // Generate random session token and hash
    const rawToken = generateSessionToken();
    const tokenHash = hashToken(rawToken);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.sessionSlidingDurationMs);
    const absoluteExpiresAt = new Date(now.getTime() + config.sessionAbsoluteDurationMs);

    // Persist stateful session in database
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        absoluteExpiresAt,
      },
    });

    // Set HttpOnly cookie
    res.cookie(config.sessionCookieName, rawToken, {
      httpOnly: true,
      secure: config.isProd,
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    });

    // Record audit log
    await logAuditEvent({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      details: { username: user.username, role: user.role },
      req,
    });

    // Return sanitized profile (NEVER passwordHash)
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullNameEn: user.fullNameEn,
        fullNameAr: user.fullNameAr,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred during login. Please try again.',
    });
  }
});

/**
 * POST /api/auth/logout
 * Destroys session row and clears authentication cookie
 */
authRouter.post('/logout', async (req: Request, res: Response): Promise<void> => {
  try {
    if (req.sessionId) {
      await prisma.session.delete({ where: { id: req.sessionId } }).catch(() => {});
    }

    if (req.user) {
      await logAuditEvent({
        userId: req.user.id,
        action: 'USER_LOGOUT',
        entityType: 'User',
        entityId: req.user.id,
        req,
      });
    }

    res.clearCookie(config.sessionCookieName, {
      httpOnly: true,
      secure: config.isProd,
      sameSite: 'lax',
      path: '/',
    });

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.clearCookie(config.sessionCookieName);
    res.json({ success: true });
  }
});

/**
 * GET /api/auth/me
 * Returns current authenticated user profile
 */
authRouter.get('/me', requireAuth, (req: Request, res: Response): void => {
  res.json({
    success: true,
    user: req.user,
  });
});

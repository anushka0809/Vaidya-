/* ============================================
   VAIDYA — Auth Middleware
   ============================================ */

import { Request, Response, NextFunction } from 'express';
import { getAdminClient } from '../config/supabase.js';

// Extend Express Request with user
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; [key: string]: unknown };
      accessToken?: string;
    }
  }
}

/**
 * Middleware: Verify Supabase JWT and attach user to request
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization header' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  const supabase = getAdminClient();

  if (!supabase) {
    if (process.env.NODE_ENV === 'development') {
      req.user = { id: 'dev-user', email: 'dev@vaidya.local' };
      return next();
    }
    res.status(503).json({ error: 'Auth service unavailable' });
    return;
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    req.user = { id: user.id, email: user.email || '', ...user };
    req.accessToken = token;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
}

/**
 * Middleware: Optional auth — attach user if present, don't reject if missing
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = undefined;
    return next();
  }

  const token = authHeader.split(' ')[1];
  const supabase = getAdminClient();

  if (!supabase) {
    req.user = undefined;
    return next();
  }

  try {
    const { data: { user } } = await supabase.auth.getUser(token);
    req.user = user ? { id: user.id, email: user.email || '', ...user } : undefined;
    req.accessToken = token;
  } catch {
    req.user = undefined;
  }

  next();
}

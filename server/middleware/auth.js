/* ============================================
   VAIDYA — Auth Middleware
   ============================================ */

import { getAdminClient } from '../config/supabase.js';

/**
 * Middleware: Verify Supabase JWT and attach user to request
 * Extracts the Bearer token from the Authorization header,
 * validates it with Supabase, and sets req.user.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' });
  }

  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const supabase = getAdminClient();

  if (!supabase) {
    // If Supabase isn't configured, allow through in dev mode
    if (process.env.NODE_ENV === 'development') {
      req.user = { id: 'dev-user', email: 'dev@vaidya.local' };
      return next();
    }
    return res.status(503).json({ error: 'Auth service unavailable' });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Attach user to request
    req.user = user;
    req.accessToken = token;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
}

/**
 * Middleware: Optional auth — don't reject if no token, but attach user if present
 */
export async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  const supabase = getAdminClient();

  if (!supabase) {
    req.user = null;
    return next();
  }

  try {
    const { data: { user } } = await supabase.auth.getUser(token);
    req.user = user || null;
    req.accessToken = token;
  } catch {
    req.user = null;
  }

  next();
}

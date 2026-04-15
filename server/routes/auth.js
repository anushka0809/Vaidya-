/* ============================================
   VAIDYA — Auth Routes
   ============================================ */

import { Router } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user with email and password
 */
router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const supabase = getAdminClient();
  if (!supabase) {
    return res.status(503).json({ error: 'Auth service not configured' });
  }

  try {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { display_name: displayName || '' },
      email_confirm: true,
    });

    if (error) throw error;

    // Create profile
    await supabase.from('user_profiles').insert({
      id: data.user.id,
      display_name: displayName || email.split('@')[0],
    });

    res.status(201).json({ user: data.user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const supabase = getAdminClient();
  if (!supabase) {
    // Demo mode
    return res.json({
      session: { access_token: 'demo-token' },
      user: { id: 'demo', email },
    });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    res.json({ session: data.session, user: data.user });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

/**
 * GET /api/auth/me
 * Get current user profile (requires auth)
 */
router.get('/me', requireAuth, async (req, res) => {
  const supabase = getAdminClient();

  if (!supabase) {
    return res.json({ user: req.user });
  }

  try {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    res.json({ user: { ...req.user, profile } });
  } catch (err) {
    res.json({ user: req.user });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile (requires auth)
 */
router.put('/profile', requireAuth, async (req, res) => {
  const { displayName, dateOfBirth, bloodGroup, emergencyContact } = req.body;

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ message: 'Profile updated (demo)' });
  }

  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert({
        id: req.user.id,
        display_name: displayName,
        date_of_birth: dateOfBirth,
        blood_group: bloodGroup,
        emergency_contact: emergencyContact,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ profile: data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/auth/logout
 * Logout (invalidate session)
 */
router.post('/logout', requireAuth, async (req, res) => {
  // Client-side handles token removal
  res.json({ message: 'Logged out successfully' });
});

export default router;

/* ============================================
   VAIDYA — VAPI Routes
   ============================================ */

import { Router } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/vapi/token
 * Generate a temporary VAPI authentication token
 * Placeholder: Implement actual VAPI token generation
 */
router.post('/token', requireAuth, async (req, res) => {
  const vapiApiKey = process.env.VITE_VAPI_API_KEY;

  if (!vapiApiKey) {
    return res.json({
      token: 'demo-token',
      mode: 'demo',
      message: 'VAPI not configured — using demo mode',
    });
  }

  try {
    // --- PLACEHOLDER: VAPI Token Generation ---
    // In production, use the VAPI server SDK to generate a scoped token
    // const vapi = new Vapi({ apiKey: vapiApiKey });
    // const token = await vapi.createToken({ userId: req.user.id });

    res.json({
      token: 'vapi-token-placeholder',
      mode: 'live',
      assistantId: process.env.VITE_VAPI_ASSISTANT_ID,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/vapi/session
 * Create a new VAPI call session
 */
router.post('/session', requireAuth, async (req, res) => {
  const supabase = getAdminClient();

  const sessionData = {
    user_id: req.user.id,
    vapi_call_id: req.body.callId || null,
    status: 'initiated',
  };

  if (!supabase) {
    return res.json({ session: { id: 'demo-session', ...sessionData } });
  }

  try {
    const { data, error } = await supabase
      .from('vapi_sessions')
      .insert(sessionData)
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ session: data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * PUT /api/vapi/session/:id
 * Update session status, transcript, and duration
 */
router.put('/session/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status, transcript, summary, duration } = req.body;

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ message: 'Session updated (demo)' });
  }

  try {
    const updateData = {};
    if (status) updateData.status = status;
    if (transcript) updateData.transcript = transcript;
    if (summary) updateData.summary = summary;
    if (duration) updateData.duration_seconds = duration;
    if (status === 'completed') updateData.ended_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('vapi_sessions')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ session: data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * GET /api/vapi/sessions
 * List all VAPI sessions for the current user
 */
router.get('/sessions', requireAuth, async (req, res) => {
  const { limit = 20, page = 1 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ sessions: [], total: 0 });
  }

  try {
    const { data, error, count } = await supabase
      .from('vapi_sessions')
      .select('*', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('started_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (error) throw error;
    res.json({ sessions: data || [], total: count || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

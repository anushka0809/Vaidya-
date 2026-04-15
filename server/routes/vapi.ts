import { Router, Request, Response } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

router.post('/token', requireAuth, async (_req: Request, res: Response) => {
  const vapiApiKey = process.env.VITE_VAPI_API_KEY;
  if (!vapiApiKey) { res.json({ token: 'demo-token', mode: 'demo', message: 'VAPI not configured' }); return; }
  try {
    res.json({ token: 'vapi-token-placeholder', mode: 'live', assistantId: process.env.VITE_VAPI_ASSISTANT_ID });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.post('/session', requireAuth, async (req: Request, res: Response) => {
  const supabase = getAdminClient();
  const sessionData = { user_id: req.user!.id, vapi_call_id: req.body.callId || null, status: 'initiated' as const };
  if (!supabase) { res.json({ session: { id: 'demo-session', ...sessionData } }); return; }
  try {
    const { data, error } = await supabase.from('vapi_sessions').insert(sessionData).select().single();
    if (error) throw error;
    res.status(201).json({ session: data });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.put('/session/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, transcript, summary, duration } = req.body;
  const supabase = getAdminClient();
  if (!supabase) { res.json({ message: 'Session updated (demo)' }); return; }
  try {
    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (transcript) updateData.transcript = transcript;
    if (summary) updateData.summary = summary;
    if (duration) updateData.duration_seconds = duration;
    if (status === 'completed') updateData.ended_at = new Date().toISOString();
    const { data, error } = await supabase.from('vapi_sessions').update(updateData).eq('id', id).eq('user_id', req.user!.id).select().single();
    if (error) throw error;
    res.json({ session: data });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.get('/sessions', requireAuth, async (req: Request, res: Response) => {
  const { limit = '20', page = '1' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const supabase = getAdminClient();
  if (!supabase) { res.json({ sessions: [], total: 0 }); return; }
  try {
    const { data, error, count } = await supabase.from('vapi_sessions').select('*', { count: 'exact' }).eq('user_id', req.user!.id).order('started_at', { ascending: false }).range(offset, offset + parseInt(limit) - 1);
    if (error) throw error;
    res.json({ sessions: data || [], total: count || 0 });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

export default router;

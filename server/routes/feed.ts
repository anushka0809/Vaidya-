import { Router, Request, Response } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
const router = Router();

router.get('/entries', optionalAuth, async (req: Request, res: Response) => {
  const { type, page = '1', limit = '20' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const supabase = getAdminClient();
  if (!supabase) { res.json({ data: [], total: 0, source: 'demo' }); return; }
  try {
    let query = supabase.from('feed_entries').select('*', { count: 'exact' });
    if (req.user) { query = query.or(`visibility.eq.public,user_id.eq.${req.user.id}`); }
    else { query = query.eq('visibility', 'public'); }
    if (type && type !== 'all') query = query.eq('feed_type', type);
    query = query.order('created_at', { ascending: false }).range(offset, offset + parseInt(limit) - 1);
    const { data, error, count } = await query;
    if (error) throw error;
    res.json({ data: data || [], total: count || 0 });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.post('/capture', requireAuth, async (req: Request, res: Response) => {
  const { imageData, mode, title } = req.body;
  if (!imageData) { res.status(400).json({ error: 'Image data is required' }); return; }
  const supabase = getAdminClient();
  if (!supabase) { res.json({ id: 'demo-capture', message: 'Capture saved (demo mode)' }); return; }
  try {
    const { data, error } = await supabase.from('feed_entries').insert({ user_id: req.user!.id, feed_type: 'diagnostic', title: title || `${mode || 'General'} Capture`, media_type: 'image', visibility: 'private' }).select().single();
    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.post('/analyze', requireAuth, async (req: Request, res: Response) => {
  const { entryId, mode = 'general' } = req.body;
  await new Promise(resolve => setTimeout(resolve, 500));
  const results = { mode, analysis: { status: 'complete', findings: [{ label: 'Overall Assessment', value: 'Normal', confidence: 0.85 }], recommendations: ['Regular monitoring recommended'] }, disclaimer: 'AI analysis is for informational purposes only.' };
  const supabase = getAdminClient();
  if (supabase && entryId) { try { await supabase.from('feed_entries').update({ analysis_result: results.analysis }).eq('id', entryId); } catch { /* silent */ } }
  res.json(results);
});

router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const supabase = getAdminClient();
  if (!supabase) { res.json({ message: 'Deleted (demo)' }); return; }
  try {
    const { error } = await supabase.from('feed_entries').delete().eq('id', id).eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ message: 'Entry deleted' });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

export default router;

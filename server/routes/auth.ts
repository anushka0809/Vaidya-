import { Router, Request, Response } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  const { email, password, displayName } = req.body;
  if (!email || !password) { res.status(400).json({ error: 'Email and password are required' }); return; }
  const supabase = getAdminClient();
  if (!supabase) { res.status(503).json({ error: 'Auth service not configured' }); return; }
  try {
    const { data, error } = await supabase.auth.admin.createUser({ email, password, user_metadata: { display_name: displayName || '' }, email_confirm: true });
    if (error) throw error;
    await supabase.from('user_profiles').insert({ id: data.user.id, display_name: displayName || email.split('@')[0] });
    res.status(201).json({ user: data.user });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) { res.status(400).json({ error: 'Email and password are required' }); return; }
  const supabase = getAdminClient();
  if (!supabase) { res.json({ session: { access_token: 'demo-token' }, user: { id: 'demo', email } }); return; }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    res.json({ session: data.session, user: data.user });
  } catch (err) { res.status(401).json({ error: (err as Error).message }); }
});

router.get('/me', requireAuth, async (req: Request, res: Response) => {
  const supabase = getAdminClient();
  if (!supabase) { res.json({ user: req.user }); return; }
  try {
    const { data: profile } = await supabase.from('user_profiles').select('*').eq('id', req.user!.id).single();
    res.json({ user: { ...req.user, profile } });
  } catch { res.json({ user: req.user }); }
});

router.put('/profile', requireAuth, async (req: Request, res: Response) => {
  const { displayName, dateOfBirth, bloodGroup, emergencyContact } = req.body;
  const supabase = getAdminClient();
  if (!supabase) { res.json({ message: 'Profile updated (demo)' }); return; }
  try {
    const { data, error } = await supabase.from('user_profiles').upsert({ id: req.user!.id, display_name: displayName, date_of_birth: dateOfBirth, blood_group: bloodGroup, emergency_contact: emergencyContact, updated_at: new Date().toISOString() }).select().single();
    if (error) throw error;
    res.json({ profile: data });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.post('/logout', requireAuth, async (_req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' });
});

export default router;

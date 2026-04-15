import { Router, Request, Response } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
const router = Router();

const DEMO_DATA = [
  { id: '1', latitude: 28.6139, longitude: 77.2090, health_index: 80, disease_category: 'respiratory', severity: 'high', region_name: 'New Delhi', population_affected: 12500 },
  { id: '2', latitude: 19.0760, longitude: 72.8777, health_index: 60, disease_category: 'cardiovascular', severity: 'medium', region_name: 'Mumbai', population_affected: 8900 },
  { id: '3', latitude: 12.9716, longitude: 77.5946, health_index: 40, disease_category: 'infectious', severity: 'low', region_name: 'Bangalore', population_affected: 4200 },
];

router.get('/data', optionalAuth, async (req: Request, res: Response) => {
  const { disease, severity, region, limit = '500' } = req.query as Record<string, string>;
  const supabase = getAdminClient();
  if (!supabase) {
    let filtered = [...DEMO_DATA];
    if (disease && disease !== 'all') filtered = filtered.filter(d => d.disease_category === disease);
    if (severity && severity !== 'all') filtered = filtered.filter(d => d.severity === severity);
    res.json({ data: filtered, source: 'demo' }); return;
  }
  try {
    let query = supabase.from('heatmap_data').select('*');
    if (disease && disease !== 'all') query = query.eq('disease_category', disease);
    if (severity && severity !== 'all') query = query.eq('severity', severity);
    if (region) query = query.eq('region_name', region);
    query = query.order('recorded_at', { ascending: false }).limit(parseInt(limit));
    const { data, error } = await query;
    if (error) throw error;
    res.json({ data: data || [], source: 'supabase' });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.get('/regions', async (_req: Request, res: Response) => {
  const supabase = getAdminClient();
  if (!supabase) { res.json({ data: [], source: 'demo' }); return; }
  try {
    const { data, error } = await supabase.from('heatmap_regions').select('*');
    if (error) throw error;
    res.json({ data: data || [] });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.post('/report', requireAuth, async (req: Request, res: Response) => {
  const { latitude, longitude, healthIndex, diseaseCategory, severity, regionName } = req.body;
  if (!latitude || !longitude) { res.status(400).json({ error: 'Latitude and longitude are required' }); return; }
  const supabase = getAdminClient();
  if (!supabase) { res.json({ message: 'Report submitted (demo)' }); return; }
  try {
    const { data, error } = await supabase.from('heatmap_data').insert({ latitude, longitude, health_index: healthIndex || 50, disease_category: diseaseCategory || 'general', severity: severity || 'low', region_name: regionName || 'Unknown' }).select().single();
    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) { res.status(400).json({ error: (err as Error).message }); }
});

router.get('/stats', async (_req: Request, res: Response) => {
  const supabase = getAdminClient();
  if (!supabase) { res.json({ totalPoints: DEMO_DATA.length, avgHealthIndex: 60, regionCount: 3, source: 'demo' }); return; }
  try {
    const { count } = await supabase.from('heatmap_data').select('*', { count: 'exact', head: true });
    const { data: regions } = await supabase.from('heatmap_regions').select('id');
    res.json({ totalPoints: count || 0, regionCount: regions?.length || 0, source: 'supabase' });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

export default router;

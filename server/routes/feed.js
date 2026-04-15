/* ============================================
   VAIDYA — Feed Routes (Live Feed / Diagnostics)
   ============================================ */

import { Router } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/feed/entries
 * Get feed entries (paginated)
 */
router.get('/entries', optionalAuth, async (req, res) => {
  const { type, visibility = 'public', page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ data: [], total: 0, source: 'demo' });
  }

  try {
    let query = supabase.from('feed_entries').select('*', { count: 'exact' });

    // If user is authenticated, they can see their own private entries
    if (req.user) {
      query = query.or(`visibility.eq.public,user_id.eq.${req.user.id}`);
    } else {
      query = query.eq('visibility', 'public');
    }

    if (type && type !== 'all') query = query.eq('feed_type', type);

    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({ data: data || [], total: count || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/feed/capture
 * Upload a diagnostic capture for analysis
 */
router.post('/capture', requireAuth, async (req, res) => {
  const { imageData, mode, title } = req.body;

  if (!imageData) {
    return res.status(400).json({ error: 'Image data is required' });
  }

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({
      id: 'demo-capture',
      message: 'Capture saved (demo mode)',
    });
  }

  try {
    const { data, error } = await supabase.from('feed_entries').insert({
      user_id: req.user.id,
      feed_type: 'diagnostic',
      title: title || `${mode || 'General'} Capture`,
      media_type: 'image',
      visibility: 'private',
    }).select().single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/feed/analyze
 * Trigger AI analysis on a captured image
 * Placeholder: Replace with actual vision AI
 */
router.post('/analyze', requireAuth, async (req, res) => {
  const { entryId, imageData, mode = 'general' } = req.body;

  // --- PLACEHOLDER: Vision AI Analysis ---
  // Replace with actual AI (Google Vision, OpenAI Vision, etc.)
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate processing

  const results = {
    mode,
    analysis: {
      status: 'complete',
      findings: [
        { label: 'Overall Assessment', value: 'Normal', confidence: 0.85 },
      ],
      recommendations: [
        'Regular monitoring recommended',
        'Consult a specialist if symptoms persist',
      ],
    },
    disclaimer: 'AI analysis is for informational purposes only. Not a medical diagnosis.',
  };

  // Update entry with results if Supabase is configured
  const supabase = getAdminClient();
  if (supabase && entryId) {
    try {
      await supabase
        .from('feed_entries')
        .update({ analysis_result: results.analysis })
        .eq('id', entryId);
    } catch { /* silent */ }
  }

  res.json(results);
});

/**
 * DELETE /api/feed/:id
 * Delete a feed entry (owner only)
 */
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ message: 'Deleted (demo)' });
  }

  try {
    const { error } = await supabase
      .from('feed_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ message: 'Entry deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;

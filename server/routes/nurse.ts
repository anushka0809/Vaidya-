import { Router, Request, Response } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

router.post('/chat', requireAuth, async (req: Request, res: Response) => {
  const { message, sessionId } = req.body;
  if (!message) { res.status(400).json({ error: 'Message is required' }); return; }
  try {
    const response = generateResponse(message);
    const supabase = getAdminClient();
    if (supabase && sessionId) {
      await supabase.from('nurse_conversations').insert({ user_id: req.user!.id, session_id: sessionId, role: 'user', content: message });
      await supabase.from('nurse_conversations').insert({ user_id: req.user!.id, session_id: sessionId, role: 'nurse', content: response.message, symptoms_detected: response.symptoms });
    }
    res.json(response);
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.get('/history/:sessionId', requireAuth, async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const supabase = getAdminClient();
  if (!supabase) { res.json({ messages: [], source: 'demo' }); return; }
  try {
    const { data, error } = await supabase.from('nurse_conversations').select('*').eq('user_id', req.user!.id).eq('session_id', sessionId).order('created_at', { ascending: true });
    if (error) throw error;
    res.json({ messages: data || [] });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

router.post('/diagnose', requireAuth, async (req: Request, res: Response) => {
  const { sessionId, symptoms } = req.body as { sessionId?: string; symptoms?: string[] };
  if (!symptoms || symptoms.length === 0) { res.status(400).json({ error: 'At least one symptom is required' }); return; }
  const diagnosis = {
    symptoms, possible_conditions: [
      { name: 'Common Cold', probability: 0.4, description: 'Viral upper respiratory infection' },
      { name: 'Tension Headache', probability: 0.3, description: 'Stress or posture related headache' },
    ],
    severity_score: 0.35,
    recommendations: ['Stay hydrated and rest', 'Monitor symptoms for 48 hours', 'Consult a healthcare provider if symptoms worsen'],
    disclaimer: 'This is an AI-generated preliminary assessment.',
  };
  const supabase = getAdminClient();
  if (supabase) {
    try { await supabase.from('nurse_diagnoses').insert({ user_id: req.user!.id, session_id: sessionId, symptoms, possible_conditions: diagnosis.possible_conditions, severity_score: diagnosis.severity_score, recommendations: diagnosis.recommendations }); } catch { /* silent */ }
  }
  res.json(diagnosis);
});

router.get('/sessions', requireAuth, async (req: Request, res: Response) => {
  const supabase = getAdminClient();
  if (!supabase) { res.json({ sessions: [] }); return; }
  try {
    const { data, error } = await supabase.from('nurse_conversations').select('session_id, created_at').eq('user_id', req.user!.id).order('created_at', { ascending: false });
    if (error) throw error;
    const sessions: Record<string, { id: string; created_at: string }> = {};
    (data || []).forEach((msg: { session_id: string; created_at: string }) => { if (!sessions[msg.session_id]) sessions[msg.session_id] = { id: msg.session_id, created_at: msg.created_at }; });
    res.json({ sessions: Object.values(sessions) });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});

function generateResponse(message: string): { message: string; symptoms: string[]; followUp: boolean } {
  const lower = message.toLowerCase();
  const symptoms: string[] = [];
  const keywords = ['headache', 'fever', 'cough', 'fatigue', 'pain', 'nausea', 'dizziness', 'breathing'];
  keywords.forEach(s => { if (lower.includes(s)) symptoms.push(s); });
  let responseText = 'Thank you for sharing. Could you provide more details about when the symptoms started and their severity?';
  if (symptoms.length > 0) { responseText = `I've noted the following symptoms: ${symptoms.join(', ')}. On a scale of 1-10, how severe are these symptoms?`; }
  return { message: responseText, symptoms, followUp: symptoms.length > 0 };
}

export default router;

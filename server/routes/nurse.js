/* ============================================
   VAIDYA — Nurse Chat Routes
   ============================================ */

import { Router } from 'express';
import { getAdminClient } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/nurse/chat
 * Send a message to the AI nurse and receive a response
 * Placeholder: Replace with actual AI (OpenAI, Gemini, etc.) integration
 */
router.post('/chat', requireAuth, async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // --- PLACEHOLDER: AI Integration ---
    // Replace this with your AI provider (OpenAI, Google Gemini, etc.)
    const response = generateResponse(message);

    // Save to database if configured
    const supabase = getAdminClient();
    if (supabase && sessionId) {
      // Save user message
      await supabase.from('nurse_conversations').insert({
        user_id: req.user.id,
        session_id: sessionId,
        role: 'user',
        content: message,
      });

      // Save nurse response
      await supabase.from('nurse_conversations').insert({
        user_id: req.user.id,
        session_id: sessionId,
        role: 'nurse',
        content: response.message,
        symptoms_detected: response.symptoms,
      });
    }

    res.json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/nurse/history/:sessionId
 * Get conversation history for a specific session
 */
router.get('/history/:sessionId', requireAuth, async (req, res) => {
  const { sessionId } = req.params;

  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ messages: [], source: 'demo' });
  }

  try {
    const { data, error } = await supabase
      .from('nurse_conversations')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json({ messages: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/nurse/diagnose
 * Generate a preliminary diagnosis based on session symptoms
 * Placeholder: Replace with actual diagnostic AI
 */
router.post('/diagnose', requireAuth, async (req, res) => {
  const { sessionId, symptoms } = req.body;

  if (!symptoms || symptoms.length === 0) {
    return res.status(400).json({ error: 'At least one symptom is required' });
  }

  // --- PLACEHOLDER: Diagnostic AI ---
  const diagnosis = {
    symptoms,
    possible_conditions: [
      { name: 'Common Cold', probability: 0.4, description: 'Viral upper respiratory infection' },
      { name: 'Tension Headache', probability: 0.3, description: 'Stress or posture related headache' },
      { name: 'Seasonal Allergies', probability: 0.2, description: 'Environmental allergen response' },
    ],
    severity_score: 0.35,
    recommendations: [
      'Stay hydrated and rest',
      'Monitor symptoms for 48 hours',
      'Consult a healthcare provider if symptoms worsen',
    ],
    disclaimer: 'This is an AI-generated preliminary assessment and should not replace professional medical advice.',
  };

  // Save to database
  const supabase = getAdminClient();
  if (supabase) {
    try {
      await supabase.from('nurse_diagnoses').insert({
        user_id: req.user.id,
        session_id: sessionId,
        symptoms,
        possible_conditions: diagnosis.possible_conditions,
        severity_score: diagnosis.severity_score,
        recommendations: diagnosis.recommendations,
      });
    } catch { /* silent */ }
  }

  res.json(diagnosis);
});

/**
 * GET /api/nurse/sessions
 * List all nurse chat sessions for the current user
 */
router.get('/sessions', requireAuth, async (req, res) => {
  const supabase = getAdminClient();
  if (!supabase) {
    return res.json({ sessions: [] });
  }

  try {
    const { data, error } = await supabase
      .from('nurse_conversations')
      .select('session_id, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Group by session
    const sessions = {};
    (data || []).forEach(msg => {
      if (!sessions[msg.session_id]) {
        sessions[msg.session_id] = { id: msg.session_id, created_at: msg.created_at };
      }
    });

    res.json({ sessions: Object.values(sessions) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Placeholder: Generate nurse response based on keywords
 * Replace this with actual AI integration
 */
function generateResponse(message) {
  const lower = message.toLowerCase();
  const symptoms = [];

  const symptomKeywords = ['headache', 'fever', 'cough', 'fatigue', 'pain', 'nausea', 'dizziness', 'breathing'];
  symptomKeywords.forEach(s => {
    if (lower.includes(s)) symptoms.push(s);
  });

  let responseText = "Thank you for sharing. Could you provide more details about when the symptoms started and their severity?";

  if (symptoms.length > 0) {
    responseText = `I've noted the following symptoms: ${symptoms.join(', ')}. Let me ask a few follow-up questions to better understand your condition. On a scale of 1-10, how severe are these symptoms?`;
  }

  return {
    message: responseText,
    symptoms,
    followUp: symptoms.length > 0,
  };
}

export default router;

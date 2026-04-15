/* ============================================
   VAIDYA — VAPI Voice AI Integration
   ============================================ */

import { insertIntoTable, isSupabaseReady } from './supabase.js';
import { getCurrentUser } from './auth.js';

let vapiInstance = null;
let isCallActive = false;
let isMuted = false;
let initialized = false;
let currentSessionId = null;
let transcript = [];

/**
 * Initialize the VAPI module
 */
export function init() {
  if (initialized) return;
  initialized = true;

  console.log('📞 VAPI module loading...');
  setupControls();
  setupAudioVisualizer();
}

/**
 * Setup call control buttons
 */
function setupControls() {
  const callBtn = document.getElementById('vapi-call-btn');
  const muteBtn = document.getElementById('vapi-mute-btn');
  const endBtn = document.getElementById('vapi-end-btn');

  if (callBtn) {
    callBtn.addEventListener('click', toggleCall);
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', toggleMute);
  }

  if (endBtn) {
    endBtn.addEventListener('click', endCall);
  }
}

/**
 * Toggle call start/stop
 */
async function toggleCall() {
  if (isCallActive) {
    endCall();
  } else {
    await startCall();
  }
}

/**
 * Start a VAPI call
 */
async function startCall() {
  const callBtn = document.getElementById('vapi-call-btn');
  const muteBtn = document.getElementById('vapi-mute-btn');
  const endBtn = document.getElementById('vapi-end-btn');
  const statusText = document.getElementById('vapi-status-text');
  const callArea = document.querySelector('.vapi-call-area');

  updateStatus('Connecting...');

  try {
    // Check for VAPI configuration
    const apiKey = import.meta.env.VITE_VAPI_API_KEY;
    const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

    if (!apiKey || !assistantId) {
      // Demo mode — simulate a call
      console.log('ℹ️ VAPI: Running in demo mode');
      startDemoCall();
      return;
    }

    // Real VAPI integration
    const { default: Vapi } = await import('@vapi-ai/web');
    vapiInstance = new Vapi(apiKey);

    // Event listeners
    vapiInstance.on('speech-start', () => {
      updateStatus('AI is speaking...');
    });

    vapiInstance.on('speech-end', () => {
      updateStatus('Listening...');
    });

    vapiInstance.on('call-start', () => {
      isCallActive = true;
      updateCallUI(true);
      updateStatus('Connected — Speak now');
      currentSessionId = crypto.randomUUID();
      saveSession('active');
    });

    vapiInstance.on('call-end', () => {
      isCallActive = false;
      updateCallUI(false);
      updateStatus('Call ended');
      saveSession('completed');
    });

    vapiInstance.on('message', (msg) => {
      if (msg.type === 'transcript') {
        addTranscriptEntry(msg.role, msg.transcript);
      }
    });

    vapiInstance.on('error', (err) => {
      console.error('VAPI Error:', err);
      updateStatus('Error occurred');
      endCall();
    });

    // Start the call
    await vapiInstance.start(assistantId);

  } catch (err) {
    console.error('❌ VAPI call failed:', err);
    updateStatus('Connection failed — starting demo');
    startDemoCall();
  }
}

/**
 * Start a demo call (simulated)
 */
function startDemoCall() {
  isCallActive = true;
  currentSessionId = crypto.randomUUID();
  updateCallUI(true);
  updateStatus('Connected (Demo Mode)');

  // Clear previous transcript
  clearTranscript();

  // Simulated conversation
  const demoConversation = [
    { delay: 1000, role: 'ai', text: 'Hello! I\'m your Vaidya health assistant. How can I help you today?' },
    { delay: 4000, role: 'user', text: 'I\'ve been having headaches for the past few days.' },
    { delay: 6000, role: 'ai', text: 'I\'m sorry to hear that. Can you describe the headache? Is it on one side, or does it affect your whole head?' },
    { delay: 9000, role: 'user', text: 'It\'s mostly on the front of my head, like a pressure feeling.' },
    { delay: 11000, role: 'ai', text: 'A frontal pressure headache is often associated with tension or sinus issues. Have you been experiencing any nasal congestion, eye strain from screens, or increased stress lately?' },
    { delay: 15000, role: 'user', text: 'Yes, I\'ve been working long hours on the computer.' },
    { delay: 17000, role: 'ai', text: 'That\'s likely contributing. I\'d recommend the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds. Also, ensure you\'re staying hydrated and taking regular breaks. If the headaches persist beyond a week, I\'d recommend scheduling a consultation.' },
  ];

  demoConversation.forEach(item => {
    setTimeout(() => {
      if (isCallActive) {
        addTranscriptEntry(item.role, item.text);
        updateStatus(item.role === 'ai' ? 'AI is speaking...' : 'Listening...');
      }
    }, item.delay);
  });

  // Auto-end demo after conversation
  setTimeout(() => {
    if (isCallActive) {
      updateStatus('Demo call complete');
    }
  }, 20000);
}

/**
 * End the current call
 */
function endCall() {
  if (vapiInstance) {
    vapiInstance.stop();
    vapiInstance = null;
  }

  isCallActive = false;
  isMuted = false;
  updateCallUI(false);
  updateStatus('Call ended');
  saveSession('completed');
}

/**
 * Toggle mute state
 */
function toggleMute() {
  if (!isCallActive) return;

  isMuted = !isMuted;

  if (vapiInstance) {
    vapiInstance.setMuted(isMuted);
  }

  const muteBtn = document.getElementById('vapi-mute-btn');
  if (muteBtn) {
    muteBtn.classList.toggle('muted', isMuted);
  }

  updateStatus(isMuted ? 'Muted' : 'Listening...');
}

/**
 * Update the call-related UI elements
 * @param {boolean} active
 */
function updateCallUI(active) {
  const callBtn = document.getElementById('vapi-call-btn');
  const muteBtn = document.getElementById('vapi-mute-btn');
  const endBtn = document.getElementById('vapi-end-btn');
  const callArea = document.querySelector('.vapi-call-area');

  if (callBtn) {
    callBtn.textContent = active ? 'Calling...' : 'Start Call';
    callBtn.classList.toggle('active', active);
  }

  if (muteBtn) muteBtn.disabled = !active;
  if (endBtn) endBtn.disabled = !active;
  if (callArea) callArea.classList.toggle('calling', active);
}

/**
 * Update status text
 * @param {string} text
 */
function updateStatus(text) {
  const statusEl = document.getElementById('vapi-status-text');
  if (statusEl) statusEl.textContent = text;
}

/**
 * Add an entry to the transcript panel
 * @param {'user'|'ai'} role
 * @param {string} text
 */
function addTranscriptEntry(role, text) {
  const container = document.getElementById('vapi-transcript-entries');
  if (!container) return;

  // Remove placeholder
  const placeholder = container.querySelector('.transcript-placeholder');
  if (placeholder) placeholder.remove();

  const entry = document.createElement('div');
  entry.className = `transcript-entry ${role === 'user' ? 'user-entry' : 'ai-entry'}`;

  entry.innerHTML = `
    <div class="entry-role">${role === 'user' ? 'You' : 'Vaidya AI'}</div>
    <div class="entry-text">${escapeHtml(text)}</div>
  `;

  container.appendChild(entry);
  container.scrollTop = container.scrollHeight;

  // Store
  transcript.push({ role, text, timestamp: new Date().toISOString() });
}

/**
 * Clear transcript panel
 */
function clearTranscript() {
  const container = document.getElementById('vapi-transcript-entries');
  if (container) {
    container.innerHTML = '';
  }
  transcript = [];
}

/**
 * Setup audio visualizer rings
 */
function setupAudioVisualizer() {
  // Audio context for microphone visualization would go here
  // For the template, the CSS animation handles the visual effect
}

/**
 * Save VAPI session to Supabase
 * @param {string} status
 */
async function saveSession(status) {
  if (!isSupabaseReady()) return;
  const user = getCurrentUser();
  if (!user || !currentSessionId) return;

  try {
    await insertIntoTable('vapi_sessions', {
      user_id: user.id,
      vapi_call_id: currentSessionId,
      status,
      transcript: transcript,
    });
  } catch (err) {
    // Silent fail
  }
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export default { init };

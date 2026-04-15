/* ============================================
   VAIDYA — VAPI Voice AI Integration
   ============================================ */

import { insertIntoTable, isSupabaseReady } from './supabase.js';
import { getCurrentUser } from './auth.js';
import type { VAPITranscriptEntry } from '../types/index.js';

interface DemoConversationItem {
  delay: number;
  role: 'user' | 'ai';
  text: string;
}

let vapiInstance: unknown = null;
let isCallActive = false;
let isMuted = false;
let initialized = false;
let currentSessionId: string | null = null;
let transcript: VAPITranscriptEntry[] = [];

export function init(): void {
  if (initialized) return;
  initialized = true;
  console.log('📞 VAPI module loading...');
  setupControls();
}

function setupControls(): void {
  const callBtn = document.getElementById('vapi-call-btn') as HTMLButtonElement | null;
  const muteBtn = document.getElementById('vapi-mute-btn') as HTMLButtonElement | null;
  const endBtn = document.getElementById('vapi-end-btn') as HTMLButtonElement | null;

  if (callBtn) callBtn.addEventListener('click', toggleCall);
  if (muteBtn) muteBtn.addEventListener('click', toggleMute);
  if (endBtn) endBtn.addEventListener('click', endCall);
}

async function toggleCall(): Promise<void> {
  if (isCallActive) {
    endCall();
  } else {
    await startCall();
  }
}

async function startCall(): Promise<void> {
  updateStatus('Connecting...');

  try {
    const apiKey = import.meta.env.VITE_VAPI_API_KEY;
    const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

    if (!apiKey || !assistantId) {
      console.log('ℹ️ VAPI: Running in demo mode');
      startDemoCall();
      return;
    }

    // Real VAPI integration
    const { default: Vapi } = await import('@vapi-ai/web' as string);
    vapiInstance = new Vapi(apiKey);

    const vapi = vapiInstance as {
      on: (event: string, cb: (...args: unknown[]) => void) => void;
      start: (id: string) => Promise<void>;
      stop: () => void;
      setMuted: (m: boolean) => void;
    };

    vapi.on('speech-start', () => updateStatus('AI is speaking...'));
    vapi.on('speech-end', () => updateStatus('Listening...'));
    vapi.on('call-start', () => {
      isCallActive = true;
      updateCallUI(true);
      updateStatus('Connected — Speak now');
      currentSessionId = crypto.randomUUID();
      saveSession('active');
    });
    vapi.on('call-end', () => {
      isCallActive = false;
      updateCallUI(false);
      updateStatus('Call ended');
      saveSession('completed');
    });
    vapi.on('message', (msg: { type?: string; role?: string; transcript?: string }) => {
      if (msg.type === 'transcript' && msg.role && msg.transcript) {
        addTranscriptEntry(msg.role as 'user' | 'ai', msg.transcript);
      }
    });
    vapi.on('error', (err: unknown) => {
      console.error('VAPI Error:', err);
      updateStatus('Error occurred');
      endCall();
    });

    await vapi.start(assistantId);
  } catch (err) {
    console.error('❌ VAPI call failed:', err);
    updateStatus('Connection failed — starting demo');
    startDemoCall();
  }
}

function startDemoCall(): void {
  isCallActive = true;
  currentSessionId = crypto.randomUUID();
  updateCallUI(true);
  updateStatus('Connected (Demo Mode)');
  clearTranscript();

  const demoConversation: DemoConversationItem[] = [
    { delay: 1000, role: 'ai', text: "Hello! I'm your Vaidya health assistant. How can I help you today?" },
    { delay: 4000, role: 'user', text: "I've been having headaches for the past few days." },
    { delay: 6000, role: 'ai', text: 'I\'m sorry to hear that. Can you describe the headache? Is it on one side, or does it affect your whole head?' },
    { delay: 9000, role: 'user', text: "It's mostly on the front of my head, like a pressure feeling." },
    { delay: 11000, role: 'ai', text: 'A frontal pressure headache is often associated with tension or sinus issues. Have you been experiencing any nasal congestion, eye strain, or increased stress lately?' },
    { delay: 15000, role: 'user', text: "Yes, I've been working long hours on the computer." },
    { delay: 17000, role: 'ai', text: "That's likely contributing. I'd recommend the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds. Also, ensure you're staying hydrated and taking regular breaks." },
  ];

  demoConversation.forEach(item => {
    setTimeout(() => {
      if (isCallActive) {
        addTranscriptEntry(item.role, item.text);
        updateStatus(item.role === 'ai' ? 'AI is speaking...' : 'Listening...');
      }
    }, item.delay);
  });

  setTimeout(() => {
    if (isCallActive) updateStatus('Demo call complete');
  }, 20000);
}

function endCall(): void {
  if (vapiInstance) {
    (vapiInstance as { stop: () => void }).stop();
    vapiInstance = null;
  }

  isCallActive = false;
  isMuted = false;
  updateCallUI(false);
  updateStatus('Call ended');
  saveSession('completed');
}

function toggleMute(): void {
  if (!isCallActive) return;
  isMuted = !isMuted;

  if (vapiInstance) {
    (vapiInstance as { setMuted: (m: boolean) => void }).setMuted(isMuted);
  }

  const muteBtn = document.getElementById('vapi-mute-btn') as HTMLButtonElement | null;
  if (muteBtn) muteBtn.classList.toggle('muted', isMuted);
  updateStatus(isMuted ? 'Muted' : 'Listening...');
}

function updateCallUI(active: boolean): void {
  const callBtn = document.getElementById('vapi-call-btn') as HTMLButtonElement | null;
  const muteBtn = document.getElementById('vapi-mute-btn') as HTMLButtonElement | null;
  const endBtn = document.getElementById('vapi-end-btn') as HTMLButtonElement | null;
  const callArea = document.querySelector('.vapi-call-area') as HTMLElement | null;

  if (callBtn) {
    callBtn.textContent = active ? 'Calling...' : 'Start Call';
    callBtn.classList.toggle('active', active);
  }
  if (muteBtn) muteBtn.disabled = !active;
  if (endBtn) endBtn.disabled = !active;
  if (callArea) callArea.classList.toggle('calling', active);
}

function updateStatus(text: string): void {
  const statusEl = document.getElementById('vapi-status-text');
  if (statusEl) statusEl.textContent = text;
}

function addTranscriptEntry(role: 'user' | 'ai', text: string): void {
  const container = document.getElementById('vapi-transcript-entries');
  if (!container) return;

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
  transcript.push({ role, text, timestamp: new Date().toISOString() });
}

function clearTranscript(): void {
  const container = document.getElementById('vapi-transcript-entries');
  if (container) container.innerHTML = '';
  transcript = [];
}

async function saveSession(status: string): Promise<void> {
  if (!isSupabaseReady()) return;
  const user = getCurrentUser();
  if (!user || !currentSessionId) return;

  try {
    await insertIntoTable('vapi_sessions', {
      user_id: user.id,
      vapi_call_id: currentSessionId,
      status,
      transcript,
    });
  } catch { /* Silent fail */ }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export default { init };

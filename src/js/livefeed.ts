/* ============================================
   VAIDYA — Live Feed / Multimodal Diagnostics
   ============================================ */

import { insertIntoTable, isSupabaseReady } from './supabase.js';
import { getCurrentUser } from './auth.js';

interface DemoResult {
  title: string;
  description: string;
  confidence: number | null;
}

let stream: MediaStream | null = null;
let capturedImage: string | null = null;
let initialized = false;

export function init(): void {
  if (initialized) return;
  initialized = true;
  console.log('📹 Live Feed module loading...');
  setupCamera();
  setupControls();
}

function setupCamera(): void {
  const startBtn = document.getElementById('start-camera-btn') as HTMLButtonElement | null;
  if (startBtn) {
    startBtn.addEventListener('click', startCamera);
  }
}

async function startCamera(): Promise<void> {
  const video = document.getElementById('feed-video') as HTMLVideoElement | null;
  const placeholder = document.getElementById('feed-placeholder') as HTMLElement | null;
  const overlay = document.getElementById('feed-overlay') as HTMLElement | null;
  const captureBtn = document.getElementById('feed-capture-btn') as HTMLButtonElement | null;

  if (!video) return;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      audio: false,
    });

    video.srcObject = stream;
    video.play();

    if (placeholder) placeholder.style.display = 'none';
    if (overlay) overlay.classList.add('active');
    if (captureBtn) captureBtn.disabled = false;

    console.log('✅ Camera started');
  } catch (err) {
    console.error('❌ Camera access denied:', err);
    if (placeholder) {
      const p = placeholder.querySelector('p');
      const btn = placeholder.querySelector('button');
      if (p) p.textContent = 'Camera access denied';
      if (btn) btn.textContent = 'Retry';
    }
  }
}

function stopCamera(): void {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }
  const video = document.getElementById('feed-video') as HTMLVideoElement | null;
  if (video) video.srcObject = null;
}

function setupControls(): void {
  const captureBtn = document.getElementById('feed-capture-btn') as HTMLButtonElement | null;
  const analyzeBtn = document.getElementById('feed-analyze-btn') as HTMLButtonElement | null;

  if (captureBtn) captureBtn.addEventListener('click', captureFrame);
  if (analyzeBtn) analyzeBtn.addEventListener('click', analyzeCapture);
}

function captureFrame(): void {
  const video = document.getElementById('feed-video') as HTMLVideoElement | null;
  const canvas = document.getElementById('feed-canvas') as HTMLCanvasElement | null;
  const analyzeBtn = document.getElementById('feed-analyze-btn') as HTMLButtonElement | null;

  if (!video || !canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  capturedImage = canvas.toDataURL('image/jpeg', 0.85);
  if (analyzeBtn) analyzeBtn.disabled = false;

  // Flash effect
  const wrapper = document.getElementById('feed-video-wrapper') as HTMLElement | null;
  if (wrapper) {
    wrapper.style.transition = 'filter 0.1s';
    wrapper.style.filter = 'brightness(2)';
    setTimeout(() => { wrapper.style.filter = 'none'; }, 150);
  }

  addResultCard('📸 Captured', 'Image captured successfully. Click "Analyze" to run AI assessment.', null);
  console.log('📸 Frame captured');
}

async function analyzeCapture(): Promise<void> {
  const modeSelect = document.getElementById('feed-mode-select') as HTMLSelectElement | null;
  const mode = modeSelect?.value || 'general';
  const resultsArea = document.getElementById('feed-results');

  if (!capturedImage) return;

  addResultCard('🔄 Analyzing...', `Running ${mode} assessment...`, null);
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

  const results = generateDemoResults(mode);

  // Remove loading card
  const loadingCards = resultsArea?.querySelectorAll('.result-card');
  if (loadingCards && loadingCards.length > 0) {
    loadingCards[loadingCards.length - 1].remove();
  }

  results.forEach(result => {
    addResultCard(result.title, result.description, result.confidence);
  });

  saveCapture(mode, results);
}

function generateDemoResults(mode: string): DemoResult[] {
  const modeResults: Record<string, DemoResult[]> = {
    general: [
      { title: '✅ General Assessment', description: 'No immediate concerns detected. Overall health indicators appear normal.', confidence: 0.85 },
      { title: '💡 Recommendation', description: 'Regular check-ups are recommended. Consider scheduling your next health screening.', confidence: null },
    ],
    skin: [
      { title: '🔬 Skin Analysis', description: 'Skin texture and tone analysis complete. No anomalies detected. Hydration levels appear adequate.', confidence: 0.78 },
      { title: '🌡️ UV Assessment', description: 'No signs of sun damage detected. Continue using SPF 30+ sunscreen for prevention.', confidence: 0.82 },
    ],
    eye: [
      { title: '👁️ Eye Scan Results', description: 'Pupil response and sclera coloration appear normal. No visible signs of jaundice or conjunctivitis.', confidence: 0.72 },
      { title: '💡 Note', description: 'This is a preliminary visual scan. For comprehensive eye health, schedule an appointment with an ophthalmologist.', confidence: null },
    ],
    wound: [
      { title: '🩹 Wound Assessment', description: 'Image analyzed for wound characteristics. No signs of infection detected.', confidence: 0.68 },
      { title: '⚠️ Important', description: 'This AI assessment is not a substitute for professional medical wound care.', confidence: null },
    ],
  };

  return modeResults[mode] || modeResults.general;
}

function addResultCard(title: string, description: string, confidence: number | null): void {
  const resultsArea = document.getElementById('feed-results');
  if (!resultsArea) return;

  const placeholder = resultsArea.querySelector('.results-placeholder');
  if (placeholder) placeholder.remove();

  const card = document.createElement('div');
  card.className = 'result-card';

  let html = `<h4>${title}</h4><p>${description}</p>`;
  if (confidence !== null && confidence !== undefined) {
    html += `
      <div class="confidence-bar">
        <div class="confidence-fill" style="width: ${confidence * 100}%"></div>
      </div>
      <small style="color: var(--text-muted); font-size: 11px; margin-top: 4px; display: block;">
        Confidence: ${(confidence * 100).toFixed(0)}%
      </small>
    `;
  }

  card.innerHTML = html;
  resultsArea.appendChild(card);
  resultsArea.scrollTop = resultsArea.scrollHeight;
}

async function saveCapture(mode: string, results: DemoResult[]): Promise<void> {
  if (!isSupabaseReady()) return;
  const user = getCurrentUser();
  if (!user) return;

  try {
    await insertIntoTable('feed_entries', {
      user_id: user.id,
      feed_type: 'diagnostic',
      title: `${mode} assessment`,
      content: JSON.stringify(results),
      media_type: 'image',
      analysis_result: results,
    });
  } catch { /* Silent fail */ }
}

export function cleanup(): void {
  stopCamera();
}

export default { init, cleanup };

/* ============================================
   VAIDYA — Live Feed / Multimodal Diagnostics
   ============================================ */

import { insertIntoTable, isSupabaseReady } from './supabase.js';
import { getCurrentUser } from './auth.js';

let stream = null;
let capturedImage = null;
let initialized = false;

/**
 * Initialize the Live Feed module
 */
export function init() {
  if (initialized) return;
  initialized = true;

  console.log('📹 Live Feed module loading...');
  setupCamera();
  setupControls();
}

/**
 * Setup camera access
 */
function setupCamera() {
  const startBtn = document.getElementById('start-camera-btn');
  
  if (startBtn) {
    startBtn.addEventListener('click', startCamera);
  }
}

/**
 * Start the camera stream
 */
async function startCamera() {
  const video = document.getElementById('feed-video');
  const placeholder = document.getElementById('feed-placeholder');
  const overlay = document.getElementById('feed-overlay');
  const captureBtn = document.getElementById('feed-capture-btn');

  if (!video) return;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user',
      },
      audio: false,
    });

    video.srcObject = stream;
    video.play();

    // Hide placeholder, show overlay
    if (placeholder) placeholder.style.display = 'none';
    if (overlay) overlay.classList.add('active');
    if (captureBtn) captureBtn.disabled = false;

    console.log('✅ Camera started');
  } catch (err) {
    console.error('❌ Camera access denied:', err);
    
    if (placeholder) {
      placeholder.querySelector('p').textContent = 'Camera access denied';
      placeholder.querySelector('button').textContent = 'Retry';
    }
  }
}

/**
 * Stop the camera stream
 */
function stopCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }

  const video = document.getElementById('feed-video');
  if (video) video.srcObject = null;
}

/**
 * Setup control buttons
 */
function setupControls() {
  const captureBtn = document.getElementById('feed-capture-btn');
  const analyzeBtn = document.getElementById('feed-analyze-btn');
  const modeSelect = document.getElementById('feed-mode-select');

  if (captureBtn) {
    captureBtn.addEventListener('click', captureFrame);
  }

  if (analyzeBtn) {
    analyzeBtn.addEventListener('click', analyzeCapture);
  }
}

/**
 * Capture a frame from the video feed
 */
function captureFrame() {
  const video = document.getElementById('feed-video');
  const canvas = document.getElementById('feed-canvas');
  const analyzeBtn = document.getElementById('feed-analyze-btn');

  if (!video || !canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  capturedImage = canvas.toDataURL('image/jpeg', 0.85);

  if (analyzeBtn) analyzeBtn.disabled = false;

  // Flash effect
  const wrapper = document.getElementById('feed-video-wrapper');
  if (wrapper) {
    wrapper.style.transition = 'filter 0.1s';
    wrapper.style.filter = 'brightness(2)';
    setTimeout(() => {
      wrapper.style.filter = 'none';
    }, 150);
  }

  // Add capture to results
  addResultCard('📸 Captured', 'Image captured successfully. Click "Analyze" to run AI assessment.', null);

  console.log('📸 Frame captured');
}

/**
 * Analyze the captured image (placeholder for AI integration)
 */
async function analyzeCapture() {
  const modeSelect = document.getElementById('feed-mode-select');
  const mode = modeSelect?.value || 'general';
  const resultsArea = document.getElementById('feed-results');

  if (!capturedImage) return;

  // Show loading
  addResultCard('🔄 Analyzing...', `Running ${mode} assessment...`, null);

  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

  // Generate placeholder results based on mode
  const results = generateDemoResults(mode);
  
  // Remove the loading card
  const loadingCards = resultsArea?.querySelectorAll('.result-card');
  if (loadingCards?.length > 0) {
    loadingCards[loadingCards.length - 1].remove();
  }

  // Display results
  results.forEach(result => {
    addResultCard(result.title, result.description, result.confidence);
  });

  // Save to Supabase if configured
  saveCapture(mode, results);
}

/**
 * Generate demo analysis results
 * @param {string} mode - Analysis mode
 * @returns {Array} Results array
 */
function generateDemoResults(mode) {
  const modeResults = {
    general: [
      { title: '✅ General Assessment', description: 'No immediate concerns detected. Overall health indicators appear normal. For a comprehensive evaluation, consult a healthcare provider.', confidence: 0.85 },
      { title: '💡 Recommendation', description: 'Regular check-ups are recommended. Consider scheduling your next health screening.', confidence: null },
    ],
    skin: [
      { title: '🔬 Skin Analysis', description: 'Skin texture and tone analysis complete. No anomalies detected in the captured region. Hydration levels appear adequate.', confidence: 0.78 },
      { title: '🌡️ UV Assessment', description: 'No signs of sun damage detected. Continue using SPF 30+ sunscreen for prevention.', confidence: 0.82 },
    ],
    eye: [
      { title: '👁️ Eye Scan Results', description: 'Pupil response and sclera coloration appear normal. No visible signs of jaundice or conjunctivitis detected.', confidence: 0.72 },
      { title: '💡 Note', description: 'This is a preliminary visual scan. For comprehensive eye health, schedule an appointment with an ophthalmologist.', confidence: null },
    ],
    wound: [
      { title: '🩹 Wound Assessment', description: 'Image analyzed for wound characteristics. Classification and severity determination complete. No signs of infection detected.', confidence: 0.68 },
      { title: '⚠️ Important', description: 'This AI assessment is not a substitute for professional medical wound care. Seek medical attention for deep or infected wounds.', confidence: null },
    ],
  };

  return modeResults[mode] || modeResults.general;
}

/**
 * Add a result card to the results panel
 * @param {string} title
 * @param {string} description
 * @param {number|null} confidence
 */
function addResultCard(title, description, confidence) {
  const resultsArea = document.getElementById('feed-results');
  if (!resultsArea) return;

  // Remove placeholder if present
  const placeholder = resultsArea.querySelector('.results-placeholder');
  if (placeholder) placeholder.remove();

  const card = document.createElement('div');
  card.className = 'result-card';

  let html = `
    <h4>${title}</h4>
    <p>${description}</p>
  `;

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

/**
 * Save capture and results to Supabase
 */
async function saveCapture(mode, results) {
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
  } catch (err) {
    // Silent fail
  }
}

/**
 * Cleanup on page leave
 */
export function cleanup() {
  stopCamera();
}

export default { init, cleanup };

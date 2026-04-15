/* ============================================
   VAIDYA — AI Nurse Module (Three.js)
   ============================================ */

import { fetchFromTable, insertIntoTable, isSupabaseReady } from './supabase.js';
import { getCurrentUser } from './auth.js';

let scene, camera, renderer, mixer;
let nurseModel = null;
let initialized = false;
let sessionId = crypto.randomUUID();
let conversationHistory = [];

/**
 * Initialize the AI Nurse module
 */
export function init() {
  if (initialized) return;
  initialized = true;

  console.log('🤖 Nurse module loading...');
  init3DViewport();
  setupChat();
}

/**
 * Initialize Three.js viewport
 */
async function init3DViewport() {
  const viewport = document.getElementById('nurse-viewport');
  if (!viewport) return;

  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js').catch(() => ({ OrbitControls: null }));

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);
    scene.fog = new THREE.Fog(0x111827, 5, 20);

    // Camera
    camera = new THREE.PerspectiveCamera(45, viewport.clientWidth / viewport.clientHeight, 0.1, 100);
    camera.position.set(0, 1.5, 3);
    camera.lookAt(0, 1, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(viewport.clientWidth, viewport.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Only add canvas if viewport doesn't have the placeholder visible
    viewport.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404060, 0.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x00D4AA, 1.2);
    keyLight.position.set(2, 4, 3);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6C63FF, 0.4);
    fillLight.position.set(-2, 2, -1);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xFF6B9D, 0.6, 10);
    rimLight.position.set(0, 3, -2);
    scene.add(rimLight);

    // Ground plane
    const groundGeo = new THREE.CircleGeometry(3, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1a2332,
      roughness: 0.9,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Placeholder: Animated capsule figure
    createPlaceholderNurse(THREE);

    // Controls (if available)
    if (OrbitControls) {
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.maxPolarAngle = Math.PI / 2;
      controls.minDistance = 2;
      controls.maxDistance = 6;
      controls.target.set(0, 1, 0);
    }

    // Try loading GLTF model
    tryLoadModel(THREE);

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      if (!viewport || !camera || !renderer) return;
      camera.aspect = viewport.clientWidth / viewport.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(viewport.clientWidth, viewport.clientHeight);
    });
    resizeObserver.observe(viewport);

    // Animation loop
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);

      const delta = clock.getDelta();
      if (mixer) mixer.update(delta);

      // Gentle floating animation for placeholder
      if (nurseModel) {
        nurseModel.position.y = 0.05 * Math.sin(Date.now() * 0.001);
      }

      renderer.render(scene, camera);
    }
    animate();

    // Hide placeholder
    const placeholder = viewport.querySelector('.viewport-placeholder');
    if (placeholder) placeholder.style.display = 'none';

    console.log('✅ Three.js viewport initialized');
  } catch (err) {
    console.warn('⚠️ Three.js initialization failed:', err);
  }
}

/**
 * Create a simple placeholder nurse figure using primitives
 */
function createPlaceholderNurse(THREE) {
  const group = new THREE.Group();

  // Body (capsule-like)
  const bodyGeo = new THREE.CapsuleGeometry(0.25, 0.6, 8, 16);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x6C63FF,
    roughness: 0.5,
    metalness: 0.2,
    transparent: true,
    opacity: 0.8,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.8;
  body.castShadow = true;
  group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.18, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x8B83FF,
    roughness: 0.4,
    metalness: 0.1,
  });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.38;
  head.castShadow = true;
  group.add(head);

  // Cross symbol (nurse hat)
  const crossMat = new THREE.MeshStandardMaterial({
    color: 0x00D4AA,
    emissive: 0x00D4AA,
    emissiveIntensity: 0.5,
  });

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.04), crossMat);
  crossH.position.set(0, 1.58, 0.02);
  group.add(crossH);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.04), crossMat);
  crossV.position.set(0, 1.58, 0.02);
  group.add(crossV);

  scene.add(group);
  nurseModel = group;
}

/**
 * Try to load a GLTF nurse model
 */
async function tryLoadModel(THREE) {
  try {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();

    loader.load(
      '/assets/models/nurse.glb',
      (gltf) => {
        // Remove placeholder
        if (nurseModel) {
          scene.remove(nurseModel);
        }

        nurseModel = gltf.scene;
        nurseModel.scale.set(1, 1, 1);
        nurseModel.position.set(0, 0, 0);

        nurseModel.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        scene.add(nurseModel);

        // Setup animations if present
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(nurseModel);
          const idleAction = mixer.clipAction(gltf.animations[0]);
          idleAction.play();
        }

        console.log('✅ Nurse GLTF model loaded');
      },
      undefined,
      (err) => {
        // Model not found — keep placeholder, this is expected
        console.log('ℹ️ No custom nurse model found, using placeholder');
      }
    );
  } catch {
    // GLTFLoader not available
  }
}

/**
 * Setup chat panel interactions
 */
function setupChat() {
  const input = document.getElementById('nurse-input');
  const sendBtn = document.getElementById('nurse-send-btn');
  const messagesContainer = document.getElementById('nurse-messages');
  const chips = document.querySelectorAll('#symptom-chips .chip');

  const sendMessage = () => {
    const text = input?.value?.trim();
    if (!text) return;

    addMessage('user', text);
    input.value = '';

    // Simulate AI response
    setTimeout(() => {
      const response = generateNurseResponse(text);
      addMessage('nurse', response);
    }, 800 + Math.random() * 1200);
  };

  if (sendBtn) sendBtn.addEventListener('click', sendMessage);

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  // Symptom chip clicks
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      if (input) {
        input.value = `I'm experiencing ${chip.dataset.symptom}`;
        input.focus();
      }
    });
  });
}

/**
 * Add a message to the chat
 * @param {'user'|'nurse'} role
 * @param {string} content
 */
function addMessage(role, content) {
  const container = document.getElementById('nurse-messages');
  if (!container) return;

  const msgEl = document.createElement('div');
  msgEl.className = `chat-message ${role === 'user' ? 'user-msg' : 'nurse-msg'}`;

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  msgEl.innerHTML = `
    <div class="msg-avatar">${role === 'user' ? '👤' : '🩺'}</div>
    <div class="msg-content">
      <p>${escapeHtml(content)}</p>
      <span class="msg-time">${now}</span>
    </div>
  `;

  container.appendChild(msgEl);
  container.scrollTop = container.scrollHeight;

  // Store in history
  conversationHistory.push({ role, content, timestamp: new Date().toISOString() });

  // Save to Supabase if configured
  saveMessage(role, content);
}

/**
 * Generate a demo nurse response (placeholder for AI integration)
 * @param {string} userMessage
 * @returns {string}
 */
function generateNurseResponse(userMessage) {
  const lower = userMessage.toLowerCase();

  // Simple keyword-based responses (placeholder for actual AI)
  const responses = {
    headache: "I understand you're experiencing a headache. Can you describe the pain? Is it throbbing, sharp, or dull? Also, how long have you had it, and have you taken any medication?",
    fever: "Fever can indicate your body is fighting an infection. What's your current temperature? Are you also experiencing chills, body aches, or any other symptoms?",
    cough: "Let me help you with that cough. Is it a dry cough or productive (with mucus)? How long have you had it? Any difficulty breathing or chest tightness?",
    fatigue: "Chronic fatigue can have many causes. Are you getting enough sleep? Have you noticed any changes in appetite, weight, or mood recently?",
    pain: "I'd like to help assess your pain. On a scale of 1-10, how severe is it? Where exactly is the pain located, and when did it start?",
    breathing: "Difficulty breathing requires careful attention. Is it constant or comes and goes? Please seek immediate medical help if it's severe. Are you experiencing chest pain as well?",
    stomach: "Stomach issues can range from mild to serious. Are you experiencing nausea, vomiting, diarrhea, or cramping? When did the symptoms start?",
    skin: "For skin concerns, our multimodal diagnostics feature can help. Would you like to use the Live Feed to capture an image for analysis?",
  };

  for (const [keyword, response] of Object.entries(responses)) {
    if (lower.includes(keyword)) return response;
  }

  return "Thank you for sharing that. Could you provide more details about your symptoms? For example:\n\n• When did they start?\n• How severe are they (1-10)?\n• Any other related symptoms?\n\nThis will help me provide better guidance. Remember, for emergencies, please call your local emergency services.";
}

/**
 * Save a chat message to Supabase
 */
async function saveMessage(role, content) {
  if (!isSupabaseReady()) return;
  const user = getCurrentUser();
  if (!user) return;

  try {
    await insertIntoTable('nurse_conversations', {
      user_id: user.id,
      session_id: sessionId,
      role: role === 'user' ? 'user' : 'nurse',
      content,
    });
  } catch (err) {
    // Silent fail for chat persistence
  }
}

/**
 * Escape HTML to prevent XSS in chat messages
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export default { init };

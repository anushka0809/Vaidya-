/* ============================================
   VAIDYA — Authentication Module
   ============================================ */

import { getSupabase, isSupabaseReady } from './supabase.js';

/** @type {import('@supabase/supabase-js').User | null} */
let currentUser = null;

/**
 * Initialize auth UI event listeners
 */
export function initAuth() {
  // Auth trigger button
  const authTrigger = document.getElementById('auth-trigger');
  const heroGetStarted = document.getElementById('hero-get-started');
  const authModal = document.getElementById('auth-modal');
  const authBackdrop = document.getElementById('auth-modal-backdrop');
  const authClose = document.getElementById('auth-modal-close');
  const logoutBtn = document.getElementById('logout-btn');

  // Open modal
  const openModal = () => {
    if (authModal) authModal.style.display = 'flex';
  };

  if (authTrigger) authTrigger.addEventListener('click', openModal);
  if (heroGetStarted) heroGetStarted.addEventListener('click', openModal);

  // Close modal
  const closeModal = () => {
    if (authModal) authModal.style.display = 'none';
  };

  if (authBackdrop) authBackdrop.addEventListener('click', closeModal);
  if (authClose) authClose.addEventListener('click', closeModal);

  // Tab switching
  const tabs = document.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      if (tab.dataset.tab === 'login') {
        if (loginForm) loginForm.style.display = 'flex';
        if (registerForm) registerForm.style.display = 'none';
      } else {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'flex';
      }
    });
  });

  // Login form submit
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      const errorEl = document.getElementById('login-error');

      try {
        await login(email, password);
        closeModal();
      } catch (err) {
        if (errorEl) errorEl.textContent = err.message;
      }
    });
  }

  // Register form submit
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('register-name').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const errorEl = document.getElementById('register-error');

      try {
        await register(email, password, name);
        closeModal();
      } catch (err) {
        if (errorEl) errorEl.textContent = err.message;
      }
    });
  }

  // Google login
  const googleBtn = document.getElementById('google-login-btn');
  if (googleBtn) {
    googleBtn.addEventListener('click', loginWithGoogle);
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/**
 * Check for existing session on load
 */
export async function checkSession() {
  if (!isSupabaseReady()) {
    console.log('ℹ️ Auth: Supabase not configured, running in demo mode');
    return null;
  }

  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setCurrentUser(session.user);
      return session.user;
    }
  } catch (err) {
    console.warn('⚠️ Session check failed:', err.message);
  }

  return null;
}

/**
 * Login with email and password
 * @param {string} email
 * @param {string} password
 */
async function login(email, password) {
  const supabase = getSupabase();
  if (!supabase) {
    // Demo mode — simulate login
    setCurrentUser({ id: 'demo', email, user_metadata: { display_name: email.split('@')[0] } });
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  setCurrentUser(data.user);
}

/**
 * Register with email, password, and display name
 * @param {string} email
 * @param {string} password
 * @param {string} displayName
 */
async function register(email, password, displayName) {
  const supabase = getSupabase();
  if (!supabase) {
    setCurrentUser({ id: 'demo', email, user_metadata: { display_name: displayName } });
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
    },
  });
  if (error) throw error;
  setCurrentUser(data.user);
}

/**
 * Login with Google OAuth
 */
async function loginWithGoogle() {
  const supabase = getSupabase();
  if (!supabase) {
    console.warn('⚠️ Google login requires Supabase configuration');
    return;
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) console.error('Google login error:', error);
}

/**
 * Logout current user
 */
async function logout() {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }

  currentUser = null;
  updateAuthUI(null);
  console.log('👋 Logged out');
}

/**
 * Set current user and update UI
 * @param {object} user
 */
function setCurrentUser(user) {
  currentUser = user;
  updateAuthUI(user);
  console.log('👤 Authenticated:', user?.email);
}

/**
 * Update UI elements based on auth state
 * @param {object|null} user
 */
function updateAuthUI(user) {
  const authTrigger = document.getElementById('auth-trigger');
  const userMenu = document.getElementById('user-menu');
  const userAvatar = document.getElementById('user-avatar');

  if (user) {
    if (authTrigger) authTrigger.style.display = 'none';
    if (userMenu) userMenu.style.display = 'flex';
    if (userAvatar) {
      const name = user.user_metadata?.display_name || user.email || 'U';
      userAvatar.textContent = name.charAt(0).toUpperCase();
    }
  } else {
    if (authTrigger) authTrigger.style.display = 'inline-flex';
    if (userMenu) userMenu.style.display = 'none';
  }
}

/**
 * Get the current authenticated user
 * @returns {object|null}
 */
export function getCurrentUser() {
  return currentUser;
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
  return currentUser !== null;
}

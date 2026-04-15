/* ============================================
   VAIDYA — Authentication Module
   ============================================ */

import { getSupabase, isSupabaseReady } from './supabase.js';
import type { VaidyaUser } from '../types/index.js';

let currentUser: VaidyaUser | null = null;

/**
 * Initialize auth UI event listeners
 */
export function initAuth(): void {
  const authTrigger = document.getElementById('auth-trigger') as HTMLButtonElement | null;
  const heroGetStarted = document.getElementById('hero-get-started') as HTMLButtonElement | null;
  const authModal = document.getElementById('auth-modal') as HTMLDivElement | null;
  const authBackdrop = document.getElementById('auth-modal-backdrop') as HTMLDivElement | null;
  const authClose = document.getElementById('auth-modal-close') as HTMLButtonElement | null;
  const logoutBtn = document.getElementById('logout-btn') as HTMLButtonElement | null;

  const openModal = (): void => {
    if (authModal) authModal.style.display = 'flex';
  };

  if (authTrigger) authTrigger.addEventListener('click', openModal);
  if (heroGetStarted) heroGetStarted.addEventListener('click', openModal);

  const closeModal = (): void => {
    if (authModal) authModal.style.display = 'none';
  };

  if (authBackdrop) authBackdrop.addEventListener('click', closeModal);
  if (authClose) authClose.addEventListener('click', closeModal);

  // Tab switching
  const tabs = document.querySelectorAll<HTMLButtonElement>('.auth-tab');
  const loginForm = document.getElementById('login-form') as HTMLFormElement | null;
  const registerForm = document.getElementById('register-form') as HTMLFormElement | null;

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
    loginForm.addEventListener('submit', async (e: Event) => {
      e.preventDefault();
      const email = (document.getElementById('login-email') as HTMLInputElement).value;
      const password = (document.getElementById('login-password') as HTMLInputElement).value;
      const errorEl = document.getElementById('login-error');

      try {
        await login(email, password);
        closeModal();
      } catch (err) {
        if (errorEl) errorEl.textContent = (err as Error).message;
      }
    });
  }

  // Register form submit
  if (registerForm) {
    registerForm.addEventListener('submit', async (e: Event) => {
      e.preventDefault();
      const name = (document.getElementById('register-name') as HTMLInputElement).value;
      const email = (document.getElementById('register-email') as HTMLInputElement).value;
      const password = (document.getElementById('register-password') as HTMLInputElement).value;
      const errorEl = document.getElementById('register-error');

      try {
        await register(email, password, name);
        closeModal();
      } catch (err) {
        if (errorEl) errorEl.textContent = (err as Error).message;
      }
    });
  }

  // Google login
  const googleBtn = document.getElementById('google-login-btn') as HTMLButtonElement | null;
  if (googleBtn) {
    googleBtn.addEventListener('click', loginWithGoogle);
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  // Escape key closes modal
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeModal();
  });
}

/**
 * Check for existing session on load
 */
export async function checkSession(): Promise<VaidyaUser | null> {
  if (!isSupabaseReady()) {
    console.log('ℹ️ Auth: Supabase not configured, running in demo mode');
    return null;
  }

  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const user: VaidyaUser = {
        id: session.user.id,
        email: session.user.email || '',
        user_metadata: session.user.user_metadata as VaidyaUser['user_metadata'],
      };
      setCurrentUser(user);
      return user;
    }
  } catch (err) {
    console.warn('⚠️ Session check failed:', (err as Error).message);
  }

  return null;
}

async function login(email: string, password: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) {
    setCurrentUser({ id: 'demo', email, user_metadata: { display_name: email.split('@')[0] } });
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (data.user) {
    setCurrentUser({
      id: data.user.id,
      email: data.user.email || '',
      user_metadata: data.user.user_metadata as VaidyaUser['user_metadata'],
    });
  }
}

async function register(email: string, password: string, displayName: string): Promise<void> {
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
  if (data.user) {
    setCurrentUser({
      id: data.user.id,
      email: data.user.email || '',
      user_metadata: data.user.user_metadata as VaidyaUser['user_metadata'],
    });
  }
}

async function loginWithGoogle(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) {
    console.warn('⚠️ Google login requires Supabase configuration');
    return;
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) console.error('Google login error:', error);
}

async function logout(): Promise<void> {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }

  currentUser = null;
  updateAuthUI(null);
  console.log('👋 Logged out');
}

function setCurrentUser(user: VaidyaUser): void {
  currentUser = user;
  updateAuthUI(user);
  console.log('👤 Authenticated:', user.email);
}

function updateAuthUI(user: VaidyaUser | null): void {
  const authTrigger = document.getElementById('auth-trigger') as HTMLElement | null;
  const userMenu = document.getElementById('user-menu') as HTMLElement | null;
  const userAvatar = document.getElementById('user-avatar') as HTMLElement | null;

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

export function getCurrentUser(): VaidyaUser | null {
  return currentUser;
}

export function isAuthenticated(): boolean {
  return currentUser !== null;
}

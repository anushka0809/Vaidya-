/* ============================================
   VAIDYA — Main Application Entry Point
   ============================================ */

import { Router } from './router.js';
import { initAuth, checkSession } from './auth.js';
import { initIntro } from './intro.js';

class VaidyaApp {
  constructor() {
    this.router = null;
    this.currentPage = null;
    this.moduleCache = {};
  }

  async init() {
    console.log('🏥 Vaidya Platform — Initializing...');

    // Initialize router
    this.router = new Router(this);

    // Initialize auth
    initAuth();

    // Check existing session
    await checkSession();

    // Setup navbar
    this.setupNavbar();

    // Setup mobile menu
    this.setupMobileMenu();

    // Start with intro or home
    const hasSeenIntro = sessionStorage.getItem('vaidya_intro_seen');
    if (!hasSeenIntro) {
      this.showIntro();
    } else {
      this.router.navigate(window.location.hash || '#home');
    }

    // Hide loader
    setTimeout(() => {
      const loader = document.getElementById('app-loader');
      if (loader) loader.classList.add('hidden');
    }, 1200);

    console.log('✅ Vaidya Platform — Ready');
  }

  showIntro() {
    const introSection = document.getElementById('intro-section');
    const navbar = document.getElementById('main-navbar');
    
    if (introSection) {
      introSection.style.display = 'block';
      navbar.style.display = 'none';
      initIntro(() => {
        introSection.style.display = 'none';
        navbar.style.display = 'block';
        sessionStorage.setItem('vaidya_intro_seen', 'true');
        this.router.navigate('#home');
      });
    } else {
      navbar.style.display = 'block';
      this.router.navigate('#home');
    }
  }

  setupNavbar() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        // Update active state
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  setupMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    if (toggle && navLinks) {
      toggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });

      // Close on link click
      navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
        });
      });
    }
  }

  /**
   * Lazy-load a page module
   * @param {string} page - Page identifier (heatmap, nurse, livefeed, vapi)
   */
  async loadPageModule(page) {
    if (this.moduleCache[page]) {
      return this.moduleCache[page];
    }

    try {
      let module;
      switch (page) {
        case 'heatmap':
          module = await import('./heatmap.js');
          break;
        case 'nurse':
          module = await import('./nurse.js');
          break;
        case 'livefeed':
          module = await import('./livefeed.js');
          break;
        case 'vapi':
          module = await import('./vapi.js');
          break;
        default:
          return null;
      }

      if (module && module.init) {
        this.moduleCache[page] = module;
        module.init();
      }
      return module;
    } catch (err) {
      console.warn(`⚠️ Failed to load module: ${page}`, err);
      return null;
    }
  }

  /**
   * Show a specific page section, hide others
   * @param {string} pageId - Target page ID
   */
  showPage(pageId) {
    // Hide all page sections
    document.querySelectorAll('.page-section').forEach(section => {
      section.style.display = 'none';
    });

    // Show target page
    const target = document.getElementById(`page-${pageId}`);
    if (target) {
      target.style.display = 'block';
      target.classList.add('animate-fade-in');

      // Ensure navbar is visible on all pages except intro
      const navbar = document.getElementById('main-navbar');
      if (navbar) navbar.style.display = 'block';

      // Update active nav link
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.page === pageId);
      });
    }

    this.currentPage = pageId;
  }
}

// --- Boot ---
const app = new VaidyaApp();

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});

export default app;

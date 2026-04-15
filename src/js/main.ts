/* ============================================
   VAIDYA — Main Application Entry Point
   ============================================ */

import { Router } from './router.js';
import { initAuth, checkSession } from './auth.js';
import { initIntro } from './intro.js';
import type { PageId, PageModule } from '../types/index.js';

class VaidyaApp {
  private router: Router | null = null;
  private currentPage: PageId | null = null;
  private moduleCache: Partial<Record<PageId, PageModule>> = {};

  async init(): Promise<void> {
    console.log('🏥 Vaidya Platform — Initializing...');

    this.router = new Router(this);
    initAuth();
    await checkSession();
    this.setupNavbar();
    this.setupMobileMenu();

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

  private showIntro(): void {
    const introSection = document.getElementById('intro-section');
    const navbar = document.getElementById('main-navbar');

    if (introSection) {
      introSection.style.display = 'block';
      if (navbar) navbar.style.display = 'none';
      initIntro(() => {
        introSection.style.display = 'none';
        if (navbar) navbar.style.display = 'block';
        sessionStorage.setItem('vaidya_intro_seen', 'true');
        this.router?.navigate('#home');
      });
    } else {
      if (navbar) navbar.style.display = 'block';
      this.router?.navigate('#home');
    }
  }

  private setupNavbar(): void {
    const links = document.querySelectorAll<HTMLAnchorElement>('.nav-link');
    links.forEach(link => {
      link.addEventListener('click', () => {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  private setupMobileMenu(): void {
    const toggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (toggle && navLinks) {
      toggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });

      navLinks.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
        });
      });
    }
  }

  /**
   * Lazy-load a page module
   */
  async loadPageModule(page: PageId): Promise<PageModule | null> {
    if (this.moduleCache[page]) {
      return this.moduleCache[page]!;
    }

    try {
      let module: PageModule | null = null;

      switch (page) {
        case 'heatmap':
          module = await import('./heatmap.js') as PageModule;
          break;
        case 'nurse':
          module = await import('./nurse.js') as PageModule;
          break;
        case 'livefeed':
          module = await import('./livefeed.js') as PageModule;
          break;
        case 'vapi':
          module = await import('./vapi.js') as PageModule;
          break;
        default:
          return null;
      }

      if (module?.init) {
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
   */
  showPage(pageId: PageId): void {
    document.querySelectorAll<HTMLElement>('.page-section').forEach(section => {
      section.style.display = 'none';
    });

    const target = document.getElementById(`page-${pageId}`);
    if (target) {
      target.style.display = 'block';
      target.classList.add('animate-fade-in');

      const navbar = document.getElementById('main-navbar');
      if (navbar) navbar.style.display = 'block';

      document.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach(link => {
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

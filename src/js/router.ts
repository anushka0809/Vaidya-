/* ============================================
   VAIDYA — SPA Hash Router
   ============================================ */

import type { PageId, RouteMap } from '../types/index.js';

interface VaidyaApp {
  showPage: (pageId: PageId) => void;
  loadPageModule: (page: PageId) => Promise<unknown>;
}

/**
 * Simple hash-based router for SPA navigation.
 * Maps hash routes to page sections and lazy-loads feature modules.
 */
export class Router {
  private app: VaidyaApp;
  private routes: RouteMap;

  constructor(app: VaidyaApp) {
    this.app = app;
    this.routes = {
      '#home': 'home',
      '#heatmap': 'heatmap',
      '#nurse': 'nurse',
      '#livefeed': 'livefeed',
      '#vapi': 'vapi',
    };

    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('popstate', () => this.handleRoute());
  }

  /**
   * Navigate to a hash route
   */
  navigate(hash: string): void {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      this.handleRoute();
    }
  }

  /**
   * Handle current hash route
   */
  async handleRoute(): Promise<void> {
    const hash = window.location.hash || '#home';
    const pageId: PageId = this.routes[hash] || 'home';

    this.app.showPage(pageId);

    if (pageId !== 'home') {
      await this.app.loadPageModule(pageId);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    console.log(`📍 Route: ${hash} → ${pageId}`);
  }

  /**
   * Get current route
   */
  getCurrentRoute(): PageId {
    const hash = window.location.hash || '#home';
    return this.routes[hash] || 'home';
  }
}

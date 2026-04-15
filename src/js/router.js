/* ============================================
   VAIDYA — SPA Hash Router
   ============================================ */

/**
 * Simple hash-based router for SPA navigation.
 * Maps hash routes to page sections and lazy-loads feature modules.
 */
export class Router {
  constructor(app) {
    this.app = app;
    this.routes = {
      '#home': 'home',
      '#heatmap': 'heatmap',
      '#nurse': 'nurse',
      '#livefeed': 'livefeed',
      '#vapi': 'vapi',
    };

    // Listen for hash changes
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('popstate', () => this.handleRoute());
  }

  /**
   * Navigate to a hash route
   * @param {string} hash - Target route hash (e.g., '#home')
   */
  navigate(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      this.handleRoute();
    }
  }

  /**
   * Handle current hash route
   */
  async handleRoute() {
    const hash = window.location.hash || '#home';
    const pageId = this.routes[hash] || 'home';

    // Show the page section
    this.app.showPage(pageId);

    // Lazy-load the feature module if it's a subpage
    if (pageId !== 'home') {
      await this.app.loadPageModule(pageId);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    console.log(`📍 Route: ${hash} → ${pageId}`);
  }

  /**
   * Get current route
   * @returns {string} Current page ID
   */
  getCurrentRoute() {
    const hash = window.location.hash || '#home';
    return this.routes[hash] || 'home';
  }
}

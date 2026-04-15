/* ============================================
   VAIDYA — Reusable Navbar Component
   ============================================ */

/**
 * Dynamic navbar component with scroll effects and active state tracking
 */
export class Navbar {
  constructor() {
    this.navbar = document.getElementById('main-navbar');
    this.lastScrollY = 0;
    this.scrollThreshold = 50;
    this.isHidden = false;
  }

  /**
   * Initialize navbar behaviors
   */
  init() {
    this.setupScrollEffect();
    this.setupActiveTracking();
    this.setupSearch();
  }

  /**
   * Hide/show navbar on scroll direction
   */
  setupScrollEffect() {
    if (!this.navbar) return;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;

      // Add background blur after scrolling past threshold
      if (currentScrollY > this.scrollThreshold) {
        this.navbar.classList.add('navbar-scrolled');
      } else {
        this.navbar.classList.remove('navbar-scrolled');
      }

      // Hide on scroll down, show on scroll up
      if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
        if (!this.isHidden) {
          this.navbar.style.transform = 'translateY(-100%)';
          this.isHidden = true;
        }
      } else {
        if (this.isHidden) {
          this.navbar.style.transform = 'translateY(0)';
          this.isHidden = false;
        }
      }

      this.lastScrollY = currentScrollY;
    }, { passive: true });
  }

  /**
   * Track and highlight active navigation link
   */
  setupActiveTracking() {
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash || '#home';
      const links = document.querySelectorAll('.nav-link');

      links.forEach(link => {
        const isActive = link.getAttribute('href') === hash;
        link.classList.toggle('active', isActive);

        // Add subtle animation on activation
        if (isActive) {
          link.style.transform = 'scale(1.05)';
          setTimeout(() => {
            link.style.transform = '';
          }, 200);
        }
      });
    });
  }

  /**
   * Setup search functionality placeholder
   */
  setupSearch() {
    // Placeholder for global search functionality
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        console.log('🔍 Search triggered (placeholder)');
        // TODO: Implement command palette / search modal
      }
    });
  }

  /**
   * Show or hide the navbar
   * @param {boolean} visible
   */
  setVisible(visible) {
    if (this.navbar) {
      this.navbar.style.display = visible ? 'block' : 'none';
    }
  }
}

export default Navbar;

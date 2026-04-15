/* ============================================
   VAIDYA — Reusable Navbar Component
   ============================================ */

export class Navbar {
  private navbar: HTMLElement | null;
  private lastScrollY = 0;
  private scrollThreshold = 50;
  private isHidden = false;

  constructor() {
    this.navbar = document.getElementById('main-navbar');
  }

  init(): void {
    this.setupScrollEffect();
    this.setupActiveTracking();
    this.setupSearch();
  }

  private setupScrollEffect(): void {
    if (!this.navbar) return;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > this.scrollThreshold) {
        this.navbar!.classList.add('navbar-scrolled');
      } else {
        this.navbar!.classList.remove('navbar-scrolled');
      }

      if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
        if (!this.isHidden) {
          this.navbar!.style.transform = 'translateY(-100%)';
          this.isHidden = true;
        }
      } else {
        if (this.isHidden) {
          this.navbar!.style.transform = 'translateY(0)';
          this.isHidden = false;
        }
      }

      this.lastScrollY = currentScrollY;
    }, { passive: true });
  }

  private setupActiveTracking(): void {
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash || '#home';
      const links = document.querySelectorAll<HTMLAnchorElement>('.nav-link');

      links.forEach(link => {
        const isActive = link.getAttribute('href') === hash;
        link.classList.toggle('active', isActive);

        if (isActive) {
          link.style.transform = 'scale(1.05)';
          setTimeout(() => { link.style.transform = ''; }, 200);
        }
      });
    });
  }

  private setupSearch(): void {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        console.log('🔍 Search triggered (placeholder)');
      }
    });
  }

  setVisible(visible: boolean): void {
    if (this.navbar) {
      this.navbar.style.display = visible ? 'block' : 'none';
    }
  }
}

export default Navbar;

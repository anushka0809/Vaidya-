/* ============================================
   VAIDYA — Reusable Sidebar Component
   ============================================ */

interface SidebarOptions {
  collapsed?: boolean;
  width?: string;
  collapsedWidth?: string;
}

export class Sidebar {
  private container: HTMLElement | null;
  private isCollapsed: boolean;
  private width: string;
  private collapsedWidth: string;
  private toggleBtn: HTMLButtonElement | null = null;

  constructor(containerId: string, options: SidebarOptions = {}) {
    this.container = document.getElementById(containerId);
    this.isCollapsed = options.collapsed || false;
    this.width = options.width || '280px';
    this.collapsedWidth = options.collapsedWidth || '60px';
  }

  init(): void {
    if (!this.container) return;
    this.addToggleButton();
    this.setupResponsive();
  }

  private addToggleButton(): void {
    const toggle = document.createElement('button') as HTMLButtonElement;
    toggle.className = 'sidebar-toggle';
    toggle.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    `;
    toggle.style.cssText = `
      position: absolute; top: 12px; right: -12px; width: 24px; height: 24px;
      border-radius: 50%; background: var(--bg-elevated); border: 1px solid var(--glass-border);
      color: var(--text-secondary); display: flex; align-items: center; justify-content: center;
      cursor: pointer; z-index: 10; transition: transform 0.2s ease;
    `;

    toggle.addEventListener('click', () => this.toggle());

    this.container!.style.position = 'relative';
    this.container!.appendChild(toggle);
    this.toggleBtn = toggle;
  }

  toggle(): void {
    this.isCollapsed = !this.isCollapsed;
    if (!this.container || !this.toggleBtn) return;

    if (this.isCollapsed) {
      this.container.style.width = this.collapsedWidth;
      this.container.style.minWidth = this.collapsedWidth;
      this.container.style.overflow = 'hidden';
      this.toggleBtn.style.transform = 'rotate(180deg)';

      this.container.querySelectorAll<HTMLElement>('.sidebar-section h3, .filter-group, .heatmap-legend, .stat-cards').forEach(el => {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      });
    } else {
      this.container.style.width = this.width;
      this.container.style.minWidth = this.width;
      this.container.style.overflow = 'auto';
      this.toggleBtn.style.transform = '';

      this.container.querySelectorAll<HTMLElement>('.sidebar-section h3, .filter-group, .heatmap-legend, .stat-cards').forEach(el => {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      });
    }
  }

  private setupResponsive(): void {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    mediaQuery.addEventListener('change', (e: MediaQueryListEvent) => {
      if (e.matches && !this.isCollapsed) this.toggle();
    });
  }
}

export default Sidebar;

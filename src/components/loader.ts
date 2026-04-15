/* ============================================
   VAIDYA — Reusable Loader Component
   ============================================ */

type SkeletonType = 'text' | 'card' | 'avatar' | 'chart';
type SpinnerSize = 'sm' | 'md' | 'lg';
type ToastType = 'success' | 'error' | 'warning' | 'info';

export class Loader {
  static show(): void {
    const loader = document.getElementById('app-loader');
    if (loader) loader.classList.remove('hidden');
  }

  static hide(delay = 0): void {
    setTimeout(() => {
      const loader = document.getElementById('app-loader');
      if (loader) loader.classList.add('hidden');
    }, delay);
  }

  static createSkeleton(type: SkeletonType = 'text', count = 3): HTMLElement {
    const container = document.createElement('div');
    container.className = 'skeleton-container';
    container.style.cssText = 'display: flex; flex-direction: column; gap: 12px; width: 100%;';

    for (let i = 0; i < count; i++) {
      const item = document.createElement('div');
      item.className = `skeleton skeleton-${type}`;
      item.style.cssText = `
        background: linear-gradient(90deg, var(--bg-card) 25%, var(--bg-elevated) 50%, var(--bg-card) 75%);
        background-size: 200% 100%; animation: shimmer 1.5s ease infinite; border-radius: var(--radius-md);
      `;

      switch (type) {
        case 'text': item.style.height = '16px'; item.style.width = `${60 + Math.random() * 40}%`; break;
        case 'card': item.style.height = '120px'; item.style.width = '100%'; break;
        case 'avatar': item.style.height = '40px'; item.style.width = '40px'; item.style.borderRadius = '50%'; break;
        case 'chart': item.style.height = '200px'; item.style.width = '100%'; break;
      }
      container.appendChild(item);
    }
    return container;
  }

  static createSpinner(size: SpinnerSize = 'md', color = 'var(--clr-primary)'): HTMLElement {
    const sizes: Record<SpinnerSize, number> = { sm: 20, md: 32, lg: 48 };
    const px = sizes[size];

    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    spinner.style.cssText = `
      width: ${px}px; height: ${px}px; border: 3px solid rgba(255,255,255,0.1);
      border-top-color: ${color}; border-radius: 50%; animation: spin 0.8s linear infinite; display: inline-block;
    `;

    if (!document.getElementById('spinner-keyframes')) {
      const style = document.createElement('style');
      style.id = 'spinner-keyframes';
      style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
      document.head.appendChild(style);
    }

    return spinner;
  }

  static toast(message: string, type: ToastType = 'info', duration = 3000): void {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = `
        position: fixed; bottom: 24px; right: 24px; z-index: 10000;
        display: flex; flex-direction: column; gap: 8px;
      `;
      document.body.appendChild(container);
    }

    const colors: Record<ToastType, string> = {
      success: 'var(--clr-success)', error: 'var(--clr-danger)',
      warning: 'var(--clr-warning)', info: 'var(--clr-info)',
    };

    const icons: Record<ToastType, string> = {
      success: '✓', error: '✕', warning: '⚠', info: 'ℹ',
    };

    const toast = document.createElement('div');
    toast.style.cssText = `
      display: flex; align-items: center; gap: 10px; padding: 12px 20px;
      background: var(--bg-surface); border: 1px solid var(--glass-border);
      border-left: 3px solid ${colors[type]}; border-radius: var(--radius-md);
      color: var(--text-primary); font-size: 14px; font-family: var(--font-family);
      box-shadow: var(--shadow-lg); animation: fadeInUp 0.3s ease; max-width: 400px;
    `;

    toast.innerHTML = `
      <span style="color: ${colors[type]}; font-size: 16px; font-weight: bold;">${icons[type]}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'fadeIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
}

export default Loader;

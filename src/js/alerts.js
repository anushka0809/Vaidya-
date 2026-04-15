/* ============================================
   VAIDYA — Notification & Alert System
   ============================================ */

/**
 * Health alert notification system
 * Handles real-time health alerts, push notifications, and in-app alerts
 */
export class AlertSystem {
  constructor() {
    this.alerts = [];
    this.listeners = [];
    this.container = null;
    this.init();
  }

  init() {
    this.createContainer();
  }

  /**
   * Create the alerts container in the DOM
   */
  createContainer() {
    if (document.getElementById('alerts-container')) {
      this.container = document.getElementById('alerts-container');
      return;
    }

    this.container = document.createElement('div');
    this.container.id = 'alerts-container';
    this.container.style.cssText = `
      position: fixed;
      top: 80px;
      right: 24px;
      z-index: 9000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 400px;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  }

  /**
   * Push a health alert
   * @param {object} alert - Alert configuration
   * @param {string} alert.title - Alert title
   * @param {string} alert.message - Alert message
   * @param {'info'|'warning'|'critical'|'success'} alert.type - Alert type
   * @param {number} alert.duration - Auto-dismiss duration (ms), 0 for persistent
   * @param {string} alert.action - Optional action button text
   * @param {Function} alert.onAction - Optional action callback
   */
  push(alert) {
    const id = crypto.randomUUID();
    const entry = { id, ...alert, timestamp: new Date() };
    this.alerts.push(entry);
    this.render(entry);
    this.notifyListeners(entry);

    if (alert.duration !== 0) {
      setTimeout(() => this.dismiss(id), alert.duration || 5000);
    }

    return id;
  }

  /**
   * Render an alert in the DOM
   */
  render(alert) {
    const typeConfig = {
      info: { color: '#3b82f6', icon: 'ℹ️', bg: 'rgba(59,130,246,0.1)' },
      warning: { color: '#f59e0b', icon: '⚠️', bg: 'rgba(245,158,11,0.1)' },
      critical: { color: '#ef4444', icon: '🚨', bg: 'rgba(239,68,68,0.1)' },
      success: { color: '#10b981', icon: '✅', bg: 'rgba(16,185,129,0.1)' },
    };

    const config = typeConfig[alert.type] || typeConfig.info;

    const el = document.createElement('div');
    el.id = `alert-${alert.id}`;
    el.style.cssText = `
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 18px;
      background: var(--bg-surface, #111827);
      border: 1px solid var(--glass-border, rgba(255,255,255,0.08));
      border-left: 3px solid ${config.color};
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      backdrop-filter: blur(16px);
      animation: fadeInUp 0.3s ease;
      pointer-events: auto;
      font-family: 'Inter', sans-serif;
    `;

    let actionsHtml = '';
    if (alert.action) {
      actionsHtml = `<button onclick="this.closest('[id^=alert]').remove()" style="
        margin-top: 8px;
        padding: 4px 12px;
        background: ${config.bg};
        border: 1px solid ${config.color}40;
        border-radius: 6px;
        color: ${config.color};
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      ">${alert.action}</button>`;
    }

    el.innerHTML = `
      <span style="font-size: 20px; flex-shrink: 0; margin-top: 2px;">${config.icon}</span>
      <div style="flex: 1; min-width: 0;">
        <div style="font-weight: 600; font-size: 13px; color: #e2e8f0; margin-bottom: 2px;">${alert.title}</div>
        <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">${alert.message}</div>
        ${actionsHtml}
      </div>
      <button onclick="this.parentElement.remove()" style="
        background: none;
        border: none;
        color: #64748b;
        cursor: pointer;
        font-size: 16px;
        padding: 0;
        flex-shrink: 0;
      ">×</button>
    `;

    this.container.appendChild(el);
  }

  /**
   * Dismiss an alert by ID
   */
  dismiss(id) {
    const el = document.getElementById(`alert-${id}`);
    if (el) {
      el.style.animation = 'fadeIn 0.3s ease reverse';
      setTimeout(() => el.remove(), 300);
    }
    this.alerts = this.alerts.filter(a => a.id !== id);
  }

  /**
   * Subscribe to new alerts
   * @param {Function} callback
   */
  onAlert(callback) {
    this.listeners.push(callback);
  }

  /**
   * Notify subscribers
   */
  notifyListeners(alert) {
    this.listeners.forEach(cb => cb(alert));
  }

  /**
   * Convenience: Push a health region alert
   * @param {string} region - Region name
   * @param {string} disease - Disease type  
   * @param {'low'|'medium'|'high'|'critical'} severity
   */
  healthAlert(region, disease, severity) {
    const typeMap = { low: 'info', medium: 'warning', high: 'warning', critical: 'critical' };
    this.push({
      title: `Health Alert: ${region}`,
      message: `${severity.toUpperCase()} severity ${disease} outbreak reported in ${region}. Stay informed and take precautions.`,
      type: typeMap[severity] || 'info',
      action: 'View on Heatmap',
      duration: 8000,
    });
  }
}

/** Singleton alert system instance */
export const alertSystem = new AlertSystem();
export default AlertSystem;

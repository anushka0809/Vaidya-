/* ============================================
   VAIDYA — Notification & Alert System
   ============================================ */

import type { AlertType, AlertConfig, AlertEntry } from '../types/index.js';

interface AlertTypeConfig {
  color: string;
  icon: string;
  bg: string;
}

const TYPE_CONFIG: Record<AlertType, AlertTypeConfig> = {
  info: { color: '#3b82f6', icon: 'ℹ️', bg: 'rgba(59,130,246,0.1)' },
  warning: { color: '#f59e0b', icon: '⚠️', bg: 'rgba(245,158,11,0.1)' },
  critical: { color: '#ef4444', icon: '🚨', bg: 'rgba(239,68,68,0.1)' },
  success: { color: '#10b981', icon: '✅', bg: 'rgba(16,185,129,0.1)' },
};

export class AlertSystem {
  private alerts: AlertEntry[] = [];
  private listeners: Array<(alert: AlertEntry) => void> = [];
  private container: HTMLElement | null = null;

  constructor() {
    this.createContainer();
  }

  private createContainer(): void {
    if (document.getElementById('alerts-container')) {
      this.container = document.getElementById('alerts-container');
      return;
    }

    this.container = document.createElement('div');
    this.container.id = 'alerts-container';
    this.container.style.cssText = `
      position: fixed; top: 80px; right: 24px; z-index: 9000;
      display: flex; flex-direction: column; gap: 10px;
      max-width: 400px; pointer-events: none;
    `;
    document.body.appendChild(this.container);
  }

  push(alert: AlertConfig): string {
    const id = crypto.randomUUID();
    const entry: AlertEntry = { id, ...alert, timestamp: new Date() };
    this.alerts.push(entry);
    this.render(entry);
    this.listeners.forEach(cb => cb(entry));

    if (alert.duration !== 0) {
      setTimeout(() => this.dismiss(id), alert.duration || 5000);
    }

    return id;
  }

  private render(alert: AlertEntry): void {
    const config = TYPE_CONFIG[alert.type] || TYPE_CONFIG.info;

    const el = document.createElement('div');
    el.id = `alert-${alert.id}`;
    el.style.cssText = `
      display: flex; align-items: flex-start; gap: 12px;
      padding: 14px 18px; background: var(--bg-surface, #111827);
      border: 1px solid var(--glass-border, rgba(255,255,255,0.08));
      border-left: 3px solid ${config.color}; border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4); backdrop-filter: blur(16px);
      animation: fadeInUp 0.3s ease; pointer-events: auto; font-family: 'Inter', sans-serif;
    `;

    const actionsHtml = alert.action
      ? `<button onclick="this.closest('[id^=alert]').remove()" style="
          margin-top: 8px; padding: 4px 12px; background: ${config.bg};
          border: 1px solid ${config.color}40; border-radius: 6px;
          color: ${config.color}; font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit;
        ">${alert.action}</button>`
      : '';

    el.innerHTML = `
      <span style="font-size: 20px; flex-shrink: 0; margin-top: 2px;">${config.icon}</span>
      <div style="flex: 1; min-width: 0;">
        <div style="font-weight: 600; font-size: 13px; color: #e2e8f0; margin-bottom: 2px;">${alert.title}</div>
        <div style="font-size: 12px; color: #94a3b8; line-height: 1.5;">${alert.message}</div>
        ${actionsHtml}
      </div>
      <button onclick="this.parentElement.remove()" style="
        background: none; border: none; color: #64748b; cursor: pointer; font-size: 16px; padding: 0; flex-shrink: 0;
      ">×</button>
    `;

    this.container?.appendChild(el);
  }

  dismiss(id: string): void {
    const el = document.getElementById(`alert-${id}`);
    if (el) {
      el.style.animation = 'fadeIn 0.3s ease reverse';
      setTimeout(() => el.remove(), 300);
    }
    this.alerts = this.alerts.filter(a => a.id !== id);
  }

  onAlert(callback: (alert: AlertEntry) => void): void {
    this.listeners.push(callback);
  }

  healthAlert(region: string, disease: string, severity: 'low' | 'medium' | 'high' | 'critical'): void {
    const typeMap: Record<string, AlertType> = { low: 'info', medium: 'warning', high: 'warning', critical: 'critical' };
    this.push({
      title: `Health Alert: ${region}`,
      message: `${severity.toUpperCase()} severity ${disease} outbreak reported in ${region}. Stay informed and take precautions.`,
      type: typeMap[severity] || 'info',
      action: 'View on Heatmap',
      duration: 8000,
    });
  }
}

export const alertSystem = new AlertSystem();
export default AlertSystem;

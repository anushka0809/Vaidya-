/* ============================================
   VAIDYA — Feature Configuration & Utilities
   ============================================ */

import type { APIResponse } from '../types/index.js';

/** Feature flags */
export const FEATURES = {
  HEATMAP: import.meta.env.VITE_ENABLE_HEATMAP !== 'false',
  NURSE: import.meta.env.VITE_ENABLE_NURSE !== 'false',
  LIVEFEED: import.meta.env.VITE_ENABLE_LIVEFEED !== 'false',
  VAPI: import.meta.env.VITE_ENABLE_VAPI !== 'false',
} as const;

/** App-wide configuration constants */
export const CONFIG = {
  APP_NAME: 'Vaidya',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'AI-Powered Healthcare Platform',
  API_BASE_URL: import.meta.env.VITE_API_URL || '/api',
  HEATMAP_CENTER: [20.5937, 78.9629] as [number, number],
  HEATMAP_ZOOM: 5,
  HEATMAP_MAX_POINTS: 500,
  NURSE_MAX_HISTORY: 100,
  NURSE_SESSION_TIMEOUT: 30 * 60 * 1000,
  FEED_PAGE_SIZE: 20,
  FEED_MAX_IMAGE_SIZE: 5 * 1024 * 1024,
  FEED_SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp'] as string[],
  VAPI_MAX_CALL_DURATION: 15 * 60 * 1000,
} as const;

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay = 300): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(fn: T, limit = 100): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

export function timeAgo(date: string | Date): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

  const intervals: Array<{ label: string; seconds: number }> = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
}

export function generateSessionId(): string {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function safeJSON<T = unknown>(str: string, fallback: T | null = null): T | null {
  try { return JSON.parse(str) as T; }
  catch { return fallback; }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target } as Record<string, unknown>;
  for (const key of Object.keys(source)) {
    const sourceVal = source[key as keyof typeof source];
    if (sourceVal && typeof sourceVal === 'object' && !Array.isArray(sourceVal)) {
      result[key] = deepMerge(
        (result[key] as Record<string, unknown>) || {},
        sourceVal as Record<string, unknown>
      );
    } else {
      result[key] = sourceVal;
    }
  }
  return result as T;
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<APIResponse<T>> {
  const url = `${CONFIG.API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('sb-access-token');

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: { ...defaultHeaders, ...(options.headers as Record<string, string>) },
    });

    const data = await response.json();
    if (!response.ok) {
      return { data: null, error: (data as { error?: string }).error || `HTTP ${response.status}` };
    }
    return { data: data as T, error: null };
  } catch (err) {
    return { data: null, error: (err as Error).message };
  }
}

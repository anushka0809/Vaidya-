/* ============================================
   VAIDYA — Feature Configuration & Utilities
   ============================================ */

/**
 * Feature flags — toggle features on/off via environment variables
 */
export const FEATURES = {
  HEATMAP: import.meta.env.VITE_ENABLE_HEATMAP !== 'false',
  NURSE: import.meta.env.VITE_ENABLE_NURSE !== 'false',
  LIVEFEED: import.meta.env.VITE_ENABLE_LIVEFEED !== 'false',
  VAPI: import.meta.env.VITE_ENABLE_VAPI !== 'false',
};

/**
 * App-wide configuration constants
 */
export const CONFIG = {
  APP_NAME: 'Vaidya',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'AI-Powered Healthcare Platform',
  
  // API
  API_BASE_URL: import.meta.env.VITE_API_URL || '/api',
  
  // Heatmap defaults
  HEATMAP_CENTER: [20.5937, 78.9629], // India
  HEATMAP_ZOOM: 5,
  HEATMAP_MAX_POINTS: 500,
  
  // Nurse chat
  NURSE_MAX_HISTORY: 100,
  NURSE_SESSION_TIMEOUT: 30 * 60 * 1000, // 30 min
  
  // Feed
  FEED_PAGE_SIZE: 20,
  FEED_MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  FEED_SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
  
  // VAPI
  VAPI_MAX_CALL_DURATION: 15 * 60 * 1000, // 15 min
};

/**
 * Utility: Debounce function calls
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Utility: Throttle function calls
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Minimum interval in ms
 * @returns {Function}
 */
export function throttle(fn, limit = 100) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

/**
 * Utility: Format a date relative to now
 * @param {string|Date} date
 * @returns {string}
 */
export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
    }
  }

  return 'Just now';
}

/**
 * Utility: Generate a unique session ID
 * @returns {string}
 */
export function generateSessionId() {
  return crypto.randomUUID?.() || 
    `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Utility: Safely parse JSON with fallback
 * @param {string} str
 * @param {any} fallback
 * @returns {any}
 */
export function safeJSON(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

/**
 * Utility: Clamp a number between min and max
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Utility: Deep merge objects
 * @param {object} target
 * @param {object} source
 * @returns {object}
 */
export function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

/**
 * Utility: Make an API request with error handling
 * @param {string} endpoint - API endpoint (relative to API_BASE_URL)
 * @param {object} options - Fetch options
 * @returns {Promise<{data: any, error: string|null}>}
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${CONFIG.API_BASE_URL}${endpoint}`;

  // Get auth token from localStorage
  const token = localStorage.getItem('sb-access-token');

  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { data: null, error: data.error || `HTTP ${response.status}` };
    }

    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

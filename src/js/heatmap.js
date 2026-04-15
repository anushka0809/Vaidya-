/* ============================================
   VAIDYA — Health Heatmap Module (Leaflet)
   ============================================ */

import { fetchFromTable, isSupabaseReady } from './supabase.js';

let map = null;
let heatLayer = null;
let markersLayer = null;
let initialized = false;

// --- Sample/Demo Data ---
const DEMO_HEATMAP_DATA = [
  { lat: 28.6139, lng: 77.2090, intensity: 0.8, disease: 'respiratory', severity: 'high', region: 'New Delhi', population: 12500 },
  { lat: 19.0760, lng: 72.8777, intensity: 0.6, disease: 'cardiovascular', severity: 'medium', region: 'Mumbai', population: 8900 },
  { lat: 12.9716, lng: 77.5946, intensity: 0.4, disease: 'infectious', severity: 'low', region: 'Bangalore', population: 4200 },
  { lat: 13.0827, lng: 80.2707, intensity: 0.7, disease: 'respiratory', severity: 'high', region: 'Chennai', population: 7800 },
  { lat: 22.5726, lng: 88.3639, intensity: 0.5, disease: 'chronic', severity: 'medium', region: 'Kolkata', population: 6100 },
  { lat: 23.0225, lng: 72.5714, intensity: 0.3, disease: 'infectious', severity: 'low', region: 'Ahmedabad', population: 3500 },
  { lat: 17.3850, lng: 78.4867, intensity: 0.65, disease: 'cardiovascular', severity: 'medium', region: 'Hyderabad', population: 5600 },
  { lat: 26.9124, lng: 75.7873, intensity: 0.9, disease: 'respiratory', severity: 'critical', region: 'Jaipur', population: 15000 },
  { lat: 26.8467, lng: 80.9462, intensity: 0.55, disease: 'chronic', severity: 'medium', region: 'Lucknow', population: 4800 },
  { lat: 21.1702, lng: 72.8311, intensity: 0.35, disease: 'infectious', severity: 'low', region: 'Surat', population: 2900 },
];

/**
 * Initialize the heatmap module
 */
export function init() {
  if (initialized) return;
  initialized = true;

  console.log('🗺️ Heatmap module loading...');
  initMap();
  setupFilters();
  loadData();
}

/**
 * Initialize Leaflet map
 */
function initMap() {
  const mapContainer = document.getElementById('heatmap-map');
  if (!mapContainer) return;

  // Remove placeholder
  const placeholder = mapContainer.querySelector('.map-placeholder');

  try {
    // Import Leaflet dynamically
    const L = window.L || null;

    if (!L) {
      // Leaflet not loaded from CDN — load it dynamically
      loadLeafletScript().then(() => {
        createMap(mapContainer, placeholder);
      });
    } else {
      createMap(mapContainer, placeholder);
    }
  } catch (err) {
    console.warn('⚠️ Leaflet initialization failed:', err);
    if (placeholder) {
      placeholder.querySelector('p').textContent = 'Map unavailable — install Leaflet to enable';
    }
  }
}

/**
 * Dynamically load Leaflet from CDN
 */
function loadLeafletScript() {
  return new Promise((resolve, reject) => {
    // Load CSS
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(css);

    // Load JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

/**
 * Create the Leaflet map instance
 */
function createMap(container, placeholder) {
  const L = window.L;
  if (!L) return;

  if (placeholder) placeholder.style.display = 'none';

  map = L.map(container, {
    center: [20.5937, 78.9629], // India center
    zoom: 5,
    zoomControl: true,
    attributionControl: true,
  });

  // Dark tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19,
  }).addTo(map);

  // Create markers layer group
  markersLayer = L.layerGroup().addTo(map);

  // Render demo data markers
  renderMarkers(DEMO_HEATMAP_DATA);

  console.log('✅ Leaflet map initialized');
}

/**
 * Render markers on the map
 * @param {Array} data - Heatmap data points
 */
function renderMarkers(data) {
  if (!map || !markersLayer) return;
  const L = window.L;
  if (!L) return;

  markersLayer.clearLayers();

  const severityColors = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    critical: '#7c3aed',
  };

  data.forEach(point => {
    const color = severityColors[point.severity] || '#94a3b8';

    const marker = L.circleMarker([point.lat, point.lng], {
      radius: 8 + point.intensity * 12,
      fillColor: color,
      color: color,
      weight: 1,
      opacity: 0.8,
      fillOpacity: 0.4,
    });

    marker.bindPopup(`
      <div style="font-family: Inter, sans-serif; min-width: 180px;">
        <strong style="font-size: 14px;">${point.region}</strong>
        <hr style="border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 6px 0;">
        <div style="font-size: 12px; color: #94a3b8;">
          <div>Disease: <strong style="color: #e2e8f0;">${point.disease}</strong></div>
          <div>Severity: <strong style="color: ${color};">${point.severity.toUpperCase()}</strong></div>
          <div>Affected: <strong style="color: #e2e8f0;">${point.population.toLocaleString()}</strong></div>
          <div>Health Index: <strong style="color: #e2e8f0;">${(point.intensity * 100).toFixed(0)}</strong></div>
        </div>
      </div>
    `);

    markersLayer.addLayer(marker);
  });

  // Update stats
  updateStats(data);
}

/**
 * Setup filter event listeners
 */
function setupFilters() {
  const diseaseFilter = document.getElementById('heatmap-disease-filter');
  const severityFilter = document.getElementById('heatmap-severity-filter');

  const applyFilters = () => {
    const disease = diseaseFilter?.value || 'all';
    const severity = severityFilter?.value || 'all';

    let filtered = [...DEMO_HEATMAP_DATA];

    if (disease !== 'all') {
      filtered = filtered.filter(d => d.disease === disease);
    }
    if (severity !== 'all') {
      filtered = filtered.filter(d => d.severity === severity);
    }

    renderMarkers(filtered);
  };

  if (diseaseFilter) diseaseFilter.addEventListener('change', applyFilters);
  if (severityFilter) severityFilter.addEventListener('change', applyFilters);
}

/**
 * Update sidebar statistics
 * @param {Array} data
 */
function updateStats(data) {
  const totalEl = document.getElementById('hm-total-points');
  const avgEl = document.getElementById('hm-avg-index');
  const regionsEl = document.getElementById('hm-regions');

  if (totalEl) totalEl.textContent = data.length;
  if (avgEl) {
    const avg = data.reduce((sum, d) => sum + d.intensity, 0) / (data.length || 1);
    avgEl.textContent = (avg * 100).toFixed(1);
  }
  if (regionsEl) {
    const uniqueRegions = new Set(data.map(d => d.region));
    regionsEl.textContent = uniqueRegions.size;
  }
}

/**
 * Load data from Supabase or fall back to demo data
 */
async function loadData() {
  if (!isSupabaseReady()) {
    console.log('ℹ️ Heatmap: Using demo data (Supabase not configured)');
    return;
  }

  try {
    const { data, error } = await fetchFromTable('heatmap_data', {
      order: { column: 'recorded_at', ascending: false },
      limit: 500,
    });

    if (error) throw error;

    if (data && data.length > 0) {
      const mapped = data.map(d => ({
        lat: d.latitude,
        lng: d.longitude,
        intensity: d.health_index / 100,
        disease: d.disease_category,
        severity: d.severity,
        region: d.region_name,
        population: d.population_affected,
      }));
      renderMarkers(mapped);
    }
  } catch (err) {
    console.warn('⚠️ Failed to load heatmap data:', err);
  }
}

export default { init };

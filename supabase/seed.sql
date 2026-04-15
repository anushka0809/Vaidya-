-- ============================================
-- VAIDYA — Seed Data
-- Sample data for development and demonstration
-- ============================================

-- Heatmap Data Points (Indian cities)
INSERT INTO public.heatmap_data (latitude, longitude, health_index, disease_category, severity, region_name, population_affected, data_source) VALUES
  (28.6139, 77.2090, 80.00, 'respiratory', 'high', 'New Delhi', 12500, 'seed'),
  (28.5500, 77.2500, 72.00, 'respiratory', 'high', 'New Delhi', 9800, 'seed'),
  (19.0760, 72.8777, 60.00, 'cardiovascular', 'medium', 'Mumbai', 8900, 'seed'),
  (19.0200, 72.8400, 55.00, 'cardiovascular', 'medium', 'Mumbai', 7200, 'seed'),
  (12.9716, 77.5946, 40.00, 'infectious', 'low', 'Bangalore', 4200, 'seed'),
  (13.0827, 80.2707, 70.00, 'respiratory', 'high', 'Chennai', 7800, 'seed'),
  (22.5726, 88.3639, 50.00, 'chronic', 'medium', 'Kolkata', 6100, 'seed'),
  (23.0225, 72.5714, 30.00, 'infectious', 'low', 'Ahmedabad', 3500, 'seed'),
  (17.3850, 78.4867, 65.00, 'cardiovascular', 'medium', 'Hyderabad', 5600, 'seed'),
  (26.9124, 75.7873, 90.00, 'respiratory', 'critical', 'Jaipur', 15000, 'seed'),
  (26.8467, 80.9462, 55.00, 'chronic', 'medium', 'Lucknow', 4800, 'seed'),
  (21.1702, 72.8311, 35.00, 'infectious', 'low', 'Surat', 2900, 'seed'),
  (18.5204, 73.8567, 45.00, 'cardiovascular', 'medium', 'Pune', 5100, 'seed'),
  (30.7333, 76.7794, 68.00, 'respiratory', 'high', 'Chandigarh', 6400, 'seed'),
  (25.3176, 82.9739, 75.00, 'chronic', 'high', 'Varanasi', 8200, 'seed'),
  (15.2993, 74.1240, 25.00, 'infectious', 'low', 'Goa', 1800, 'seed'),
  (11.0168, 76.9558, 42.00, 'respiratory', 'medium', 'Coimbatore', 3700, 'seed'),
  (22.3072, 73.1812, 38.00, 'chronic', 'low', 'Vadodara', 2600, 'seed'),
  (31.6340, 74.8723, 82.00, 'respiratory', 'critical', 'Amritsar', 11200, 'seed'),
  (9.9312, 76.2673, 28.00, 'cardiovascular', 'low', 'Kochi', 2100, 'seed');

-- Heatmap Regions
INSERT INTO public.heatmap_regions (name, geojson, avg_health_index, total_reports) VALUES
  ('North India', '{"type":"Feature","geometry":{"type":"Polygon","coordinates":[[[74,26],[84,26],[84,34],[74,34],[74,26]]]}}', 78.00, 6),
  ('West India', '{"type":"Feature","geometry":{"type":"Polygon","coordinates":[[[68,18],[76,18],[76,26],[68,26],[68,18]]]}}', 48.00, 5),
  ('South India', '{"type":"Feature","geometry":{"type":"Polygon","coordinates":[[[74,8],[82,8],[82,18],[74,18],[74,8]]]}}', 45.00, 5),
  ('East India', '{"type":"Feature","geometry":{"type":"Polygon","coordinates":[[[82,18],[92,18],[92,28],[82,28],[82,18]]]}}', 50.00, 2),
  ('Central India', '{"type":"Feature","geometry":{"type":"Polygon","coordinates":[[[76,18],[84,18],[84,26],[76,26],[76,18]]]}}', 55.00, 2);

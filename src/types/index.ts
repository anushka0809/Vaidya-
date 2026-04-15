/* ============================================
   VAIDYA — Shared Type Definitions
   ============================================ */

// --- Auth ---
export interface VaidyaUser {
  id: string;
  email: string;
  user_metadata?: {
    display_name?: string;
    avatar_url?: string;
  };
}

// --- Heatmap ---
export interface HeatmapDataPoint {
  lat: number;
  lng: number;
  intensity: number;
  disease: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  region: string;
  population: number;
}

export interface HeatmapDBRow {
  id: string;
  latitude: number;
  longitude: number;
  health_index: number;
  disease_category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  region_name: string;
  population_affected: number;
  data_source?: string;
  recorded_at: string;
  metadata?: Record<string, unknown>;
}

export interface HeatmapRegion {
  id: string;
  name: string;
  geojson: object;
  avg_health_index: number;
  total_reports: number;
  last_updated: string;
}

// --- Nurse ---
export interface NurseMessage {
  role: 'user' | 'nurse' | 'system';
  content: string;
  timestamp: string;
}

export interface NurseConversation {
  id: string;
  user_id: string;
  session_id: string;
  role: 'user' | 'nurse' | 'system';
  content: string;
  symptoms_detected?: string[];
  sentiment?: string;
  created_at: string;
}

export interface NurseDiagnosis {
  symptoms: string[];
  possible_conditions: Array<{
    name: string;
    probability: number;
    description: string;
  }>;
  severity_score: number;
  recommendations: string[];
  disclaimer: string;
}

export interface NurseResponse {
  message: string;
  symptoms: string[];
  followUp: boolean;
}

// --- Feed ---
export interface FeedEntry {
  id: string;
  user_id: string;
  feed_type: 'diagnostic' | 'update' | 'alert' | 'community';
  title?: string;
  content?: string;
  media_url?: string;
  media_type?: 'image' | 'video' | 'audio';
  analysis_result?: Record<string, unknown>;
  visibility: 'private' | 'public' | 'doctor';
  created_at: string;
}

// --- Diagnostics ---
export type AnalysisModeId = 'general' | 'skin' | 'eye' | 'wound' | 'oral' | 'posture';

export interface AnalysisMode {
  id: AnalysisModeId;
  label: string;
  description: string;
  icon: string;
}

export interface DiagnosticFinding {
  label: string;
  value: string;
  confidence: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface DiagnosticResult {
  status: string;
  confidence: number;
  mode: AnalysisModeId;
  findings: DiagnosticFinding[];
  summary: string;
  recommendations: string[];
  disclaimer: string;
  analyzedAt: string;
}

export interface DiagnosticHistoryEntry {
  id: string;
  mode: AnalysisModeId;
  result: DiagnosticResult;
  timestamp: string;
}

// --- VAPI ---
export interface VAPISession {
  id: string;
  user_id: string;
  vapi_call_id?: string;
  status: 'initiated' | 'active' | 'completed' | 'failed';
  duration_seconds?: number;
  transcript: VAPITranscriptEntry[];
  summary?: string;
  follow_up_actions?: object[];
  started_at: string;
  ended_at?: string;
}

export interface VAPITranscriptEntry {
  role: 'user' | 'ai';
  text: string;
  timestamp: string;
}

// --- Alerts ---
export type AlertType = 'info' | 'warning' | 'critical' | 'success';

export interface AlertConfig {
  title: string;
  message: string;
  type: AlertType;
  duration?: number;
  action?: string;
  onAction?: () => void;
}

export interface AlertEntry extends AlertConfig {
  id: string;
  timestamp: Date;
}

// --- API ---
export interface APIResponse<T = unknown> {
  data: T | null;
  error: string | null;
}

// --- Supabase Helpers ---
export interface QueryOptions {
  select?: string;
  filters?: Record<string, unknown>;
  order?: { column: string; ascending?: boolean };
  limit?: number;
}

// --- Router ---
export type PageId = 'home' | 'heatmap' | 'nurse' | 'livefeed' | 'vapi';

export interface RouteMap {
  [hash: string]: PageId;
}

// --- Page Module ---
export interface PageModule {
  init: () => void;
  cleanup?: () => void;
}

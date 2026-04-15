/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_VAPI_API_KEY: string;
  readonly VITE_VAPI_ASSISTANT_ID: string;
  readonly VITE_ENABLE_HEATMAP: string;
  readonly VITE_ENABLE_NURSE: string;
  readonly VITE_ENABLE_LIVEFEED: string;
  readonly VITE_ENABLE_VAPI: string;
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

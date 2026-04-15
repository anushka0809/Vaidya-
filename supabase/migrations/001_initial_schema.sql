-- ============================================
-- VAIDYA — Initial Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. User Profiles (extends Supabase Auth)
-- ============================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  blood_group TEXT,
  emergency_contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- 2. Heatmap Data
-- ============================================
CREATE TABLE IF NOT EXISTS public.heatmap_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  health_index DECIMAL(5,2) CHECK (health_index BETWEEN 0 AND 100),
  disease_category TEXT,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  region_name TEXT,
  population_affected INTEGER DEFAULT 0,
  data_source TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

ALTER TABLE public.heatmap_data ENABLE ROW LEVEL SECURITY;

-- Heatmap data is publicly readable
CREATE POLICY "Heatmap data is viewable by everyone"
  ON public.heatmap_data FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert heatmap data"
  ON public.heatmap_data FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE INDEX idx_heatmap_coords ON public.heatmap_data (latitude, longitude);
CREATE INDEX idx_heatmap_disease ON public.heatmap_data (disease_category);
CREATE INDEX idx_heatmap_recorded ON public.heatmap_data (recorded_at);

-- ============================================
-- 3. Heatmap Regions
-- ============================================
CREATE TABLE IF NOT EXISTS public.heatmap_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  geojson JSONB NOT NULL,
  avg_health_index DECIMAL(5,2),
  total_reports INTEGER DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.heatmap_regions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Regions are viewable by everyone"
  ON public.heatmap_regions FOR SELECT
  USING (true);

-- ============================================
-- 4. Nurse Conversations
-- ============================================
CREATE TABLE IF NOT EXISTS public.nurse_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  role TEXT CHECK (role IN ('user', 'nurse', 'system')),
  content TEXT NOT NULL,
  symptoms_detected TEXT[] DEFAULT '{}',
  sentiment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.nurse_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations"
  ON public.nurse_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own messages"
  ON public.nurse_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_nurse_conv_user ON public.nurse_conversations (user_id, session_id);
CREATE INDEX idx_nurse_conv_time ON public.nurse_conversations (created_at);

-- ============================================
-- 5. Nurse Diagnoses
-- ============================================
CREATE TABLE IF NOT EXISTS public.nurse_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  symptoms TEXT[] NOT NULL,
  possible_conditions JSONB DEFAULT '[]',
  severity_score DECIMAL(3,2),
  recommendations TEXT[],
  disclaimer_acknowledged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.nurse_diagnoses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own diagnoses"
  ON public.nurse_diagnoses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own diagnoses"
  ON public.nurse_diagnoses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 6. Feed Entries
-- ============================================
CREATE TABLE IF NOT EXISTS public.feed_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  feed_type TEXT CHECK (feed_type IN ('diagnostic', 'update', 'alert', 'community')),
  title TEXT,
  content TEXT,
  media_url TEXT,
  media_type TEXT CHECK (media_type IN ('image', 'video', 'audio')),
  analysis_result JSONB DEFAULT '{}',
  visibility TEXT DEFAULT 'private' CHECK (visibility IN ('private', 'public', 'doctor')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.feed_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own feed entries"
  ON public.feed_entries FOR SELECT
  USING (auth.uid() = user_id OR visibility = 'public');

CREATE POLICY "Users can insert own feed entries"
  ON public.feed_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own feed entries"
  ON public.feed_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Enable realtime for feed_entries
ALTER PUBLICATION supabase_realtime ADD TABLE public.feed_entries;

-- ============================================
-- 7. VAPI Sessions
-- ============================================
CREATE TABLE IF NOT EXISTS public.vapi_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vapi_call_id TEXT,
  status TEXT CHECK (status IN ('initiated', 'active', 'completed', 'failed')),
  duration_seconds INTEGER,
  transcript JSONB DEFAULT '[]',
  summary TEXT,
  follow_up_actions JSONB DEFAULT '[]',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

ALTER TABLE public.vapi_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own VAPI sessions"
  ON public.vapi_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own VAPI sessions"
  ON public.vapi_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own VAPI sessions"
  ON public.vapi_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- Functions
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_user_profile_update
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

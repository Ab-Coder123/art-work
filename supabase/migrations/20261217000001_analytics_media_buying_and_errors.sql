-- =============================================================================
-- Analytics, IP Visitor Tracking, Media Buying Campaigns & Server Error Logs
-- Follows Supabase Postgres Best Practices:
--   - bigint identity / uuid keys, timestamptz, text, numeric(12,2)
--   - Composite & partial indexes for time-range and attribution queries
--   - RLS with cached (select public.is_admin()) checks
-- =============================================================================

-- 1. Visitor Events & Attribution Table ---------------------------------------
CREATE TABLE IF NOT EXISTS public.visitor_events (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visitor_ip     TEXT NOT NULL,
  ip_hash        TEXT NOT NULL,
  session_id     TEXT NOT NULL,
  event_type     TEXT NOT NULL
                   CHECK (event_type IN (
                     'page_view',
                     'whatsapp_click',
                     'phone_click',
                     'email_click',
                     'brief_submit',
                     'project_inspect',
                     'gallery_category_click',
                     'cta_click'
                   )),
  path           TEXT NOT NULL,
  category       TEXT,
  project_slug   TEXT,
  referrer       TEXT,
  referrer_host  TEXT,
  channel        TEXT NOT NULL DEFAULT 'direct'
                   CHECK (channel IN (
                     'meta_ads',
                     'google_ads',
                     'tiktok_ads',
                     'linkedin_ads',
                     'snapchat_ads',
                     'social_organic',
                     'organic_search',
                     'referral',
                     'direct'
                   )),
  utm_source     TEXT,
  utm_medium     TEXT,
  utm_campaign   TEXT,
  utm_content    TEXT,
  utm_term       TEXT,
  click_id_type  TEXT
                   CHECK (click_id_type IS NULL OR click_id_type IN (
                     'fbclid', 'gclid', 'ttclid', 'li_fat_id', 'sclid'
                   )),
  click_id       TEXT,
  country        TEXT,
  city           TEXT,
  device_type    TEXT NOT NULL DEFAULT 'desktop'
                   CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'bot')),
  browser        TEXT,
  os             TEXT,
  user_agent     TEXT,
  is_bot         BOOLEAN NOT NULL DEFAULT false,
  metadata       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visitor_events_created_at
  ON public.visitor_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_events_ip_created
  ON public.visitor_events (ip_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_events_channel_created
  ON public.visitor_events (channel, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_events_type_created
  ON public.visitor_events (event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_events_campaign_created
  ON public.visitor_events (lower(utm_campaign), created_at DESC)
  WHERE utm_campaign IS NOT NULL;

ALTER TABLE public.visitor_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS visitor_events_public_insert ON public.visitor_events;
CREATE POLICY visitor_events_public_insert ON public.visitor_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(visitor_ip) <= 64
    AND length(ip_hash) <= 128
    AND length(path) <= 500
  );

DROP POLICY IF EXISTS visitor_events_admin_select ON public.visitor_events;
CREATE POLICY visitor_events_admin_select ON public.visitor_events
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS visitor_events_admin_delete ON public.visitor_events;
CREATE POLICY visitor_events_admin_delete ON public.visitor_events
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

GRANT INSERT ON public.visitor_events TO anon, authenticated;
GRANT SELECT, DELETE ON public.visitor_events TO authenticated;
GRANT ALL ON public.visitor_events TO service_role;

-- 2. Media Buying Campaigns & Spend Tracking Table ----------------------------
CREATE TABLE IF NOT EXISTS public.media_campaigns (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  platform      TEXT NOT NULL DEFAULT 'meta'
                  CHECK (platform IN ('meta', 'google', 'tiktok', 'linkedin', 'snapchat', 'other')),
  utm_campaign  TEXT NOT NULL,
  landing_path  TEXT NOT NULL DEFAULT '/',
  status        TEXT NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'paused', 'completed')),
  currency      TEXT NOT NULL DEFAULT 'EGP',
  budget        NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (budget >= 0),
  spent         NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (spent >= 0),
  impressions   BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks        BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  target_leads  INTEGER NOT NULL DEFAULT 0 CHECK (target_leads >= 0),
  notes         TEXT NOT NULL DEFAULT '',
  start_date    DATE,
  end_date      DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_campaigns_utm
  ON public.media_campaigns (lower(utm_campaign));

CREATE INDEX IF NOT EXISTS idx_media_campaigns_status_updated
  ON public.media_campaigns (status, updated_at DESC);

ALTER TABLE public.media_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS media_campaigns_admin_all ON public.media_campaigns;
CREATE POLICY media_campaigns_admin_all ON public.media_campaigns
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_campaigns TO authenticated;
GRANT ALL ON public.media_campaigns TO service_role;

-- 3. Server & Client Error Monitoring Table -----------------------------------
CREATE TABLE IF NOT EXISTS public.server_error_logs (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source         TEXT NOT NULL DEFAULT 'web'
                   CHECK (source IN ('web', 'admin', 'api', 'client')),
  severity       TEXT NOT NULL DEFAULT 'error'
                   CHECK (severity IN ('warning', 'error', 'critical')),
  route          TEXT NOT NULL,
  method         TEXT NOT NULL DEFAULT 'GET',
  status_code    INTEGER NOT NULL DEFAULT 500,
  error_message  TEXT NOT NULL,
  stack_preview  TEXT,
  visitor_ip     TEXT,
  user_agent     TEXT,
  resolved       BOOLEAN NOT NULL DEFAULT false,
  resolved_at    TIMESTAMPTZ,
  resolved_by    TEXT,
  metadata       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_server_error_logs_created
  ON public.server_error_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_server_error_logs_unresolved
  ON public.server_error_logs (resolved, severity, created_at DESC)
  WHERE resolved = false;

ALTER TABLE public.server_error_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS server_error_logs_public_insert ON public.server_error_logs;
CREATE POLICY server_error_logs_public_insert ON public.server_error_logs
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(route) <= 500
    AND length(error_message) <= 2000
  );

DROP POLICY IF EXISTS server_error_logs_admin_select ON public.server_error_logs;
CREATE POLICY server_error_logs_admin_select ON public.server_error_logs
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS server_error_logs_admin_update ON public.server_error_logs;
CREATE POLICY server_error_logs_admin_update ON public.server_error_logs
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS server_error_logs_admin_delete ON public.server_error_logs;
CREATE POLICY server_error_logs_admin_delete ON public.server_error_logs
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

GRANT INSERT ON public.server_error_logs TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.server_error_logs TO authenticated;
GRANT ALL ON public.server_error_logs TO service_role;

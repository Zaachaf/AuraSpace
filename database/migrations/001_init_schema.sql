-- =============================================================================
-- AuraSpace Migration 001: Initial PostgreSQL Schema
-- =============================================================================
-- Engine   : PostgreSQL 14+ (vanilla, tanpa kewajiban ekstensi PostGIS)
-- Source   : PRD.md & src/types.ts
-- Features : Verified Venues, 3D Avatar Profiles, Aura Status, Ghost Mode,
--            Privacy Radius (5-15m), AR Icebreaker Mini-Games, Proximity Chat,
--            Blur-to-Clear Profile, Mutual Check-In, Vouchers, Safety & KPIs
-- =============================================================================

BEGIN;

-- Ekstensi standar untuk UUID v4 & hashing/token acak
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. ENUM TYPES
-- =============================================================================

DO $$ BEGIN
  CREATE TYPE aura_status AS ENUM ('open', 'activity', 'vibing');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE mini_game_type AS ENUM ('toss', 'trivia', 'hunt');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE icebreaker_status AS ENUM ('pending', 'accepted', 'rejected', 'completed', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE particle_style AS ENUM ('fireflies', 'bokeh', 'sparks');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE chat_sender_type AS ENUM ('user', 'system');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE voucher_status AS ENUM ('active', 'redeemed', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE report_status AS ENUM ('open', 'reviewing', 'resolved', 'dismissed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =============================================================================
-- 2. SPATIAL ZONES & VERIFIED VENUES
-- =============================================================================

CREATE TABLE IF NOT EXISTS venues (
  id                  TEXT PRIMARY KEY,               -- 'taman', 'mall', 'lapangan'
  name                TEXT NOT NULL,
  zone_label          TEXT NOT NULL,                  -- 'Chill Zone', 'Style & Hangout Zone', 'Active Zone'
  subtitle            TEXT NOT NULL,
  location_label      TEXT NOT NULL,
  description         TEXT NOT NULL,

  -- Visual AR / theme metadata
  accent_color        TEXT NOT NULL,
  secondary_color     TEXT NOT NULL,
  fog_color           TEXT NOT NULL,
  ground_color        TEXT NOT NULL,
  bg_gradient_start   TEXT NOT NULL,
  bg_gradient_end     TEXT NOT NULL,
  particle_type       particle_style NOT NULL,
  throwable_label     TEXT NOT NULL,
  throwable_emoji     TEXT NOT NULL,
  hunt_object_name    TEXT NOT NULL,
  hunt_object_color   TEXT NOT NULL,

  -- Geofence & Verified Venue Only rules (PRD Section 4)
  center_lat          DOUBLE PRECISION NOT NULL CHECK (center_lat BETWEEN -90 AND 90),
  center_lng          DOUBLE PRECISION NOT NULL CHECK (center_lng BETWEEN -180 AND 180),
  radius_meters       INTEGER NOT NULL DEFAULT 150 CHECK (radius_meters > 0),
  is_verified         BOOLEAN NOT NULL DEFAULT TRUE,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  timezone_name       TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  curfew_start_hour   SMALLINT NOT NULL DEFAULT 23 CHECK (curfew_start_hour BETWEEN 0 AND 23),
  curfew_end_hour     SMALLINT NOT NULL DEFAULT 5  CHECK (curfew_end_hour BETWEEN 0 AND 23),

  sort_order          SMALLINT NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS venue_landmarks (
  id                  TEXT PRIMARY KEY,               -- 'lm-taman-1', dll.
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  description         TEXT NOT NULL,
  coordinates_label   TEXT NOT NULL,
  lat                 DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng                 DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  is_public_safe      BOOLEAN NOT NULL DEFAULT TRUE,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venue_landmarks_venue ON venue_landmarks(venue_id) WHERE is_active = TRUE;

CREATE TABLE IF NOT EXISTS venue_trivia (
  id                  TEXT PRIMARY KEY,
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  question            TEXT NOT NULL,
  options             JSONB NOT NULL CHECK (jsonb_typeof(options) = 'array' AND jsonb_array_length(options) >= 2),
  hint                TEXT NOT NULL DEFAULT '',
  fun_fact            TEXT NOT NULL DEFAULT '',
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venue_trivia_venue ON venue_trivia(venue_id) WHERE is_active = TRUE;

CREATE TABLE IF NOT EXISTS voucher_templates (
  id                  TEXT PRIMARY KEY,
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  tenant              TEXT NOT NULL,
  title               TEXT NOT NULL,
  code_prefix         TEXT NOT NULL,
  discount_label      TEXT NOT NULL,
  valid_hours         INTEGER NOT NULL DEFAULT 24 CHECK (valid_hours > 0),
  accent_color        TEXT NOT NULL DEFAULT '#fbbf24',
  stock_remaining     INTEGER CHECK (stock_remaining IS NULL OR stock_remaining >= 0),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voucher_templates_venue ON voucher_templates(venue_id) WHERE is_active = TRUE;

-- =============================================================================
-- 3. USERS, AVATAR PROFILES & PRIVATE MEDIA (ANTI-CATFISHING)
-- =============================================================================

CREATE TABLE IF NOT EXISTS users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email               TEXT UNIQUE,
  phone               TEXT UNIQUE,
  password_hash       TEXT,                           -- NULL jika menggunakan OAuth / Guest / Supabase Auth
  is_guest            BOOLEAN NOT NULL DEFAULT FALSE,
  is_banned           BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at       TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS player_profiles (
  user_id             UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nickname            VARCHAR(24) NOT NULL CHECK (char_length(trim(nickname)) >= 2),
  -- Nama lengkap HANYA boleh dikirim backend ketika reveal_progress = 100
  full_name           VARCHAR(80) NOT NULL DEFAULT '',
  -- Target audiens PRD: 18+ tahun
  age                 SMALLINT NOT NULL CHECK (age BETWEEN 18 AND 99),
  bio                 VARCHAR(280) NOT NULL DEFAULT '',
  role_tag            VARCHAR(40) NOT NULL DEFAULT '',
  zone_badge          VARCHAR(50) NOT NULL DEFAULT '',
  interests           TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]
                      CHECK (cardinality(interests) <= 3),
  aura                aura_status NOT NULL DEFAULT 'open',
  -- JSON avatar 3D: skinTone, hairColor, hairStyle, outfitColor, accentColor, pantsColor, accessory
  appearance          JSONB NOT NULL DEFAULT '{}'::JSONB
                      CHECK (jsonb_typeof(appearance) = 'object'),
  portrait_bg_start   TEXT NOT NULL DEFAULT '#1f2937',
  portrait_bg_end     TEXT NOT NULL DEFAULT '#334155',

  -- Ghost Mode / Panic Button (PRD Section 4: sembunyi 2 jam tanpa notifikasi)
  ghost_until         TIMESTAMPTZ,
  is_npc              BOOLEAN NOT NULL DEFAULT FALSE,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_player_profiles_aura ON player_profiles(aura);
CREATE INDEX IF NOT EXISTS idx_player_profiles_ghost ON player_profiles(ghost_until);

-- Tabel terpisah untuk foto asli agar TIDAK pernah ter-serialize sebelum reveal 100%
CREATE TABLE IF NOT EXISTS player_private_media (
  user_id             UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  photo_storage_key   TEXT NOT NULL,                  -- Path privat di S3 / MinIO / Supabase Storage
  photo_blurhash      TEXT,                           -- Preview blur aman sebelum reveal
  is_face_verified    BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 4. REAL-TIME PRESENCE & PRIVACY RADIUS (5-15 METER OFFSET)
-- =============================================================================

CREATE TABLE IF NOT EXISTS player_presence (
  user_id                UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  venue_id               TEXT REFERENCES venues(id) ON DELETE SET NULL,

  -- Koordinat asli: HANYA untuk verifikasi geofence di backend, JANGAN ekspos ke client lain
  exact_lat              DOUBLE PRECISION CHECK (exact_lat IS NULL OR exact_lat BETWEEN -90 AND 90),
  exact_lng              DOUBLE PRECISION CHECK (exact_lng IS NULL OR exact_lng BETWEEN -180 AND 180),

  -- Koordinat yang sudah diacak 5-15 m oleh server untuk dikirim ke Radar/AR pemain lain
  blurred_lat            DOUBLE PRECISION CHECK (blurred_lat IS NULL OR blurred_lat BETWEEN -90 AND 90),
  blurred_lng            DOUBLE PRECISION CHECK (blurred_lng IS NULL OR blurred_lng BETWEEN -180 AND 180),
  privacy_offset_meters  SMALLINT NOT NULL DEFAULT 10 CHECK (privacy_offset_meters BETWEEN 5 AND 15),

  -- Posisi relatif AR hub dalam meter (untuk visualisasi scene 3D)
  local_pos_x            DOUBLE PRECISION NOT NULL DEFAULT 0,
  local_pos_z            DOUBLE PRECISION NOT NULL DEFAULT -4,

  is_online              BOOLEAN NOT NULL DEFAULT FALSE,
  is_in_verified_zone    BOOLEAN NOT NULL DEFAULT FALSE,
  last_heartbeat_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_presence_venue_online
  ON player_presence(venue_id, last_heartbeat_at DESC)
  WHERE is_online = TRUE AND is_in_verified_zone = TRUE;

-- =============================================================================
-- 5. ICEBREAKER MINI-GAMES, MATCHES & PROXIMITY CHAT
-- =============================================================================

CREATE TABLE IF NOT EXISTS matches (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Canonical ordering agar pasangan (A,B) dan (B,A) selalu 1 baris unik
  user_a_id                   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_b_id                   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  venue_id                    TEXT NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,

  unlocked                    BOOLEAN NOT NULL DEFAULT FALSE,
  mini_games_completed        mini_game_type[] NOT NULL DEFAULT ARRAY[]::mini_game_type[],

  -- Penghitung pesan untuk mekanik Blur-to-Clear (5 pesan => 100%)
  user_a_msg_count            INTEGER NOT NULL DEFAULT 0 CHECK (user_a_msg_count >= 0),
  user_b_msg_count            INTEGER NOT NULL DEFAULT 0 CHECK (user_b_msg_count >= 0),
  reveal_progress             SMALLINT NOT NULL DEFAULT 0 CHECK (reveal_progress BETWEEN 0 AND 100),

  -- Mutual Check-In: lokasi tepat hanya terbuka jika KEDUA pihak setuju
  landmark_id                 TEXT REFERENCES venue_landmarks(id) ON DELETE SET NULL,
  mutual_checkin_a            BOOLEAN NOT NULL DEFAULT FALSE,
  mutual_checkin_b            BOOLEAN NOT NULL DEFAULT FALSE,
  mutual_checkin_active       BOOLEAN GENERATED ALWAYS AS (mutual_checkin_a AND mutual_checkin_b) STORED,
  mutual_checkin_confirmed_at TIMESTAMPTZ,

  last_activity_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_match_pair_order CHECK (user_a_id < user_b_id),
  CONSTRAINT uq_match_pair UNIQUE (user_a_id, user_b_id)
);

CREATE INDEX IF NOT EXISTS idx_matches_user_a ON matches(user_a_id, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_user_b ON matches(user_b_id, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_venue ON matches(venue_id);

CREATE TABLE IF NOT EXISTS icebreaker_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
  initiator_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id            UUID REFERENCES matches(id) ON DELETE SET NULL,

  game_type           mini_game_type NOT NULL,
  status              icebreaker_status NOT NULL DEFAULT 'pending',
  -- Detail game (item lemparan, jawaban trivia, koordinat foto hunt, dll.)
  payload             JSONB NOT NULL DEFAULT '{}'::JSONB,
  score               INTEGER,

  accepted_at         TIMESTAMPTZ,
  completed_at        TIMESTAMPTZ,
  expires_at          TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '2 minutes'),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_icebreaker_not_self CHECK (initiator_id <> target_id)
);

CREATE INDEX IF NOT EXISTS idx_icebreaker_target_status
  ON icebreaker_sessions(target_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_icebreaker_initiator
  ON icebreaker_sessions(initiator_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_icebreaker_venue_kpi
  ON icebreaker_sessions(venue_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS chat_messages (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id            UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id           UUID REFERENCES users(id) ON DELETE SET NULL, -- NULL untuk pesan sistem
  sender_type         chat_sender_type NOT NULL DEFAULT 'user',
  content             VARCHAR(1000) NOT NULL CHECK (char_length(trim(content)) >= 1),
  read_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_chat_sender_consistency CHECK (
    (sender_type = 'system' AND sender_id IS NULL)
    OR (sender_type = 'user' AND sender_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_match_time
  ON chat_messages(match_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_unread
  ON chat_messages(match_id, read_at)
  WHERE read_at IS NULL AND sender_type = 'user';

-- =============================================================================
-- 6. VOUCHER REWARDS (CO-OP SPOT HUNT)
-- =============================================================================

CREATE TABLE IF NOT EXISTS collected_vouchers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id         TEXT NOT NULL REFERENCES voucher_templates(id) ON DELETE RESTRICT,
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
  owner_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  partner_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  icebreaker_id       UUID REFERENCES icebreaker_sessions(id) ON DELETE SET NULL,

  voucher_code        TEXT NOT NULL UNIQUE,
  status              voucher_status NOT NULL DEFAULT 'active',
  expires_at          TIMESTAMPTZ NOT NULL,
  redeemed_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_collected_vouchers_owner ON collected_vouchers(owner_id, status);
CREATE INDEX IF NOT EXISTS idx_collected_vouchers_venue ON collected_vouchers(venue_id);

-- =============================================================================
-- 7. SAFETY, BLOCK / REPORT & KPI SESSION LOGS
-- =============================================================================

CREATE TABLE IF NOT EXISTS player_blocks (
  blocker_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT chk_block_not_self CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_player_blocks_blocked ON player_blocks(blocked_id);

CREATE TABLE IF NOT EXISTS player_reports (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  venue_id            TEXT REFERENCES venues(id) ON DELETE SET NULL,
  reason              VARCHAR(80) NOT NULL,
  details             VARCHAR(1000) NOT NULL DEFAULT '',
  status              report_status NOT NULL DEFAULT 'open',
  resolved_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_report_not_self CHECK (reporter_id <> reported_id)
);

CREATE INDEX IF NOT EXISTS idx_player_reports_status ON player_reports(status, created_at DESC);

-- Melacak durasi sesi per venue untuk KPI "Average Session Duration per Venue" (Target 8-12 mnt)
CREATE TABLE IF NOT EXISTS venue_session_logs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  venue_id            TEXT NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
  joined_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  left_at             TIMESTAMPTZ,
  duration_seconds    INTEGER GENERATED ALWAYS AS (
                        CASE
                          WHEN left_at IS NOT NULL THEN GREATEST(0, EXTRACT(EPOCH FROM (left_at - joined_at))::INTEGER)
                          ELSE NULL
                        END
                      ) STORED
);

CREATE INDEX IF NOT EXISTS idx_venue_sessions_user ON venue_session_logs(user_id, joined_at DESC);
CREATE INDEX IF NOT EXISTS idx_venue_sessions_venue ON venue_session_logs(venue_id, joined_at DESC);

COMMIT;

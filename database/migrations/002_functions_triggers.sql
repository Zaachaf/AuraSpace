-- =============================================================================
-- AuraSpace Migration 002: Functions, Triggers & Privacy-Safe Views
-- =============================================================================
-- Mencakup:
-- 1. Trigger updated_at otomatis
-- 2. Fungsi Haversine (validasi geofence venue publik)
-- 3. Fungsi Privacy Radius offset acak 5-15 meter
-- 4. Fungsi pengecekan jam rawan / curfew (> 23:00 WIB)
-- 5. Trigger otomatis Blur-to-Clear & Unlock Chat (anti-bypass dari client)
-- 6. Trigger otomatis konfirmasi Mutual Check-In
-- 7. View aman (v_venue_active_avatars) & KPI dashboard (v_kpi_summary)
-- =============================================================================

BEGIN;

-- =============================================================================
-- 1. GENERIC updated_at TRIGGER FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'venues',
    'users',
    'player_profiles',
    'player_private_media',
    'player_presence',
    'matches',
    'icebreaker_sessions'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- =============================================================================
-- 2. GEOLOCATION, PRIVACY RADIUS (5-15m) & CURFEW HELPERS
-- =============================================================================

-- Jarak dua titik koordinat dalam meter (formula Haversine, tanpa PostGIS)
CREATE OR REPLACE FUNCTION fn_haversine_meters(
  lat1 DOUBLE PRECISION,
  lng1 DOUBLE PRECISION,
  lat2 DOUBLE PRECISION,
  lng2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 2 * 6371000 * ASIN(
    SQRT(
      POWER(SIN(RADIANS(lat2 - lat1) / 2), 2)
      + COS(RADIANS(lat1)) * COS(RADIANS(lat2))
      * POWER(SIN(RADIANS(lng2 - lng1) / 2), 2)
    )
  );
$$;

-- Menghasilkan offset acak 5-15 meter dari koordinat asli pengguna
CREATE OR REPLACE FUNCTION fn_apply_privacy_radius(
  exact_lat DOUBLE PRECISION,
  exact_lng DOUBLE PRECISION,
  min_meters DOUBLE PRECISION DEFAULT 5,
  max_meters DOUBLE PRECISION DEFAULT 15
)
RETURNS TABLE (
  blurred_lat DOUBLE PRECISION,
  blurred_lng DOUBLE PRECISION,
  offset_meters SMALLINT
)
LANGUAGE plpgsql
VOLATILE
AS $$
DECLARE
  dist_m  DOUBLE PRECISION;
  bearing DOUBLE PRECISION;
  d_lat   DOUBLE PRECISION;
  d_lng   DOUBLE PRECISION;
  cos_lat DOUBLE PRECISION;
BEGIN
  dist_m  := min_meters + RANDOM() * GREATEST(0, max_meters - min_meters);
  bearing := RANDOM() * 2 * PI();
  d_lat   := (dist_m * COS(bearing)) / 111320.0;
  cos_lat := GREATEST(0.01, COS(RADIANS(exact_lat)));
  d_lng   := (dist_m * SIN(bearing)) / (111320.0 * cos_lat);

  blurred_lat   := exact_lat + d_lat;
  blurred_lng   := exact_lng + d_lng;
  offset_meters := LEAST(15, GREATEST(5, ROUND(dist_m)))::SMALLINT;
  RETURN NEXT;
END;
$$;

-- Validasi apakah venue sedang boleh aktif (Verified + tidak dalam jam rawan)
CREATE OR REPLACE FUNCTION fn_is_venue_open_now(
  p_venue_id TEXT,
  p_at TIMESTAMPTZ DEFAULT NOW()
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v venues%ROWTYPE;
  local_hour INTEGER;
BEGIN
  SELECT * INTO v FROM venues WHERE id = p_venue_id;
  IF NOT FOUND OR NOT v.is_verified OR NOT v.is_active THEN
    RETURN FALSE;
  END IF;

  local_hour := EXTRACT(HOUR FROM (p_at AT TIME ZONE v.timezone_name))::INTEGER;

  -- Kasus curfew melintasi tengah malam (contoh default: 23:00 -> 05:00)
  IF v.curfew_start_hour > v.curfew_end_hour THEN
    RETURN NOT (local_hour >= v.curfew_start_hour OR local_hour < v.curfew_end_hour);
  END IF;

  -- Kasus curfew di hari yang sama
  RETURN NOT (local_hour >= v.curfew_start_hour AND local_hour < v.curfew_end_hour);
END;
$$;

-- Trigger otomatis mengisi blurred_lat/blurred_lng saat presence di-insert/update
CREATE OR REPLACE FUNCTION fn_presence_enforce_privacy()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_lat DOUBLE PRECISION;
  v_lng DOUBLE PRECISION;
  v_rad INTEGER;
  off   RECORD;
BEGIN
  IF NEW.exact_lat IS NOT NULL AND NEW.exact_lng IS NOT NULL THEN
    -- Recompute offset saat koordinat berubah atau blurred masih kosong
    IF TG_OP = 'INSERT'
       OR NEW.blurred_lat IS NULL
       OR NEW.blurred_lng IS NULL
       OR NEW.exact_lat IS DISTINCT FROM OLD.exact_lat
       OR NEW.exact_lng IS DISTINCT FROM OLD.exact_lng THEN
      SELECT * INTO off FROM fn_apply_privacy_radius(NEW.exact_lat, NEW.exact_lng, 5, 15);
      NEW.blurred_lat := off.blurred_lat;
      NEW.blurred_lng := off.blurred_lng;
      NEW.privacy_offset_meters := off.offset_meters;
    END IF;

    -- Verifikasi geofence venue aktif
    IF NEW.venue_id IS NOT NULL THEN
      SELECT center_lat, center_lng, radius_meters
        INTO v_lat, v_lng, v_rad
        FROM venues
       WHERE id = NEW.venue_id AND is_verified = TRUE AND is_active = TRUE;

      IF FOUND THEN
        NEW.is_in_verified_zone :=
          fn_haversine_meters(NEW.exact_lat, NEW.exact_lng, v_lat, v_lng) <= v_rad;
      ELSE
        NEW.is_in_verified_zone := FALSE;
      END IF;
    ELSE
      NEW.is_in_verified_zone := FALSE;
    END IF;
  END IF;

  NEW.last_heartbeat_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_presence_enforce_privacy ON player_presence;
CREATE TRIGGER trg_presence_enforce_privacy
  BEFORE INSERT OR UPDATE ON player_presence
  FOR EACH ROW
  EXECUTE FUNCTION fn_presence_enforce_privacy();

-- =============================================================================
-- 3. AUTOMATIC BLUR-TO-CLEAR & MATCH UNLOCK TRIGGERS
-- =============================================================================

-- Helper: upsert baris match untuk pasangan (A, B) dengan urutan canonical
CREATE OR REPLACE FUNCTION fn_ensure_match(
  p_user_1 UUID,
  p_user_2 UUID,
  p_venue_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  a UUID := LEAST(p_user_1, p_user_2);
  b UUID := GREATEST(p_user_1, p_user_2);
  m_id UUID;
BEGIN
  INSERT INTO matches (user_a_id, user_b_id, venue_id)
  VALUES (a, b, p_venue_id)
  ON CONFLICT (user_a_id, user_b_id) DO UPDATE
    SET last_activity_at = NOW()
  RETURNING id INTO m_id;

  RETURN m_id;
END;
$$;

-- Ketika icebreaker_sessions berubah menjadi 'completed', otomatis buka chat & reveal >= 55%
CREATE OR REPLACE FUNCTION fn_on_icebreaker_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  m_id UUID;
  bonus SMALLINT;
BEGIN
  IF NEW.status = 'completed' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'completed') THEN
    NEW.completed_at := COALESCE(NEW.completed_at, NOW());
    m_id := COALESCE(NEW.match_id, fn_ensure_match(NEW.initiator_id, NEW.target_id, NEW.venue_id));
    NEW.match_id := m_id;

    bonus := CASE WHEN NEW.game_type = 'hunt' THEN 65 ELSE 55 END;

    UPDATE matches
       SET unlocked = TRUE,
           mini_games_completed = CASE
             WHEN NEW.game_type = ANY(mini_games_completed) THEN mini_games_completed
             ELSE array_append(mini_games_completed, NEW.game_type)
           END,
           reveal_progress = GREATEST(reveal_progress, bonus),
           last_activity_at = NOW()
     WHERE id = m_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_icebreaker_completed ON icebreaker_sessions;
CREATE TRIGGER trg_icebreaker_completed
  BEFORE INSERT OR UPDATE ON icebreaker_sessions
  FOR EACH ROW
  EXECUTE FUNCTION fn_on_icebreaker_completed();

-- Setiap pesan user menaikkan reveal_progress (+10%), mencapai 100% saat 5 pesan bertukar
CREATE OR REPLACE FUNCTION fn_on_chat_message_inserted()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  m matches%ROWTYPE;
  new_a INTEGER;
  new_b INTEGER;
  new_reveal SMALLINT;
BEGIN
  SELECT * INTO m FROM matches WHERE id = NEW.match_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  IF NEW.sender_type = 'user' THEN
    new_a := m.user_a_msg_count + CASE WHEN NEW.sender_id = m.user_a_id THEN 1 ELSE 0 END;
    new_b := m.user_b_msg_count + CASE WHEN NEW.sender_id = m.user_b_id THEN 1 ELSE 0 END;

    -- Sesuai PRD: 5 pesan singkat membuka foto asli sepenuhnya
    IF GREATEST(new_a, new_b) >= 5 OR (new_a + new_b) >= 5 THEN
      new_reveal := 100;
    ELSE
      new_reveal := LEAST(100, GREATEST(m.reveal_progress, 55) + 10)::SMALLINT;
    END IF;

    UPDATE matches
       SET user_a_msg_count = new_a,
           user_b_msg_count = new_b,
           reveal_progress  = new_reveal,
           last_activity_at = NOW()
     WHERE id = NEW.match_id;
  ELSE
    UPDATE matches
       SET last_activity_at = NOW()
     WHERE id = NEW.match_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_chat_message_reveal ON chat_messages;
CREATE TRIGGER trg_chat_message_reveal
  AFTER INSERT ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION fn_on_chat_message_inserted();

-- Saat kedua pemain setuju Mutual Check-In, catat waktu konfirmasi & reveal penuh
CREATE OR REPLACE FUNCTION fn_on_mutual_checkin_update()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.mutual_checkin_a AND NEW.mutual_checkin_b THEN
    NEW.mutual_checkin_confirmed_at := COALESCE(NEW.mutual_checkin_confirmed_at, NOW());
    NEW.reveal_progress := 100;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_mutual_checkin_update ON matches;
CREATE TRIGGER trg_mutual_checkin_update
  BEFORE UPDATE ON matches
  FOR EACH ROW
  EXECUTE FUNCTION fn_on_mutual_checkin_update();

-- =============================================================================
-- 4. SAFE PUBLIC VIEWS (ZERO EXACT LOCATION / ZERO PRIVATE PHOTO LEAK)
-- =============================================================================

-- View aman untuk query radar & scene 3D per venue.
-- TIDAK mengekspos exact_lat, exact_lng, full_name, maupun photo_storage_key!
CREATE OR REPLACE VIEW v_venue_active_avatars AS
SELECT
  pp.user_id,
  pp.venue_id,
  pr.nickname,
  pr.age,
  pr.bio,
  pr.role_tag,
  pr.zone_badge,
  pr.interests,
  pr.aura,
  pr.appearance,
  pr.portrait_bg_start,
  pr.portrait_bg_end,
  pp.blurred_lat,
  pp.blurred_lng,
  pp.privacy_offset_meters,
  pp.local_pos_x,
  pp.local_pos_z,
  pp.last_heartbeat_at
FROM player_presence pp
JOIN player_profiles pr ON pr.user_id = pp.user_id
JOIN users u ON u.id = pp.user_id
WHERE pp.is_online = TRUE
  AND pp.is_in_verified_zone = TRUE
  AND pp.last_heartbeat_at >= NOW() - INTERVAL '90 seconds'
  AND u.is_banned = FALSE
  AND (pr.ghost_until IS NULL OR pr.ghost_until <= NOW());

-- View KPI agregat sesuai PRD Section 7
CREATE OR REPLACE VIEW v_kpi_summary AS
SELECT
  v.id AS venue_id,
  v.name AS venue_name,
  COUNT(DISTINCT ib.id) AS icebreakers_sent,
  COUNT(DISTINCT ib.id) FILTER (WHERE ib.status IN ('accepted', 'completed')) AS icebreakers_accepted,
  CASE
    WHEN COUNT(DISTINCT ib.id) = 0 THEN 0
    ELSE ROUND(
      (COUNT(DISTINCT ib.id) FILTER (WHERE ib.status IN ('accepted', 'completed'))::NUMERIC
        / COUNT(DISTINCT ib.id)::NUMERIC) * 100,
      2
    )
  END AS icebreaker_conversion_pct,
  COALESCE(ROUND(AVG(s.duration_seconds) / 60.0, 2), 0) AS avg_session_minutes,
  COUNT(DISTINCT m.id) FILTER (WHERE m.mutual_checkin_active = TRUE) AS mutual_check_ins,
  COUNT(DISTINCT cv.id) AS vouchers_collected
FROM venues v
LEFT JOIN icebreaker_sessions ib ON ib.venue_id = v.id
LEFT JOIN venue_session_logs s ON s.venue_id = v.id AND s.duration_seconds IS NOT NULL
LEFT JOIN matches m ON m.venue_id = v.id
LEFT JOIN collected_vouchers cv ON cv.venue_id = v.id
GROUP BY v.id, v.name;

COMMIT;

-- =============================================================================
-- AuraSpace Migration 003: Seed Verified Venues, Landmarks, Trivia & Vouchers
-- =============================================================================
-- Idempotent (ON CONFLICT DO UPDATE) — aman dijalankan ulang saat deployment.
-- =============================================================================

BEGIN;

-- 1. VENUES (3 Spatial Zones dari PRD)
INSERT INTO venues (
  id, name, zone_label, subtitle, location_label, description,
  accent_color, secondary_color, fog_color, ground_color,
  bg_gradient_start, bg_gradient_end, particle_type,
  throwable_label, throwable_emoji, hunt_object_name, hunt_object_color,
  center_lat, center_lng, radius_meters, is_verified, sort_order
)
VALUES
  (
    'taman',
    'Taman Menteng Hub',
    'Chill Zone',
    'Taman Kota',
    'Jakarta Pusat • Terverifikasi',
    'Nuansa hangat alami dengan kunang-kunang digital dan lentera melayang. Cocok buat cari teman ngobrol santai, jogging buddy, atau piknik sore.',
    '#ffb86c', '#34d399', '#132a24', '#1e3a2f',
    '#10221e', '#1f4438', 'fireflies',
    'Bunga Digital', '🌼', 'Lentera Emas Langka', '#fbbf24',
    -6.1965, 106.8296, 180, TRUE, 1
  ),
  (
    'mall',
    'Atrium Senja Plaza',
    'Style & Hangout Zone',
    'Mall / Kafe',
    'Lantai 2 Atrium • Terverifikasi',
    'Visual AR neon-minimalist dengan indikator brand & topik obrolan favorit. Pas buat cari teman makan siang, coffee date, atau belanja.',
    '#ff7eb6', '#64d2ff', '#1a1533', '#1f1b38',
    '#141129', '#2b2152', 'bokeh',
    'Bola Kertas Neon', '💌', 'Holo Cupcake Limited', '#f472b6',
    -6.2248, 106.7989, 160, TRUE, 2
  ),
  (
    'lapangan',
    'Arena Gelora Court',
    'Active Zone',
    'Lapangan Olahraga',
    'Kompleks GBK • Terverifikasi',
    'Visual AR energik dan kompetitif dengan badge cabang olahraga. Ideal buat cari sparring partner, tim main dadakan, atau workout buddy.',
    '#38bdf8', '#fb923c', '#10243a', '#173049',
    '#0c1c2e', '#173754', 'sparks',
    'Mini Bola Energi', '🏀', 'Trophy Spark Langka', '#fb923c',
    -6.2186, 106.8020, 220, TRUE, 3
  )
ON CONFLICT (id) DO UPDATE SET
  name              = EXCLUDED.name,
  zone_label        = EXCLUDED.zone_label,
  subtitle          = EXCLUDED.subtitle,
  location_label    = EXCLUDED.location_label,
  description       = EXCLUDED.description,
  accent_color      = EXCLUDED.accent_color,
  secondary_color   = EXCLUDED.secondary_color,
  center_lat        = EXCLUDED.center_lat,
  center_lng        = EXCLUDED.center_lng,
  radius_meters     = EXCLUDED.radius_meters,
  updated_at        = NOW();

-- 2. VERIFIED PUBLIC MEETING LANDMARKS (Mutual Check-In)
INSERT INTO venue_landmarks (id, venue_id, name, description, coordinates_label, lat, lng)
VALUES
  ('lm-taman-1',    'taman',    'Paviliun Lentera Utama',         'Area gazebo terang di tengah taman, ramai pengunjung.',          '-6.1965, 106.8296 (Titik Publik)', -6.1965, 106.8296),
  ('lm-taman-2',    'taman',    'Gerbang Timur & Air Mancur',     'Dekat pos keamanan dan stand minuman sore.',                     '-6.1962, 106.8301 (Titik Publik)', -6.1962, 106.8301),
  ('lm-mall-1',     'mall',     'Meja Bar Kala Roastery Lt. 2',   'Kafe terang di dekat atrium tengah dan eskalator utama.',        '-6.2248, 106.7989 (Titik Publik)', -6.2248, 106.7989),
  ('lm-mall-2',     'mall',     'Lounge Skybridge Selatan',       'Area duduk terbuka dengan pencahayaan neon & CCTV aktif.',       '-6.2252, 106.7993 (Titik Publik)', -6.2252, 106.7993),
  ('lm-lap-1',      'lapangan', 'Tribun Utama Court A',           'Dekat papan skor digital dan area water refill.',                '-6.2186, 106.8020 (Titik Publik)', -6.2186, 106.8020),
  ('lm-lap-2',      'lapangan', 'Checkpoint Jogging Track Utara', 'Pos terang dekat pos kesehatan dan hydration bar.',              '-6.2181, 106.8024 (Titik Publik)', -6.2181, 106.8024)
ON CONFLICT (id) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  coordinates_label = EXCLUDED.coordinates_label,
  lat               = EXCLUDED.lat,
  lng               = EXCLUDED.lng;

-- 3. QUICK TRIVIA DROP QUESTIONS
INSERT INTO venue_trivia (id, venue_id, question, options, hint, fun_fact)
VALUES
  (
    'tm-1', 'taman',
    'Spot kunang-kunang digital paling estetik biasanya muncul di mana?',
    '["Dekat bangku pohon besar", "Area parkir utara", "Dekat gerbang belakang"]'::JSONB,
    'Cari area dengan cahaya lentera hangat.',
    'Banyak pemain janjian foto bareng di bawah pohon besar saat senja!'
  ),
  (
    'tm-2', 'taman',
    'Camilan sore paling pas buat piknik santai di taman ini?',
    '["Kopi susu + roti bakar", "Es teh lemon + dimsum", "Matcha latte + croissant"]'::JSONB,
    'Tidak ada jawaban salah — semua enak buat sharing!',
    '72% pemain Chill Zone suka ngobrol sambil bawa minuman dingin.'
  ),
  (
    'tm-3', 'taman',
    'Kegiatan paling seru kalau baru pertama kali ketemu di Chill Zone?',
    '["Jalan santai keliling taman", "Duduk ngobrol soal playlist", "Hunting foto bareng"]'::JSONB,
    'Pilih yang paling menggambarkan vibe kamu.',
    'Jalan santai 10 menit ternyata jadi icebreaker favorit di taman kota.'
  ),
  (
    'ml-1', 'mall',
    'Kopi paling enak di lantai 2 Atrium biasanya pesan menu apa?',
    '["Iced Caramel Macchiato", "Dirty Oat Latte", "Signature Cold Brew"]'::JSONB,
    'Pertanyaan klasik dari PRD AuraSpace!',
    'Dirty Oat Latte jadi topik obrolan nomor 1 di Style & Hangout Zone.'
  ),
  (
    'ml-2', 'mall',
    'Kalau ada waktu 1 jam kosong di mall, kamu paling pilih?',
    '["Window shopping brand lokal", "Ngopi sambil people watching", "Mampir ke toko buku/vinyl"]'::JSONB,
    'Jawab sesuai kebiasaan kamu!',
    'Matching selera nongkrong bikin obrolan pertama 2x lebih cair.'
  ),
  (
    'ml-3', 'mall',
    'Spot foto mirror atau neon favorit di mall ini ada di mana?',
    '["Lorong Skybridge Lantai 2", "Sudut kafe dekat eskalator", "Rooftop terrace"]'::JSONB,
    'Cahaya neon magenta biasanya paling flattering.',
    'Skybridge Lantai 2 jadi titik favorit buat Co-op Spot Hunt!'
  ),
  (
    'lp-1', 'lapangan',
    'Waktu paling asyik buat sparring atau lari bareng di sini?',
    '["Sore jam 16.30–18.00", "Malam di bawah lampu court", "Pagi jam 06.30"]'::JSONB,
    'Pertimbangkan suhu dan lampu stadion!',
    'Sesi malam di bawah floodlight punya Icebreaker Rate tertinggi!'
  ),
  (
    'lp-2', 'lapangan',
    'Kalau main 3v3 dadakan, posisi favorit kamu apa?',
    '["Playmaker / Pengatur tempo", "Shooter / Finisher", "All-rounder & defense"]'::JSONB,
    'Tim seimbang selalu menang chemistry.',
    'Banyak tim futsal & basket mingguan terbentuk dari AuraSpace.'
  ),
  (
    'lp-3', 'lapangan',
    'Ritual wajib habis keringetan di Arena Gelora?',
    '["Minum isotonik dingin bareng", "Cooling down + ngobrol santai", "Lanjut cari makan protein"]'::JSONB,
    'Recovery bareng bikin kenal makin akrab!',
    '84% sparring partner berakhir jadi workout buddy rutin.'
  )
ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options  = EXCLUDED.options,
  hint     = EXCLUDED.hint,
  fun_fact = EXCLUDED.fun_fact;

-- 4. TENANT VOUCHER TEMPLATES (Co-op Spot Hunt)
INSERT INTO voucher_templates (id, venue_id, tenant, title, code_prefix, discount_label, valid_hours, accent_color, stock_remaining)
VALUES
  ('v-taman-1', 'taman',    'Lentera Kopi Taman',    'Diskon 25% Es Kopi Gula Aren',      'AURA-CHILL',  '25% OFF',     24,  '#fbbf24', 500),
  ('v-taman-2', 'taman',    'Piknik Bakehouse',      'Beli 1 Gratis 1 Croissant Sore',     'SENJA-B1G1',  'B1G1',        24,  '#34d399', 300),
  ('v-mall-1',  'mall',     'Kala Roastery Lt. 2',   'Gratis Upsize Minuman Signature',    'AURA-OATUP',  'FREE UPSIZE', 24,  '#f472b6', 500),
  ('v-mall-2',  'mall',     'Noor Studio Apparel',   'Cashback Rp30.000 Brand Lokal',      'STYLE-AURA',  'RP30K OFF',   48,  '#64d2ff', 250),
  ('v-lap-1',   'lapangan', 'Volt Hydration Bar',    'Diskon 30% Smoothie & Electrolyte',  'AURA-VOLT',   '30% OFF',     24,  '#38bdf8', 500),
  ('v-lap-2',   'lapangan', 'Gelora Court Booking',  'Potongan 20% Sewa Lapangan 1 Jam',   'ACTIVE-20',   '20% OFF',     168, '#fb923c', 200)
ON CONFLICT (id) DO UPDATE SET
  tenant          = EXCLUDED.tenant,
  title           = EXCLUDED.title,
  discount_label  = EXCLUDED.discount_label,
  valid_hours     = EXCLUDED.valid_hours,
  accent_color    = EXCLUDED.accent_color;

COMMIT;

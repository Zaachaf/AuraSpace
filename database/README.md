# AuraSpace PostgreSQL Migrations

Struktur migrasi SQL standar untuk PostgreSQL **14+** (tanpa kewajiban ekstensi PostGIS). Seluruh tabel, trigger, fungsi keamanan, dan seed data dirancang mengikuti [PRD.md](../PRD.md) dan tipe frontend di [src/types.ts](../src/types.ts).

## Urutan File Migration

1. [`migrations/001_init_schema.sql`](migrations/001_init_schema.sql)  
   Membuat `ENUM` dan seluruh tabel utama:
   - **Spatial Zones:** `venues`, `venue_landmarks`, `venue_trivia`, `voucher_templates`
   - **Users & Privacy:** `users`, `player_profiles`, `player_private_media`, `player_presence`
   - **Social & Gameplay:** `matches`, `icebreaker_sessions`, `chat_messages`, `collected_vouchers`
   - **Safety & KPI:** `player_blocks`, `player_reports`, `venue_session_logs`

2. [`migrations/002_functions_triggers.sql`](migrations/002_functions_triggers.sql)  
   Membuat fungsi, trigger keamanan otomatis, dan view aman:
   - `fn_haversine_meters` — verifikasi jarak ke geofence venue publik
   - `fn_apply_privacy_radius` — menghasilkan *offset* acak **5–15 meter** dari lokasi asli
   - `fn_is_venue_open_now` — blokir otomatis di jam rawan (default `23:00–05:00 WIB`)
   - `trg_presence_enforce_privacy` — selalu mengacak koordinat & validasi geofence di server
   - `trg_icebreaker_completed` — otomatis membuka chat & naikkan `reveal_progress` (55% / 65%)
   - `trg_chat_message_reveal` — menaikkan *Blur-to-Clear* tiap pesan hingga **100%** pada pesan ke-5
   - `trg_mutual_checkin_update` — membuka titik temu publik hanya jika kedua pemain setuju
   - `v_venue_active_avatars` — view publik aman (tidak pernah mengekspos `exact_lat`, `exact_lng`, `full_name`, `photo_storage_key`, atau user dalam *Ghost Mode*)
   - `v_kpi_summary` — agregasi live KPI (*Icebreaker Conversion Rate*, durasi sesi, *Mutual Check-In*, voucher)

3. [`migrations/003_seed_venues.sql`](migrations/003_seed_venues.sql)  
   Mengisi 3 venue terverifikasi (*Taman Menteng Hub*, *Atrium Senja Plaza*, *Arena Gelora Court*), 6 landmark *Mutual Check-In*, 9 pertanyaan *Quick Trivia Drop*, dan 6 template voucher *Co-op Spot Hunt*.

## Cara Menjalankan Migration

### Menggunakan `psql` (Lokal / Laragon / Server)
```bash
# Buat database (sekali saja)
createdb auraspace

# Jalankan berurutan
psql -d auraspace -f database/migrations/001_init_schema.sql
psql -d auraspace -f database/migrations/002_functions_triggers.sql
psql -d auraspace -f database/migrations/003_seed_venues.sql
```

### Menggunakan Supabase
1. Buka **SQL Editor** di dashboard Supabase.
2. Jalankan isi `001_init_schema.sql`, lalu `002_functions_triggers.sql`, lalu `003_seed_venues.sql` secara berurutan.
3. Aktifkan **Row Level Security (RLS)** sesuai endpoint auth yang kamu pakai (`auth.uid()`).

### Contoh Query Cepat (Backend API)
```sql
-- 1. Ambil avatar aktif di Taman (AMAN: tanpa koordinat asli & tanpa Ghost Mode)
SELECT * FROM v_venue_active_avatars WHERE venue_id = 'taman';

-- 2. Cek apakah venue boleh menerima encounter sekarang (curfew WIB)
SELECT fn_is_venue_open_now('mall');

-- 3. Lihat ringkasan KPI
SELECT * FROM v_kpi_summary;
```

## Catatan Keamanan Penting
- **Jangan pernah** mengembalikan kolom `player_presence.exact_lat` / `exact_lng` ke frontend pemain lain.
- **Jangan pernah** mengirim `player_profiles.full_name` atau `player_private_media.photo_storage_key` sebelum backend memverifikasi `matches.reveal_progress = 100`.
- Simpan `player_private_media` di bucket storage privat dan terbitkan *signed URL* sementara setelah `reveal_progress = 100`.

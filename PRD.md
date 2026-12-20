

\# Product Requirements Document (PRD)



\*\*Judul Proyek:\*\* \*AuraSpace\* (Working Title)

\*\*Genre:\*\* Location-Based AR Social / Dating Simulation

\*\*Platform:\*\* iOS \& Android (Fokus ARCore \& ARKit)

\*\*Target Audiens:\*\* Gen Z \& Milenial (18–30 tahun) yang aktif di ruang publik urban.



\---



\## 1. Visi Produk \& \*Core Hook\*



Mengubah aktivitas nongkrong di ruang publik (taman, mall, lapangan olahraga) menjadi arena sosial interaktif. Pemain tidak lagi menilai orang dari foto statis, melainkan melihat \*\*Avatar 3D\*\* dan \*\*Vibe/Status Real-time\*\* pemain lain yang benar-benar berada di lokasi fisik yang sama melalui kamera AR.



> \*\*Core Loop:\*\* Datang ke Venue → Scan Area dengan AR → Lihat Avatar \& Status Pemain Lain → Mainkan \*Mini-Game Icebreaker\* → \*Match\* \& Interaksi Dunia Nyata.



\---



\## 2. Desain Lingkungan \& \*Spatial Zones\* (Environment Setting)



Aplikasi memanfaatkan GPS dan \*Visual Positioning System (VPS)\* untuk mengenali area publik ramai dan mengubahnya menjadi \*Social Hubs\* bertema:



\* \*\*Taman Kota (\*Chill Zone\*):\*\* Nuansa visual AR hangat dan alami (kunang-kunang digital, lentera melayang). Fokus aktivitas: mencari teman ngobrol santai, \*jogging buddy\*, atau piknik.

\* \*\*Mall / Kafe (\*Style \& Hangout Zone\*):\*\* Visual AR \*neon-minimalist\*. Menampilkan indikator \*brand\* favorit atau topik obrolan ringan di atas avatar. Fokus aktivitas: mencari teman makan siang, \*coffee date\*, atau belanja.

\* \*\*Lapangan Olahraga (\*Active Zone\*):\*\* Visual AR energik dan kompetitif. Avatar menampilkan \*badge\* cabang olahraga (futsal, basket, lari). Fokus aktivitas: mencari \*sparring partner\*, tim main dadakan, atau \*workout buddy\*.



\---



\## 3. Fitur Utama \& Mekanik Gameplay



\### A. \*3D Avatar \& Aura System\* (Anti-Catfishing)



\* \*\*Avatar Kustom:\*\* Pemain menggunakan avatar 3D bergaya \*stylized\* yang mewakili gaya mereka.

\* \*\*Status Aura:\*\* Cincin cahaya di bawah avatar yang menandakan \*mood\* dan niat saat ini:

\* \*Hijau (Open to Chat):\* Siap disapa.

\* \*Biru (Looking for Activity):\* Cari teman olahraga/makan/nonton.

\* \*Ungu (Just Vibing):\* Mode pasif, tidak ingin diganggu secara langsung.







\### B. \*AR Icebreaker Mini-Games\* (Core Interaction)



Untuk menghilangkan kecanggungan menyapa orang asing, interaksi pertama selalu dibungkus dalam \*mini-game\* AR singkat (15–30 detik) sebelum fitur \*chat\* terbuka:



\* \*\*Toss \& Catch:\*\* Pemain melempar objek virtual (seperti bola kertas atau bunga digital) ke arah avatar target. Jika target menangkapnya di layar mereka, koneksi terbuka.

\* \*\*Quick Trivia Drop:\*\* Menjawab 1 pertanyaan cepat tentang \*venue\* tersebut (misal: \*"Kopi paling enak di lantai 2?"\*).

\* \*\*Co-op Spot Hunt:\*\* Dua pemain yang berada dekat bekerja sama memotret objek AR langka yang muncul di tengah taman/mall untuk mendapatkan \*voucher\* diskon \*tenant\* lokal.



\### C. \*Proximity Chat \& Blur-to-Clear Profile\*



\* Awalnya, foto asli dan nama lengkap pemain disembunyikan (hanya tampil Avatar 3D, nama panggilan, dan 3 \*interest tags\*).

\* Setelah menyelesaikan 1 \*mini-game\* atau bertukar 5 pesan singkat, foto asli perlahan terbuka (\*reveal\*). Ini memaksa pemain berinteraksi berdasarkan \*vibe\*, bukan sekadar fisik di awal.



\---



\## 4. Sistem Keamanan \& Privasi (Non-Negotiable)



Karena melibatkan pertemuan fisik di dunia nyata, keamanan adalah prioritas utama desain:



\* \*\*No Exact Pinpoint (Privacy Radius):\*\* Lokasi avatar di layar AR menggunakan \*offset\* acak 5–15 meter dari posisi asli pengguna. Pemain tidak bisa melacak koordinat presisi seseorang sebelum keduanya setuju bertemu (\*Mutual Check-In\*).

\* \*\*Ghost Mode / Panic Button:\*\* Tombol sekali tekan di sudut layar untuk langsung menghilang dari radar AR selama 2 jam tanpa notifikasi ke pemain lain.

\* \*\*Verified Venue Only:\*\* Fitur AR \*encounter\* hanya aktif di zona publik terverifikasi yang ramai (taman, mall, pusat olahraga). Aplikasi menonaktifkan fitur ini di area residensial/sepi pada jam rawan (misal: di atas jam 23.00).



\---



\## 5. Arsitektur Teknis \& Performa



Untuk memastikan aplikasi berjalan mulus di berbagai spesifikasi \*smartphone\* (termasuk perangkat \*mid-range\*):



\* \*\*Game Engine:\*\* Unity + AR Foundation (mendukung ARCore \& ARKit).

\* \*\*VPS \& Geolocation:\*\* Niantic Lightship VPS atau Google ARCore Geospatial API untuk \*anchoring\* objek 3D yang stabil di ruang terbuka.

\* \*\*Backend Real-time:\*\* Firebase / Photon Fusion untuk sinkronisasi posisi avatar dan status \*mini-game\* dengan latensi rendah.

\* \*\*Battery Optimization:\*\* \*Auto-dimming\* dan mode \*Radar 2D Lite\* jika kamera AR tidak diarahkan ke depan selama lebih dari 30 detik.



\---



\## 6. Roadmap MVP (Minimum Viable Product)



1\. \*\*Fase 1 (Alpha - Bulan 1–2):\*\* Sistem Radar 2D \& Avatar 3D dasar di 1 lokasi uji coba (misal: 1 taman kota besar atau 1 mall).

2\. \*\*Fase 2 (Beta - Bulan 3–4):\*\* Integrasi AR penuh, fitur \*Aura Status\*, dan 1 \*mini-game\* (\*Toss \& Catch\*).

3\. \*\*Fase 3 (Launch - Bulan 5–6):\*\* Ekspansi ke 3 tipe \*venue\* (Taman, Mall, Lapangan), sistem \*Blur-to-Clear Profile\*, dan kerja sama \*brand\* lokal (kafe/retail) untuk \*voucher mini-game\*.



\---



\## 7. Metrik Keberhasilan (KPIs)



\* \*\*Icebreaker Conversion Rate:\*\* Persentase lemparan interaksi AR yang dibalas oleh target (Target: > 35%).

\* \*\*Average Session Duration per Venue:\*\* Berapa lama pengguna membuka aplikasi saat berada di zona aktif (Target: 8–12 menit).

\* \*\*Real-World Meet Rate:\*\* Jumlah koneksi yang berakhir pada \*Mutual Check-In\* di titik temu.



\---


# Game Design Document (GDD) — Product Manager Simulator

> **Status:** Single Source of Truth (Vertical Slice — Chapter 1)  
> **Platform:** Web Browser (2D Pixel Art)  
> **Tech Stack:** React, TypeScript, Tailwind CSS, Phaser 3, Zustand  

---

## 1. High Concept & Setting

**Product Manager Simulator** adalah game simulasi karir dan kehidupan sehari-hari (2D pixel art) di mana pemain berperan sebagai Product Manager di sebuah perusahaan teknologi yang sedang berkembang.

- **Kota:** **Arunika** — kota modern fiktif di Indonesia dengan perpaduan hunian urban, kawasan bisnis dinamis, dan budaya kerja startup modern.
- **Perusahaan:** **Kataloka Digital** — startup teknologi berukuran ~35 karyawan.
- **Produk Utama:** **Kataloka Bisnis** — aplikasi operasional terpadu untuk membantu UMKM di Indonesia (pencatatan, operasional harian, dan pertumbuhan bisnis).
- **Lokasi Utama (Chapter 1):**
  - **Harmoni Residence** — apartment tempat tinggal pemain (cek pesan, kalender, istirahat, dan dekorasi ruang).
  - **Kataloka Digital Office (Business District)** — kantor tempat pemain berkolaborasi dengan tim, melakukan discovery, dan mengambil keputusan produk.

---

## 2. Karakter Utama (6 NPC)

| Nama | Peran | Fokus Utama di Kataloka Digital |
| :--- | :--- | :--- |
| **Sarah Williams** | CEO | Visi perusahaan, strategi bisnis, ekspektasi stakeholder & investor. |
| **Olivia Chen** | Head of Product | Mentor langsung pemain, standar kualitas produk, roadmap, dan proses discovery. |
| **Kevin Park** | Tech Lead | Arsitektur teknis, estimasi engineering, stabilitas sistem, dan manajemen tech debt. |
| **Maya Putri** | Product Designer | Riset pengguna, UX/UI design, prototipe, dan validasi desain bersama UMKM. |
| **Daniel Carter** | Growth Lead | Akuisisi pengguna, retensi, eksperimen pertumbuhan, dan metrik bisnis. |
| **Nina** | Customer Success Lead | Suara pengguna (UMKM), feedback lapangan, keluhan pelanggan, dan retensi akun. |

---

## 3. Core Gameplay Loop

Game menggunakan sistem **Controlled Time (07:00 – 22:00)** di mana waktu tidak berjalan terlalu cepat secara pasif, melainkan maju berdasarkan aktivitas dan keputusan pemain.

1. **Pagi di Apartment (`Harmoni Residence` — mulai 07:00):**
   - Mengecek pesan masuk, notifikasi tim, dan jadwal/kalender harian.
   - Merencanakan prioritas hari itu sebelum berangkat.
2. **Berangkat ke Kantor (`Business District` — Kataloka Digital Office):**
   - Berinteraksi dengan rekan kerja (6 NPC utama) dan tim lintas fungsi.
   - Menjalankan tugas-tugas inti Product Manager (riset, wawancara user, merumuskan kebutuhan, menyusun backlog).
   - Mengambil **keputusan berkonsekuensi** yang memengaruhi metrik produk, tim, dan reputasi.
3. **Relasi & Kehidupan Sosial:**
   - Membangun pertemanan dan opsi **romance (slow burn, tanpa paksaan)** melalui percakapan, pilihan empatik, dan momen di luar rapat.
4. **Sore / Malam di Apartment (hingga 22:00):**
   - Relaksasi, evaluasi progres harian, serta **dekorasi apartment** untuk mempersonalisasi ruang tinggal pemain.
   - Tidur untuk menutup hari dan melanjutkan ke hari berikutnya.

---

## 4. Variabel & Metrik PM

Enam variabel inti yang mencerminkan performa pemain sebagai Product Manager dan kesehatan produk/perusahaan:

1. **Product Quality** — Kualitas pengalaman pengguna, stabilitas, dan relevansi solusi Kataloka Bisnis bagi UMKM.
2. **Team Trust** — Kepercayaan tim engineering, design, dan operasional terhadap kepemimpinan dan kejelasan arahan pemain.
3. **Stakeholder Trust** — Kepercayaan pimpinan (CEO, Head of Product, Growth) terhadap keputusan strategis dan komunikasi pemain.
4. **Delivery Progress** — Kemajuan eksekusi fitur, ketepatan target, dan kelancaran alur kerja tim.
5. **Company Performance** — Dampak bisnis keseluruhan terhadap pertumbuhan dan kesehatan Kataloka Digital.
6. **Player Reputation** — Reputasi personal pemain di dalam perusahaan dan ekosistem produk Arunika.

---

## 5. Arahan Visual & UI

- **Gaya Visual:** High-detail 2D Pixel Art.
- **Standar Dimensi Aset:**
  - **Tile Map:** `32 × 32 px`
  - **Character Sprite:** `32 × 48 px`
  - **Character Portrait:** `128 × 128 px`
- **Gaya UI:** Modern, bersih, dan hangat — menggabungkan kanvas pixel art dengan overlay React modern.
- **Palet Warna Utama:**
  - **Purple** (aksen utama / identitas produk)
  - **Warm Cream** (latar kartu / panel ramah mata)
  - **Muted Pink** (aksen sosial / relasi / highlight lembut)
  - **Soft Blue** (informasi / metrik / elemen produktivitas)

---

## 6. Scope MVP — Vertical Slice Chapter 1

Vertical Slice difokuskan pada **Chapter 1 (Levels 1–10)** yang membekali pemain dengan fondasi disiplin Product Management:

1. **Product Discovery** — Mengidentifikasi peluang dan masalah nyata yang dihadapi pengguna UMKM.
2. **User Needs** — Menggali kebutuhan inti pengguna melalui empati, riset, dan masukan Customer Success.
3. **Requirement Gathering** — Menerjemahkan kebutuhan bisnis dan pengguna menjadi spesifikasi yang jelas dan terukur.
4. **Backlog Management** — Memprioritaskan item pekerjaan secara realistis bersama tim engineering dan design.

---

## 7. Arsitektur Teknis (Pondasi)

- **Rendering & World Simulation:** Phaser 3 (`pixelArt: true`, Arcade Physics, full-viewport canvas).
- **UI & Overlay:** React + Tailwind CSS berada di layer atas kanvas Phaser.
- **State Management:** Zustand (`useGameStore`) menyimpan state lintas React & Phaser (waktu, hari, lokasi, variabel PM).
- **Komunikasi React ↔ Phaser:** Event-driven melalui `EventBus` (`Phaser.Events.EventEmitter`) agar kode UI dan game engine tetap terpisah bersih.

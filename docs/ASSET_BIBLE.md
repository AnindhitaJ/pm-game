# Asset Bible — Product Manager Simulator (Static Visual Novel)

> **Status:** Single Source of Truth — Visual & Asset Standards  
> **Architecture:** Static Visual Novel (Full Pixel Art) — React + TypeScript + Tailwind CSS + Zustand  

---

## 1. Art Style

- **Style:** **Cozy Modern Pixel Art VN**
- **Rendering:** Crisp pixel art (`image-rendering: pixelated`) untuk seluruh background, karakter bust, portrait, dekorasi kamar, dan ikon UI.
- **Atmosphere:** Hangat, bersih, modern urban Indonesia (Kota Arunika & Kataloka Digital), tanpa visual gelap berlebihan atau clutter.

---

## 2. Official Color Palette

| Role | Color Name | Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| Primary Accent | **Royal Purple** | `#7252A5` | Header, tombol utama, border frame pixel-art, badge aktif |
| Secondary Purple | **Lavender** | `#A88BCB` | Hover state, aksen sekunder, highlight ringan |
| Soft Tint | **Soft Lilac** | `#E8DDF3` | Latar tab sekunder, border halus, highlight kartu |
| Surface / Paper | **Warm Cream** | `#FFF5E8` | Latar panel dialog, modal, kartu HUD, frame smartphone |
| Social / Warmth | **Dusty Pink** | `#E8B8C6` | Relasi/Contacts, notifikasi unread, aksen kehangatan |
| Info / Tech | **Soft Blue** | `#A8C5D5` | Metrik PM, Backlog Board, status informasi & kalender |
| Earth / Wood | **Warm Brown** | `#A77E62` | Aksen furnitur, dekorasi apartment, nuansa cozy |
| Ink / Outline | **Charcoal** | `#55505D` | Teks utama, pixel border/shadow, kontras yang ramah mata |

---

## 3. Asset Dimensions Standard

| Asset Type | Resolution | Aspect / Notes |
| :--- | :--- | :--- |
| **Background** | `1920 × 1080 px` | Rasio 16:9 untuk seluruh ruangan & lokasi (`day` / `evening` / `night`) |
| **Portrait (Avatar)** | `512 × 512 px` | Ikon kontak, chat avatar, kartu profil |
| **Half-body Bust** | `768 × 1024 px` | Portrait dialog utama di `VNStage` |
| **UI Icons** | `32 × 32 px` | Ikon toolbar, smartphone apps, indikator aksi |
| **Decorative Items** | `128 × 128 px` | Item dekorasi Harmoni Residence (Arunika Central Shop) |

---

## 4. Portrait Format & Expressions

- **Format:** **Hybrid**
  - **Half-body / Bust (`768×1024`):** Digunakan pada dialog utama di `VNStage` agar ekspresi wajah jelas dan dekat dengan pemain.
  - **Full-body:** Disiapkan untuk scene spesial, momen cerita penting, & layar Wardrobe.
- **4 Ekspresi Wajib per Karakter:**
  - `neutral.png` — Netral / tenang
  - `smile.png` — Tersenyum / antusias
  - `thinking.png` — Berpikir / analitis
  - `surprised.png` — Terkejut / respons mendadak

---

## 5. Directory Structure (`public/assets/`)

```text
public/assets/
├── characters/
│   ├── sarah/           # neutral.png, smile.png, thinking.png, surprised.png
│   ├── olivia/          # neutral.png, smile.png, thinking.png, surprised.png
│   ├── kevin/           # neutral.png, smile.png, thinking.png, surprised.png
│   ├── maya/            # neutral.png, smile.png, thinking.png, surprised.png
│   ├── daniel/          # neutral.png, smile.png, thinking.png, surprised.png
│   ├── nina/            # neutral.png, smile.png, thinking.png, surprised.png
│   └── protagonist/     # (alias / full-body masa depan)
├── protagonist/
│   ├── male/            # neutral.png, smile.png, thinking.png, surprised.png
│   └── female/          # neutral.png, smile.png, thinking.png, surprised.png
├── backgrounds/
│   ├── apartment/       # main-day.png, main-evening.png
│   ├── office/          # main-day.png, main-evening.png
│   ├── meeting-room/    # main-day.png
│   ├── restaurant/      # warung-lunch.png
│   └── city/            # street-night.png
├── ui/                  # Ikon UI 32x32 px
└── items/               # Item dekorasi apartment 128x128 px
```

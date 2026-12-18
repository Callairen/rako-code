# Rako Code 🦝🐟

**Belajar coding berbasis blok bareng Rako, si rakun putih.** · *A gamified block-coding adventure for kids with Rako the white raccoon.*

Gratis, tanpa akun, tanpa pelacak, berjalan offline. · Free, no account, no tracking, works offline.

![Landing](docs/screenshots/landing.png)

| Peta · Map | Main · Play |
| --- | --- |
| ![Map](docs/screenshots/map.png) | ![Play](docs/screenshots/play.png) |
| Akuarium · Aquarium | Avatar |
| ![Aquarium](docs/screenshots/aquarium.png) | ![Avatar](docs/screenshots/avatar.png) |

## Fitur · Features
- 6 dunia, 54 level, 6 kuis · *6 worlds, 54 levels, 6 quizzes*: sequences → loops → conditions → drawing → functions & variables → debugging.
- Blockly dengan petunjuk 3 tahap, anggaran blok, dan tampilan kode JS/Python · *Blockly with 3-step hints, a block budget and JS/Python code view*.
- XP, bintang, kerang, 60 ikan, akuarium, avatar, 22 lencana, misi harian, ombak harian · *XP, stars, shells, 60 fish, aquarium, avatar, 22 badges, daily missions, daily wave*.
- Pusat Guru: PIN dewasa, mode kelas, batas waktu, rencana pelajaran cetak (CSTA) · *Teacher Hub: adult PIN, classroom mode, time limit, printable CSTA lesson plans*.
- Kode Simpan (teks + QR) dan cadangan JSON · *Save Code (text + QR) and JSON backup*.
- Bahasa Indonesia & English, keyboard, kontras tinggi, kurangi gerakan, PWA offline.

## Mulai · Quick start
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static site in dist/
```
Node 22+ (lihat `.nvmrc`).

## Skrip · Scripts
| Perintah | Fungsi |
| --- | --- |
| `npm run lint` | ESLint + Prettier |
| `npm run typecheck` | TypeScript strict |
| `npm test` | Vitest (engine, kurikulum, progres, persistensi, aset) |
| `npm run e2e` | Playwright + axe (membangun situs dulu) |
| `npm run lighthouse` | Lighthouse CI (≥ 90) |
| `npm run screenshots` | memperbarui gambar README |

## Deploy ke GitHub Pages
1. Push ke GitHub (cabang `main`).
2. Di **Settings → Pages**, pilih **Source: GitHub Actions**.
3. Workflow `deploy.yml` membangun dengan `VITE_BASE=/<nama-repo>/` dan menerbitkan. Tanpa secret.

Untuk build manual di subpath: `VITE_BASE=/nama-repo/ npm run build`.

## Struktur · Structure
Lihat [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Menulis level: [`docs/LEVEL_AUTHORING.md`](docs/LEVEL_AUTHORING.md). Gaya visual: [`docs/STYLE_GUIDE.md`](docs/STYLE_GUIDE.md). Pedagogi: [`docs/PEDAGOGY.md`](docs/PEDAGOGY.md). Keputusan: [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Privasi · Privacy
Semua data tersimpan di perangkat. Tidak ada akun, analitik, atau permintaan jaringan untuk pemain. · *Everything stays on the device.*

## Lisensi · Licence
Kode dan karya seni: [MIT](LICENSE). Font dan pustaka: lihat [`ASSETS_LICENSE.md`](ASSETS_LICENSE.md). Kontribusi: [`CONTRIBUTING.md`](CONTRIBUTING.md).

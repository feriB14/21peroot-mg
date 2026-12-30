# PERoot Motion Graphics Engine

Video dokumenter motion graphics vertikal (1080×1920, 30 FPS, H.264 + AAC) yang dibuat sepenuhnya dari kode: Remotion, React, SVG, Python, FFmpeg. Tanpa API berbayar, tanpa API key.

## Menjalankan di GitHub Actions
Tab **Actions → Render Video → Run workflow** (muncul setelah workflow ada di branch `main`).
Input: `video_title` (opsional), `project_config` (default `projects/default.json`), `preview_only`.
Hasil: artifact `video-<nomor>` (MP4, SRT, laporan QC), disimpan 7 hari. Jika gagal: artifact `render-logs-<nomor>`.
Pull Request otomatis menjalankan lint, test, dan preview saja.

## Menjalankan lokal (Node 22, Python 3, FFmpeg)
```
npm ci && pip install -r requirements.txt
npm run validate   # cek konfigurasi
npm test
npm run stills     # output/contact-sheet.png
npm run preview    # 1 detik per scene, 360×640
npm run render     # video penuh + QC
npm run studio     # editor visual Remotion (tanpa audio/envelope)
```
Variabel: `VIDEO_TITLE`, `PROJECT_CONFIG`, `RENDER_CONCURRENCY`, `CHUNK_FRAMES`, `BROWSER_EXECUTABLE`.
Render dipecah per potongan dan bisa dilanjutkan bila terputus.

## Mengganti topik
Salin `projects/default.json`, ubah teks, warna, visual, kamera, transisi, dan sfx, lalu isi `project_config` dengan path file itu.
- Minimal 12 scene; `duration` harus sama dengan total durasi scene (minimal 120).
- `visual`: dawn, village, clock, gears, city, network, screens, charts, morph, crowd, paths, sprout.
- Transisi: fade, slide, zoom, wipe, iris. SFX: whoosh, chime, boom, tick.
- Ilustrasi bersifat tematik; topik yang jauh berbeda mungkin butuh visual baru di `src/scenes/` (daftarkan di `src/config/visuals.ts` dan `src/scenes/index.ts`).

## Narasi suara
**Video default belum punya suara narator**: hanya teks subtitle, ambience prosedural, dan sfx.
Untuk menambahkannya, taruh `public/narasi/<id-scene>.wav` (atau `.mp3`) lalu set `"narrationDir": "public/narasi"` di konfigurasi.
Subtitle mengikuti panjang tiap file (pembagian antar baris proporsional, bukan per kata) dan musik otomatis diredam. Rekaman lebih panjang dari scene akan terpotong/bertumpuk, jadi sesuaikan `duration`.

Piper TTS tidak diintegrasikan: lisensi dataset suara `id_ID-news_tts` belum bisa diverifikasi (ada sumber yang menyebut non-komersial). Periksa sendiri sebelum memakainya.

## Struktur
`src/config` skema · `src/engine` timeline & komposisi · `src/animations` preset · `src/camera` · `src/transitions` · `src/components` · `src/scenes` · `src/subtitles` · `scripts` (render, audio, validasi, QC) · `tests` · `projects`.

## Lisensi & biaya
- Semua ilustrasi, musik, dan sfx dibuat oleh kode di repo ini. Tidak ada asset unduhan.
- Font Inter dan Playfair Display: SIL OFL 1.1 (paket `@fontsource`).
- Remotion punya [lisensi sendiri](https://remotion.dev/license): gratis untuk individu dan organisasi kecil (hingga 3 orang); selain itu perlu lisensi berbayar.
- GitHub Actions: runner standar gratis untuk repo publik; repo privat memakai kuota menit bulanan sesuai paket akun.

## Belum ada
Motion blur (menggandakan biaya render), suara narator, dan tracking kamera yang mengikuti objek (baru pan/zoom/parallax).

## Panel web
Aktifkan: Settings → Pages → Deploy from a branch → `main` / `/docs`. Buka https://ferib14.github.io/21peroot-mg/ , isi token fine-grained (repo ini saja, Contents: Read and write), unggah JSON dan TSX. Token tidak disimpan. Render otomatis berjalan setiap ada perubahan `projects/*.json` di `main`.
Visual sendiri: `src/custom/<nama>.tsx` (lihat `cangkir.tsx`) lalu `"visual": "custom:<nama>"`. TSX dijalankan saat render, jadi unggah hanya kode yang Anda percaya.

## Narasi otomatis (Edge TTS, opsional, bawaannya mati)
Tambahkan di konfigurasi: `"tts": { "engine": "edge", "voice": "id-ID-ArdiNeural", "rate": "+0%" }` (suara wanita: `id-ID-GadisNeural`), dengan `audio.enabled: true`.
Rekaman di `narrationDir` didahulukan. Scene diperpanjang bila narasi kepanjangan. Butuh internet saat render.
**Risiko:** `edge-tts` memakai layanan Read Aloud Microsoft secara tidak resmi. Tidak ada izin komersial tertulis dan layanan bisa berhenti kapan saja. Untuk video yang dimonetisasi, pakai rekaman sendiri.

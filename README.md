# BaseBot — v3.1.0

Base WhatsApp bot pakai `@rennzsync/baileys` **v10.10.5-rz12**, dengan plugin
dari repo `RennZSync/plugins` sudah digabung dan disesuaikan.
Dulu bernama Base-baileys / RennZ Base Bot, sekarang **BaseBot**.
By RennZSync & Lynna.

Node.js 20 ke atas (dites di Node 20.20.2).

## Yang berubah di v3.1.0

- Rename proyek: **Base-baileys → BaseBot** (package `basebot`, nama bot
  default `BaseBot`, banner start BaseBot).
- Dependency `@rennzsync/baileys` naik dari `10.10.5-rz03` ke
  **`10.10.5-rz12`**: registry typename GenAI hasil bedah APK WA 2.27.1.71,
  helper wa-features, perbaikan ketahanan VoIP (timeout/retry/engine
  rebuild), group call peserta eksplisit ala zapo + bare-ack grace +
  fallback call link otomatis.
- Plugin baru `plugins/group-callplaygc.js`: `.callplaygc` putar audio di
  voice call grup (reply audio/URL), `.callstopgc` stop. Butuh
  `node-datachannel` (sudah ditambah ke dependencies) + `ffmpeg` di PATH.
  Restart bot setelah update lib, jangan cuma hot-reload plugin.

## Yang berubah di v3.0.0

- Dependency `@rennzsync/baileys` naik dari `^10.6.0` ke **`10.10.5-rz03`**
  (versi yang sama dengan repo `baileys` kamu).
- 45 plugin dari repo `plugins` masuk, di-flatten supaya cocok dengan loader
  `plugins/*.js` milik base ini.
- Import `baileys` (nama paket lama) diganti `@rennzsync/baileys`.
- Import relatif plugin diarahkan ulang ke `lib/` base ini.
- Ditambah lapisan kompatibilitas `lib/ui/MessageBuilder.js`, jadi plugin
  lama yang masih mengimpor `AIRich`, `Button`, `Carousel`, `Toolkit`,
  `Typenames` tetap jalan di baileys v10.
- Ditambah `lib/core/uploadImage.js`, `lib/core/uploadFile.js` (dulu hilang,
  padahal dipakai `lib/core/sticker.js`), dengan beberapa backend upload
  dan fallback.
- Ditambah `lib/scraper/youtube.js` berisi `searchYoutube()` dan
  `getYoutubeDirectUrl()` — plugin `search-ytplay.js` mengimpornya, tapi
  file itu tidak pernah ada di repo plugins.
- Ditambah `lib/Func.js` (helper `Func.Styles`, dll), `global.proto`,
  `global.antibug`, `global.loginMethod`.
- Ditambah `scripts/check.mjs` — `npm run check` menguji semua modul bisa
  di-import.
- 4 plugin `crash-*` (RennZSync, freeze, hard, richfc) **tidak dimasukkan**:
  isinya menembakkan payload yang bikin WhatsApp crash, dan sudah ditandai
  usang oleh pembuatnya sendiri. Kalau tetap mau, ambil dari repo `plugins`.

## Setup

```bash
npm install
```

Butuh `ffmpeg` terpasang di sistem untuk plugin yang mengonversi audio/video.

## Konfigurasi

Edit `config.js`:

| Isi | Keterangan |
|---|---|
| `global.pairingNumber` | Nomor WA buat pairing code, format 628xxxx |
| `global.customPairingCode` | 8 karakter alfanumerik (`RENZSYNC`), atau `''` untuk random |
| `global.owner` | `[['628xxxx', 'Nama', true]]` |
| `global.prefix` | default `/^[./!#]/` |
| `global.loginMethod` | `'pairing'` (default) atau `'qr'` |
| `global.antibug` | setelan AnchorGuard, default `enabled: false` |
| `global.tgToken` | token bot Telegram, hanya kalau pakai `sticker-telestick` |

## Jalanin

```bash
npm start        # bot
npm run check    # uji semua modul bisa di-import
```

`index.js` adalah launcher (worker thread + auto-restart kalau crash).
Bot beneran jalan di `main.js`.

## Struktur

```
.
├── config.js              owner, prefix, nama bot, antibug, loginMethod
├── index.js               launcher (worker + auto-restart)
├── main.js                koneksi baileys, load plugin, database sqlite
├── handler.js             dispatch command ke plugin
├── scripts/check.mjs      cek import semua plugin & lib
├── lib/
│   ├── simple.js          serialize pesan (m.reply, m.text, m.sender, dst)
│   ├── database.js        skema default user/chat/settings
│   ├── Func.js            helper Func.Styles dll
│   ├── print.js           log pesan
│   ├── useSQLite.js       auth state sqlite
│   ├── core/              anchorguard, attachAntiBug, exif, sticker, uploader
│   ├── ui/                a2ui (+ MessageBuilder kompat)
│   ├── scraper/           29 scraper (tiktok, spotify, ig, yt, dll)
│   └── store/             penyimpanan pesan
└── plugins/               58 plugin (main, owner, info, search, sticker, tools, dll)
```

## Plugin dari repo `plugins`

Nama file diberi awalan folder asalnya, mis. `pluginns/tools/morse.js`
jadi `plugins/tools-morse.js`. Ini karena loader base hanya memindai
`plugins/*.js` satu tingkat, tanpa subfolder.

| Kelompok | Plugin |
|---|---|
| main | `main-menu-a2ui`, `main-creator` |
| info | `info-uptime`, `info-speedtest`, `info-cekwa`, `info-ping-a2ui` |
| group | `group-tagall-hide`, `group-tema`, `group-fullpp`, `group-label_bot` |
| search / downloader | `search-tiktok`, `search-ytplay`, `downloader-pindl`, `downloader-pindl2` |
| sticker | `sticker-sticker`, `sticker-audiosticker`, `sticker-telestick` |
| tools | `tools-scrape`, `tools-rvo`, `tools-swgc`, `tools-swgcv2`, `tools-morse`, `tools-alert`, `tools-cdnwa`, `tools-cekjid`, `tools-izen`, `tools-cfotolive`, `tools-whatmusic`, `tools-typogaleri2` |
| owner | `owner-anchorguard`, `owner-dmsg`, `owner-fakemsg`, `owner-faketag`, `owner-savecanvas`, `owner-EventNotif`, `owner-EventNotif2`, `owner-deploy_vercel`, `owner-kudetakick` |
| lain-lain | `stalker-igstalk`, `game-gameall`, `image-pixelart`, `core-quotedstatus`, `core-quotednewsletter`, `others-tmte2` |

## Catatan

- `plugins/info-ping-a2ui².js` nama aslinya memang pakai karakter `²`.
  Kalau mau dihapus, hapus filenya di folder `plugins/`.
- `sticker-telestick` butuh `global.tgToken` diisi dulu.
- Bagian `lib/scraper` banyak yang memanggil API pihak ketiga; kalau ada
  yang mati, perbaikannya di file scraper masing-masing.

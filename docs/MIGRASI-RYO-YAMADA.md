# Migrasi fitur RYO YAMADA MD ke Lynna Ai

Sumber: https://github.com/himanackerman/RYO-YAMADA-MD- (Hilman), lisensi
GPL-3.0-or-later, dicek 2026-12-26 di commit `74d7552`. Kredit sumber
dipertahankan di dokumen ini. Plugin yang masuk ditulis ulang bersih
mengikuti struktur Lynna Ai, bukan copy mentah, supaya tidak membawa
secret, dependency berat, atau API pihak ketiga yang belum jelas.

## Audit sumber

- 641 plugin di 27 kategori: rpg 88, owner 72, tools 63, game 41,
  downloader 40, ai 39, group 36, maker 35, fun 30, sticker 28,
  anu 24, internet 20, anime 15, info 15, main 14, search 12,
  stalk 12, random 11, quotes 9, image 7, panel 6, sound 6,
  voice 5, audio 4, nsfw 3, quran 3, store 3.
- Baileys sumber: `baileys ^7.2.4` + `baileys-voip`. Lynna Ai sudah
  pakai `@rennzsync/baileys` rz20 dari GitHub (`github:RennZSync/baileys`),
  jadi import `baileys` di plugin sumber diganti `@rennzsync/baileys`
  saat migrasi, dan helper rz20 dipakai bila ada.
- Dependency sumber yang belum ada di Lynna Ai antara lain
  `@bochilteam/scraper`, `@zenaveline/scraper`, `@napi-rs/canvas`,
  `brat-canvas`, `moment-timezone`, `similarity`, `yt-search`,
  `bing-translate-api`, `pdfkit`, `mongoose`, `lowdb`. Tidak
  ditambahkan membabi buta; per batch dinilai perlu atau bisa
  diganti bawaan Node / yang sudah ada.
- Ada file dengan pola secret-like (api key/token tertanam) di
  downloader/info/owner sumber. Itu tidak ikut; fitur sejenis
  hanya masuk dengan key milik sendiri lewat `.env`.
- Kategori nsfw, spamtag, dan fitur bug/crash/ban orang tidak
  dimigrasi.

## Perbedaan struktur

- Sumber: `plugins/<kategori>/<nama>.js`, import lib `../../lib/...`.
- Lynna Ai: `plugins/<kategori>-<nama>.js` datar, loader membaca
  folder `plugins/` saja. Nama file hasil migrasi mengikuti pola
  Lynna Ai, tag kategori tetap di `handler.tags`.
- Handler Lynna Ai: `plugin.all`/`plugin.before` dipanggil dengan
  `this = conn`, extra berisi conn/args/text/command/usedPrefix/
  isOwner/isAdmin/isBotAdmin. Field `owner/group/admin/botAdmin/
  private` dihormati handler.

## Rencana batch

1. Fun/quotes mandiri tanpa API dan tanpa dependency baru. (jalan)
2. Tools teks/converter mandiri, lalu info/search yang API-nya jelas.
3. Downloader per platform, satu-satu, scraper ditulis di
   `lib/scraper/` Lynna Ai.
4. Sticker/maker dengan sharp/ffmpeg yang sudah ada.
5. Game dengan state terbatas, lalu RPG (butuh skema database
   Lynna Ai, jangan bawa database sumber).
6. Group/owner yang aman, AI dengan key sendiri, anime/internet.
7. Panel/store/voice terakhir, dinilai per fitur.

## Sudah masuk

Batch 1 (2026-12-26): `fun-apakah.js` (apakah/bisakah/benarkah),
`fun-kerangajaib.js`, `fun-alay.js`, `quotes-pantun.js` (pantun
lokal, bukan fetch JSON pihak ketiga seperti sumber).

Batch 2 (2026-12-26): loader rekursif subfolder `plugins/<kategori>/`
(pola getPluginFiles + fs.watch recursive), LICENSE GPL-3.0-or-later +
NOTICE kredit Hilman, pairing platform config (android/linux).
55 plugin baru ditulis ulang bersih: tools 16, fun 5, quotes 6,
game 20, random 8. Total plugin Lynna Ai 124. Sisa migrasi dari 641
sumber: sekitar 582 fitur (termasuk yang sengaja tidak dimigrasi:
nsfw/spamtag/bug/secret). WA asli belum dites batch ini.

Batch 3 downloader (2026-12-26): 30 plugin baru di
`plugins/downloader/` (total downloader 32 file termasuk pindl/pindl2
lama), 70 command, mencakup 40 file downloader sumber (varian
v2/v3 digabung jadi alias command satu file per platform):
aio, applemusic, bilibili, capcut, dailymotion, douyin, facebook,
gitclone, googledrive, instagram, igaudio, instatiktok, mediafire,
pixiv, play, reddit, sfile, soundcloud, spotify, threads, tiktok,
ttimg, ttmusic, twitter, videy, vimeo, wallpaper, ytmp3, ytmp4,
ytpost. Scraper bersama `lib/scraper/downloader.js`: provider API
publik nexray/faa bisa diganti lewat `.env` (`DL_API_NEXRAY`,
`DL_API_FAA`, `DL_API_KEY` key sendiri, contoh `.env.example`),
direct scrape untuk tiktok (tikwm), gitclone (codeload GitHub),
gdrive, mediafire, pixiv, sfile, videy, ytthumb. Secret tertanam
sumber tidak ikut. Tampilan caption MD seragam + helper tombol
`buildTypedNativeFlowButton` @rennzsync/baileys rz20 di lib.
Syntax 33/33 + mock handler 30 plugin/70 command tanpa duplikat
lolos. WA asli + API publik per platform belum dites satu-satu;
API pihak ketiga bisa berubah/mati sewaktu-waktu.
Sisa migrasi dari 641 sumber: sekitar 542 fitur.

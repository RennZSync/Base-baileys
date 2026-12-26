const kamus = ['apel', 'ayam', 'api', 'air', 'anak', 'angin', 'awan', 'buku', 'bola', 'bunga', 'bulan', 'bintang', 'bebek', 'beras', 'cabai', 'cermin', 'cinta', 'dada', 'daun', 'domba', 'desa', 'ember', 'elang', 'emas', 'gajah', 'gula', 'gunung', 'gitar', 'hujan', 'hutan', 'ikan', 'istana', 'jalan', 'jembatan', 'jendela', 'kucing', 'kuda', 'kertas', 'kursi', 'kamera', 'lampu', 'laut', 'lemari', 'mangga', 'mata', 'meja', 'motor', 'nasi', 'naga', 'nenek', 'ombak', 'orang', 'obat', 'pintu', 'pasar', 'pisang', 'pohon', 'pulau', 'rusa', 'rumah', 'roti', 'sapi', 'sekolah', 'sungai', 'semangka', 'taman', 'telur', 'tomat', 'topi', 'ular', 'udang', 'ungu', 'wajan', 'wortel', 'yoyo', 'zebra']
const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 120000
const MAKS_RONDE = 10
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function giliran(m, kataUser, usedPrefix, command) {
  const aktif = sesi.get(m.chat)
  const kata = kataUser.trim().toLowerCase()
  if (!/^[a-z]{3,}$/.test(kata)) return null
  if (kata[0] !== aktif.terakhir.at(-1)) return null
  if (aktif.dipakai.has(kata)) return `⚠️ Kata *${kata}* sudah dipakai. Cari kata lain berawalan *${aktif.terakhir.at(-1).toUpperCase()}*.`
  aktif.dipakai.add(kata)
  aktif.ronde++
  if (aktif.ronde >= MAKS_RONDE) {
    sesi.delete(m.chat)
    return `🏆 Kamu bertahan ${MAKS_RONDE} ronde. Kamu menang!`
  }
  const calon = kamus.filter(k => k[0] === kata.at(-1) && !aktif.dipakai.has(k))
  if (!calon.length) {
    sesi.delete(m.chat)
    return `🏆 Bot kehabisan kata berawalan *${kata.at(-1).toUpperCase()}*. Kamu menang dalam ${aktif.ronde} ronde!`
  }
  const bot = pick(calon)
  aktif.dipakai.add(bot)
  aktif.terakhir = bot
  aktif.sampai = Date.now() + BATAS_MS
  return `✅ *${kata}* → bot: *${bot}*\nRonde ${aktif.ronde}/${MAKS_RONDE}. Lanjut kata berawalan *${bot.at(-1).toUpperCase()}*, atau *${usedPrefix}${command} nyerah*.`
}

let handler = async (m, { args, text, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    return m.reply(`🏳️ Permainan berhenti di ronde ${aktif.ronde}.`)
  }
  if (aktif && text) {
    const hasil = giliran(m, text, usedPrefix, command)
    if (hasil) return m.reply(hasil)
  }
  if (aktif) return m.reply(`⏳ Sambung kata masih berjalan. Kata terakhir bot: *${aktif.terakhir}*, lanjutkan dengan awalan *${aktif.terakhir.at(-1).toUpperCase()}*.`)
  const awal = pick(kamus)
  sesi.set(m.chat, { terakhir: awal, dipakai: new Set([awal]), ronde: 0, sampai: Date.now() + BATAS_MS })
  return m.reply(`🔗 *SAMBUNG KATA*\n\nBot mulai: *${awal}*\nBalas dengan kata berawalan *${awal.at(-1).toUpperCase()}* (minimal 3 huruf, tidak boleh mengulang). Bertahan ${MAKS_RONDE} ronde untuk menang.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  const hasil = giliran(m, String(m.text || ''), '.', 'sambungkata')
  if (!hasil) return false
  await m.reply(hasil)
  return true
}

handler.help = ['sambungkata']
handler.tags = ['game']
handler.command = /^s(ambung)?kata$/i
handler.exp = 15

export default handler

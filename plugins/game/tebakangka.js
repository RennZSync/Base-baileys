const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 120000
const KESEMPATAN = 7

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function tebak(m, angka, usedPrefix, command) {
  const aktif = sesi.get(m.chat)
  if (!aktif) return null
  aktif.sisa--
  if (angka === aktif.target) {
    sesi.delete(m.chat)
    return `🎉 Tepat, ${m.name || 'kamu'}! Angkanya *${aktif.target}*, ketebak dalam ${KESEMPATAN - aktif.sisa} tebakan.`
  }
  if (aktif.sisa <= 0) {
    sesi.delete(m.chat)
    return `💥 Kesempatan habis. Angkanya *${aktif.target}*. Main lagi: *${usedPrefix}${command}*`
  }
  return angka < aktif.target
    ? `⬆️ Terlalu kecil. Sisa kesempatan: ${aktif.sisa}`
    : `⬇️ Terlalu besar. Sisa kesempatan: ${aktif.sisa}`
}

let handler = async (m, { args, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    return m.reply(`🏳️ Angkanya tadi *${aktif.target}*.`)
  }
  if (aktif && /^\d+$/.test(aksi)) {
    const angka = Number(aksi)
    if (angka < 1 || angka > 100) return m.reply('Angkanya antara 1 sampai 100 ya.')
    return m.reply(tebak(m, angka, usedPrefix, command))
  }
  if (aktif) return m.reply(`⏳ Tebakan masih berjalan, sisa kesempatan ${aktif.sisa}. Kirim angka 1-100 langsung di chat, atau *${usedPrefix}${command} nyerah*.`)
  sesi.set(m.chat, { target: Math.floor(Math.random() * 100) + 1, sisa: KESEMPATAN, sampai: Date.now() + BATAS_MS })
  return m.reply(`🎲 *TEBAK ANGKA*\n\nAku memikirkan angka 1-100. Kamu punya ${KESEMPATAN} kesempatan.\nKirim tebakanmu langsung di chat.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  const teks = String(m.text || '').trim()
  if (!/^\d+$/.test(teks)) return false
  const angka = Number(teks)
  if (angka < 1 || angka > 100) return false
  await m.reply(tebak(m, angka, '.', 'tebakangka'))
  return true
}

handler.help = ['tebakangka']
handler.tags = ['game']
handler.command = /^(tebakangka|angka)$/i
handler.exp = 10

export default handler

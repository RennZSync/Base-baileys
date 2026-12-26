const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 120000
const nilaiKartu = { A: 11, J: 10, Q: 10, K: 10 }

function dekBaru() {
  const dek = []
  for (const simbol of ['♠️', '♥️', '♦️', '♣️']) for (const rank of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) dek.push({ rank, simbol })
  for (let i = dek.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[dek[i], dek[j]] = [dek[j], dek[i]]
  }
  return dek
}

function total(kartu) {
  let jumlah = kartu.reduce((s, k) => s + (nilaiKartu[k.rank] || Number(k.rank)), 0)
  let as = kartu.filter(k => k.rank === 'A').length
  while (jumlah > 21 && as > 0) {
    jumlah -= 10
    as--
  }
  return jumlah
}

const tampil = kartu => kartu.map(k => `${k.rank}${k.simbol}`).join(' ')

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function status(aktif, sembunyi = true) {
  const bot = sembunyi ? `${tampil([aktif.bot[0]])} 🂠` : `${tampil(aktif.bot)} (${total(aktif.bot)})`
  return `🃏 Kartu bot: ${bot}\n🎴 Kartumu: ${tampil(aktif.kamu)} (${total(aktif.kamu)})`
}

function selesai(m, aktif, pesan) {
  sesi.delete(`${m.chat}|${m.sender}`)
  return `${pesan}\n\n${status(aktif, false)}`
}

function aksi(m, pilihan, usedPrefix, command) {
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  if (!aktif) return null
  if (pilihan === 'hit' || pilihan === 'tambah') {
    aktif.kamu.push(aktif.dek.pop())
    aktif.sampai = Date.now() + BATAS_MS
    if (total(aktif.kamu) > 21) return selesai(m, aktif, '💥 Bust! Kartumu lewat 21, bot menang.')
    if (total(aktif.kamu) === 21) return aksi(m, 'stand', usedPrefix, command)
    return `${status(aktif)}\n\nLanjut *${usedPrefix}${command} hit* atau *${usedPrefix}${command} stand*.`
  }
  if (pilihan === 'stand' || pilihan === 'cukup') {
    while (total(aktif.bot) < 17) aktif.bot.push(aktif.dek.pop())
    const kamu = total(aktif.kamu)
    const bot = total(aktif.bot)
    if (bot > 21) return selesai(m, aktif, '🎉 Bot bust! Kamu menang.')
    if (kamu > bot) return selesai(m, aktif, '🎉 Kamu menang!')
    if (kamu < bot) return selesai(m, aktif, '😆 Bot menang.')
    return selesai(m, aktif, '🤝 Seri!')
  }
  return null
}

let handler = async (m, { args, usedPrefix, command }) => {
  bersihkan()
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  const pilihan = (args[0] || '').toLowerCase()
  if (aktif && (pilihan === 'nyerah' || pilihan === 'stop')) {
    sesi.delete(kunci)
    return m.reply('🏳️ Permainan blackjack berhenti.')
  }
  if (aktif && pilihan) {
    const hasil = aksi(m, pilihan, usedPrefix, command)
    if (hasil) return m.reply(hasil)
  }
  if (aktif) return m.reply(`⏳ Permainan masih berjalan:\n\n${status(aktif)}\n\n*${usedPrefix}${command} hit* untuk tambah kartu, *${usedPrefix}${command} stand* untuk berhenti.`)
  const dek = dekBaru()
  const baru = { dek, kamu: [dek.pop(), dek.pop()], bot: [dek.pop(), dek.pop()], sampai: Date.now() + BATAS_MS }
  sesi.set(kunci, baru)
  if (total(baru.kamu) === 21) return m.reply(selesai(m, baru, '🎉 Blackjack! Kamu langsung menang.'))
  return m.reply(`🃏 *BLACKJACK*\n\n${status(baru)}\n\n*${usedPrefix}${command} hit* untuk tambah kartu, *${usedPrefix}${command} stand* untuk berhenti. Dekat 21 tanpa lewat untuk menang.`)
}

handler.before = async m => {
  const aktif = sesi.get(`${m.chat}|${m.sender}`)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(`${m.chat}|${m.sender}`)
    return false
  }
  const teks = String(m.text || '').trim().toLowerCase()
  if (teks !== 'hit' && teks !== 'stand') return false
  await m.reply(aksi(m, teks, '.', 'blackjack'))
  return true
}

handler.help = ['blackjack', 'blackjack hit|stand']
handler.tags = ['game']
handler.command = /^(blackjack|bj)$/i
handler.exp = 15

export default handler

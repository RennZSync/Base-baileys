const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 120000
const KOTAK = 9
const JUMLAH_BOM = 2

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function tampil(aktif, bukaSemua = false) {
  const sel = []
  for (let i = 0; i < KOTAK; i++) {
    if (bukaSemua && aktif.bom.has(i)) sel.push('💣')
    else if (aktif.terbuka.has(i)) sel.push('💎')
    else sel.push(`${i + 1}️⃣`)
  }
  return `${sel.slice(0, 3).join(' ')}\n${sel.slice(3, 6).join(' ')}\n${sel.slice(6, 9).join(' ')}`
}

function pilih(m, posisi, usedPrefix, command) {
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  if (!aktif) return null
  if (aktif.terbuka.has(posisi)) return `⚠️ Kotak ${posisi + 1} sudah dibuka.\n\n${tampil(aktif)}`
  if (aktif.bom.has(posisi)) {
    sesi.delete(kunci)
    return `💥 BOOM! Kotak ${posisi + 1} berisi bom. Poin ${aktif.poin} hangus.\n\n${tampil(aktif, true)}`
  }
  aktif.terbuka.add(posisi)
  aktif.poin += 10
  aktif.sampai = Date.now() + BATAS_MS
  if (aktif.terbuka.size >= KOTAK - JUMLAH_BOM) {
    sesi.delete(kunci)
    return `🏆 Semua kotak aman terbuka! Kamu membawa pulang *${aktif.poin} poin*.\n\n${tampil(aktif, true)}`
  }
  return `💎 Aman! Poin sekarang *${aktif.poin}*.\n\n${tampil(aktif)}\n\nBuka kotak lain, atau berhenti dan bawa poin: *${usedPrefix}${command} stop*`
}

let handler = async (m, { args, usedPrefix, command }) => {
  bersihkan()
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'stop' || aksi === 'berhenti' || aksi === 'nyerah')) {
    sesi.delete(kunci)
    return m.reply(`🏁 Kamu berhenti dan membawa pulang *${aktif.poin} poin*.\n\n${tampil(aktif, true)}`)
  }
  if (aktif && /^[1-9]$/.test(aksi)) return m.reply(pilih(m, Number(aksi) - 1, usedPrefix, command))
  if (aktif) return m.reply(`⏳ Permainan masih berjalan, poin ${aktif.poin}:\n\n${tampil(aktif)}\n\nKirim angka 1-9 atau *${usedPrefix}${command} stop*.`)
  const bom = new Set()
  while (bom.size < JUMLAH_BOM) bom.add(Math.floor(Math.random() * KOTAK))
  const baru = { bom, terbuka: new Set(), poin: 0, sampai: Date.now() + BATAS_MS }
  sesi.set(kunci, baru)
  return m.reply(`💣 *BOMB*\n\nAda ${JUMLAH_BOM} bom tersembunyi di 9 kotak. Tiap kotak aman bernilai 10 poin, kena bom poin hangus.\n\n${tampil(baru)}\n\nKirim angka kotak 1-9.`)
}

handler.before = async m => {
  const aktif = sesi.get(`${m.chat}|${m.sender}`)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(`${m.chat}|${m.sender}`)
    return false
  }
  const teks = String(m.text || '').trim()
  if (!/^[1-9]$/.test(teks)) return false
  await m.reply(pilih(m, Number(teks) - 1, '.', 'bomb'))
  return true
}

handler.help = ['bomb', 'bomb <1-9>', 'bomb stop']
handler.tags = ['game']
handler.command = /^(bomb|bom)$/i
handler.exp = 15

export default handler

const survei = [
  { soal: 'Sebutkan buah yang berwarna merah', jawaban: [['apel', 32], ['stroberi', 24], ['semangka', 18], ['ceri', 12], ['delima', 8], ['jambu', 6]] },
  { soal: 'Sebutkan benda yang ada di dapur', jawaban: [['kompor', 28], ['panci', 20], ['wajan', 16], ['pisau', 14], ['sendok', 9], ['piring', 7], ['gelas', 6]] },
  { soal: 'Sebutkan hewan berkaki empat', jawaban: [['kucing', 30], ['anjing', 25], ['sapi', 15], ['kuda', 12], ['kambing', 10], ['gajah', 8]] },
  { soal: 'Sebutkan warna pelangi', jawaban: [['merah', 30], ['kuning', 22], ['hijau', 18], ['biru', 14], ['ungu', 8], ['jingga', 5], ['nila', 3]] },
  { soal: 'Sebutkan transportasi umum', jawaban: [['bus', 30], ['kereta', 24], ['angkot', 16], ['taksi', 12], ['ojek', 10], ['kapal', 8]] },
  { soal: 'Sebutkan minuman yang sering diminum orang', jawaban: [['air', 30], ['kopi', 24], ['teh', 20], ['susu', 14], ['jus', 12]] }
]
const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 120000
const pick = arr => arr[Math.floor(Math.random() * arr.length)]
const normal = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

function papan(aktif) {
  return aktif.item.jawaban.map(([kata, poin], i) => aktif.ketemu.has(kata) ? `${i + 1}. ${kata} — ${poin} poin` : `${i + 1}. ????? — ${poin} poin`).join('\n')
}

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function cek(m, teks) {
  const aktif = sesi.get(m.chat)
  if (!aktif) return null
  const kata = normal(teks)
  const alias = { 'air putih': 'air', 'oranye': 'jingga', 'orange': 'jingga', 'kereta api': 'kereta' }
  const target = alias[kata] || kata
  const cocok = aktif.item.jawaban.find(([k]) => k === target)
  if (!cocok || aktif.ketemu.has(cocok[0])) return null
  aktif.ketemu.add(cocok[0])
  aktif.skor += cocok[1]
  if (aktif.ketemu.size >= aktif.item.jawaban.length) {
    sesi.delete(m.chat)
    return `🏆 Semua jawaban ketemu! Skor akhir: *${aktif.skor} poin*\n\n${papan(aktif)}`
  }
  return `✅ *${cocok[0]}* ada di survei, +${cocok[1]} poin! Skor: ${aktif.skor}\n\n${papan(aktif)}`
}

let handler = async (m, { args, text, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    aktif.ketemu = new Set(aktif.item.jawaban.map(([k]) => k))
    return m.reply(`🏳️ Permainan berhenti. Skor: ${aktif.skor} poin\n\n${papan(aktif)}`)
  }
  if (aktif && text) {
    const hasil = cek(m, text)
    if (hasil) return m.reply(hasil)
  }
  if (aktif) return m.reply(`⏳ Survei masih berjalan:\n\n*${aktif.item.soal}*\n\n${papan(aktif)}\n\nJawab langsung di chat, atau *${usedPrefix}${command} nyerah*.`)
  const item = pick(survei)
  const baru = { item, ketemu: new Set(), skor: 0, sampai: Date.now() + BATAS_MS }
  sesi.set(m.chat, baru)
  return m.reply(`👨‍👩‍👧‍👦 *FAMILY 100*\n\nKami sudah survei, ada ${item.jawaban.length} jawaban teratas:\n\n*${item.soal}*\n\n${papan(baru)}\n\nJawab langsung di chat dalam 120 detik.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  const hasil = cek(m, m.text)
  if (!hasil) return false
  await m.reply(hasil)
  return true
}

handler.help = ['family100']
handler.tags = ['game']
handler.command = /^family100$/i
handler.exp = 15

export default handler

const kata = [
  ['sekolah', 'tempat belajar'],
  ['komputer', 'alat elektronik'],
  ['matahari', 'benda langit'],
  ['kucing', 'hewan peliharaan'],
  ['pesawat', 'kendaraan udara'],
  ['gunung', 'bentang alam'],
  ['sungai', 'aliran air'],
  ['dokter', 'profesi'],
  ['petani', 'profesi'],
  ['sepeda', 'kendaraan roda dua'],
  ['pasar', 'tempat jual beli'],
  ['lampu', 'sumber cahaya'],
  ['jendela', 'bagian rumah'],
  ['telepon', 'alat komunikasi'],
  ['kamera', 'alat memotret'],
  ['gitar', 'alat musik petik'],
  ['piano', 'alat musik tuts'],
  ['mangga', 'buah'],
  ['jeruk', 'buah'],
  ['pisang', 'buah'],
  ['semangka', 'buah besar berair'],
  ['kelapa', 'buah pohon tinggi'],
  ['bintang', 'benda langit'],
  ['perpustakaan', 'tempat meminjam buku']
]
const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 90000
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

function acakHuruf(w) {
  const huruf = w.split('')
  for (let i = huruf.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[huruf[i], huruf[j]] = [huruf[j], huruf[i]]
  }
  const hasil = huruf.join('')
  return hasil === w ? acakHuruf(w) : hasil
}

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

let handler = async (m, { args, text, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'hint' || aksi === 'clue')) return m.reply(`💡 Petunjuk: ${aktif.petunjuk}, huruf pertama *${aktif.jawaban[0].toUpperCase()}*.`)
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    return m.reply(`🏳️ Jawabannya: *${aktif.jawaban}*`)
  }
  if (aktif && text && text.trim().toLowerCase() === aktif.jawaban) {
    sesi.delete(m.chat)
    return m.reply(`🎉 Benar, ${m.name || 'kamu'}! Katanya *${aktif.jawaban}*.`)
  }
  if (aktif) return m.reply(`⏳ Masih ada soal berjalan: *${aktif.acak.toUpperCase()}* (${aktif.petunjuk})\nJawab langsung di chat, atau *${usedPrefix}${command} nyerah*.`)
  const [jawaban, petunjuk] = pick(kata)
  const acak = acakHuruf(jawaban)
  sesi.set(m.chat, { jawaban, petunjuk, acak, sampai: Date.now() + BATAS_MS })
  return m.reply(`🔤 *SUSUN KATA*\n\nSusun huruf ini jadi kata yang benar:\n\n*${acak.toUpperCase()}*\nPetunjuk: ${petunjuk}\n\nJawab langsung di chat dalam 90 detik.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  if (String(m.text || '').trim().toLowerCase() !== aktif.jawaban) return false
  sesi.delete(m.chat)
  await m.reply(`🎉 Benar, ${m.name || 'kamu'}! Katanya *${aktif.jawaban}*.`)
  return true
}

handler.help = ['susunkata']
handler.tags = ['game']
handler.command = /^(susunkata|sskata)$/i
handler.exp = 10

export default handler

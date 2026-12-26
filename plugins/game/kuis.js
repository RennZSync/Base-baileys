const soal = [
  {
    "soal": "Bulan ke-8 dalam kalender Masehi adalah bulan apa?",
    "jawaban": [
      "agustus"
    ]
  },
  {
    "soal": "Campuran warna biru dan kuning menghasilkan warna apa?",
    "jawaban": [
      "hijau"
    ]
  },
  {
    "soal": "Berapa 15% dari 200?",
    "jawaban": [
      "30"
    ]
  },
  {
    "soal": "Apa bahasa resmi negara Brasil?",
    "jawaban": [
      "portugis",
      "bahasa portugis"
    ]
  },
  {
    "soal": "Berapa menit dalam 2,5 jam?",
    "jawaban": [
      "150",
      "150 menit"
    ]
  },
  {
    "soal": "Apa ibu kota Jepang?",
    "jawaban": [
      "tokyo"
    ]
  },
  {
    "soal": "Alat musik gesek kecil bersenar empat disebut apa?",
    "jawaban": [
      "biola"
    ]
  },
  {
    "soal": "Berapa derajat besar tiap sudut segitiga sama sisi?",
    "jawaban": [
      "60",
      "60 derajat"
    ]
  },
  {
    "soal": "Pada suhu berapa derajat Celsius air membeku?",
    "jawaban": [
      "0",
      "0 derajat"
    ]
  },
  {
    "soal": "Lawan kata dari langka adalah apa?",
    "jawaban": [
      "umum",
      "banyak"
    ]
  }
]
const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 90000
const pick = arr => arr[Math.floor(Math.random() * arr.length)]
const normal = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const cocok = (teks, item) => item.jawaban.some(j => normal(j) === normal(teks))

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function petunjuk(item) {
  const j = item.jawaban[0]
  return `Huruf pertama *${j[0].toUpperCase()}*, ${j.replace(/[^a-zA-Z0-9]/g, '').length} huruf${j.includes(' ') ? `, ${j.split(' ').length} kata` : ''}.`
}

let handler = async (m, { args, text, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'hint' || aksi === 'clue')) return m.reply(`💡 Petunjuk: ${petunjuk(aktif.item)}`)
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    return m.reply(`🏳️ Nyerah ya. Jawabannya: *${aktif.item.jawaban[0]}*`)
  }
  if (aktif && text && cocok(text, aktif.item)) {
    sesi.delete(m.chat)
    return m.reply(`🎉 Benar, ${m.name || 'kamu'}! Jawabannya *${aktif.item.jawaban[0]}*.`)
  }
  if (aktif) return m.reply(`⏳ Masih ada soal berjalan:\n\n${aktif.item.soal}\n\nJawab langsung di chat, atau *${usedPrefix}${command} hint* / *${usedPrefix}${command} nyerah*.`)
  const item = pick(soal)
  sesi.set(m.chat, { item, sampai: Date.now() + BATAS_MS })
  return m.reply(`❓ *KUIS*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  if (!m.text || !cocok(m.text, aktif.item)) return false
  sesi.delete(m.chat)
  await m.reply(`🎉 Benar, ${m.name || 'kamu'}! Jawabannya *${aktif.item.jawaban[0]}*.`)
  return true
}

handler.help = ["kuis"]
handler.tags = ['game']
handler.command = /^kuis$/i
handler.exp = 10

export default handler

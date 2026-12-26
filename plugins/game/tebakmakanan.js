const soal = [
  {
    "soal": "Daging sapi dimasak lama dengan santan dan rempah sampai kering, khas Minangkabau. Makanan apa ini?",
    "jawaban": [
      "rendang"
    ]
  },
  {
    "soal": "Potongan daging ditusuk lalu dibakar, disajikan dengan bumbu kacang. Makanan apa ini?",
    "jawaban": [
      "sate"
    ]
  },
  {
    "soal": "Olahan ikan dan sagu dari Palembang, dimakan dengan kuah cuka. Makanan apa ini?",
    "jawaban": [
      "pempek"
    ]
  },
  {
    "soal": "Nangka muda dimasak santan sampai manis, khas Yogyakarta. Makanan apa ini?",
    "jawaban": [
      "gudeg"
    ]
  },
  {
    "soal": "Sup daging berkuah hitam dari kluwek, khas Jawa Timur. Makanan apa ini?",
    "jawaban": [
      "rawon"
    ]
  },
  {
    "soal": "Bola-bola daging sapi disajikan dalam kuah kaldu panas. Makanan apa ini?",
    "jawaban": [
      "bakso"
    ]
  },
  {
    "soal": "Kue tebal bersarang dengan meses dan keju, juga disebut terang bulan. Makanan apa ini?",
    "jawaban": [
      "martabak manis",
      "terang bulan"
    ]
  },
  {
    "soal": "Makanan khas Betawi dari beras ketan dan telur yang dimasak di wajan kecil. Makanan apa ini?",
    "jawaban": [
      "kerak telor",
      "kerak telur"
    ]
  },
  {
    "soal": "Bubur sagu kental dari Papua yang dimakan dengan ikan kuah kuning. Makanan apa ini?",
    "jawaban": [
      "papeda"
    ]
  },
  {
    "soal": "Ayam utuh berbumbu genep khas Bali yang dimasak lama sampai empuk. Makanan apa ini?",
    "jawaban": [
      "ayam betutu",
      "betutu"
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
  return m.reply(`🍽️ *TEBAK MAKANAN*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["tebakmakanan"]
handler.tags = ['game']
handler.command = /^tebakmakanan$/i
handler.exp = 10

export default handler

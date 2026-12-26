const soal = [
  {
    "soal": "Unsur apa yang lambangnya H?",
    "jawaban": [
      "hidrogen"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya O?",
    "jawaban": [
      "oksigen"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Au?",
    "jawaban": [
      "emas"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Ag?",
    "jawaban": [
      "perak"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Fe?",
    "jawaban": [
      "besi"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Cu?",
    "jawaban": [
      "tembaga"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Na?",
    "jawaban": [
      "natrium"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya K?",
    "jawaban": [
      "kalium"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Ca?",
    "jawaban": [
      "kalsium"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Zn?",
    "jawaban": [
      "seng"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Pb?",
    "jawaban": [
      "timbal"
    ]
  },
  {
    "soal": "Unsur apa yang lambangnya Sn?",
    "jawaban": [
      "timah"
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
  return m.reply(`🧪 *TEBAK KIMIA*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["tebakkimia"]
handler.tags = ['game']
handler.command = /^(tebakkimia|whokimia)$/i
handler.exp = 10

export default handler

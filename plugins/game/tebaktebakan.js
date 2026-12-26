const soal = [
  {
    "soal": "Aku ada di awal malam dan di akhir zaman. Huruf apa aku?",
    "jawaban": [
      "m",
      "huruf m"
    ]
  },
  {
    "soal": "Aku selalu datang, tapi tidak pernah tiba. Apa aku?",
    "jawaban": [
      "besok",
      "hari esok"
    ]
  },
  {
    "soal": "Aku milikmu, tapi orang lain lebih sering memakainya daripada kamu. Apa aku?",
    "jawaban": [
      "nama",
      "namaku"
    ]
  },
  {
    "soal": "Semakin aku mengeringkan, semakin aku basah. Apa aku?",
    "jawaban": [
      "handuk"
    ]
  },
  {
    "soal": "Aku punya tangan, tapi tidak bisa bertepuk tangan. Apa aku?",
    "jawaban": [
      "jam"
    ]
  },
  {
    "soal": "Aku bisa dipecahkan tanpa disentuh. Apa aku?",
    "jawaban": [
      "janji"
    ]
  },
  {
    "soal": "Aku ringan seperti bulu, tapi orang terkuat pun tidak bisa menahanku lama-lama. Apa aku?",
    "jawaban": [
      "napas",
      "nafas"
    ]
  },
  {
    "soal": "Aku berkeliling dunia, tapi selalu diam di sudut. Apa aku?",
    "jawaban": [
      "prangko"
    ]
  },
  {
    "soal": "Aku punya kota tanpa rumah, hutan tanpa pohon, dan sungai tanpa air. Apa aku?",
    "jawaban": [
      "peta"
    ]
  },
  {
    "soal": "Aku ada di tengah-tengah laut. Huruf apa aku?",
    "jawaban": [
      "a",
      "huruf a"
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
  return m.reply(`🎭 *TEBAK-TEBAKAN*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["tebaktebakan"]
handler.tags = ['game']
handler.command = /^tebaktebakan$/i
handler.exp = 10

export default handler

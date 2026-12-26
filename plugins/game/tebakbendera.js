const soal = [
  {
    "soal": "Bendera negara mana ini? 🇮🇩",
    "jawaban": [
      "indonesia"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇯🇵",
    "jawaban": [
      "jepang"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇰🇷",
    "jawaban": [
      "korea selatan",
      "korea"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇲🇾",
    "jawaban": [
      "malaysia"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇸🇬",
    "jawaban": [
      "singapura"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇹🇭",
    "jawaban": [
      "thailand"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇻🇳",
    "jawaban": [
      "vietnam"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇵🇭",
    "jawaban": [
      "filipina"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇺🇸",
    "jawaban": [
      "amerika serikat",
      "amerika",
      "usa"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇬🇧",
    "jawaban": [
      "inggris",
      "britania raya"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇫🇷",
    "jawaban": [
      "prancis"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇩🇪",
    "jawaban": [
      "jerman"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇮🇹",
    "jawaban": [
      "italia"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇪🇸",
    "jawaban": [
      "spanyol"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇧🇷",
    "jawaban": [
      "brasil"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇦🇺",
    "jawaban": [
      "australia"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇨🇦",
    "jawaban": [
      "kanada"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇮🇳",
    "jawaban": [
      "india"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇨🇳",
    "jawaban": [
      "china",
      "tiongkok"
    ]
  },
  {
    "soal": "Bendera negara mana ini? 🇳🇱",
    "jawaban": [
      "belanda"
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
  return m.reply(`🏳️ *TEBAK BENDERA*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["tebakbendera"]
handler.tags = ['game']
handler.command = /^(tebakbendera|tbendera)$/i
handler.exp = 10

export default handler

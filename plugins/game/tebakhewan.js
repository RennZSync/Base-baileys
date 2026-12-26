const soal = [
  {
    "soal": "🦁 Aku dijuluki raja hutan dan jantanku punya surai. Hewan apa aku?",
    "jawaban": [
      "singa"
    ]
  },
  {
    "soal": "🐘 Aku hewan darat terbesar dengan belalai panjang. Hewan apa aku?",
    "jawaban": [
      "gajah"
    ]
  },
  {
    "soal": "🦒 Leherku sangat panjang untuk menjangkau daun tinggi. Hewan apa aku?",
    "jawaban": [
      "jerapah"
    ]
  },
  {
    "soal": "🐧 Aku burung yang tidak bisa terbang dan jago berenang di air dingin. Hewan apa aku?",
    "jawaban": [
      "penguin"
    ]
  },
  {
    "soal": "🦉 Aku aktif di malam hari dan kepalaku bisa berputar jauh. Hewan apa aku?",
    "jawaban": [
      "burung hantu"
    ]
  },
  {
    "soal": "🐢 Aku berjalan lambat dan membawa rumah berupa tempurung. Hewan apa aku?",
    "jawaban": [
      "kura-kura",
      "kura kura"
    ]
  },
  {
    "soal": "🦘 Aku melompat dan membawa anak di kantong perut. Hewan apa aku?",
    "jawaban": [
      "kanguru"
    ]
  },
  {
    "soal": "🐙 Aku hewan laut berlengan delapan. Hewan apa aku?",
    "jawaban": [
      "gurita"
    ]
  },
  {
    "soal": "🦋 Aku bermetamorfosis dari ulat dan sayapku berwarna-warni. Hewan apa aku?",
    "jawaban": [
      "kupu-kupu",
      "kupu kupu"
    ]
  },
  {
    "soal": "🐝 Aku serangga kecil penghasil madu. Hewan apa aku?",
    "jawaban": [
      "lebah"
    ]
  },
  {
    "soal": "🦈 Aku ikan predator besar dengan gigi tajam berbaris. Hewan apa aku?",
    "jawaban": [
      "hiu"
    ]
  },
  {
    "soal": "🐊 Aku reptil besar bermulut panjang yang hidup di sungai dan rawa. Hewan apa aku?",
    "jawaban": [
      "buaya"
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
  return m.reply(`🐾 *TEBAK HEWAN*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["tebakhewan"]
handler.tags = ['game']
handler.command = /^tebakhewan$/i
handler.exp = 10

export default handler

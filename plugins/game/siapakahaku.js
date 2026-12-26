const soal = [
  {
    "soal": "Aku hewan berleher panjang yang suka makan daun di pohon tinggi. Siapakah aku?",
    "jawaban": [
      "jerapah"
    ]
  },
  {
    "soal": "Aku buah berkulit berduri, bauku menyengat, dan aku dijuluki raja buah. Siapakah aku?",
    "jawaban": [
      "durian"
    ]
  },
  {
    "soal": "Aku kendaraan roda dua tanpa mesin, bergerak karena dikayuh. Siapakah aku?",
    "jawaban": [
      "sepeda"
    ]
  },
  {
    "soal": "Aku planet yang dijuluki planet merah. Siapakah aku?",
    "jawaban": [
      "mars"
    ]
  },
  {
    "soal": "Aku alat untuk melihat benda langit yang jauh. Siapakah aku?",
    "jawaban": [
      "teleskop"
    ]
  },
  {
    "soal": "Aku hewan berkantong dari Australia yang melompat dengan kaki belakang besar. Siapakah aku?",
    "jawaban": [
      "kanguru"
    ]
  },
  {
    "soal": "Aku gas yang dihirup manusia untuk bernapas. Siapakah aku?",
    "jawaban": [
      "oksigen"
    ]
  },
  {
    "soal": "Aku hewan darat terbesar, punya belalai dan telinga lebar. Siapakah aku?",
    "jawaban": [
      "gajah"
    ]
  },
  {
    "soal": "Aku benda di dinding yang menunjukkan waktu dengan jarum. Siapakah aku?",
    "jawaban": [
      "jam",
      "jam dinding"
    ]
  },
  {
    "soal": "Aku huruf pertama dalam alfabet. Siapakah aku?",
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
  return m.reply(`🕵️ *SIAPAKAH AKU*\n\n${item.soal}\n\nJawab langsung di chat dalam 90 detik. Petunjuk: *${usedPrefix}${command} hint*, nyerah: *${usedPrefix}${command} nyerah*.`)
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

handler.help = ["siapakahaku"]
handler.tags = ['game']
handler.command = /^siapa(kah)?aku$/i
handler.exp = 10

export default handler

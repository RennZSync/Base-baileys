const atas = [
  'Ketika alarm bunyi jam 5 pagi',
  'Aku: besok mulai diet',
  'Grup chat sepi berhari-hari',
  'Ketika WiFi putus di tengah download 99%',
  'Aku bilang cuma lihat-lihat saja',
  'Ketika baterai HP tinggal 1%',
  'Rencana tidur jam 10 malam',
  'Ketika ditanya sudah makan atau belum',
  'Aku: satu episode lagi saja',
  'Ketika file belum disimpan lalu aplikasi tertutup'
]
const bawah = [
  'Juga aku: lima menit lagi, janji.',
  'Juga aku di depan tukang gorengan: ya sudah, besok saja.',
  'Lalu satu orang kirim stiker, semua ikut nimbrung.',
  'Rasanya seperti ditinggal pas lagi sayang-sayangnya.',
  'Pulang-pulang bawa tiga kantong belanjaan.',
  'Charger tiba-tiba jadi benda paling berharga sedunia.',
  'Jam 2 pagi masih scroll tanpa tujuan.',
  'Padahal baru makan dua piring, tapi tetap jawab belum.',
  'Tiba-tiba sudah musim berikutnya.',
  'Di situlah kesabaran diuji sampai batas akhir.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => {
  const i = Math.floor(Math.random() * atas.length)
  return m.reply(`🖼️ *MEME TEKS*\n\n┌─────────────────\n│ ${atas[i]}\n│\n│        😂\n│\n│ ${bawah[i]}\n└─────────────────`)
}

handler.help = ['meme']
handler.tags = ['random']
handler.command = /^meme$/i
handler.exp = 5

export default handler

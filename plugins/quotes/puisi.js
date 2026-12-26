const puisi = [
  'Di beranda sore yang sepi,\nangin membawa bau hujan.\nAku menulis namamu lagi,\ndi halaman yang tak pernah selesai.',
  'Kota menyalakan lampunya,\nsatu-satu seperti doa.\nDi antara ribuan jendela,\nada satu yang kupikirkan.',
  'Pagi datang tanpa suara,\nmenyentuh daun yang basah.\nHari baru tidak menjanjikan apa-apa,\ntapi memberi kesempatan lagi.',
  'Laut menyimpan banyak cerita,\nyang tak sempat diceritakan ombak.\nKita pun begitu,\nmenyimpan rindu di dada yang diam.',
  'Kalau nanti kita bertemu lagi,\ndi jalan yang sama seperti dulu,\nsapa aku seperti biasa saja,\nseolah waktu tidak pernah jauh.',
  'Bulan menggantung di atas atap,\nmenemani yang belum tidur.\nMimpi baik-baik ya,\nbesok kita coba lagi.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(puisi))

handler.help = ['puisi']
handler.tags = ['quotes']
handler.command = /^puisi$/i

export default handler

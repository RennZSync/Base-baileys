const senja = [
  'Senja mengajarkan bahwa yang indah pun tahu kapan harus pulang.',
  'Langit sore selalu jujur, ia berubah warna tanpa berpura-pura.',
  'Di ujung hari, yang kita butuhkan cuma duduk sebentar dan bernapas.',
  'Matahari terbenam bukan akhir, ia cuma berpindah tempat untuk terbit lagi.',
  'Warna jingga itu pengingat bahwa lelah pun bisa terlihat indah.',
  'Senja tidak pernah terburu-buru, tapi selalu sampai tepat waktu.',
  'Ada tenang yang hanya datang saat hari mulai meredup.',
  'Pulanglah sebelum gelap, bukan karena takut, tapi karena rumah menunggumu.',
  'Setiap sore adalah kesempatan memaafkan hari yang tidak berjalan sesuai rencana.',
  'Biarkan hari ini tenggelam dengan baik, besok kita mulai lagi.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(senja))

handler.help = ['senja', 'quotessenja']
handler.tags = ['quotes']
handler.command = /^(senja|quotessenja)$/i

export default handler

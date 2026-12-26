const galau = [
  'Kadang yang paling menyakitkan bukan perpisahannya, tapi kebiasaan yang tertinggal.',
  'Aku sudah berhenti berharap, tapi belum berhenti mengingat.',
  'Tidak semua yang pergi harus dikejar, sebagian memang harus dilepas.',
  'Rindu itu aneh, datangnya selalu saat kita sedang berusaha lupa.',
  'Kita pernah sedekat nadi, sekarang sejauh kabar yang tidak pernah ditanya.',
  'Yang tulus tidak selalu dipilih, tapi selalu membekas.',
  'Aku baik-baik saja, hanya saja tidak sebaik dulu.',
  'Beberapa nama memang ditakdirkan jadi kenangan, bukan tujuan.',
  'Luka yang tidak diceritakan bukan berarti tidak terasa.',
  'Pada akhirnya, yang bertahan bukan yang paling keras berjanji, tapi yang paling nyata hadir.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(galau))

handler.help = ['galau', 'quotesgalau']
handler.tags = ['quotes']
handler.command = /^(galau|quotesgalau)$/i

export default handler

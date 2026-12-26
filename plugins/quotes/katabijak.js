const bijak = [
  'Dengarkan untuk memahami, bukan untuk menyiapkan jawaban.',
  'Orang yang tenang bukan yang tidak pernah marah, tapi yang tahu kapan harus diam.',
  'Janji yang ditepati pelan-pelan lebih berharga daripada kata manis yang cepat.',
  'Belajarlah dari kemarin, kerjakan hari ini, jangan cemas berlebihan soal besok.',
  'Kesabaran bukan menunggu tanpa berbuat apa-apa, tapi tetap baik selama menunggu.',
  'Yang kamu rawat tiap hari, itulah yang akan tumbuh dalam hidupmu.',
  'Jangan menilai perjalanan orang lain dari bab yang kebetulan kamu baca.',
  'Kejujuran yang disampaikan lembut lebih didengar daripada kebenaran yang diteriakkan.',
  'Harta yang paling awet adalah nama baik dan hati yang ringan.',
  'Tidak semua pertanyaan butuh jawaban hari ini juga.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(bijak))

handler.help = ['katabijak', 'bijak']
handler.tags = ['quotes']
handler.command = /^(katabijak|bijak)$/i

export default handler

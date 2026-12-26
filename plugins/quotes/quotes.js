const quotes = [
  'Hidup tidak harus sempurna untuk tetap layak disyukuri.',
  'Pelan bukan berarti tertinggal, kadang itu cara paling aman sampai tujuan.',
  'Hari yang berat pun tetap akan berganti, sama seperti hari yang ringan.',
  'Tidak semua yang hilang adalah kerugian, sebagian adalah ruang untuk yang baru.',
  'Kamu tidak perlu jadi orang lain untuk pantas dihargai.',
  'Langkah kecil yang diulang tiap hari mengalahkan semangat besar yang cuma sekali.',
  'Tenang itu bukan berarti tidak punya masalah, tapi tahu cara menghadapinya.',
  'Waktu tidak menyembuhkan segalanya, tapi memberi jarak untuk bernapas.',
  'Berani memulai jauh lebih penting daripada menunggu siap sepenuhnya.',
  'Kebaikan kecil yang tulus sering tinggal lebih lama daripada hadiah besar.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(quotes))

handler.help = ['quotes', 'quote']
handler.tags = ['quotes']
handler.command = /^(quotes|quote)$/i

export default handler

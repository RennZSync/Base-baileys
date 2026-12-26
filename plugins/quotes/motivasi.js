const motivasi = [
  'Mulai saja dulu, versi bagusnya menyusul sambil jalan.',
  'Kamu sudah melewati hari-hari yang dulu kamu kira tidak akan sanggup dilewati.',
  'Fokus ke satu langkah berikutnya, bukan ke seluruh tangga sekaligus.',
  'Gagal sekali bukan vonis, itu cuma data untuk percobaan berikutnya.',
  'Disiplin itu memilih yang kamu inginkan nanti di atas yang nyaman sekarang.',
  'Tidak apa-apa istirahat, asal jangan menyerah pada tujuanmu.',
  'Kemajuan yang lambat tetap kemajuan, yang penting arahnya benar.',
  'Bandingkan dirimu dengan dirimu kemarin, bukan dengan orang lain hari ini.',
  'Kesempatan sering datang menyamar sebagai kerja keras.',
  'Kalau lelah, berhenti sebentar. Kalau menyerah, kamu kehilangan semuanya.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(motivasi))

handler.help = ['motivasi']
handler.tags = ['quotes']
handler.command = /^motivasi$/i

export default handler

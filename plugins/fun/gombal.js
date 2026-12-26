const gombal = [
  'Kamu itu kayak kopi pagi, tanpa kamu hariku rasanya belum mulai.',
  'Kalau senyum itu mata uang, kamu sudah bikin aku kaya sejak lama.',
  'Aku tidak butuh peta, soalnya arah pulangku selalu ke kamu.',
  'Kamu tahu bedanya kamu sama bintang? Bintang jauh, kamu dekat di hati.',
  'Hujan boleh turun kapan saja, asal jangan sampai menghapus senyummu.',
  'Kalau rindu itu pekerjaan, aku sudah lembur tiap hari mikirin kamu.',
  'Kamu kayak lagu favorit, diputar berapa kali pun tidak pernah bosan.',
  'Dunia boleh ribut, asal suaramu tetap yang paling tenang kudengar.',
  'Aku belajar matematika biar bisa menghitung peluang kita, hasilnya selalu seratus persen.',
  'Kalau kamu jadi jam, aku rela telat terus asal waktuku habis sama kamu.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(gombal))

handler.help = ['gombal']
handler.tags = ['fun', 'quotes']
handler.command = /^gombal$/i

export default handler

const truth = [
  'Apa kebiasaan kecilmu yang paling jarang diketahui orang?',
  'Makanan apa yang kamu pura-pura suka padahal tidak?',
  'Apa hal paling memalukan yang pernah terjadi padamu di depan umum?',
  'Kalau bisa mengulang satu hari, hari apa yang kamu pilih dan kenapa?',
  'Apa lagu yang diam-diam sering kamu putar berulang-ulang?',
  'Siapa orang yang paling sering kamu pikirkan minggu ini?',
  'Apa kebohongan kecil terakhir yang kamu ucapkan?',
  'Benda apa di kamarmu yang paling tidak ingin dilihat orang lain?',
  'Apa mimpi paling aneh yang masih kamu ingat?',
  'Kalau menang hadiah besar besok, apa hal pertama yang kamu beli?',
  'Apa hal yang membuatmu langsung ilfeel pada seseorang?',
  'Pesan terakhir yang kamu kirim isinya apa, tanpa menyebut nama?'
]
const dare = [
  'Kirim voice note menyanyikan potongan lagu anak-anak.',
  'Ganti foto profilmu jadi gambar makanan selama 1 jam.',
  'Kirim stiker paling aneh yang kamu punya ke grup ini.',
  'Tulis namamu memakai huruf terbalik di chat ini.',
  'Ceritakan lelucon paling garing yang kamu tahu.',
  'Kirim foto benda terdekat di sebelah kirimu.',
  'Bicara memakai bahasa formal selama 5 pesan berikutnya.',
  'Sebutkan 10 nama hewan dalam 30 detik lewat satu pesan.',
  'Kirim emoji yang menggambarkan harimu, tanpa penjelasan.',
  'Puji orang yang mengirim pesan sebelum kamu, sebutkan alasannya.',
  'Tulis pantun dadakan tentang kopi.',
  'Kirim screenshot wallpaper HP-mu.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async (m, { args, usedPrefix, command }) => {
  const aksi = (args[0] || '').toLowerCase()
  if (aksi === 'truth' || aksi === 'jujur') return m.reply(`🤫 *TRUTH*\n\n${pick(truth)}`)
  if (aksi === 'dare' || aksi === 'tantangan') return m.reply(`🔥 *DARE*\n\n${pick(dare)}`)
  const jenis = Math.random() < 0.5 ? 'truth' : 'dare'
  const isi = jenis === 'truth' ? pick(truth) : pick(dare)
  return m.reply(`${jenis === 'truth' ? '🤫 *TRUTH*' : '🔥 *DARE*'}\n\n${isi}\n\nPilih sendiri: *${usedPrefix}${command} truth* atau *${usedPrefix}${command} dare*.`)
}

handler.help = ['truthordare [truth|dare]', 'tod [truth|dare]']
handler.tags = ['game']
handler.command = /^(truthordare|tod)$/i
handler.exp = 5

export default handler

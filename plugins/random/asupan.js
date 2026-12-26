const asupan = [
  'Pelan-pelan saja, yang penting tetap bergerak. Hari ini cukup satu langkah kecil.',
  'Kamu sudah melewati hari-hari yang dulu kamu kira tidak akan sanggup dilewati.',
  'Istirahat itu bukan malas. Itu cara badan dan kepala mengisi ulang tenaga.',
  'Tidak semua hal harus selesai hari ini. Urutkan, kerjakan yang paling penting dulu.',
  'Kalau capek, berhenti sebentar. Menyerah dan istirahat itu dua hal berbeda.',
  'Minum air dulu, tarik napas, baru lanjut. Kepala jernih bikin masalah terasa lebih kecil.',
  'Progres kecil yang konsisten mengalahkan semangat besar yang cuma sehari.',
  'Kamu tidak harus jadi yang tercepat. Cukup jangan berhenti.',
  'Hari yang berat bukan berarti hidupmu berat selamanya.',
  'Satu hal baik hari ini saja sudah cukup alasan untuk bersyukur.',
  'Jangan bandingkan bab pertamamu dengan bab kesepuluh orang lain.',
  'Makan yang benar, tidur yang cukup, besok kita coba lagi.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(`🌱 *ASUPAN SEMANGAT*\n\n${pick(asupan)}`)

handler.help = ['asupan']
handler.tags = ['random']
handler.command = /^asupan$/i
handler.exp = 5

export default handler

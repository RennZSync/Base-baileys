const jawaban = [
  'Mungkin suatu hari',
  'Tidak juga',
  'Tidak keduanya',
  'Kurasa tidak',
  'Ya',
  'Coba tanya lagi',
  'Tidak ada'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async (m, { text, command, usedPrefix }) => {
  if (!text) return m.reply(`Contoh: ${usedPrefix}${command} aku alien?`)
  return m.reply(`"${pick(jawaban)}."`)
}

handler.help = ['kerang <teks>', 'kerangajaib <teks>']
handler.tags = ['fun']
handler.command = /^(kulit)?kerang(ajaib)?$/i

export default handler

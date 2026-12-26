const jawaban = ['Ya', 'Mungkin iya', 'Mungkin', 'Mungkin tidak', 'Tidak', 'Tidak mungkin']
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async (m, { command, text, usedPrefix }) => {
  if (!text) return m.reply(`Contoh: ${usedPrefix}${command} aku ganteng?`)
  return m.reply(`*Pertanyaan:* ${command} ${text}\n*Jawaban:* ${pick(jawaban)}`)
}

handler.help = ['apakah <teks>?', 'bisakah <teks>?', 'benarkah <teks>?']
handler.tags = ['fun']
handler.command = /^(apakah|bisakah|benarkah)$/i

export default handler

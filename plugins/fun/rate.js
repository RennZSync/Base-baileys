const skorDari = teks => {
  let h = 0
  for (const ch of teks.toLowerCase()) h = (h * 31 + ch.codePointAt(0)) >>> 0
  return h % 101
}

let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} masakan ibu`)
  const skor = skorDari(input)
  const bintang = '★'.repeat(Math.round(skor / 20)) + '☆'.repeat(5 - Math.round(skor / 20))
  return m.reply(`*${input}*\n${bintang} *${skor}/100*`)
}

handler.help = ['rate <teks>']
handler.tags = ['fun']
handler.command = /^rate$/i

export default handler

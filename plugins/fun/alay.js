const ganti = { a: '4', b: '8', e: '3', g: '9', i: '1', o: '0', r: '12', s: '5' }

let handler = async (m, { text, command, usedPrefix }) => {
  const teks = text || m.quoted?.text || ''
  if (!teks) return m.reply(`Contoh: ${usedPrefix}${command} halo sayang`)
  const hasil = teks.replace(/[a-z]/gi, v => {
    if (Math.random() > 0.5 && ganti[v.toLowerCase()]) return ganti[v.toLowerCase()]
    return Math.random() > 0.5 ? v.toUpperCase() : v.toLowerCase()
  })
  return m.reply(hasil)
}

handler.help = ['alay <teks>']
handler.tags = ['fun']
handler.command = ['alay']
handler.limit = true

export default handler

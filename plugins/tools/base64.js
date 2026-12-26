let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} halo dunia`)
  if (command.toLowerCase() === 'base64') {
    return m.reply(Buffer.from(input, 'utf8').toString('base64'))
  }
  const bersih = input.replace(/\s+/g, '')
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(bersih) || bersih.length % 4 === 1) {
    return m.reply('Itu bukan base64 yang valid.')
  }
  const hasil = Buffer.from(bersih, 'base64').toString('utf8')
  if (!hasil) return m.reply('Hasil decode kosong, cek lagi inputnya.')
  return m.reply(hasil)
}

handler.help = ['base64 <teks>', 'unbase64 <base64>']
handler.tags = ['tools', 'converter']
handler.command = /^(base64|unbase64)$/i

export default handler

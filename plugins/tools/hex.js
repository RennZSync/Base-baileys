let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} halo`)
  if (command.toLowerCase() === 'hex') {
    return m.reply(Buffer.from(input, 'utf8').toString('hex'))
  }
  const bersih = input.replace(/\s+/g, '').replace(/^0x/i, '')
  if (!/^[0-9a-fA-F]+$/.test(bersih) || bersih.length % 2 !== 0) {
    return m.reply('Itu bukan hex yang valid. Panjangnya harus genap dan isinya 0-9 a-f.')
  }
  return m.reply(Buffer.from(bersih, 'hex').toString('utf8'))
}

handler.help = ['hex <teks>', 'unhex <hex>']
handler.tags = ['tools', 'converter']
handler.command = /^(hex|unhex)$/i

export default handler

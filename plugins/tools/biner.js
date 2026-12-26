let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} halo`)
  if (command.toLowerCase() === 'biner') {
    const hasil = [...Buffer.from(input, 'utf8')].map(b => b.toString(2).padStart(8, '0')).join(' ')
    return m.reply(hasil)
  }
  const grup = input.split(/\s+/)
  if (grup.some(g => !/^[01]{1,8}$/.test(g))) {
    return m.reply('Itu bukan biner yang valid. Pakai grup 8 bit dipisah spasi, contoh: 01101000 01101001')
  }
  return m.reply(Buffer.from(grup.map(g => parseInt(g, 2))).toString('utf8'))
}

handler.help = ['biner <teks>', 'unbiner <biner>']
handler.tags = ['tools', 'converter']
handler.command = /^(biner|unbiner)$/i

export default handler

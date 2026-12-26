let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} halo dunia & kawan`)
  try {
    return m.reply(command.toLowerCase() === 'urlencode' ? encodeURIComponent(input) : decodeURIComponent(input))
  } catch {
    return m.reply('Inputnya tidak bisa di-decode, ada persen yang tidak valid.')
  }
}

handler.help = ['urlencode <teks>', 'urldecode <teks>']
handler.tags = ['tools', 'converter']
handler.command = /^(urlencode|urldecode)$/i

export default handler

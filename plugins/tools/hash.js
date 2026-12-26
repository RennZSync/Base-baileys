import { createHash } from 'crypto'

const algoValid = ['md5', 'sha1', 'sha256', 'sha512']

let handler = async (m, { args, text, command, usedPrefix }) => {
  let algo = 'sha256'
  let input = text || m.quoted?.text || ''
  if (algoValid.includes(String(args[0] || '').toLowerCase())) {
    algo = args[0].toLowerCase()
    input = args.slice(1).join(' ')
  }
  input = input.trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} sha256 halo dunia\nAlgoritma: ${algoValid.join(', ')} (bawaan sha256)`)
  const hasil = createHash(algo).update(input, 'utf8').digest('hex')
  return m.reply(`*${algo.toUpperCase()}*\n${hasil}`)
}

handler.help = ['hash [md5|sha1|sha256|sha512] <teks>']
handler.tags = ['tools', 'converter']
handler.command = /^hash$/i

export default handler

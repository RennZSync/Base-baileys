import { randomUUID } from 'crypto'

let handler = async (m, { args }) => {
  const jumlah = Math.min(10, Math.max(1, parseInt(args[0]) || 1))
  const daftar = Array.from({ length: jumlah }, () => randomUUID())
  return m.reply(daftar.join('\n'))
}

handler.help = ['uuid [jumlah 1-10]']
handler.tags = ['tools']
handler.command = /^uuid$/i

export default handler

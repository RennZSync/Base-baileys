const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async (m, { text, usedPrefix, command }) => {
  const opsi = String(text || '')
    .split(/\||,|\batau\b/i)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 20)
  if (opsi.length < 2) return m.reply(`🎯 *PILIH*\n\nKasih minimal dua pilihan, pisahkan dengan tanda |\nContoh: *${usedPrefix}${command} nasi goreng | mie goreng | sate*`)
  return m.reply(`🎯 Dari ${opsi.length} pilihan, yang terpilih:\n\n*${pick(opsi)}*`)
}

handler.help = ['pilih <opsi1> | <opsi2>']
handler.tags = ['random']
handler.command = /^(pilih|choose|pick)$/i
handler.exp = 5

export default handler

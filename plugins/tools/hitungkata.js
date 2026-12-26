let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} tulis atau reply teks yang mau dihitung`)
  const kata = input.split(/\s+/).filter(Boolean)
  const kalimat = input.split(/[.!?]+/).filter(s => s.trim()).length
  const paragraf = input.split(/\n\s*\n/).filter(s => s.trim()).length
  const tanpaSpasi = input.replace(/\s/g, '').length
  const menitBaca = Math.max(1, Math.round(kata.length / 200))
  return m.reply([
    '*Hitung Teks*',
    `Karakter: ${input.length}`,
    `Karakter tanpa spasi: ${tanpaSpasi}`,
    `Kata: ${kata.length}`,
    `Kalimat: ${kalimat}`,
    `Paragraf: ${paragraf}`,
    `Perkiraan waktu baca: ${menitBaca} menit`
  ].join('\n'))
}

handler.help = ['hitungkata <teks>', 'wordcount <teks>']
handler.tags = ['tools']
handler.command = /^(hitungkata|wordcount)$/i

export default handler

const angka = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣']

let handler = async (m, { text, usedPrefix, command }) => {
  const bersih = String(text || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().slice(0, 30)
  if (!bersih) return m.reply(`🔡 *EMOJI TEXT*\n\nContoh: *${usedPrefix}${command} halo dunia*\nMaksimal 30 karakter.`)
  const hasil = bersih.split('').map(ch => {
    if (ch === ' ') return '   '
    if (/[0-9]/.test(ch)) return angka[Number(ch)]
    return String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 97)
  }).join(' ')
  return m.reply(hasil)
}

handler.help = ['emojitext <teks>']
handler.tags = ['random']
handler.command = /^(emojitext|emojitxt)$/i
handler.exp = 5

export default handler

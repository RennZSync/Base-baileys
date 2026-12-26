const wajah = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

let handler = async (m, { args, usedPrefix, command }) => {
  const jumlah = Math.min(5, Math.max(1, parseInt(args[0]) || 1))
  const sisi = Math.min(100, Math.max(2, parseInt(args[1]) || 6))
  const hasil = Array.from({ length: jumlah }, () => Math.floor(Math.random() * sisi) + 1)
  const gambar = sisi === 6 ? hasil.map(n => wajah[n - 1]).join(' ') : hasil.join(' · ')
  const total = hasil.reduce((s, n) => s + n, 0)
  return m.reply(`🎲 *DADU* (${jumlah} dadu, ${sisi} sisi)\n\n${gambar}\nTotal: *${total}*\n\nAtur sendiri: *${usedPrefix}${command} <jumlah> <sisi>*`)
}

handler.help = ['dadu [jumlah] [sisi]']
handler.tags = ['random']
handler.command = /^(dadu|dice|roll)$/i
handler.exp = 5

export default handler

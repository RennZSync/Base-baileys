const faktor = { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, mil: 1609.344 }
const tampil = v => v !== 0 && (Math.abs(v) < 0.0001 || Math.abs(v) >= 1e12) ? v.toExponential(4) : String(Math.round(v * 1e6) / 1e6)

let handler = async (m, { args, command, usedPrefix }) => {
  const nilai = Number(String(args[0] || '').replace(',', '.'))
  const dari = String(args[1] || '').toLowerCase()
  const ke = String(args[2] || '').toLowerCase()
  if (!Number.isFinite(nilai) || !(dari in faktor) || !(ke in faktor)) {
    return m.reply(`Contoh: ${usedPrefix}${command} 5 km m\nSatuan: mm, cm, m, km, inch, ft, yd, mi`)
  }
  return m.reply(`*${tampil(nilai)} ${dari}* = *${tampil(nilai * faktor[dari] / faktor[ke])} ${ke}*`)
}

handler.help = ['panjang <nilai> <dari> <ke>']
handler.tags = ['tools', 'converter']
handler.command = /^panjang$/i

export default handler

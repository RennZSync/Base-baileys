const faktor = { b: 1, byte: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4, pb: 1024 ** 5 }
const tampil = v => v !== 0 && Math.abs(v) < 0.0001 ? v.toExponential(4) : String(Math.round(v * 1e6) / 1e6)

let handler = async (m, { args, command, usedPrefix }) => {
  const nilai = Number(String(args[0] || '').replace(',', '.'))
  const dari = String(args[1] || '').toLowerCase()
  const ke = String(args[2] || '').toLowerCase()
  if (!Number.isFinite(nilai) || nilai < 0 || !(dari in faktor) || !(ke in faktor)) {
    return m.reply(`Contoh: ${usedPrefix}${command} 1 gb mb\nSatuan: b, kb, mb, gb, tb, pb (basis 1024)`)
  }
  return m.reply(`*${tampil(nilai)} ${dari.toUpperCase()}* = *${tampil(nilai * faktor[dari] / faktor[ke])} ${ke.toUpperCase()}*`)
}

handler.help = ['konversidata <nilai> <dari> <ke>', 'ukuranfile <nilai> <dari> <ke>']
handler.tags = ['tools', 'converter']
handler.command = /^(konversidata|ukuranfile)$/i

export default handler

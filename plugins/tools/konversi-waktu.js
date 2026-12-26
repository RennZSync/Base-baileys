const faktor = { detik: 1, s: 1, menit: 60, mnt: 60, jam: 3600, hari: 86400, minggu: 604800, bulan: 2592000, tahun: 31536000 }
const tampil = v => v !== 0 && Math.abs(v) < 0.0001 ? v.toExponential(4) : String(Math.round(v * 1e6) / 1e6)

let handler = async (m, { args, command, usedPrefix }) => {
  const nilai = Number(String(args[0] || '').replace(',', '.'))
  const dari = String(args[1] || '').toLowerCase()
  const ke = String(args[2] || '').toLowerCase()
  if (!Number.isFinite(nilai) || nilai < 0 || !(dari in faktor) || !(ke in faktor)) {
    return m.reply(`Contoh: ${usedPrefix}${command} 2 jam menit\nSatuan: detik, menit, jam, hari, minggu, bulan (30 hari), tahun (365 hari)`)
  }
  return m.reply(`*${tampil(nilai)} ${dari}* = *${tampil(nilai * faktor[dari] / faktor[ke])} ${ke}*`)
}

handler.help = ['konversiwaktu <nilai> <dari> <ke>', 'durasi <nilai> <dari> <ke>']
handler.tags = ['tools', 'converter']
handler.command = /^(konversiwaktu|durasi)$/i

export default handler

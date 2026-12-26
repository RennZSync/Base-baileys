const nama = { c: '°C', f: '°F', k: 'K', r: '°Ré' }
const keCelcius = { c: v => v, f: v => (v - 32) * 5 / 9, k: v => v - 273.15, r: v => v * 5 / 4 }
const dariCelcius = { c: v => v, f: v => v * 9 / 5 + 32, k: v => v + 273.15, r: v => v * 4 / 5 }
const bulat = v => Math.round(v * 100) / 100

let handler = async (m, { args, command, usedPrefix }) => {
  const nilai = Number(String(args[0] || '').replace(',', '.'))
  const dari = String(args[1] || '').toLowerCase().replace('°', '')
  const ke = String(args[2] || '').toLowerCase().replace('°', '')
  if (!Number.isFinite(nilai) || !nama[dari] || !nama[ke]) {
    return m.reply(`Contoh: ${usedPrefix}${command} 100 c f\nSatuan: c (Celcius), f (Fahrenheit), k (Kelvin), r (Réaumur)`)
  }
  const hasil = dariCelcius[ke](keCelcius[dari](nilai))
  return m.reply(`*${bulat(nilai)} ${nama[dari]}* = *${bulat(hasil)} ${nama[ke]}*`)
}

handler.help = ['suhu <nilai> <dari> <ke>']
handler.tags = ['tools', 'converter']
handler.command = /^suhu$/i

export default handler

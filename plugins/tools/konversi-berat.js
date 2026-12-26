const faktor = { mg: 0.000001, g: 0.001, gram: 0.001, kg: 1, kuintal: 100, ton: 1000, oz: 0.028349523125, lb: 0.45359237, lbs: 0.45359237 }
const tampil = v => v !== 0 && (Math.abs(v) < 0.0001 || Math.abs(v) >= 1e12) ? v.toExponential(4) : String(Math.round(v * 1e6) / 1e6)

let handler = async (m, { args, command, usedPrefix }) => {
  const nilai = Number(String(args[0] || '').replace(',', '.'))
  const dari = String(args[1] || '').toLowerCase()
  const ke = String(args[2] || '').toLowerCase()
  if (!Number.isFinite(nilai) || !(dari in faktor) || !(ke in faktor)) {
    return m.reply(`Contoh: ${usedPrefix}${command} 2 kg g\nSatuan: mg, g, kg, kuintal, ton, oz, lb`)
  }
  return m.reply(`*${tampil(nilai)} ${dari}* = *${tampil(nilai * faktor[dari] / faktor[ke])} ${ke}*`)
}

handler.help = ['berat <nilai> <dari> <ke>']
handler.tags = ['tools', 'converter']
handler.command = /^berat$/i

export default handler

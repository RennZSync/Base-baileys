function dariHue(h) {
  const s = 70
  const l = 55
  const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100
  const x = c * (1 - Math.abs((h / 60) % 2 - 1))
  const m = l / 100 - c / 2
  const rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  const [r, g, b] = rgb.map(v => Math.round((v + m) * 255))
  const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()
  const kotak = h < 15 || h >= 345 ? '🟥' : h < 45 ? '🟧' : h < 70 ? '🟨' : h < 160 ? '🟩' : h < 255 ? '🟦' : '🟪'
  return { kotak, hex, rgb: `rgb(${r}, ${g}, ${b})` }
}

let handler = async (m, { args }) => {
  const jumlah = Math.min(8, Math.max(2, parseInt(args[0]) || 5))
  const dasar = Math.floor(Math.random() * 360)
  const baris = Array.from({ length: jumlah }, (_, i) => {
    const w = dariHue((dasar + i * (360 / jumlah)) % 360)
    return `${w.kotak} ${w.hex} · ${w.rgb}`
  }).join('\n')
  return m.reply(`🎨 *PALET WARNA*\n\n${baris}`)
}

handler.help = ['paletwarna [jumlah]']
handler.tags = ['random']
handler.command = /^(paletwarna|palet|palette)$/i
handler.exp = 5

export default handler

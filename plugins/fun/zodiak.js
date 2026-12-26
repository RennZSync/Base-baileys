const daftar = [
  [119, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'],
  [520, 'Taurus'], [620, 'Gemini'], [722, 'Cancer'], [822, 'Leo'],
  [922, 'Virgo'], [1022, 'Libra'], [1121, 'Scorpio'], [1221, 'Sagitarius'], [1231, 'Capricorn']
]

let handler = async (m, { args, command, usedPrefix }) => {
  const cocok = String(args[0] || '').match(/^(\d{1,2})[-/](\d{1,2})(?:[-/]\d{2,4})?$/)
  if (!cocok) return m.reply(`Contoh: ${usedPrefix}${command} 17-08\nFormat tanggal-bulan lahir.`)
  const tanggal = Number(cocok[1])
  const bulan = Number(cocok[2])
  const maks = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][bulan - 1]
  if (!maks || tanggal < 1 || tanggal > maks) return m.reply('Tanggalnya tidak valid.')
  const kode = bulan * 100 + tanggal
  const nama = daftar.find(([batas]) => kode <= batas)[1]
  return m.reply(`Tanggal ${tanggal}-${bulan} itu zodiaknya *${nama}*.`)
}

handler.help = ['zodiak <tanggal-bulan>']
handler.tags = ['fun']
handler.command = /^zodiak$/i

export default handler

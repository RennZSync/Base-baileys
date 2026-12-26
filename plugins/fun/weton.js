const hariNama = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const pasaran = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon']
const neptuHari = [5, 4, 3, 7, 8, 6, 9]
const neptuPasaran = [5, 9, 7, 4, 8]
const acuan = Date.UTC(1945, 7, 17)

let handler = async (m, { args, command, usedPrefix }) => {
  const cocok = String(args[0] || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (!cocok) return m.reply(`Contoh: ${usedPrefix}${command} 2000-08-17\nFormat tahun-bulan-tanggal.`)
  const [tahun, bulan, tanggal] = cocok.slice(1).map(Number)
  const waktu = Date.UTC(tahun, bulan - 1, tanggal)
  const cek = new Date(waktu)
  if (cek.getUTCFullYear() !== tahun || cek.getUTCMonth() !== bulan - 1 || cek.getUTCDate() !== tanggal) {
    return m.reply('Tanggalnya tidak valid.')
  }
  const selisihHari = Math.round((waktu - acuan) / 86400000)
  const idxPasaran = ((selisihHari % 5) + 5) % 5
  const idxHari = cek.getUTCDay()
  const neptu = neptuHari[idxHari] + neptuPasaran[idxPasaran]
  return m.reply(`Tanggal ${tanggal}-${bulan}-${tahun} jatuh pada weton *${hariNama[idxHari]} ${pasaran[idxPasaran]}* dengan neptu *${neptu}*.`)
}

handler.help = ['weton <tahun-bulan-tanggal>']
handler.tags = ['fun']
handler.command = /^weton$/i

export default handler

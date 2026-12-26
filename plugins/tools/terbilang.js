const satuan = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
const skala = ['', 'ribu', 'juta', 'miliar', 'triliun']

const diBawahSeribu = n => {
  if (n < 12) return satuan[n]
  if (n < 20) return `${satuan[n - 10]} belas`
  if (n < 100) return `${satuan[Math.floor(n / 10)]} puluh ${satuan[n % 10]}`.trim()
  const ratus = Math.floor(n / 100)
  const sisa = n % 100
  const awal = ratus === 1 ? 'seratus' : `${satuan[ratus]} ratus`
  return sisa ? `${awal} ${diBawahSeribu(sisa)}` : awal
}

const terbilang = n => {
  if (n === 0) return 'nol'
  const grup = []
  let sisa = n
  while (sisa > 0) {
    grup.push(sisa % 1000)
    sisa = Math.floor(sisa / 1000)
  }
  const bagian = []
  for (let i = grup.length - 1; i >= 0; i--) {
    if (!grup[i]) continue
    if (i === 1 && grup[i] === 1) bagian.push('seribu')
    else bagian.push(`${diBawahSeribu(grup[i])} ${skala[i]}`.trim())
  }
  return bagian.join(' ')
}

let handler = async (m, { args, command, usedPrefix }) => {
  const mentah = String(args[0] || '').replace(/[._]/g, '')
  if (!/^-?\d+$/.test(mentah)) return m.reply(`Contoh: ${usedPrefix}${command} 1500000`)
  const nilai = Number(mentah)
  if (Math.abs(nilai) >= 1000 ** 5) return m.reply('Angkanya terlalu besar, maksimal di bawah 1 kuadriliun.')
  const hasil = (nilai < 0 ? 'minus ' : '') + terbilang(Math.abs(nilai))
  return m.reply(`*${nilai.toLocaleString('id-ID')}*\n${hasil[0].toUpperCase() + hasil.slice(1)}`)
}

handler.help = ['terbilang <angka>']
handler.tags = ['tools', 'converter']
handler.command = /^terbilang$/i

export default handler

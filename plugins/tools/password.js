import { randomInt } from 'crypto'

const kecil = 'abcdefghijkmnopqrstuvwxyz'
const besar = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const angka = '23456789'
const simbol = '!@#$%^&*_-+=?'

let handler = async (m, { args, command, usedPrefix }) => {
  const panjang = parseInt(args[0]) || 16
  if (panjang < 8 || panjang > 64) {
    return m.reply(`Panjang password 8-64 karakter.\nContoh: ${usedPrefix}${command} 20`)
  }
  const semua = kecil + besar + angka + simbol
  const wajib = [kecil, besar, angka, simbol].map(set => set[randomInt(set.length)])
  const sisa = Array.from({ length: panjang - wajib.length }, () => semua[randomInt(semua.length)])
  const hasil = [...wajib, ...sisa]
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[hasil[i], hasil[j]] = [hasil[j], hasil[i]]
  }
  return m.reply(`Password acak ${panjang} karakter:\n\n${hasil.join('')}\n\nSimpan di password manager ya, jangan dibagikan.`)
}

handler.help = ['password [panjang 8-64]', 'genpass [panjang 8-64]']
handler.tags = ['tools']
handler.command = /^(password|genpass)$/i

export default handler

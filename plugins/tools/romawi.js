const tabel = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
const nilaiHuruf = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

const keRomawi = n => {
  let hasil = ''
  for (const [nilai, huruf] of tabel) {
    while (n >= nilai) {
      hasil += huruf
      n -= nilai
    }
  }
  return hasil
}

let handler = async (m, { args, command, usedPrefix }) => {
  const input = String(args[0] || '').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} ${command.toLowerCase() === 'romawi' ? '2026' : 'MMXXVI'}`)
  if (command.toLowerCase() === 'romawi') {
    const n = Number(input)
    if (!Number.isInteger(n) || n < 1 || n > 3999) return m.reply('Angka romawi hanya untuk bilangan bulat 1-3999.')
    return m.reply(`*${n}* = *${keRomawi(n)}*`)
  }
  const huruf = input.toUpperCase()
  if (!/^[IVXLCDM]+$/.test(huruf)) return m.reply('Itu bukan angka romawi yang valid.')
  let total = 0
  for (let i = 0; i < huruf.length; i++) {
    const kini = nilaiHuruf[huruf[i]]
    const berikut = nilaiHuruf[huruf[i + 1]] || 0
    total += kini < berikut ? -kini : kini
  }
  if (total < 1 || total > 3999 || keRomawi(total) !== huruf) return m.reply('Susunan romawinya tidak baku, cek lagi ya.')
  return m.reply(`*${huruf}* = *${total}*`)
}

handler.help = ['romawi <angka 1-3999>', 'unromawi <romawi>']
handler.tags = ['tools', 'converter']
handler.command = /^(romawi|unromawi)$/i

export default handler

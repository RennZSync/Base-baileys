const font = {"A": [2, 5, 7, 5, 5], "B": [6, 5, 6, 5, 6], "C": [3, 4, 4, 4, 3], "D": [6, 5, 5, 5, 6], "E": [7, 4, 6, 4, 7], "F": [7, 4, 6, 4, 4], "G": [3, 4, 5, 5, 3], "H": [5, 5, 7, 5, 5], "I": [7, 2, 2, 2, 7], "J": [1, 1, 1, 5, 2], "K": [5, 5, 6, 5, 5], "L": [4, 4, 4, 4, 7], "M": [5, 7, 7, 5, 5], "N": [5, 7, 7, 7, 5], "O": [2, 5, 5, 5, 2], "P": [6, 5, 6, 4, 4], "Q": [2, 5, 5, 6, 3], "R": [6, 5, 6, 5, 5], "S": [3, 4, 2, 1, 6], "T": [7, 2, 2, 2, 2], "U": [5, 5, 5, 5, 7], "V": [5, 5, 5, 5, 2], "W": [5, 5, 7, 7, 5], "X": [5, 5, 2, 5, 5], "Y": [5, 5, 2, 2, 2], "Z": [7, 1, 2, 4, 7], "0": [7, 5, 5, 5, 7], "1": [2, 6, 2, 2, 7], "2": [6, 1, 2, 4, 7], "3": [6, 1, 2, 1, 6], "4": [5, 5, 7, 1, 1], "5": [7, 4, 6, 1, 6], "6": [3, 4, 6, 5, 2], "7": [7, 1, 2, 2, 2], "8": [2, 5, 2, 5, 2], "9": [2, 5, 3, 1, 6], " ": [0, 0, 0, 0, 0], "!": [2, 2, 2, 0, 2], "?": [6, 1, 2, 0, 2], ".": [0, 0, 0, 0, 2], "-": [0, 0, 7, 0, 0], "'": [2, 2, 0, 0, 0]}

let handler = async (m, { text, usedPrefix, command }) => {
  const bersih = String(text || '').toUpperCase().replace(/[^A-Z0-9 !?.'-]/g, '').trim().slice(0, 12)
  if (!bersih) return m.reply(`🔠 *ASCII ART*\n\nContoh: *${usedPrefix}${command} halo*\nHuruf A-Z, angka, dan spasi, maksimal 12 karakter.`)
  const baris = [0, 1, 2, 3, 4].map(r =>
    bersih.split('').map(ch => {
      const bits = font[ch] || font[' ']
      return [4, 2, 1].map(b => bits[r] & b ? '██' : '  ').join('')
    }).join(' ')
  )
  return m.reply('```\n' + baris.join('\n') + '\n```')
}

handler.help = ['ascii <teks>']
handler.tags = ['random']
handler.command = /^(ascii|asciiart|textart)$/i
handler.exp = 5

export default handler

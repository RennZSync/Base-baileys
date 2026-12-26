let handler = async (m, { text, command, usedPrefix }) => {
  const input = (text || m.quoted?.text || '').replace(/,/g, '.').replace(/x/gi, '*').trim()
  if (!input) return m.reply(`Contoh: ${usedPrefix}${command} (12 + 8) * 3 / 2`)
  if (input.length > 200 || !/^[0-9+\-*/%^().\s]+$/.test(input)) return m.reply('Ekspresi tidak valid. Pakai angka dan operator + - * / % ^ ( ) saja.')
  const tokens = input.match(/\d+(?:\.\d+)?|[+\-*/%^()]/g) || []
  let pos = 0
  const peek = () => tokens[pos]
  const makan = t => {
    if (tokens[pos] !== t) throw new Error('kurung')
    pos++
  }
  const primer = () => {
    const t = tokens[pos++]
    if (t === undefined) throw new Error('kosong')
    if (t === '(') {
      const v = ekspresi()
      makan(')')
      return v
    }
    if (t === '-') return -primer()
    if (t === '+') return primer()
    const n = Number(t)
    if (!Number.isFinite(n)) throw new Error('angka')
    return n
  }
  const pangkat = () => {
    let v = primer()
    while (peek() === '^') {
      pos++
      v = v ** primer()
    }
    return v
  }
  const suku = () => {
    let v = pangkat()
    while (['*', '/', '%'].includes(peek())) {
      const op = tokens[pos++]
      const kanan = pangkat()
      if ((op === '/' || op === '%') && kanan === 0) throw new Error('nol')
      v = op === '*' ? v * kanan : op === '/' ? v / kanan : v % kanan
    }
    return v
  }
  const ekspresi = () => {
    let v = suku()
    while (peek() === '+' || peek() === '-') {
      const op = tokens[pos++]
      const kanan = suku()
      v = op === '+' ? v + kanan : v - kanan
    }
    return v
  }
  try {
    const hasil = ekspresi()
    if (pos !== tokens.length || !Number.isFinite(hasil)) throw new Error('hasil')
    const tampil = Number.isInteger(hasil) ? String(hasil) : String(Math.round(hasil * 1e10) / 1e10)
    return m.reply(`*${input}*\n= *${tampil}*`)
  } catch {
    return m.reply('Ekspresinya belum bisa dihitung. Cek lagi kurung dan operatornya ya.')
  }
}

handler.help = ['kalkulator <ekspresi>', 'hitung <ekspresi>', 'calc <ekspresi>']
handler.tags = ['tools', 'converter']
handler.command = /^(kalkulator|hitung|calc)$/i

export default handler

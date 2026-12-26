const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 60000
const acak = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

function buatSoal(level) {
  const ops = level === 'sulit' ? ['+', '-', 'x', ':'] : level === 'sedang' ? ['+', '-', 'x'] : ['+', '-']
  const op = pick(ops)
  const batas = level === 'sulit' ? 99 : level === 'sedang' ? 50 : 20
  let a = acak(2, batas)
  let b = acak(2, level === 'mudah' ? 20 : 12)
  if (op === '-' && b > a) [a, b] = [b, a]
  if (op === ':') {
    b = acak(2, 12)
    a = b * acak(2, 12)
  }
  const jawab = op === '+' ? a + b : op === '-' ? a - b : op === 'x' ? a * b : a / b
  return { soal: `${a} ${op} ${b}`, jawab }
}

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

let handler = async (m, { args, usedPrefix, command }) => {
  bersihkan()
  const aktif = sesi.get(m.chat)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(m.chat)
    return m.reply(`🏳️ Jawabannya: *${aktif.jawab}*`)
  }
  if (aktif && args[0] !== undefined && Number(args[0]) === aktif.jawab) {
    sesi.delete(m.chat)
    return m.reply(`🎉 Benar, ${m.name || 'kamu'}! ${aktif.soal} = *${aktif.jawab}*`)
  }
  if (aktif) return m.reply(`⏳ Soal masih berjalan: *${aktif.soal} = ?*\nJawab langsung di chat, atau *${usedPrefix}${command} nyerah*.`)
  const level = ['mudah', 'sedang', 'sulit'].includes(aksi) ? aksi : 'sedang'
  const { soal, jawab } = buatSoal(level)
  sesi.set(m.chat, { soal, jawab, sampai: Date.now() + BATAS_MS })
  return m.reply(`🔢 *MATHS* (${level})\n\nBerapa *${soal} = ?*\nJawab langsung di chat dalam 60 detik.`)
}

handler.before = async m => {
  const aktif = sesi.get(m.chat)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(m.chat)
    return false
  }
  const teks = String(m.text || '').trim()
  if (!/^-?\d+$/.test(teks) || Number(teks) !== aktif.jawab) return false
  sesi.delete(m.chat)
  await m.reply(`🎉 Benar, ${m.name || 'kamu'}! ${aktif.soal} = *${aktif.jawab}*`)
  return true
}

handler.help = ['maths [mudah|sedang|sulit]']
handler.tags = ['game']
handler.command = /^(maths|math)$/i
handler.exp = 10

export default handler

const label = {
  cekganteng: 'kegantengan',
  cekcantik: 'kecantikan',
  cekimut: 'keimutan',
  cekpintar: 'kepintaran',
  cekhoki: 'kehokiannya hari ini'
}
const komentar = skor => skor >= 90 ? 'Levelnya sudah tidak masuk akal.' : skor >= 70 ? 'Di atas rata-rata, pertahankan.' : skor >= 50 ? 'Lumayan, masih bisa naik.' : skor >= 30 ? 'Santai, angka ini cuma buat seru-seruan.' : 'Hari ini lagi mode hemat, besok coba lagi.'

let handler = async (m, { text, command, usedPrefix }) => {
  const nama = (text || '').trim()
  if (!nama) return m.reply(`Contoh: ${usedPrefix}${command} nama kamu`)
  const kunci = `${command.toLowerCase()}:${nama.toLowerCase()}`
  let h = 0
  for (const ch of kunci) h = (h * 33 + ch.codePointAt(0)) >>> 0
  const skor = h % 101
  const bar = '█'.repeat(Math.round(skor / 10)) + '░'.repeat(10 - Math.round(skor / 10))
  return m.reply(`*${nama}*\n${label[command.toLowerCase()]}: *${skor}%*\n${bar}\n${komentar(skor)}`)
}

handler.help = ['cekganteng <nama>', 'cekcantik <nama>', 'cekimut <nama>', 'cekpintar <nama>', 'cekhoki <nama>']
handler.tags = ['fun']
handler.command = /^(cekganteng|cekcantik|cekimut|cekpintar|cekhoki)$/i

export default handler

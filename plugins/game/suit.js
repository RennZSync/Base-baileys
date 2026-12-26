const pilihan = { batu: '✊', gunting: '✌️', kertas: '✋' }
const menangDari = { batu: 'gunting', gunting: 'kertas', kertas: 'batu' }
const skor = new Map()
const MAKS_SKOR = 500
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async (m, { args, usedPrefix, command }) => {
  const kamu = (args[0] || '').toLowerCase()
  if (!pilihan[kamu]) return m.reply(`✊✌️✋ *SUIT*\n\nPilih salah satu:\n*${usedPrefix}${command} batu*\n*${usedPrefix}${command} gunting*\n*${usedPrefix}${command} kertas*`)
  const bot = pick(Object.keys(pilihan))
  const kunci = `${m.chat}|${m.sender}`
  const s = skor.get(kunci) || { menang: 0, kalah: 0, seri: 0 }
  let hasil
  if (kamu === bot) {
    s.seri++
    hasil = '🤝 Seri!'
  } else if (menangDari[kamu] === bot) {
    s.menang++
    hasil = '🎉 Kamu menang!'
  } else {
    s.kalah++
    hasil = '😆 Bot menang!'
  }
  if (!skor.has(kunci) && skor.size >= MAKS_SKOR) skor.delete(skor.keys().next().value)
  skor.set(kunci, s)
  return m.reply(`${pilihan[kamu]} Kamu: *${kamu}*\n${pilihan[bot]} Bot: *${bot}*\n\n${hasil}\nSkor kamu: menang ${s.menang} · kalah ${s.kalah} · seri ${s.seri}`)
}

handler.help = ['suit batu|gunting|kertas']
handler.tags = ['game']
handler.command = /^suit$/i
handler.exp = 5

export default handler

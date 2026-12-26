const sesi = new Map()
const MAKS_SESI = 200
const BATAS_MS = 180000
const garis = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

function pemenang(papan) {
  for (const [a, b, c] of garis) if (papan[a] && papan[a] === papan[b] && papan[a] === papan[c]) return papan[a]
  return papan.every(Boolean) ? 'seri' : null
}

function tampil(papan) {
  const sel = papan.map((v, i) => v === 'X' ? '❌' : v === 'O' ? '⭕' : `${i + 1}️⃣`)
  return `${sel.slice(0, 3).join(' ')}\n${sel.slice(3, 6).join(' ')}\n${sel.slice(6, 9).join(' ')}`
}

function langkahBot(papan) {
  const kosong = papan.map((v, i) => v ? null : i).filter(v => v !== null)
  const cari = tanda => kosong.find(i => {
    papan[i] = tanda
    const menang = pemenang(papan) === tanda
    papan[i] = null
    return menang
  })
  return cari('O') ?? cari('X') ?? (papan[4] ? null : 4) ?? kosong[Math.floor(Math.random() * kosong.length)]
}

function bersihkan() {
  const now = Date.now()
  for (const [k, v] of sesi) if (v.sampai <= now) sesi.delete(k)
  while (sesi.size >= MAKS_SESI) sesi.delete(sesi.keys().next().value)
}

function main(m, posisi, usedPrefix, command) {
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  if (!aktif) return null
  if (aktif.papan[posisi]) return `⚠️ Kotak ${posisi + 1} sudah terisi. Pilih kotak lain:\n\n${tampil(aktif.papan)}`
  aktif.papan[posisi] = 'X'
  let hasil = pemenang(aktif.papan)
  if (hasil) {
    sesi.delete(kunci)
    return `${tampil(aktif.papan)}\n\n${hasil === 'X' ? '🎉 Kamu menang!' : '🤝 Seri!'}`
  }
  aktif.papan[langkahBot(aktif.papan)] = 'O'
  hasil = pemenang(aktif.papan)
  if (hasil) {
    sesi.delete(kunci)
    return `${tampil(aktif.papan)}\n\n${hasil === 'O' ? '😆 Bot menang.' : '🤝 Seri!'}`
  }
  aktif.sampai = Date.now() + BATAS_MS
  return `${tampil(aktif.papan)}\n\nGiliranmu, kirim angka kotak kosong atau *${usedPrefix}${command} <1-9>*.`
}

let handler = async (m, { args, usedPrefix, command }) => {
  bersihkan()
  const kunci = `${m.chat}|${m.sender}`
  const aktif = sesi.get(kunci)
  const aksi = (args[0] || '').toLowerCase()
  if (aktif && (aksi === 'nyerah' || aksi === 'stop')) {
    sesi.delete(kunci)
    return m.reply('🏳️ Permainan tic-tac-toe berhenti.')
  }
  if (aktif && /^[1-9]$/.test(aksi)) return m.reply(main(m, Number(aksi) - 1, usedPrefix, command))
  if (aktif) return m.reply(`⏳ Permainan masih berjalan:\n\n${tampil(aktif.papan)}\n\nKirim angka 1-9 atau *${usedPrefix}${command} <1-9>*.`)
  const papan = Array(9).fill(null)
  sesi.set(kunci, { papan, sampai: Date.now() + BATAS_MS })
  return m.reply(`❌⭕ *TIC-TAC-TOE*\n\nKamu ❌, bot ⭕. Kamu jalan duluan:\n\n${tampil(papan)}\n\nKirim angka kotak 1-9.`)
}

handler.before = async m => {
  const aktif = sesi.get(`${m.chat}|${m.sender}`)
  if (!aktif) return false
  if (aktif.sampai <= Date.now()) {
    sesi.delete(`${m.chat}|${m.sender}`)
    return false
  }
  const teks = String(m.text || '').trim()
  if (!/^[1-9]$/.test(teks)) return false
  await m.reply(main(m, Number(teks) - 1, '.', 'ttt'))
  return true
}

handler.help = ['tictactoe', 'ttt <1-9>']
handler.tags = ['game']
handler.command = /^(tictactoe|ttt)$/i
handler.exp = 15

export default handler

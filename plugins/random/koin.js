let handler = async (m, { args, usedPrefix, command }) => {
  const tebakan = (args[0] || '').toLowerCase()
  const hasil = Math.random() < 0.5 ? 'kepala' : 'ekor'
  const gambar = hasil === 'kepala' ? '🪙 Kepala' : '🪙 Ekor'
  if (tebakan !== 'kepala' && tebakan !== 'ekor') {
    return m.reply(`🪙 Hasil lemparan koin: *${gambar}*\n\nMau tebak dulu? *${usedPrefix}${command} kepala* atau *${usedPrefix}${command} ekor*`)
  }
  return m.reply(`🪙 Kamu menebak *${tebakan}*, hasilnya *${gambar}*.\n${tebakan === hasil ? '🎉 Tebakanmu benar!' : '😆 Belum beruntung, coba lagi.'}`)
}

handler.help = ['koin [kepala|ekor]']
handler.tags = ['random']
handler.command = /^(koin|coinflip|flip)$/i
handler.exp = 5

export default handler

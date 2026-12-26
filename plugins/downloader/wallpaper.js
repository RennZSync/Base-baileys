import { sendResult } from '../../lib/scraper/downloader.js'

let handler = async (m, { conn, text }) => {
  const query = (text || 'anime').trim()
  await m.react?.('⏳').catch(() => {})
  try {
    const seed = Math.floor(Math.random() * 100000)
    await sendResult(conn, m, {
      platform: 'Wallpaper',
      source: query,
      result: {
        title: 'Wallpaper ' + query,
        author: 'LoremFlickr',
        media: [`https://loremflickr.com/1080/1920/${encodeURIComponent(query.replace(/\s+/g, ','))}?random=${seed}`]
      },
      prefer: 'image'
    })
    await m.react?.('✅').catch(() => {})
  } catch (e) {
    await m.react?.('❌').catch(() => {})
    return m.reply('Gagal wallpaper: ' + e.message)
  }
}

handler.help = ['wallpaper <query>']
handler.tags = ['downloader', 'image']
handler.command = ['wallpaper']
handler.limit = true

export default handler

import { fetchJson, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'TikTok Music',
  example: 'https://vt.tiktok.com/xxxx',
  match: /tiktok\.com/,
  prefer: 'audio',
  resolve: async url => {
    const json = await fetchJson('https://tikwm.com/api/', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ url, hd: '1' })
    })
    const d = json?.data
    const media = [d?.music].filter(Boolean)
    if (!media.length) throw new Error('musik tiktok tidak ditemukan')
    return { title: d.music_info?.title || d.title || '', author: d.music_info?.author || '', media }
  }
})

handler.help = ['ttmusic <url>']
handler.tags = ['downloader']
handler.command = ['tiktokmusic', 'ttmusic', 'ttmp3']
handler.limit = true

export default handler

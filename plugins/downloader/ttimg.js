import { fetchJson, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'TikTok Image',
  example: 'https://vt.tiktok.com/xxxx',
  match: /tiktok\.com/,
  prefer: 'image',
  resolve: async url => {
    const json = await fetchJson('https://tikwm.com/api/', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ url, hd: '1' })
    })
    const d = json?.data
    const media = d?.images?.length ? d.images : [d?.cover].filter(Boolean)
    if (!media.length) throw new Error('gambar tiktok tidak ditemukan, coba .tiktok')
    return { title: d.title || '', author: d.author?.nickname || '', media }
  }
})

handler.help = ['ttimg <url>']
handler.tags = ['downloader']
handler.command = ['ttimg', 'tiktokimg']
handler.limit = true

export default handler

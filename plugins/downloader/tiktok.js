import { fetchJson, makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

async function tikwm(url) {
  const json = await fetchJson('https://tikwm.com/api/', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ url, hd: '1' })
  })
  const d = json?.data
  if (!d) throw new Error(json?.msg || 'tikwm gagal')
  const media = [d.hdplay || d.play, ...(d.images || [])].filter(Boolean)
  if (!media.length) throw new Error('media tiktok tidak ditemukan')
  return { title: d.title || '', author: d.author?.nickname || d.author?.unique_id || '', media }
}

let handler = makeDownloader({
  platform: 'TikTok',
  example: 'https://vt.tiktok.com/xxxx',
  match: /tiktok\.com/,
  prefer: 'video',
  resolve: async url => {
    try { return await tikwm(url) } catch { return viaApi([['nexray', '/downloader/tiktok'], ['faa', '/faa/tiktok']], url) }
  }
})

handler.help = ['tiktok <url>', 'tiktok2 <url>']
handler.tags = ['downloader']
handler.command = ['tt', 'tiktok', 'tt2', 'tiktok2']
handler.limit = true

export default handler

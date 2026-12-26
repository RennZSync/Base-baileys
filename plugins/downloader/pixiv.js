import { fetchJson, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'Pixiv',
  example: 'https://www.pixiv.net/artworks/151801969',
  match: /pixiv\.net/,
  prefer: 'image',
  resolve: async url => {
    const id = url.match(/artworks\/(\d+)/)?.[1] || url.match(/(\d{5,})/)?.[1]
    if (!id) throw new Error('id artwork pixiv tidak ketemu')
    const json = await fetchJson(`https://www.pixiv.net/ajax/illust/${id}`, {
      headers: { referer: 'https://www.pixiv.net/' }
    })
    const body = json?.body
    const original = body?.urls?.original
    if (!original) throw new Error('artwork tidak ditemukan / butuh login pixiv')
    return {
      title: body.title || '',
      author: body.userName || '',
      media: [original.replace('i.pximg.net', 'i.pixiv.re')]
    }
  }
})

handler.help = ['pixiv <url>']
handler.tags = ['downloader']
handler.command = ['pixiv', 'pixivdl', 'pixivsearch']
handler.limit = true

export default handler

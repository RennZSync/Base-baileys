import { fetchJson, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'YouTube Post/Thumb',
  example: 'https://youtu.be/dQw4w9WgXcQ',
  match: /youtu/,
  prefer: 'image',
  resolve: async url => {
    const id = url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)?.[1]
    if (!id) throw new Error('id video youtube tidak ketemu, ytpost komunitas butuh API khusus')
    let title = ''
    let author = ''
    try {
      const info = await fetchJson(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`)
      title = info.title || ''
      author = info.author_name || ''
    } catch {}
    return { title, author, media: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`] }
  }
})

handler.help = ['ytpost <url>', 'ytthumb <url>']
handler.tags = ['downloader']
handler.command = ['ytimg', 'ytpost', 'ytthumb']
handler.limit = true

export default handler

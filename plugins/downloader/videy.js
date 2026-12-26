import { makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'Videy',
  example: 'https://videy.co/v?id=xxxxx',
  match: /videy\.co/,
  prefer: 'video',
  resolve: async url => {
    const id = url.match(/[?&]id=([\w-]+)/)?.[1] || url.match(/videy\.co\/v\/?([\w-]+)/)?.[1]
    if (!id) throw new Error('id videy tidak ketemu di link')
    return { title: 'Videy ' + id, author: '', media: [`https://cdn.videy.co/${id}.mp4`] }
  }
})

handler.help = ['videy <url>']
handler.tags = ['downloader']
handler.command = ['videy']
handler.limit = true

export default handler

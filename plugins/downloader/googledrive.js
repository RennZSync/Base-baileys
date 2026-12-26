import { makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'Google Drive',
  example: 'https://drive.google.com/file/d/xxxxxxxxx/view',
  match: /drive\.google\.com/,
  resolve: async url => {
    const id = url.match(/\/file\/d\/([\w-]+)/)?.[1] || url.match(/[?&]id=([\w-]+)/)?.[1]
    if (!id) throw new Error('id file drive tidak ketemu di link')
    return { title: 'Google Drive file', author: '', media: [`https://drive.google.com/uc?export=download&id=${id}`] }
  }
})

handler.help = ['gdrive <url>']
handler.tags = ['downloader']
handler.command = ['gdrive']
handler.limit = true

export default handler

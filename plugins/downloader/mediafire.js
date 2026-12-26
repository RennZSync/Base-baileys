import { fetchText, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'MediaFire',
  example: 'https://www.mediafire.com/file/xxxxx',
  match: /mediafire\.com/,
  resolve: async url => {
    const html = await fetchText(url)
    const link = html.match(/href="(https:\/\/download[^"]+)"/)?.[1]
    if (!link) throw new Error('link download mediafire tidak ketemu, file mungkin sudah dihapus')
    const name = html.match(/<div class="filename">([^<]+)<\/div>/)?.[1]?.trim() || 'MediaFire file'
    return { title: name, author: '', media: [link.replace(/&amp;/g, '&')] }
  }
})

handler.help = ['mediafire <url>']
handler.tags = ['downloader']
handler.command = ['mediafire', 'mf']
handler.limit = true

export default handler

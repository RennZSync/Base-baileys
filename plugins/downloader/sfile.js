import { fetchText, makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'Sfile',
  example: 'https://sfile.mobi/xxxxx',
  match: /sfile\./,
  resolve: async url => {
    const html = await fetchText(url)
    const link = html.match(/href="(https:\/\/sfile[^"]*download[^"]*)"/i)?.[1]
      || html.match(/id="download"[^>]*href="([^"]+)"/i)?.[1]
    if (!link) throw new Error('link download sfile tidak ketemu')
    const name = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || 'Sfile'
    return { title: name, author: '', media: [link.startsWith('http') ? link : new URL(link, url).href] }
  }
})

handler.help = ['sfile <url>']
handler.tags = ['downloader']
handler.command = ['sfile', 'sfiledl']
handler.limit = true

export default handler

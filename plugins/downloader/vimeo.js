import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Vimeo",
  example: "https://vimeo.com/xxxxx",
  match: /vimeo\.com/,
  resolve: url => viaApi([["nexray","/downloader/vimeo"],["faa","/faa/vimeo"]], url),
  prefer: "video"
})

handler.help = ["vimeo <url>","vimeodl <url>"]
handler.tags = ['downloader']
handler.command = ["vimeo","vimeodl"]
handler.limit = true

export default handler

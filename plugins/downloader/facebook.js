import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Facebook",
  example: "https://www.facebook.com/watch/?v=xxxxx",
  match: /facebook|fb\.watch/,
  resolve: url => viaApi([["nexray","/downloader/facebook"],["faa","/faa/facebook"]], url),
  prefer: "video"
})

handler.help = ["fb <url>","facebook <url>"]
handler.tags = ['downloader']
handler.command = ["fb","facebook"]
handler.limit = true

export default handler

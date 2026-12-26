import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Twitter/X",
  example: "https://x.com/user/status/xxxxx",
  match: /(twitter|x)\.com/,
  resolve: url => viaApi([["nexray","/downloader/twitter"],["faa","/faa/twitter"]], url),
  prefer: "video"
})

handler.help = ["twitter <url>","tw <url>","xdl <url>"]
handler.tags = ['downloader']
handler.command = ["twitter","tw","xdl"]
handler.limit = true

export default handler

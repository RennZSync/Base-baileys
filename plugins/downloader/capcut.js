import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "CapCut",
  example: "https://www.capcut.com/tv2/ZSC3H1kDM/",
  match: /capcut/,
  resolve: url => viaApi([["nexray","/downloader/capcut"]], url),
  prefer: "video"
})

handler.help = ["capcut <url>"]
handler.tags = ['downloader']
handler.command = ["capcut"]
handler.limit = true

export default handler

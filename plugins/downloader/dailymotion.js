import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Dailymotion",
  example: "https://www.dailymotion.com/video/x7tgad0",
  match: /dailymotion|dai\.ly/,
  resolve: url => viaApi([["nexray","/downloader/dailymotion"],["faa","/faa/dailymotion"]], url),
  prefer: "video"
})

handler.help = ["dailymotion <url>","dm <url>","dmdl <url>"]
handler.tags = ['downloader']
handler.command = ["dailymotion","dm","dmdl"]
handler.limit = true

export default handler

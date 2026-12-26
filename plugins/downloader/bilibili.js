import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Bilibili",
  example: "https://www.bilibili.tv/video/4793817472438784",
  match: /bilibili/,
  resolve: url => viaApi([["nexray","/downloader/bilibili"],["faa","/faa/bilibili"]], url),
  prefer: "video"
})

handler.help = ["bili <url>","blibli <url>","bilibili <url>"]
handler.tags = ['downloader']
handler.command = ["bili","blibli","bilibili"]
handler.limit = true

export default handler

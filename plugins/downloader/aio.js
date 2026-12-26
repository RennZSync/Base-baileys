import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "All In One",
  example: "https://www.instagram.com/p/xxxxx/",
  resolve: url => viaApi([["faa","/faa/aio"],["nexray","/downloader/aio"]], url)
})

handler.help = ["aio <url>","aio2 <url>"]
handler.tags = ['downloader']
handler.command = ["aio","aio2"]
handler.limit = true

export default handler

import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Instagram",
  example: "https://www.instagram.com/p/xxxxx/",
  match: /instagram\.com/,
  resolve: url => viaApi([["nexray","/downloader/v2/instagram"],["faa","/faa/instagram"]], url)
})

handler.help = ["ig <url>","instagram <url>","ig3 <url>","igdl3 <url>","instagram3 <url>"]
handler.tags = ['downloader']
handler.command = ["ig","instagram","ig3","igdl3","instagram3"]
handler.limit = true

export default handler

import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Instagram Audio",
  example: "https://www.instagram.com/reel/xxxxx/",
  match: /instagram\.com/,
  resolve: url => viaApi([["nexray","/downloader/v2/instagram"],["faa","/faa/instagram"]], url),
  prefer: "audio"
})

handler.help = ["igaudio <url>","igmp3 <url>"]
handler.tags = ['downloader']
handler.command = ["igaudio","igmp3"]
handler.limit = true

export default handler

import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "SoundCloud",
  example: "https://soundcloud.com/chaseatlantic/swim-2",
  match: /soundcloud\.com/,
  resolve: url => viaApi([["nexray","/downloader/soundcloud"],["faa","/faa/soundcloud"]], url),
  prefer: "audio"
})

handler.help = ["soundcloud <url>","scdl <url>"]
handler.tags = ['downloader']
handler.command = ["soundcloud","scdl"]
handler.limit = true

export default handler

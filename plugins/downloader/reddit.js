import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Reddit",
  example: "https://www.reddit.com/r/xxxxx",
  match: /reddit\.com/,
  resolve: url => viaApi([["nexray","/downloader/reddit"],["faa","/faa/reddit"]], url)
})

handler.help = ["reddit <url>","redditdl <url>"]
handler.tags = ['downloader']
handler.command = ["reddit","redditdl"]
handler.limit = true

export default handler

import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Threads",
  example: "https://www.threads.net/@user/post/xxxxx",
  match: /threads\.(net|com)/,
  resolve: url => viaApi([["nexray","/downloader/threads"],["faa","/faa/threads"]], url)
})

handler.help = ["threads <url>","th <url>","threadsdl <url>"]
handler.tags = ['downloader']
handler.command = ["threads","th","threadsdl"]
handler.limit = true

export default handler

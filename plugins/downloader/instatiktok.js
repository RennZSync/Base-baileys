import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "InstaTikTok",
  example: "https://vt.tiktok.com/ZSBKKk4HS/",
  match: /tiktok|instagram/,
  resolve: url => viaApi([["faa","/faa/aio"],["nexray","/downloader/aio"]], url)
})

handler.help = ["dlit <url>"]
handler.tags = ['downloader']
handler.command = ["dlit"]
handler.limit = true

export default handler

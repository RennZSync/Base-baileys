import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Douyin",
  example: "https://v.douyin.com/xxxxx",
  match: /douyin/,
  resolve: url => viaApi([["faa","/faa/douyin-down"],["nexray","/downloader/douyin"]], url),
  prefer: "video"
})

handler.help = ["douyin <url>"]
handler.tags = ['downloader']
handler.command = ["douyin"]
handler.limit = true

export default handler

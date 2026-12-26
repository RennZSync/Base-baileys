import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "YouTube MP4",
  example: "https://youtu.be/dQw4w9WgXcQ",
  match: /youtu/,
  resolve: url => viaApi([["faa","/faa/ytmp4"],["nexray","/downloader/ytmp4"]], url),
  prefer: "video"
})

handler.help = ["ytmp4 <url>","ytmp4v2 <url>","ytmp4v3 <url>","playvid <url>"]
handler.tags = ['downloader']
handler.command = ["ytmp4","ytmp4v2","ytmp4v3","playvid"]
handler.limit = true

export default handler

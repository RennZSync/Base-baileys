import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "YouTube MP3",
  example: "https://youtu.be/dQw4w9WgXcQ",
  match: /youtu/,
  resolve: url => viaApi([["faa","/faa/ytmp3"],["nexray","/downloader/ytmp3"]], url),
  prefer: "audio"
})

handler.help = ["ytmp3 <url>","ytmp3v2 <url>","ytmp3v3 <url>"]
handler.tags = ['downloader']
handler.command = ["ytmp3","ytmp3v2","ytmp3v3"]
handler.limit = true

export default handler

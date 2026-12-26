import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Apple Music",
  example: "https://music.apple.com/id/song/genit/535063959",
  match: /music\.apple\.com/,
  resolve: url => viaApi([["nexray","/downloader/applemusic"]], url),
  prefer: "audio"
})

handler.help = ["applemusic <url>","aplmusic <url>","applemp3 <url>"]
handler.tags = ['downloader']
handler.command = ["applemusic","aplmusic","applemp3"]
handler.limit = true

export default handler

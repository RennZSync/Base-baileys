import { makeDownloader, viaApi } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: "Spotify",
  example: "https://open.spotify.com/track/3M0lSi5WW79CXQamgSBIjx",
  match: /spotify\.com/,
  resolve: url => viaApi([["nexray","/downloader/spotify"],["faa","/faa/spotify"]], url),
  prefer: "audio"
})

handler.help = ["spotify <url>","spotifydl <url>","spotifymp3 <url>"]
handler.tags = ['downloader']
handler.command = ["spotify","spotifydl","spotifymp3"]
handler.limit = true

export default handler

import { makeDownloader } from '../../lib/scraper/downloader.js'

let handler = makeDownloader({
  platform: 'GitClone',
  example: 'https://github.com/RennZSync/baileys',
  match: /github\.com\/[\w.-]+\/[\w.-]+/,
  resolve: async url => {
    const match = url.match(/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/|$)/)
    if (!match) throw new Error('format harus github.com/owner/repo')
    const [, owner, repo] = match
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: { accept: 'application/vnd.github+json', 'user-agent': 'Lynna Ai' },
      signal: AbortSignal.timeout(30000)
    })
    if (!res.ok) throw new Error('repo tidak ditemukan / private')
    const info = await res.json()
    const branch = info.default_branch || 'main'
    return {
      title: info.full_name,
      author: owner,
      media: [`https://codeload.github.com/${owner}/${repo}/zip/refs/heads/${branch}`]
    }
  }
})

handler.help = ['gitclone <url repo>']
handler.tags = ['downloader']
handler.command = ['gitclone']
handler.limit = true

export default handler

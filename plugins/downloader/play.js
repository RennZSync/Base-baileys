import { apiBase, fetchJson, normalizeResult, sendResult } from '../../lib/scraper/downloader.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const query = (text || '').trim()
  if (!query) return m.reply(`Contoh: ${usedPrefix}${command} judika bukan rayuan gombal`)
  await m.react?.('⏳').catch(() => {})
  try {
    let result
    try {
      const json = await fetchJson(`${apiBase.faa}/faa/ytplay?query=${encodeURIComponent(query)}`)
      result = normalizeResult(json, query)
    } catch {
      const json = await fetchJson(`${apiBase.nexray}/downloader/ytplay?query=${encodeURIComponent(query)}`)
      result = normalizeResult(json, query)
    }
    await sendResult(conn, m, { platform: 'YouTube Play', source: query, result, prefer: 'audio' })
    await m.react?.('✅').catch(() => {})
  } catch (e) {
    console.error('[downloader:play]', e)
    await m.react?.('❌').catch(() => {})
    return m.reply('Gagal play: ' + e.message)
  }
}

handler.help = ['play <judul>', 'play2 <judul>']
handler.tags = ['downloader']
handler.command = ['play', 'play2']
handler.limit = true

export default handler

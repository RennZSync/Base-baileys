import { generateWAMessageFromContent } from '@rennzsync/baileys'
import { buildTypedNativeFlowButton, nativeFlowAdditionalNodes } from '../native-flow-button.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'

export const apiBase = {
  get nexray() { return (global.APIs?.nexray || 'https://api.nexray.eu.cc').replace(/\/$/, '') },
  get faa() { return (global.APIs?.faa || 'https://api-faa.my.id').replace(/\/$/, '') }
}

export async function fetchJson(url, opt = {}) {
  const res = await fetch(url, {
    ...opt,
    headers: { 'user-agent': UA, accept: 'application/json', ...(opt.headers || {}) },
    signal: AbortSignal.timeout(opt.timeout || 60000)
  })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch {}
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(json?.message || json?.error || text).toString().slice(0, 160)}`)
  if (!json) throw new Error('API balas bukan JSON')
  return json
}

export async function fetchText(url, opt = {}) {
  const res = await fetch(url, {
    ...opt,
    headers: { 'user-agent': UA, ...(opt.headers || {}) },
    signal: AbortSignal.timeout(opt.timeout || 60000)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.text()
}

function apiUrl(base, path, params) {
  const q = new URLSearchParams(params)
  if (global.dlApiKey) q.set('apikey', global.dlApiKey)
  return `${base}${path}?${q}`
}

const MEDIA_EXT = /\.(mp4|mov|mkv|webm|mp3|m4a|ogg|opus|wav|flac|jpg|jpeg|png|webp|gif|zip|rar|7z|pdf)(\?|#|$)/i

export function collectMedia(node, out = [], seen = new Set()) {
  if (!node || out.length >= 12) return out
  if (typeof node === 'string') {
    if (/^https?:\/\//.test(node) && MEDIA_EXT.test(node) && !seen.has(node)) {
      seen.add(node)
      out.push(node)
    }
    return out
  }
  if (Array.isArray(node)) {
    for (const item of node) collectMedia(item, out, seen)
    return out
  }
  if (typeof node === 'object') {
    const priority = ['url', 'download', 'downloadUrl', 'download_url', 'link', 'media', 'video', 'audio', 'image', 'result', 'data']
    for (const key of priority) if (key in node) collectMedia(node[key], out, seen)
    for (const [key, value] of Object.entries(node)) {
      if (!priority.includes(key) && !/thumb|avatar|cover|preview/i.test(key)) collectMedia(value, out, seen)
    }
  }
  return out
}

function pickText(node, keys) {
  if (!node || typeof node !== 'object') return ''
  for (const key of keys) {
    const v = node[key]
    if (typeof v === 'string' && v.trim() && !/^https?:\/\//.test(v)) return v.trim()
  }
  for (const v of Object.values(node)) {
    const found = pickText(v, keys)
    if (found) return found
  }
  return ''
}

export function normalizeResult(json, fallbackTitle = '') {
  const root = json?.result ?? json?.data ?? json
  const media = collectMedia(root)
  if (!media.length) throw new Error(json?.message || json?.error || 'media tidak ditemukan dari API')
  return {
    title: pickText(root, ['title', 'name', 'desc', 'description', 'caption']) || fallbackTitle,
    author: pickText(root, ['author', 'username', 'nickname', 'artist', 'uploader', 'channel']),
    media
  }
}

export async function viaApi(paths, url, fallbackTitle = '') {
  const errors = []
  for (const [base, path] of paths) {
    try {
      const json = await fetchJson(apiUrl(apiBase[base], path, { url }))
      return normalizeResult(json, fallbackTitle)
    } catch (e) {
      errors.push(`${base}${path}: ${e.message}`)
    }
  }
  throw new Error(errors.join(' | '))
}

export function mediaKind(url) {
  const clean = url.split(/[?#]/)[0].toLowerCase()
  if (/\.(mp4|mov|mkv|webm)$/.test(clean)) return 'video'
  if (/\.(mp3|m4a|ogg|opus|wav|flac)$/.test(clean)) return 'audio'
  if (/\.(jpg|jpeg|png|webp|gif)$/.test(clean)) return 'image'
  return 'document'
}

export function captionDl({ platform, title, author, source }) {
  const lines = [`╭─「 *${platform.toUpperCase()} DOWNLOADER* 」`]
  if (title) lines.push(`│ 📌 ${title.slice(0, 200)}`)
  if (author) lines.push(`│ 👤 ${author}`)
  lines.push(`│ 🔗 ${source}`)
  lines.push('╰────────────')
  lines.push(`© ${global.namebot || 'Lynna Ai'}`)
  return lines.join('\n')
}

export async function sendResult(conn, m, { platform, source, result, prefer }) {
  let media = [...result.media]
  if (prefer) media.sort((a, b) => (mediaKind(b) === prefer) - (mediaKind(a) === prefer))
  const caption = captionDl({ platform, title: result.title, author: result.author, source })
  const first = media[0]
  const kind = mediaKind(first)
  if (kind === 'audio') {
    await conn.sendMessage(m.chat, { audio: { url: first }, mimetype: 'audio/mpeg', fileName: `${platform}.mp3` }, { quoted: m })
    return m.reply(caption)
  }
  if (kind === 'document') {
    const rawName = decodeURIComponent(first.split('/').pop().split('?')[0] || '')
    const fileName = /\.[a-z0-9]{2,5}$/i.test(rawName) ? rawName : `${(result.title || platform).replace(/[^\w.-]+/g, '-')}.zip`
    await conn.sendMessage(m.chat, { document: { url: first }, fileName, caption }, { quoted: m })
    return
  }
  await conn.sendMessage(m.chat, { [kind]: { url: first }, caption }, { quoted: m })
  for (const extra of media.slice(1, 6)) {
    const k = mediaKind(extra)
    if (k === 'image' || k === 'video') await conn.sendMessage(m.chat, { [k]: { url: extra } }, { quoted: m })
  }
}

export async function sendButtons(conn, m, { title, body, footer, buttons }) {
  const content = {
    interactiveMessage: {
      body: { text: body },
      footer: { text: footer || global.namebot || 'Lynna Ai' },
      nativeFlowMessage: {
        buttons: buttons.map(buildTypedNativeFlowButton),
        messageVersion: 1,
        messageParamsJson: JSON.stringify({})
      },
      contextInfo: { mentionedJid: [m.sender] }
    }
  }
  if (title) content.interactiveMessage.header = { title, hasMediaAttachment: false }
  const msg = generateWAMessageFromContent(m.chat, content, {
    userJid: conn.user?.id || conn.user?.jid,
    quoted: m
  })
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id, additionalNodes: nativeFlowAdditionalNodes })
}

export function makeDownloader({ platform, example, match, resolve, prefer }) {
  return async (m, { conn, text, usedPrefix, command }) => {
    const input = (text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Kirim link ${platform}-nya sayang.\nContoh: ${usedPrefix}${command} ${example}`)
    const url = input.match(/https?:\/\/\S+/)?.[0] || input
    if (match && !match.test(url)) return m.reply(`Link itu bukan link ${platform}. Contoh: ${usedPrefix}${command} ${example}`)
    await m.react?.('⏳').catch(() => {})
    try {
      const result = await resolve(url, input)
      await sendResult(conn, m, { platform, source: url, result, prefer })
      await m.react?.('✅').catch(() => {})
    } catch (e) {
      console.error(`[downloader:${platform}]`, e)
      await m.react?.('❌').catch(() => {})
      return m.reply(`Gagal download ${platform}: ${e.message}`)
    }
  }
}

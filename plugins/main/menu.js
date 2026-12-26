import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import NodeCache from '@cacheable/node-cache'
import { createHash } from 'crypto'
import { buildTypedNativeFlowButton, generateWAMessageFromContent, prepareWAMessageMedia } from '@rennzsync/baileys'

const GIF_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../media/menu.mp4')
const GIF_B64_PATH = GIF_PATH + '.b64'

function ensureGifFile() {
  if (fs.existsSync(GIF_PATH) || !fs.existsSync(GIF_B64_PATH)) return
  fs.mkdirSync(path.dirname(GIF_PATH), { recursive: true })
  fs.writeFileSync(GIF_PATH, Buffer.from(fs.readFileSync(GIF_B64_PATH, 'utf8').replace(/\s/g, ''), 'base64'))
}
ensureGifFile()
const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCJ0B0K0IBlYlYJ0W3c'
const LOCATION = {
  lat: -6.175392,
  long: 106.827153,
  name: '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈',
  address: 'simple bot by RennZ'
}

const cache = new NodeCache({ stdTTL: 0, checkperiod: 120, useClones: false })
let gifCache = null

async function getGifHeader(conn) {
  try {
    const stat = fs.statSync(GIF_PATH)
    const key = `${stat.mtimeMs}:${stat.size}`
    if (gifCache?.key === key && gifCache.expiresAt > Date.now()) return gifCache.videoMessage
    const prepared = await prepareWAMessageMedia(
      { video: fs.readFileSync(GIF_PATH), mimetype: 'video/mp4', gifPlayback: true },
      { upload: conn.waUploadToServer }
    )
    const videoMessage = { ...prepared.videoMessage, gifPlayback: true }
    gifCache = { key, videoMessage, expiresAt: Date.now() + 86400000 }
    return videoMessage
  } catch (e) {
    console.error('[menu] gagal load GIF header:', e.message)
    return null
  }
}

function getMenuStructure(prefix) {
  const hash = createHash('md5')
    .update(JSON.stringify(Object.values(global.plugins).map(p => ({
      help: p.help,
      tags: p.tags,
      limit: p.limit,
      premium: p.premium,
      owner: p.owner,
      disabled: p.disabled
    }))))
    .digest('hex')
  const cacheKey = `menu.structure.${hash}`
  const cached = cache.get(cacheKey)
  if (cached) return cached
  const tagIndex = Object.create(null)
  for (const plugin of Object.values(global.plugins)) {
    if (plugin.disabled) continue
    const helps = Array.isArray(plugin.help) ? plugin.help : plugin.help ? [plugin.help] : []
    if (!helps.length) continue
    const tags = Array.isArray(plugin.tags) ? plugin.tags : plugin.tags ? [plugin.tags] : ['other']
    const isCustomPrefix = 'customPrefix' in plugin
    const flags = [
      plugin.limit ? '[L]' : '',
      plugin.premium ? '[P]' : '',
      plugin.owner ? '[O]' : ''
    ].filter(Boolean).join(' ')
    for (const tag of tags) {
      if (!tagIndex[tag]) tagIndex[tag] = []
      for (const help of helps) {
        tagIndex[tag].push(`- ${isCustomPrefix ? help : prefix + help} ${flags}`.trimEnd())
      }
    }
  }
  cache.set(cacheKey, tagIndex, 3600)
  return tagIndex
}

function boldSans(str) {
  return str.replace(/[a-zA-Z0-9]/g, ch => {
    const code = ch.charCodeAt(0)
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d5d4 + (code - 65))
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d5ee + (code - 97))
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ec + (code - 48))
    return ch
  })
}

const LABEL_OVERRIDES = {
  xp: '𝗫𝗣 & 𝗟𝗲𝘃𝗲𝗹',
  rpg: '𝗥𝗣𝗚',
  ai: '𝗔𝗜'
}

function getTagLabel(tag) {
  if (LABEL_OVERRIDES[tag]) return LABEL_OVERRIDES[tag]
  return boldSans(tag.charAt(0).toUpperCase() + tag.slice(1))
}

const sectionGroups = [
  { title: '╭─「𝗨𝗠𝗨𝗠」', tags: ['main', 'info', 'fun', 'game', 'gag'] },
  { title: '╭─「𝗔𝗜 & 𝗧𝗢𝗢𝗟𝗦」', tags: ['ai', 'tools', 'search', 'code', 'converter'] },
  { title: '╭─「𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗 & 𝗠𝗘𝗗𝗜𝗔」', tags: ['downloader', 'download', 'sticker', 'maker', 'media', 'newsletter', 'skiplink'] },
  { title: '╭─「𝗥𝗣𝗚 & 𝗫𝗣」', tags: ['rpg', 'xp'] },
  { title: '╭─「𝗚𝗥𝗢𝗨𝗣」', tags: ['group'] },
  { title: '╭─「𝗦𝗧𝗔𝗟𝗞 & 𝗔𝗡𝗜𝗠𝗘」', tags: ['stalk', 'stalker', 'anime', 'internet'] },
  { title: '╭─「𝗦𝗜𝗦𝗧𝗘𝗠」', tags: ['owner', 'database', 'other'] }
]

async function sendInteractive(conn, m, { title, subtitle, bodyText, footerText, sections, quickReply }) {
  const videoMessage = await getGifHeader(conn)
  const buttons = [
    ...(sections ? [{ type: 'single_select', title: 'Menu', sections }] : []),
    { type: 'cta_url', text: 'Channel', url: CHANNEL_URL },
    { type: 'quick_reply', text: quickReply.label, id: quickReply.id }
  ].map(buildTypedNativeFlowButton)
  const content = {
    interactiveMessage: {
      header: {
        title,
        subtitle,
        hasMediaAttachment: true,
        ...(videoMessage ? { videoMessage } : {
          locationMessage: {
            degreesLatitude: LOCATION.lat,
            degreesLongitude: LOCATION.long,
            name: LOCATION.name,
            address: LOCATION.address
          }
        })
      },
      body: { text: bodyText },
      footer: { text: footerText },
      nativeFlowMessage: {
        buttons,
        messageVersion: 1,
        messageParamsJson: JSON.stringify({
          ...(sections ? {
            bottom_sheet: {
              list_title: 'Pilih Kategori',
              button_title: 'Buka Menu',
              in_thread_buttons_limit: 3,
              divider_indices: [1, 2]
            }
          } : {}),
          limited_time_offer: {
            text: '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈',
            url: CHANNEL_URL,
            copy_code: 'RennZSync',
            expiration_time: Date.now() + 3600000
          }
        })
      },
      contextInfo: { mentionedJid: [m.sender] }
    }
  }
  const msg = generateWAMessageFromContent(m.chat, content, {
    userJid: conn.user?.id || conn.user?.jid,
    quoted: m
  })
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

const handler = async (m, { conn, usedPrefix: _p, command, isOwner, args }) => {
  const teks = (args[0] || '').toLowerCase().trim()
  const tagIndex = getMenuStructure(_p)
  const allTagKeys = Object.keys(tagIndex)
  const matchedTag = teks
    ? allTagKeys.map(k => [k, getTagLabel(k)]).find(([k, v]) => k === teks || v.toLowerCase().includes(teks))
    : null
  const now = new Date()
  const timeStr = now.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })
  const dateStr = now.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  if (command === 'allmenu') {
    const allItems = allTagKeys.flatMap(k => [`*${getTagLabel(k)}*`, ...(tagIndex[k] || [])])
    try {
      await sendInteractive(conn, m, {
        title: global.namebot || '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈',
        subtitle: `${allItems.length} baris · Online`,
        bodyText: `*All Menu*\n${dateStr} · ${timeStr} WIB\n\nSemua command dari *${allTagKeys.length} kategori*.`,
        footerText: `${allItems.join('\n')}\n\n© ${global.namebot || '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈'}`,
        sections: null,
        quickReply: { label: 'Menu Utama', id: `${_p}menu` }
      })
    } catch (e) {
      console.error(e)
      m.reply(allItems.join('\n'))
    }
    return
  }

  if (matchedTag) {
    const [tagKey, tagLabel] = matchedTag
    const items = tagIndex[tagKey] || []
    if (!items.length) return m.reply(`Tidak ada command di kategori *${tagLabel}*.`)
    try {
      await sendInteractive(conn, m, {
        title: `${tagLabel} Menu`,
        subtitle: `${items.length} command · Online`,
        bodyText: `*${tagLabel} Menu*\n${dateStr} · ${timeStr} WIB\n\nKetik *${_p}menu* buat balik ke menu utama.`,
        footerText: `${items.join('\n')}\n\n© ${global.namebot || '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈'}`,
        sections: null,
        quickReply: { label: 'Menu Utama', id: `${_p}menu` }
      })
    } catch (e) {
      console.error(e)
      m.reply(`*${tagLabel} Menu*\n\n${items.join('\n')}`)
    }
    return
  }

  try {
    const visibleTags = allTagKeys.filter(k => {
      if (k === 'owner' && !isOwner) return false
      if (k === 'group' && !m.isGroup) return false
      return true
    })
    const visibleSet = new Set(visibleTags)
    const knownGroupedTags = new Set(sectionGroups.flatMap(g => g.tags))
    const looseTags = visibleTags.filter(t => !knownGroupedTags.has(t))
    const groups = looseTags.length
      ? [...sectionGroups, { title: '╭─「𝗟𝗔𝗜𝗡𝗡𝗬𝗔」', tags: looseTags }]
      : sectionGroups
    const sections = []
    for (const group of groups) {
      const visible = group.tags.filter(t => visibleSet.has(t))
      if (!visible.length) continue
      sections.push({
        title: group.title,
        rows: visible.map(tagKey => ({
          title: getTagLabel(tagKey),
          description: `${(tagIndex[tagKey] || []).length} command`,
          id: `${_p}${command} ${tagKey}`
        }))
      })
    }
    const totalCommands = new Set(
      Object.values(global.plugins)
        .filter(p => !p.disabled)
        .flatMap(p => Array.isArray(p.help) ? p.help : p.help ? [p.help] : [])
    ).size
    const botName = global.namebot || '𝐋𝐘𝐍𝐍𝐀 𝐀𝐈'
    await sendInteractive(conn, m, {
      title: botName,
      subtitle: `Online · ${timeStr} WIB`,
      bodyText: `Halo @${m.sender.split('@')[0].split(':')[0]} 👋\nSelamat datang di *${botName}*, bot WhatsApp simple by RennZSync.\n\nDi sini kamu bisa pakai fitur AI, downloader, sticker maker, tools, game, RPG, sampai fitur grup. Total ada *${totalCommands} command* dari *${visibleTags.length} kategori* yang siap dipakai.\n\n${dateStr} · ${timeStr} WIB\nPencet *Buka Menu* di bawah buat pilih kategori, atau ketik *${_p}menu <kategori>* langsung, contoh *${_p}menu ai*.\n\nTanda di daftar command:\n[L] pakai limit · [P] khusus premium · [O] khusus owner`,
      footerText: `┌─ ⎋ 𝗦𝗬𝗦𝗧𝗘𝗠 ───\n│ Status   : Online\n│ Mode     : ${m.isGroup ? 'Group' : 'Private'}\n│ Kategori : ${visibleTags.length}\n│ Command  : ${totalCommands} cmd\n│ Prefix   : ${_p}\n│ Uptime   : ${Math.floor(process.uptime() / 3600)}j ${Math.floor(process.uptime() % 3600 / 60)}m\n│ RAM      : ${(process.memoryUsage().rss / 1048576).toFixed(1)} MB\n└─────────────\n\nGunakan bot dengan bijak, ya.\nJangan spam command, biar bot tetap online buat semua.\n© ${botName}`,
      sections,
      quickReply: { label: 'All', id: `${_p}allmenu` }
    })
  } catch (e) {
    console.error(e)
    m.reply('Terjadi kesalahan saat menampilkan menu.\n\n' + String(e))
  }
}

handler.help = ['menu', 'allmenu']
handler.tags = ['main']
handler.command = /^(menu|help|\?|allmenu)$/i
handler.exp = 3

export default handler

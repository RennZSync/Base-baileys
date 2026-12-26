// Plugin callplaygc — putar audio di voice call grup WhatsApp
// Butuh: @rennzsync/baileys >= 10.10.5-rz12, node-datachannel, ffmpeg di PATH.
// Cara pakai:
//   .callplaygc            (reply audio/voice note/video di grup)
//   .callplaygc <url>      (URL audio langsung)
//   .callstopgc            (stop audio + tutup panggilan)
// Alur: voice call grup langsung (ring peserta eksplisit ala zapo).
// Kalau server menolak offer langsung (427 / missing group-call integer
// attribute), library rz12 otomatis fallback call link: bot join duluan,
// link dikirim ke grup, anggota tap link buat masuk. Audio tetap diputar.
// Debug stanza: set env BAILEYS_VOIP_DEBUG=1 sebelum start bot, log akan
// menampilkan versi library + ringkasan stanza call (kunci diredaksi).

import { createRequire } from 'node:module'
import { createCallManager, CallStatus, entersState } from '@rennzsync/baileys/voip'
import {
  resolveAudioInput,
  playAudioOnCall,
  stopCallAudio,
  attachCallLifecycle
} from '@rennzsync/baileys/voip-audio'

const require = createRequire(import.meta.url)
let libVersion = 'unknown'
try { libVersion = require('@rennzsync/baileys/package.json').version } catch {}
console.log(`[callplaygc] @rennzsync/baileys version: ${libVersion}`)
if (!/rz1[2-9]|rz[2-9]\d/.test(libVersion)) {
  console.warn('[callplaygc] WARNING: baileys < rz12, group call bisa gagal missing group-call integer attribute. Update: npm i @rennzsync/baileys@latest lalu RESTART bot (bukan hot-reload).')
}

// satu sesi call per grup: groupJid -> { call, startedAt, viaLink }
const sessions = new Map()

function getManager(conn) {
  // singleton per socket sejak rz10; debug stanza lewat env
  if (!conn._callManager) {
    conn._callManager = createCallManager(conn, {
      debug: process.env.BAILEYS_VOIP_DEBUG === '1'
    })
    conn._callManager.on('error', err =>
      console.error('[callplaygc] manager error:', err?.message || err))
    conn._callManager.on('groupCallNotice', n =>
      console.log('[callplaygc] groupCallNotice', JSON.stringify(n)))
  }
  return conn._callManager
}

async function hangupSession(groupJid) {
  const session = sessions.get(groupJid)
  if (!session) return false
  sessions.delete(groupJid)
  try { stopCallAudio(session.call) } catch {}
  try { await session.call.hangup() } catch {}
  return true
}

let handler = async (m, { conn, text, command }) => {
  if (!m.isGroup) return m.reply('Perintah ini khusus di grup wok, callplay GC.')

  if (/^(callstopgc|stopcallgc)$/i.test(command)) {
    const stopped = await hangupSession(m.chat)
    return m.reply(stopped
      ? 'Panggilan grup ditutup.'
      : 'Nggak ada panggilan grup aktif dari bot di grup ini.')
  }

  if (sessions.has(m.chat)) {
    return m.reply('Sudah ada panggilan grup aktif dari bot. Stop dulu pakai .callstopgc')
  }

  let audioSource
  try {
    audioSource = await resolveAudioInput(m, text || '')
  } catch (e) {
    return m.reply(`Gagal ambil audio: ${e.message}`)
  }
  if (!audioSource) {
    return m.reply('Reply audio/voice note-nya, atau kasih URL audio langsung.\nContoh: .callplaygc https://.../lagu.mp3')
  }

  await m.reply(`Memulai voice call grup... audio: ${audioSource.label || 'media'} (baileys ${libVersion})`)

  const manager = getManager(conn)
  const errors = []
  let call = null

  // 1) Voice call grup langsung. rz12: peserta diring eksplisit, bare-ack
  //    grace, dan fallback call link otomatis di dalam library.
  try {
    call = await manager.placeGroupCall(m.chat, { video: false, linkFallback: true })
  } catch (e) {
    errors.push(`group-call: ${e.message}`)
    console.error('[callplaygc] placeGroupCall gagal:', e)
  }

  // 2) Cadangan plugin (kalau library lama / fallback lib dimatikan):
  //    call link manual, bot join, link dikirim ke grup.
  if (!call) {
    try {
      const link = await manager.createCallLink('audio')
      call = await manager.joinCallLink(link.url)
      call.link = link.url
      await conn.sendMessage(m.chat, {
        text: `Voice call grup langsung ditolak server, pakai call link ya wok:\n${link.url}\nBot sudah join, tinggal tap link-nya.`
      })
    } catch (e) {
      errors.push(`call-link: ${e.message}`)
      console.error('[callplaygc] call link gagal:', e)
    }
  }

  if (!call) {
    try { await audioSource.cleanup?.() } catch {}
    return m.reply(
      `Gagal mulai voice call grup (baileys ${libVersion}):\n- ${errors.join('\n- ')}\n` +
      'Cek log bot: harus ada baris "baileys-voip: @rennzsync/baileys 10.10.5-rz12". ' +
      'Kalau versinya lebih lama, update lib lalu restart bot.'
    )
  }

  const viaLink = !!call.link
  sessions.set(m.chat, { call, startedAt: Date.now(), viaLink })
  attachCallLifecycle(call)
  console.log(`[callplaygc] call ${call.id} started viaLink=${viaLink} status=${call.status}`)

  call.on('stateChange', (oldState, next) => {
    console.log(`[callplaygc] ${call.id} ${oldState.status} -> ${next.status}`,
      next.endReason ? JSON.stringify(next.endReason) : '')
    if (next.status === CallStatus.Ended) {
      sessions.delete(m.chat)
      conn.sendMessage(m.chat, {
        text: `Panggilan grup berakhir.${next.endReason ? ' ' + JSON.stringify(next.endReason) : ''}`
      }).catch(() => {})
    }
  })
  call.on('participantJoin', p =>
    console.log('[callplaygc] participantJoin', JSON.stringify(p)))
  call.on('participantLeave', p =>
    console.log('[callplaygc] participantLeave', JSON.stringify(p)))

  try {
    // call link: nunggu ada yang tap link, kasih waktu lebih lama
    await entersState(call, CallStatus.Active, viaLink ? 180_000 : 60_000)
  } catch (e) {
    await hangupSession(m.chat)
    return m.reply(
      `Panggilan nggak tersambung (${call.status}). ` +
      (viaLink ? 'Belum ada yang tap call link-nya.' : 'Cek ada yang angkat nggak, atau coba lagi.')
    )
  }

  const player = playAudioOnCall(call, audioSource, err => {
    console.error('[callplaygc] audio error:', err)
    conn.sendMessage(m.chat, { text: `Error audio call: ${err?.message || err}` }).catch(() => {})
  })

  player.on('stateChange', (_old, next) => {
    if (next.status === 'idle' && sessions.get(m.chat)?.call === call) {
      setTimeout(() => hangupSession(m.chat).catch(() => {}), 1500)
    }
  })

  await m.reply(viaLink
    ? 'Tersambung lewat call link, audio diputar. Stop: .callstopgc'
    : 'Tersambung, audio diputar di voice call grup. Stop: .callstopgc')
}

handler.help = ['callplaygc', 'callstopgc']
handler.tags = ['voip', 'group']
handler.command = /^(callplaygc|callstopgc|stopcallgc)$/i
handler.group = true

export default handler

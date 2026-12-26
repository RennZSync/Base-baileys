import { generateWAMessageFromContent, jidDecode, isJidMetaAI, isJidBot } from '@rennzsync/baileys'

const originTypes = [
    'buttonsMessage',
    'templateMessage',
    'listMessage',
    'interactiveMessage',
    'richResponseMessage',
    'botForwardedMessage'
]
const responseTypes = [
    'buttonsResponseMessage',
    'templateButtonReplyMessage',
    'listResponseMessage',
    'interactiveResponseMessage'
]

const getPlatform = (id = '') => {
    if (/^3EB0[0-9A-F]+$/i.test(id)) return 'library'
    if (/^3A[0-9A-F]+$/i.test(id)) return 'ios'
    if (/^3F[0-9A-F]+$/i.test(id)) return 'desktop'
    if (/^[0-9A-F]{32}$/i.test(id)) return 'android'
    if (id.length === 21) return 'android'
    if (id.length === 18) return 'desktop'
    return 'unknown'
}

let handler = async (m, { conn }) => {
    if (!m.quoted) return m.reply('reply pesan yang mau dicek ya sayang')

    const full = m.getQuotedObj?.() || null
    const q = full?.key?.id ? full : m.quoted
    const msgId = q.id || q.key?.id || ''
    const senderCandidates = [q.key?.participant, q.key?.participantAlt, q.key?.remoteJid, q.key?.remoteJidAlt].filter(Boolean)
    const rawSender = senderCandidates.find(jid => /:\d+@/.test(jid)) || senderCandidates.find(jid => jid.endsWith('@s.whatsapp.net')) || senderCandidates[0] || q.sender || ''
    const sender = q.sender || rawSender
    const decoded = jidDecode(rawSender) || {}
    const deviceId = decoded.device || 0
    const platform = getPlatform(msgId)
    const isUseDevice = deviceId > 0 || platform === 'library'
    const mtype = q.mtype || '-'
    const contextInfo = q.msg?.contextInfo || q.message?.[mtype]?.contextInfo || {}
    const messageContextInfo = q.message?.messageContextInfo || {}
    const botMetadata = messageContextInfo.botMetadata
    const trustedBots = global.db?.data?.trustedBots || {}
    const trusted = !!(trustedBots[sender] || trustedBots[rawSender])
    const name = q.pushName || q.name || sender.split('@')[0] || '-'

    let score = 0
    const signals = []
    const add = (points, signal) => {
        score += points
        signals.push(signal)
    }

    const isMetaAi = isJidMetaAI?.(sender) || sender.endsWith('@bot')
    const isOfficialBot = isJidBot?.(sender)
    if (isMetaAi) add(100, 'Sender @bot resmi Meta AI')
    if (isOfficialBot) add(100, 'Sender nomor bot resmi WhatsApp')
    if (q.fromMe || sender === conn.user?.id || sender === conn.user?.jid) add(100, 'Sender adalah bot ini sendiri')

    let idSignal = false
    if (/^3EB0[0-9A-F]{18}$/i.test(msgId)) {
        idSignal = true
        add(80, 'ID 3EB0 22 karakter, format Baileys')
    } else if (/^3EB0[0-9A-F]{36}$/i.test(msgId)) {
        idSignal = true
        add(80, 'ID 3EB0 40 karakter, format Baileys lama')
    } else if (/^BAE5[0-9A-F]+$/i.test(msgId)) {
        idSignal = true
        add(70, 'ID BAE5, format library')
    } else if (/^[0-9A-F]{16}$/.test(msgId)) {
        idSignal = true
        add(50, 'ID hex 16 karakter, format library generik')
    } else if (platform === 'unknown') {
        idSignal = true
        add(30, 'Format ID tidak dikenal aplikasi resmi')
    }

    let rtSignal = false
    if (originTypes.includes(mtype)) {
        rtSignal = true
        if (q.verifiedBizName) add(15, `${mtype} dari bisnis terverifikasi`)
        else add(40, `${mtype} tidak bisa dikirim aplikasi biasa`)
    }
    if (responseTypes.includes(mtype)) add(5, `${mtype} cuma balasan tombol, sinyal lemah`)

    let tkSignal = false
    if (contextInfo.forwardedAiBotMessageInfo) {
        tkSignal = true
        add(50, 'Ada forwardedAiBotMessageInfo')
    }
    if (contextInfo.botMessageSharingInfo) {
        tkSignal = true
        add(50, 'Ada botMessageSharingInfo')
    }
    if (botMetadata && Object.keys(botMetadata).length) {
        tkSignal = true
        add(50, 'Ada botMetadata')
    }
    const deviceListMetadata = messageContextInfo.deviceListMetadata
    if (platform === 'library' && (!deviceListMetadata || !Object.keys(deviceListMetadata).length)) add(10, 'deviceListMetadata kosong, telemetry library')
    if (contextInfo.externalAdReply) add(15, 'Ada externalAdReply, pola pesan library')
    if (contextInfo.forwardingScore > 0 || contextInfo.isForwarded) add(10, 'Pesan forwarded dari library')
    if (/\b(bot|botz|robot|baileys)\b/i.test(q.pushName || q.name || '')) add(10, 'Nama mengandung bot/baileys')

    score = Math.max(0, Math.min(100, score))
    const isBot = score >= 70
    const verdict = isBot
        ? `🤖 BOT / LIBRARY (${score}%)`
        : score >= 40
            ? `⚠️ MENCURIGAKAN (${score}%)`
            : `✅ HUMAN / NOT A BOT (${score}%)`
    if (!signals.length) signals.push('Tidak ada indikasi bot (telemetry client resmi valid)')

    const tkCheck = tkSignal ? 'FAIL' : 'OK'
    const dvCheck = isUseDevice ? 'OK' : 'FAIL'
    const pfCheck = platform === 'library' || platform === 'unknown' ? 'OK' : 'FAIL'
    const idCheck = idSignal ? 'OK' : 'FAIL'
    const rtCheck = rtSignal ? 'OK' : 'FAIL'
    const hsCheck = decoded.user && !isMetaAi ? 'OK' : 'FAIL'

    const outputText =
`*「 ISBOT CHECKER (STRICT) 」*

*Target*
- Sender : @${name}
- Platform : ${platform}
- Device Status : ${isUseDevice ? 'Companion' : 'Primary'}
- Device ID : ${deviceId}
- Message Type : ${mtype} (${mtype})
- Message ID : ${msgId || '-'}
- ID Length : ${msgId.length}
- Trusted Bot : ${trusted ? 'Ya' : 'Tidak'}

*Engine*
- TK Check : ${tkCheck}
- DV Check : ${dvCheck}
- PF Check : ${pfCheck}
- ID Check : ${idCheck}
- RT Check : ${rtCheck}
- HS Check : ${hsCheck}
- Score : ${score}/100 (Threshold 70)

*Signals*
${signals.map(signal => `  • ${signal}`).join('\n')}

*Detection*
- isUseDevice : ${isUseDevice}
- isBot : ${isBot}

*Verdict*
${verdict}

#${msgId}`

    const msg = generateWAMessageFromContent(m.chat, {
        interactiveMessage: {
            body: { text: outputText },
            nativeFlowMessage: { buttons: [] }
        }
    }, { quoted: m })

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

handler.help = ['isbot', 'cekdevice']
handler.tags = ['owner']
handler.command = /^(isbot|cekdevice)$/i
handler.owner = true

export default handler

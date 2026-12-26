import * as baileys from '@rennzsync/baileys'

const IMG = 'https://files.catbox.moe/s72odd.jpeg'
const VID = 'https://files.catbox.moe/ttpfrr.mp4'
const need = (name) => {
    if (!baileys[name]) throw new Error(`export ${name} tidak ada di baileys bot, copy ulang rz20 terbaru lalu restart bot`)
    return baileys[name]
}
const json = (v) => JSON.stringify(v, (k, x) => typeof x === 'bigint' ? String(x) : x, 2).slice(0, 3500)
const belum = {
    shortcake: 'Shortcake pairing post-quantum + passkey: string APK terkonfirmasi, protokol belum diimplementasikan',
    mlkem: 'ML-KEM: string APK terkonfirmasi, protokol belum diimplementasikan',
    crscv3: 'crscv3: string APK terkonfirmasi, protokol belum diimplementasikan',
    spam: 'Spam flows: sengaja tidak dieksekusi dari chat',
    canonical: 'Canonical registration: sengaja tidak dieksekusi dari chat',
    call: 'Group call/callplay: pakai plugin callplaygc terpisah, belum terverifikasi sembuh',
    callplay: 'Group call/callplay: pakai plugin callplaygc terpisah, belum terverifikasi sembuh',
    zap: 'Zap/Zaps: belum cukup bukti render, sengaja tidak dieksekusi',
    zaps: 'Zap/Zaps: belum cukup bukti render, sengaja tidak dieksekusi',
    screening: 'Call screening: belum cukup bukti proto/protokol',
    calendar: 'Calendar call: belum cukup bukti proto/protokol',
    insights: 'Channel insights: belum cukup bukti query',
    scheduledstatus: 'Scheduled status server: belum cukup bukti protokol',
    max: 'Original quality MAX: belum cukup bukti proto/protokol',
    tee: 'TEE/Labyrinth/PSI/epoch/voice session: permukaan server, belum bisa dites dari chat'
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    const p = usedPrefix + command
    const parts = (text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (parts[0] || 'menu').toLowerCase()
    const arg = parts.slice(1).join(' ')
    const args = parts.slice(1)
    const send = (content, jid = m.chat, options = {}) => conn.sendMessage(jid, content, { quoted: m, ...options })
    const qkey = () => {
        const q = m.quoted
        if (!q) return m.key
        const id = q.id || q.key?.id
        if (!id) throw new Error('reply pesan dulu, id pesan yang direply tidak kebaca')
        const key = { remoteJid: m.chat, fromMe: !!q.fromMe, id }
        if (m.chat.endsWith('@g.us') && q.sender) key.participant = q.sender
        return key
    }
    const channelJid = () => {
        const jid = args.find(a => a.endsWith('@newsletter'))
        if (!jid) throw new Error(`kasih JID channel, contoh ${p} ${sub} 120363xxxx@newsletter`)
        return jid
    }
    const menu = `Tes semua fitur WA baileys rz20
Hasil render nilai sendiri di WA asli, bot cuma lapor terkirim/error.

Rich:
${p} versi
${p} rich
${p} a2ui
${p} bloks
${p} airich 1
${p} airich semua
${p} xmsg 1
${p} xmsgbiz 1

Pesan:
${p} groupstatus
${p} votext
${p} spoiler
${p} keep (reply pesan)
${p} unkeep (reply pesan)
${p} soundsticker <urlGambar> <urlAudio>
${p} album
${p} motion <urlGambar> <urlVideo>
${p} live <urlGambar> <urlVideo>
${p} song <urlAudio>
${p} music
${p} poll
${p} quiz
${p} event
${p} sharable
${p} lokasi
${p} livelokasi
${p} kontak
${p} react (reply pesan)
${p} pin (reply pesan)
${p} unpin (reply pesan)
${p} edit
${p} katalog
${p} statusteks
${p} sw
${p} history
${p} upiqr
${p} calllog

Channel, butuh JID channel:
${p} channelpoll 120363xxxx@newsletter
${p} channelscheduled 120363xxxx@newsletter
${p} channelinvite 120363xxxx@newsletter
${p} newsletterinfo 120363xxxx@newsletter

Preview/cek saja, tidak dieksekusi beneran:
${p} theme
${p} membership
${p} emailinvite
${p} agents
${p} pairing
${p} belum`
    try {
        if (['menu', 'list', 'help'].includes(sub)) return m.reply(menu)
        if (belum[sub]) return m.reply(`Belum bisa dites: ${belum[sub]}`)
        await m.react('🕒').catch(() => {})
        let hasil = ''
        if (sub === 'versi') {
            const names = ['AIRich', 'A2UI', 'sendA2UIWidget', 'sendAlbum', 'sendMotionPhoto', 'sendLivePhoto', 'sendGroupStatus', 'sendViewOnceText', 'sendSpoiler', 'sendKeepInChat', 'sendChannelPoll', 'sendStatus', 'sendStatusText', 'makeBloksWidgetContent', 'createWaAgentsClient', 'classifyPairingNotification', 'AI_RICH_PRIMITIVES_2_27_1_12', 'XMSG_PRIMITIVES_63', 'XMSG_BIZ_PRIMITIVES_18', 'sendAiRichPrimitiveTest', 'sendXmsgPrimitiveTest', 'sendXmsgBizPrimitiveTest']
            hasil = names.map(n => `${baileys[n] ? '✅' : '❌'} ${n}`).join('\n')
        } else if (sub === 'rich') {
            const AIRich = need('AIRich')
            const rich = new AIRich(conn)
            rich.addText(arg || 'Tes rich direct RennZSync, harusnya tampil tanpa placeholder Download')
            await rich.send(m.chat, { direct: true })
            hasil = 'rich direct terkirim'
        } else if (sub === 'a2ui') {
            const A2UI = need('A2UI')
            const ui = new A2UI({ surfaceId: 'teswa', sendDataModel: true })
            ui.setDataModel({ user: { name: 'RennZSync' } })
            const t = ui.text(baileys.a2uiPath('/user/name'), { variant: 'h1' })
            const d = ui.text(arg || 'Tes A2UI v0.9 dari teswa')
            const label = ui.text('Kirim')
            const btn = ui.button(label, { event: { name: 'submit' } })
            ui.root([t, d, btn])
            await need('sendA2UIWidget')(conn, m.chat, { a2ui: ui, bodyText: 'Tes A2UI', quoted: m })
            hasil = 'A2UI terkirim'
        } else if (sub === 'bloks') {
            await send(need('makeBloksWidgetContent')({ data: { tes: 'teswa' }, fallback: arg || 'Tes BloksWidget eksperimental', body: arg || 'Tes BloksWidget eksperimental' }))
            hasil = 'BloksWidget terkirim, render belum terverifikasi'
        } else if (sub === 'airich') {
            const target = args[0] || '1'
            if (/^(semua|all)$/i.test(target)) {
                await need('sendAiRichAllPrimitivesTest')(conn, m.chat, { direct: true })
                hasil = 'AiRich semua terkirim direct'
            } else {
                const sent = await need('sendAiRichPrimitiveTest')(conn, m.chat, target, { direct: true })
                hasil = `AiRich ${sent.index}. ${sent.typename} terkirim direct`
            }
        } else if (sub === 'xmsg') {
            const sent = await need('sendXmsgPrimitiveTest')(conn, m.chat, args[0] || '1', { direct: true })
            hasil = `XMSG ${sent.index}. ${sent.typename} terkirim direct`
        } else if (sub === 'xmsgbiz') {
            const sent = await need('sendXmsgBizPrimitiveTest')(conn, m.chat, args[0] || '1', { direct: true })
            hasil = `XMSG Biz ${sent.index}. ${sent.typename} terkirim direct`
        } else if (sub === 'groupstatus') {
            if (!m.chat.endsWith('@g.us')) throw new Error('groupstatus harus dites di grup')
            await need('sendGroupStatus')(conn, m.chat, { text: arg || 'Tes group status RennZSync' }, { quoted: m })
            hasil = 'group status terkirim'
        } else if (sub === 'votext') {
            await need('sendViewOnceText')(conn, m.chat, arg || 'Tes view once text RennZSync', { quoted: m })
            hasil = 'view once text terkirim'
        } else if (sub === 'spoiler') {
            await need('sendSpoiler')(conn, m.chat, arg || 'Tes spoiler RennZSync', { quoted: m })
            hasil = 'spoiler terkirim'
        } else if (sub === 'keep' || sub === 'unkeep') {
            if (!m.quoted) throw new Error(`reply pesan dulu lalu ${p} ${sub}`)
            await need('sendKeepInChat')(conn, m.chat, { key: qkey(), keep: sub === 'keep' })
            hasil = `${sub} terkirim`
        } else if (sub === 'soundsticker') {
            if (!args[0] || !args[1]) throw new Error(`contoh ${p} soundsticker <urlGambar> <urlAudio>`)
            if (!conn.sendStAudioMessage) throw new Error('conn.sendStAudioMessage tidak ada di baileys bot, copy ulang rz20 terbaru lalu restart bot')
            await conn.sendStAudioMessage(m.chat, { image: { url: args[0] }, audio: { url: args[1] } }, { quoted: m })
            hasil = 'sound sticker terkirim'
        } else if (sub === 'album') {
            const urls = args.filter(a => /^https?:/.test(a))
            const items = urls.length >= 2 ? urls.map(url => ({ image: { url } })) : [{ image: { url: IMG } }, { video: { url: VID } }, { image: { url: IMG }, viewOnce: true }]
            await need('sendAlbum')(conn, m.chat, { caption: 'Tes album RennZSync', delayMs: 1000, items }, { quoted: m })
            hasil = `album ${items.length} item terkirim`
        } else if (sub === 'motion' || sub === 'live') {
            const image = args[0] || IMG
            const video = args[1] || VID
            const fn = sub === 'motion' ? need('sendMotionPhoto') : need('sendLivePhoto')
            await fn(conn, m.chat, { image: { url: image }, video: { url: video }, seconds: 3 }, { quoted: m })
            hasil = `${sub} photo terkirim`
        } else if (sub === 'song') {
            const url = args.find(a => /^https?:/.test(a))
            if (!url) throw new Error(`contoh ${p} song <urlAudio>`)
            await send({ song: { audio: { url }, artwork: { url: IMG }, title: 'Tes Song RennZSync', author: 'Lynna Ai', mimetype: 'audio/mpeg' } })
            hasil = 'song terkirim'
        } else if (sub === 'music') {
            const embedded = need('makeEmbeddedMusic')({ songId: 'teswa-1', title: 'Tes Embedded Music', author: 'RennZSync' })
            hasil = 'Embedded music builder saja, belum ada jalur kirim terverifikasi:\n' + json(embedded)
        } else if (sub === 'poll') {
            await need('sendPoll')(conn, m.chat, { name: arg || 'Tes poll RennZSync?', values: ['Jalan', 'Tidak jalan', 'Error'] }, { quoted: m })
            hasil = 'poll terkirim'
        } else if (sub === 'quiz') {
            await send(need('makeQuizPollContent')({ name: arg || 'Tes quiz poll, jawabannya Jalan', values: ['Jalan', 'Tidak jalan'], correctAnswer: 0 }))
            hasil = 'quiz poll terkirim'
        } else if (sub === 'event' || sub === 'sharable') {
            const start = new Date(Date.now() + 3600000)
            const end = new Date(Date.now() + 7200000)
            if (sub === 'sharable') {
                const names = Object.keys(baileys).filter(n => /sharable|shareable/i.test(n))
                if (names.length) hasil = 'Export sharable ada di lib bot: ' + names.join(', ') + '\nSignature-nya belum kupanggil, kirim event biasa sebagai pembanding.'
            }
            await need('sendEvent')(conn, m.chat, { name: 'Tes Event RennZSync', description: 'Tes event dari teswa', startDate: start, endDate: end, location: 'WhatsApp' }, { quoted: m })
            hasil = (hasil ? hasil + '\n' : '') + 'event terkirim'
        } else if (sub === 'lokasi') {
            await send(need('makeLocationContent')({ latitude: -6.2, longitude: 106.816666, name: 'Jakarta', address: 'Tes lokasi RennZSync' }))
            hasil = 'lokasi terkirim'
        } else if (sub === 'livelokasi') {
            await send(need('makeLiveLocationContent')({ latitude: -6.2, longitude: 106.816666, caption: 'Tes live location RennZSync', accuracy: 10, speed: 0 }))
            hasil = 'live location terkirim'
        } else if (sub === 'kontak') {
            const phone = (args[0] || m.sender || '').replace(/\D/g, '')
            if (!phone) throw new Error(`contoh ${p} kontak 628xxxxxx`)
            await send(need('makeContactContent')({ name: 'RennZSync', phone, org: 'Lynna Ai' }))
            hasil = 'kontak terkirim'
        } else if (sub === 'react') {
            await need('sendReaction')(conn, m.chat, { key: qkey(), text: args[0] || '🔥' })
            hasil = 'reaksi terkirim'
        } else if (sub === 'pin' || sub === 'unpin') {
            await need('sendPin')(conn, m.chat, { key: qkey(), pin: sub === 'pin' })
            hasil = `${sub} terkirim`
        } else if (sub === 'edit') {
            const sent = await send({ text: 'Tes edit, teks awal' })
            const key = sent?.key || { remoteJid: m.chat, fromMe: true, id: sent?.key?.id }
            await send(need('makeEditContent')({ key, text: arg || 'Tes edit berhasil dikirim ulang sebagai edit' }))
            hasil = 'edit terkirim'
        } else if (sub === 'katalog') {
            const catalogJid = args.find(a => a.includes('@')) || conn.user?.id
            await send(need('makeCatalogProductContent')({ productId: 'teswa-1', catalogJid, title: 'Tes Katalog RennZSync', description: 'Produk tes teswa', price: 1000, imageUrl: IMG }))
            hasil = 'katalog terkirim, catalogJid ' + catalogJid
        } else if (sub === 'statusteks') {
            await need('sendStatusText')(conn, { text: arg || 'Tes status teks RennZSync', backgroundColor: '#25D366', font: 1 }, { backgroundColor: '#25D366', font: 1 })
            hasil = 'status teks terkirim ke SW'
        } else if (sub === 'sw') {
            await need('sendStatus')(conn, { text: arg || 'Tes SW RennZSync', backgroundColor: '#075E54', font: 2 }, { backgroundColor: '#075E54', font: 2 })
            hasil = 'SW terkirim'
        } else if (sub === 'history') {
            const bundle = need('makeGroupHistoryBundle')({ messages: [{ key: m.key, message: { conversation: 'tes history' } }] })
            hasil = 'Group history builder/preview saja:\n' + json(need('summarizeGroupHistory')(bundle)) + '\n' + json(bundle)
        } else if (sub === 'upiqr') {
            const content = need('makeUpiQrImageContent')({ imageMessage: { url: IMG, caption: 'Tes UPI QR' }, isPaymentRequest: true })
            hasil = 'UPI QR builder/preview saja, imageMessage asli harus hasil upload:\n' + json(content)
        } else if (sub === 'calllog') {
            await send(need('makeCallLogContent')({ isVideo: false, outcome: 'connected', durationSecs: 60, participants: [m.sender].filter(Boolean) }))
            hasil = 'call log terkirim'
        } else if (sub === 'channelpoll') {
            await need('sendChannelPoll')(conn, channelJid(), { name: 'Tes channel poll RennZSync?', values: ['Jalan', 'Tidak jalan'] })
            hasil = 'channel poll terkirim'
        } else if (sub === 'channelscheduled') {
            const jid = channelJid()
            await send(need('makeNewsletterScheduledContent')({ text: 'Tes channel scheduled RennZSync', scheduledTime: Date.now() + 3600000 }), jid, { quoted: undefined })
            hasil = 'channel scheduled terkirim, jadwal server belum terverifikasi'
        } else if (sub === 'channelinvite') {
            const jid = channelJid()
            await send(need('makeNewsletterFollowerInviteContent')({ newsletterJid: jid, newsletterName: 'Tes Channel RennZSync', caption: 'Tes invite follower channel' }))
            await send(need('makeNewsletterAdminInviteContent')({ newsletterJid: jid, newsletterName: 'Tes Channel RennZSync', caption: 'Tes invite admin channel', inviteExpiration: Date.now() + 86400000 }))
            hasil = 'channel invite follower + admin terkirim'
        } else if (sub === 'newsletterinfo') {
            const jid = channelJid()
            const out = {}
            for (const [label, fn] of [['metadata', () => conn.newsletterMetadata('jid', jid)], ['adminInfo', () => conn.newsletterAdminInfo(jid)], ['adminCapabilities', () => conn.newsletterAdminCapabilities(jid)], ['subscribed', () => conn.newsletterSubscribed()]]) {
                try { out[label] = await fn() } catch (e) { out[label] = 'error: ' + (e.message || e) }
            }
            hasil = 'Newsletter info:\n' + json(out)
        } else if (sub === 'theme') {
            const names = Object.keys(baileys).filter(n => /theme/i.test(n))
            hasil = names.length ? 'Export theme ada di lib bot: ' + names.join(', ') + '\nPreview saja, tidak kupanggil tanpa signature terverifikasi.' : 'Export theme tidak ketemu di lib bot ini, copy ulang rz20 terbaru lalu restart, terus tes lagi.'
        } else if (sub === 'membership') {
            const form = need('parseGroupMembershipForm')({ questions: [{ text: 'Kenapa mau gabung?' }], memberTagPrompt: 'Tag kamu', schemaVersion: 1 })
            const submission = need('makeGroupMembershipSubmission')({ answers: [{ question: 'Kenapa mau gabung?', answer: 'Tes teswa' }], memberTag: 'RennZSync', schemaVersion: 1 })
            hasil = 'Group membership form builder/preview saja:\n' + json({ form, submission })
        } else if (sub === 'emailinvite') {
            const names = Object.keys(baileys).filter(n => /email/i.test(n) && /invite|group|membership/i.test(n))
            hasil = names.length ? 'Export email invite ada di lib bot: ' + names.join(', ') + '\nPreview saja, email beneran tidak dikirim.' : 'Export email invite tidak ketemu di lib bot ini, copy ulang rz20 terbaru lalu restart, terus tes lagi. Email beneran tidak dikirim.'
        } else if (sub === 'agents') {
            const create = need('createWaAgentsClient')
            let msg = ''
            try { create({}) } catch (e) { msg = e.message }
            hasil = `Agents API client ada, tidak kupanggil API asli.\nBase: ${baileys.WA_AGENTS_API_BASE || '-'}\nTanpa apiKey errornya: ${msg}\n${baileys.WA_AGENTS_API_UNOFFICIAL || ''}`
        } else if (sub === 'pairing') {
            const classify = need('classifyPairingNotification')
            const stages = baileys.PAIRING_STAGES || ['primary_hello', 'companion_finish', 'refresh_code', 'force_manual_refresh']
            hasil = 'Pairing stage classify contoh saja, pairing tidak dimulai:\n' + json(stages.map(s => classify(s, s === 'primary_hello')))
        } else if (sub === 'belum') {
            hasil = 'Belum bisa dites / belum terverifikasi:\n' + Object.entries(belum).map(([k, v]) => `- ${k}: ${v}`).join('\n')
        } else {
            await m.react('❌').catch(() => {})
            return m.reply(`Subcommand tidak dikenal: ${sub}\n\n${menu}`)
        }
        await m.react('✅').catch(() => {})
        return m.reply(hasil)
    } catch (e) {
        await m.react('❌').catch(() => {})
        return m.reply(`Gagal ${sub}: ${e.message || e}`)
    }
}

handler.help = ['teswa']
handler.tags = ['owner']
handler.command = /^(teswa)$/i
handler.owner = true

export default handler

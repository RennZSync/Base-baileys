import { wa } from '../../lib/wa.js'

const channelJid = raw => {
    const id = String(raw || global.newsletterChannel || '').trim()
    if (/^\d+@newsletter$/.test(id)) return id
    if (/^\d+$/.test(id)) return `${id}@newsletter`
    return null
}

let handler = async (m, { conn, command, text, args, isOwner }) => {
    const ownerOnly = ['chtext', 'chmedia', 'cekakun']
    if (ownerOnly.includes(command) && !isOwner) return m.reply('Command ini khusus owner.')
    if (command === 'locreq') return wa.locationRequest(conn, m.chat)
    if (command === 'jadwal') {
        if (args[0] === 'list') {
            const list = wa.scheduled()
            return m.reply(list.length ? list.map(s => `${s.id} -> ${s.jid} ${new Date(s.scheduleAt).toLocaleString('id-ID')}`).join('\n') : 'Tidak ada pesan terjadwal.')
        }
        if (args[0] === 'batal') return m.reply(wa.unschedule(args[1]) ? 'Jadwal dibatalkan.' : 'ID jadwal tidak ketemu.')
        const minutes = Number(args[0])
        const body = args.slice(1).join(' ')
        if (!minutes || !body) return m.reply('Pakai: .jadwal <menit> <teks> (minimal 10, maksimal 20160). Timer lokal bot, bot harus tetap hidup.')
        const job = wa.schedule(conn, m.chat, { text: body }, { scheduleAt: Date.now() + minutes * 60000 })
        return m.reply(`Terjadwal ${job.id} jam ${new Date(job.scheduleAt).toLocaleString('id-ID')}`)
    }
    if (command === 'usernamekey') {
        const result = wa.usernameKey(text)
        return m.reply(result.valid ? `Username key valid: ${result.key}${result.numeric ? ' (numerik)' : ''}` : result.reason)
    }
    if (command === 'tema2027') {
        if (!text) return m.reply(`Preset: ${Object.keys(wa.themes2027()).join(', ')}`)
        const preset = wa.theme2027(text)
        return m.reply(preset ? `Preset ${text}: ${preset}` : 'Preset tidak ketemu.')
    }
    if (command === 'button') {
        return wa.button(conn)
            .setTitle(global.namebot || 'Lynna Ai')
            .setBody(text || 'Contoh Button builder @rennzsync/baileys rz20')
            .addReply('Menu', '.menu')
            .addCopy('Salin kode', 'RENZSYNC')
            .addUrl('GitHub', 'https://github.com/RennZSync/baileys')
            .send(m.chat)
    }
    if (command === 'rich') {
        const rich = wa.rich(conn)
        rich.addText(text || 'Contoh AIRich @rennzsync/baileys rz20')
        return rich.send(m.chat)
    }
    if (command === 'chtext') {
        const jid = channelJid(args[0])
        const body = jid && args[0] !== global.newsletterChannel ? args.slice(1).join(' ') : text
        if (!jid || !body) return m.reply('Pakai: .chtext <id channel> <teks>, atau isi global.newsletterChannel di config.js.')
        return wa.newsletterText(conn, jid, body)
    }
    if (command === 'chmedia') {
        const jid = channelJid(args[0])
        if (!jid || !m.quoted?.download) return m.reply('Reply gambar/video lalu .chmedia <id channel> <caption>')
        const media = await m.quoted.download()
        const kind = /video/.test(m.quoted.mimetype || '') ? 'video' : 'image'
        return wa.newsletterMedia(conn, jid, { [kind]: media }, args.slice(1).join(' '))
    }
    if (command === 'chfetch') {
        const jid = channelJid(args[0])
        if (!jid) return m.reply('Pakai: .chfetch <id channel>')
        const messages = await wa.newsletterFetch(conn, jid, 5)
        return m.reply(JSON.stringify(messages, null, 2).slice(0, 3500) || '[]')
    }
    if (command === 'chviewed') {
        const jid = channelJid(args[0])
        const ids = args.slice(1).map(Number).filter(Boolean)
        if (!jid || !ids.length) return m.reply('Pakai: .chviewed <id channel> <serverId...>')
        await wa.newsletterViewed(conn, jid, ids)
        return m.reply('Ditandai viewed.')
    }
    if (command === 'cekakun') {
        const status = await wa.accountStatus(conn)
        return m.reply(JSON.stringify(status, null, 2).slice(0, 3500))
    }
    if (command === 'soundsticker' || command === 'gifsticker' || command === 'favsticker') {
        if (!m.quoted?.download) return m.reply(`Reply media lalu .${command} [crop|fit|rounded|circle|squircle]`)
        if (command === 'favsticker') {
            const sticker = m.quoted.message?.stickerMessage || m.quoted.stickerMessage || m.quoted
            const result = await wa.bulkFavorite(conn, [sticker])
            return m.reply(`Favorite sticker: ${result.ok}/${result.total} (sync belum terverifikasi server)`)
        }
        const media = await m.quoted.download()
        const shape = args[0] ? `-${args[0].replace(/^-/, '')}` : undefined
        if (command === 'gifsticker') return wa.gifSticker(conn, m.chat, media, { shape })
        return wa.soundSticker(conn, m.chat, { sticker: media, options: { shape } })
    }
}

handler.help = ['locreq', 'jadwal', 'usernamekey', 'tema2027', 'button', 'rich', 'chtext', 'chmedia', 'chfetch', 'chviewed', 'cekakun', 'soundsticker', 'gifsticker', 'favsticker']
handler.tags = ['tools']
handler.command = /^(locreq|jadwal|usernamekey|tema2027|button|rich|chtext|chmedia|chfetch|chviewed|cekakun|soundsticker|gifsticker|favsticker)$/i

export default handler

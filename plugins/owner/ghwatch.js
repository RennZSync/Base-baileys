import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { spawn } from 'node:child_process'

const defaultChannel = ''
const dbFile = path.join(process.cwd(), 'data', 'database.db')
const minIntervalMs = 5 * 60 * 1000
const maxIntervalMs = 60 * 60 * 1000

const openDb = () => {
    if (global.ghWatchDb) return global.ghWatchDb
    fs.mkdirSync(path.dirname(dbFile), { recursive: true })
    const db = new Database(dbFile)
    db.exec(`CREATE TABLE IF NOT EXISTS ghwatch (
        chat TEXT NOT NULL,
        repo TEXT NOT NULL,
        interval_ms INTEGER NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        channels TEXT NOT NULL DEFAULT '[]',
        seen TEXT NOT NULL DEFAULT '[]',
        etag TEXT,
        last_check INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (chat, repo)
    )`)
    global.ghWatchDb = db
    return db
}

const rowToWatch = row => ({
    chat: row.chat,
    repo: row.repo,
    intervalMs: row.interval_ms,
    enabled: !!row.enabled,
    channels: [...new Set([defaultChannel, ...JSON.parse(row.channels || '[]')].filter(Boolean))],
    seen: JSON.parse(row.seen || '[]'),
    etag: row.etag,
    lastCheck: row.last_check || 0
})

const getWatches = chat => {
    const db = openDb()
    const rows = chat ? db.prepare('SELECT * FROM ghwatch WHERE chat = ?').all(chat) : db.prepare('SELECT * FROM ghwatch').all()
    return rows.map(rowToWatch)
}

const saveWatch = watch => {
    const db = openDb()
    watch.channels = [...new Set([defaultChannel, ...(watch.channels || [])].filter(Boolean))]
    db.prepare(`INSERT INTO ghwatch (chat, repo, interval_ms, enabled, channels, seen, etag, last_check)
        VALUES (@chat, @repo, @intervalMs, @enabled, @channels, @seen, @etag, @lastCheck)
        ON CONFLICT(chat, repo) DO UPDATE SET interval_ms = @intervalMs, enabled = @enabled, channels = @channels, seen = @seen, etag = @etag, last_check = @lastCheck`).run({
        chat: watch.chat,
        repo: watch.repo,
        intervalMs: watch.intervalMs,
        enabled: watch.enabled ? 1 : 0,
        channels: JSON.stringify(watch.channels),
        seen: JSON.stringify((watch.seen || []).slice(-200)),
        etag: watch.etag || null,
        lastCheck: watch.lastCheck || 0
    })
}

const parseInterval = raw => {
    const match = String(raw || '').trim().toLowerCase().match(/^(\d+)(m|menit|h|jam|j)$/)
    if (!match) return null
    const ms = Number(match[1]) * (match[2].startsWith('m') ? 60000 : 3600000)
    return ms >= minIntervalMs && ms <= maxIntervalMs ? ms : null
}

const formatInterval = ms => ms % 3600000 === 0 ? `${ms / 3600000}h` : `${ms / 60000}m`

const normalizeRepo = raw => {
    const match = String(raw || '').trim().match(/^([\w.-]+)\/([\w.-]+)$/)
    return match ? `${match[1].toLowerCase()}/${match[2].toLowerCase()}` : null
}

const thumbnailCache = global.ghWatchThumbnails || (global.ghWatchThumbnails = new Map())

const resizeJpeg = buffer => new Promise(resolve => {
    const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-vf', 'scale=512:-2', '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'])
    const chunks = []
    ffmpeg.stdout.on('data', chunk => chunks.push(chunk))
    ffmpeg.on('error', () => resolve(buffer))
    ffmpeg.on('close', code => resolve(code === 0 && chunks.length ? Buffer.concat(chunks) : buffer))
    ffmpeg.stdin.on('error', () => {})
    ffmpeg.stdin.end(buffer)
})

const getThumbnail = async repo => {
    if (thumbnailCache.has(repo)) return thumbnailCache.get(repo)
    let thumbnail = null
    try {
        const res = await fetch(`https://opengraph.githubassets.com/1/${repo}`, { headers: { 'User-Agent': 'LynnaAi-ghwatch' } })
        if (res.ok) thumbnail = (await resizeJpeg(Buffer.from(await res.arrayBuffer()))).toString('base64')
    } catch {}
    thumbnailCache.set(repo, thumbnail)
    return thumbnail
}

const fmtTime = iso => new Date(iso).toUTCString().replace('GMT', 'UTC').replace(/^\w+, /, '')

const resolveChannel = async (conn, raw) => {
    const code = String(raw || '').trim()
    if (/^\d+@newsletter$/.test(code)) return code
    if (/^\d+$/.test(code)) return `${code}@newsletter`
    return null
}

const formatEvent = async (repo, event) => {
    const p = event.payload || {}
    if (event.type === 'PushEvent') {
        const head = p.head
        if (!head) return null
        let message = head.slice(0, 7)
        let author = event.actor.login
        let body = ''
        let files = ''
        try {
            const res = await fetch(`https://api.github.com/repos/${repo}/commits/${head}`, { headers: { 'User-Agent': 'LynnaAi-ghwatch', Accept: 'application/vnd.github+json' } })
            if (res.ok) {
                const commit = await res.json()
                message = commit.commit.message.split('\n')[0]
                author = commit.commit.author?.name || author
                body = commit.commit.message.split('\n').slice(1).join('\n').trim().slice(0, 500)
                if (commit.files?.length) files = `\n├ *Changes* : ${commit.files.length} files  +${commit.stats?.additions ?? '-'}  -${commit.stats?.deletions ?? '-'}`
                if (commit.files?.length) body = (body ? body + '\n\n' : '') + commit.files.slice(0, 10).map(f => `${f.filename} +${f.additions} -${f.deletions}`).join('\n')
            }
        } catch {}
        return `> 『 📝 COMMIT 』\n> ${repo}\n\n*${message}*\n\n┌ *Author* : ${author}\n├ *Branch* : ${(p.ref || '').replace('refs/heads/', '')}\n├ *SHA* : \`${head.slice(0, 7)}\`${files}\n└ *Time* : ${fmtTime(event.created_at)}${body ? `\n\n> ${body.replace(/\n/g, '\n> ')}` : ''}\n\nhttps://github.com/${repo}/commit/${head}`
    }
    if (event.type === 'WatchEvent') return `> 『 ⭐ STAR 』\n> ${repo}\n\n*@${event.actor.login} kasih star*\n\n┌ *Time* : ${fmtTime(event.created_at)}\n\nhttps://github.com/${repo}`
    if (event.type === 'ForkEvent') return `> 『 🍴 FORK 』\n> ${repo}\n\n*@${event.actor.login} fork repo ini*\n\n┌ *Time* : ${fmtTime(event.created_at)}\n\n${p.forkee?.html_url || `https://github.com/${repo}`}`
    if (event.type === 'PullRequestEvent') {
        const pr = p.pull_request
        const action = p.action === 'closed' && pr.merged ? 'MERGED' : p.action.replace(/_/g, ' ').toUpperCase()
        const body = (pr.body || '').trim().slice(0, 500)
        return `> 『 🔀 PULL REQUEST · ${action} 』\n> ${repo}\n\n*#${pr.number} ${pr.title}*\n\n┌ *Author* : @${pr.user.login}\n├ *Branch* : ${pr.head.ref} → ${pr.base.ref}\n├ *Changes* : ${pr.changed_files ?? '-'} files  +${pr.additions ?? '-'}  -${pr.deletions ?? '-'}\n├ *Commits* : ${pr.commits ?? '-'}\n└ *Time* : ${fmtTime(event.created_at)}${body ? `\n\n> ${body.replace(/\n/g, '\n> ')}...` : ''}\n\n${pr.html_url}`
    }
    if (event.type === 'IssuesEvent') return `> 『 🐛 ISSUE · ${p.action.toUpperCase()} 』\n> ${repo}\n\n*#${p.issue.number} ${p.issue.title}*\n\n┌ *Author* : @${p.issue.user.login}\n└ *Time* : ${fmtTime(event.created_at)}\n\n${p.issue.html_url}`
    if (event.type === 'ReleaseEvent') return `> 『 🚀 RELEASE · ${p.action.toUpperCase()} 』\n> ${repo}\n\n*${p.release.tag_name} ${p.release.name || ''}*\n\n┌ *Author* : @${p.release.author.login}\n└ *Time* : ${fmtTime(event.created_at)}\n\n${p.release.html_url}`
    if (event.type === 'IssueCommentEvent' || event.type === 'PullRequestReviewEvent' || event.type === 'PullRequestReviewCommentEvent' || event.type === 'CommitCommentEvent') {
        const target = p.issue || p.pull_request || {}
        return `> 『 💬 KOMENTAR · ${p.action?.toUpperCase() || 'BARU'} 』\n> ${repo}\n\n*${target.title || 'komentar baru'}*\n\n┌ *Author* : @${event.actor.login}\n└ *Time* : ${fmtTime(event.created_at)}\n\n${p.comment?.html_url || p.review?.html_url || target.html_url || `https://github.com/${repo}`}`
    }
    if (event.type === 'CreateEvent' || event.type === 'DeleteEvent') return `> 『 🌿 ${event.type === 'CreateEvent' ? 'CREATE' : 'DELETE'} ${p.ref_type?.toUpperCase() || ''} 』\n> ${repo}\n\n*${p.ref || '-'}*\n\n┌ *Author* : @${event.actor.login}\n└ *Time* : ${fmtTime(event.created_at)}\n\nhttps://github.com/${repo}`
    return null
}

const checkWatch = async (conn, watch) => {
    const headers = { 'User-Agent': 'LynnaAi-ghwatch', Accept: 'application/vnd.github+json' }
    if (watch.etag) headers['If-None-Match'] = watch.etag
    const res = await fetch(`https://api.github.com/repos/${watch.repo}/events?per_page=30`, { headers })
    watch.lastCheck = Date.now()
    if (res.status === 304) { saveWatch(watch); return }
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    watch.etag = res.headers.get('etag') || watch.etag
    const events = await res.json()
    const seen = new Set(watch.seen || [])
    if (!seen.size) {
        watch.seen = events.map(e => e.id).slice(-200)
        saveWatch(watch)
        return
    }
    const fresh = events.filter(e => !seen.has(e.id)).reverse()
    for (const event of fresh) {
        const text = await formatEvent(watch.repo, event)
        if (text) {
            const matchedText = text.match(/https:\/\/github\.com\/\S+/)?.[0] || `https://github.com/${watch.repo}`
            const jpegThumbnail = await getThumbnail(watch.repo)
            const extendedTextMessage = { text, matchedText, description: `${watch.repo.split('/')[1]} . Contribute to ${watch.repo} development by creating an account on GitHub.`, title: `GitHub - ${watch.repo}: ${watch.repo.split('/')[1]}`, previewType: 0, ...(jpegThumbnail ? { jpegThumbnail } : {}) }
            await conn.relayMessage(watch.chat, { extendedTextMessage }, {}).catch(() => {})
            for (const channel of watch.channels || []) await conn.sendNewsletterMessage(channel, { extendedTextMessage }).catch(() => conn.sendNewsletterText(channel, text).catch(() => {}))
        }
        seen.add(event.id)
    }
    watch.seen = [...seen].slice(-200)
    saveWatch(watch)
}

const tick = async conn => {
    for (const watch of getWatches()) {
        if (!watch.enabled) continue
        if (Date.now() - (watch.lastCheck || 0) < watch.intervalMs) continue
        await checkWatch(conn, watch).catch(() => {})
    }
}

const start = conn => {
    global.ghWatchConn = conn
    if (global.ghWatchTimer) return
    global.ghWatchTimer = setInterval(() => tick(global.ghWatchConn).catch(() => {}), 60000)
    tick(global.ghWatchConn).catch(() => {})
}

let handler = async (m, { conn, text }) => {
    start(conn)
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    if (!args.length) {
        const mine = getWatches(m.chat)
        if (!mine.length) return m.reply('*ɢɪᴛʜᴜʙ ᴡᴀᴛᴄʜ*\n\nBelum ada repo dipantau.\n\n> `.ghwatch <interval> <user/repo>`\n> Contoh: `.ghwatch 5m tulir/whatsmeow`\n> `.ghwatch 5m tulir/whatsmeow <id channel>`\n\n• Interval: *5m* sampai *1h*\n• `.ghwatch delete <user/repo>`\n• `.ghwatch off` / `.ghwatch on`')
        return m.reply(`📡 *ɢɪᴛʜᴜʙ ᴡᴀᴛᴄʜ*\n\n${mine.map(w => `• \`${w.repo}\` — tiap *${formatInterval(w.intervalMs)}* · ${w.enabled ? 'ON ✅' : 'OFF ❌'}${w.channels?.length ? ` · ${w.channels.join(', ')}` : ''}`).join('\n')}`)
    }
    const first = args[0].toLowerCase()
    if (first === 'on' || first === 'off') {
        openDb().prepare('UPDATE ghwatch SET enabled = ? WHERE chat = ?').run(first === 'on' ? 1 : 0, m.chat)
        return m.reply(`📡 *ɢɪᴛʜᴜʙ ᴡᴀᴛᴄʜ*\n\nNotifikasi chat ini: *${first === 'on' ? 'ON ✅' : 'OFF ❌'}*`)
    }
    if (['del', 'hapus', 'remove', 'delete'].includes(first)) {
        const repo = normalizeRepo(args[1])
        const result = openDb().prepare('DELETE FROM ghwatch WHERE chat = ? AND repo = ?').run(m.chat, repo)
        return m.reply(result.changes ? `✅ \`${repo}\` dihapus dari watch chat ini.` : `❌ \`${repo || args[1] || ''}\` tidak ada di daftar chat ini.`)
    }
    const intervalMs = parseInterval(args[0])
    if (!intervalMs) return m.reply('❌ Format interval salah. Gunakan *5m*–*1h*, contoh `.ghwatch 5m tulir/whatsmeow`.')
    const repo = normalizeRepo(args[1])
    if (!repo) return m.reply('❌ Format repo salah. Gunakan `<user>/<repo>`, contoh `tulir/whatsmeow`.')
    let channel = null
    if (args[2]) {
        channel = await resolveChannel(conn, args[2])
        if (!channel) return m.reply('❌ ID channel tidak valid. Contoh `.ghwatch 5m tulir/whatsmeow 120363xxxx@newsletter`.')
    }
    let watch = getWatches(m.chat).find(w => w.repo === repo)
    if (!watch) watch = { repo, chat: m.chat, channels: [], seen: [], etag: null, lastCheck: 0 }
    watch.intervalMs = intervalMs
    watch.enabled = true
    if (channel && !watch.channels.includes(channel)) watch.channels.push(channel)
    saveWatch(watch)
    await checkWatch(conn, watch).catch(() => {})
    return m.reply(`✅ *ɢɪᴛʜᴜʙ ᴡᴀᴛᴄʜ*\n\n> ${repo} ditambah/diperbarui\n\n┌ *Interval* : ${formatInterval(intervalMs)}\n├ *Chat* : aktif\n└ *Saluran* : ${watch.channels.map(c => `\`${c}\``).join(', ')}`)
}

handler.all = async (m, { conn }) => {
    start(conn)
}

handler.help = ['ghwatch']
handler.tags = ['tools']
handler.command = /^(ghwatch|ghmonitor|githubmonitor|monitorgh)$/i
handler.owner = true

export default handler

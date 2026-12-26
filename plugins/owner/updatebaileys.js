import fs from 'fs'
import path from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { parentPort } from 'worker_threads'

const PKG = '@rennzsync/baileys'
const REPO = 'RennZSync/baileys'
const STATE = path.join(process.cwd(), 'storage', 'baileys-update.json')
const run = promisify(execFile)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const short = sha => sha ? sha.slice(0, 7) : '?'
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return {} } }
const readState = () => ({ auto: true, ...readJson(STATE) })
const writeState = patch => {
    fs.mkdirSync(path.dirname(STATE), { recursive: true })
    fs.writeFileSync(STATE, JSON.stringify({ ...readState(), ...patch }, null, 2))
}

function installedSha() {
    const lock = readJson(path.join(process.cwd(), 'node_modules', '.package-lock.json'))
    const resolved = lock.packages?.[`node_modules/${PKG}`]?.resolved || ''
    return resolved.match(/#([0-9a-f]{40})$/)?.[1] || readState().sha || null
}

async function latestSha() {
    try {
        const { stdout } = await run('git', ['ls-remote', `https://github.com/${REPO}.git`, 'HEAD'], { timeout: 30000 })
        const sha = stdout.split(/\s/)[0]
        if (/^[0-9a-f]{40}$/.test(sha)) return sha
    } catch {}
    const res = await fetch(`https://api.github.com/repos/${REPO}/commits/HEAD`, {
        headers: { accept: 'application/vnd.github.sha', 'user-agent': 'lynna-bot' },
        signal: AbortSignal.timeout(30000)
    })
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`)
    return (await res.text()).trim()
}

async function installTarball(sha) {
    const tmp = '/tmp/baileys-update'
    const tar = '/tmp/baileys-update.tar.gz'
    const dest = path.join(process.cwd(), 'node_modules', PKG)
    await run('curl', ['-fsSL', '--max-time', '120', '-o', tar, `https://github.com/${REPO}/archive/${sha}.tar.gz`])
    await run('rm', ['-rf', tmp])
    await run('mkdir', ['-p', tmp, path.join(dest, 'lib'), path.join(dest, 'WAProto')])
    await run('tar', ['-xzf', tar, '-C', tmp, '--strip-components=1'])
    if (!fs.existsSync(path.join(tmp, 'lib/index.js'))) throw new Error('tarball tidak valid')
    await run('cp', ['-a', path.join(tmp, 'lib/.'), path.join(dest, 'lib/')])
    await run('cp', ['-a', path.join(tmp, 'WAProto/.'), path.join(dest, 'WAProto/')])
    await run('cp', ['-a', path.join(tmp, 'package.json'), path.join(dest, 'package.json')])
}

async function install(sha) {
    const args = ['install', `${PKG}@github:${REPO}#${sha}`, '--omit=dev', '--no-audit', '--no-fund']
    const opts = { cwd: process.cwd(), timeout: 600000, maxBuffer: 20 * 1024 * 1024 }
    try {
        await run('npm', args, opts)
    } catch (e) {
        const err = String(e.stderr || e.message)
        if (err.includes('ERESOLVE')) return run('npm', [...args, '--legacy-peer-deps'], opts)
        if (/EALLOWGIT|EALLOWREMOTE/.test(err)) return installTarball(sha)
        throw e
    }
}

async function verify() {
    await run(process.execPath, ['--input-type=module', '-e', `await import('${PKG}'); process.exit(0)`], {
        cwd: process.cwd(),
        timeout: 60000
    })
}

async function updateBaileys(force = false) {
    if (global._baileysUpdating) throw new Error('Update sedang berjalan')
    global._baileysUpdating = true
    try {
        const from = installedSha()
        const to = await latestSha()
        if (!force && from === to) return { changed: false, from, to }
        try {
            await install(to)
            await verify()
        } catch (e) {
            writeState({ failedSha: to })
            if (from && from !== to) {
                await install(from)
                throw new Error(`Versi ${short(to)} gagal, dikembalikan ke ${short(from)}. ${e.message.slice(0, 200)}`)
            }
            throw e
        }
        writeState({ sha: to, failedSha: null, updatedAt: new Date().toISOString() })
        return { changed: true, from, to }
    } finally {
        global._baileysUpdating = false
    }
}

async function restart() {
    await sleep(1000)
    if (parentPort) parentPort.postMessage('restart')
    else process.exit(0)
}

async function notifyGroup(text) {
    const raw = String(global.idgc || '').trim()
    if (!raw || !global.conn) return
    const jid = raw.includes('@') ? raw : `${raw}@g.us`
    try { await global.conn.sendMessage(jid, { text }) } catch {}
}

async function autoCheck() {
    const state = readState()
    if (!state.auto || global._baileysUpdating) return
    try {
        const latest = await latestSha()
        if (latest === installedSha() || latest === state.failedSha) return
        const result = await updateBaileys()
        if (!result.changed) return
        await notifyGroup(`✅ Baileys diupdate otomatis: ${short(result.from)} → ${short(result.to)}\n> Bot restart sekarang`)
        await restart()
    } catch (e) {
        await notifyGroup(`⚠️ Auto update Baileys gagal\n> ${e.message.slice(0, 300)}`)
    }
}

clearTimeout(global._baileysFirstTimer)
clearInterval(global._baileysTimer)
global._baileysFirstTimer = setTimeout(autoCheck, 2 * 60 * 1000)
global._baileysTimer = setInterval(autoCheck, 6 * 60 * 60 * 1000)
global._baileysFirstTimer.unref?.()
global._baileysTimer.unref?.()

let handler = async (m, { conn, args }) => {
    const arg = (args || []).join(' ').trim().toLowerCase()
    if (arg === 'auto on' || arg === 'auto off') {
        const auto = arg === 'auto on'
        writeState({ auto })
        return m.reply(`✅ Auto update Baileys ${auto ? 'aktif (cek tiap 6 jam)' : 'dimatikan'}`)
    }
    try {
        if (arg === 'cek') {
            const from = installedSha()
            const to = await latestSha()
            return m.reply(
                `📦 *Baileys*\n\n` +
                `> Terpasang: ${short(from)}\n` +
                `> Terbaru: ${short(to)}\n` +
                `> Auto update: ${readState().auto ? 'on' : 'off'}\n\n` +
                (from === to ? '✅ Sudah versi terbaru' : '⬆️ Ada update, ketik .updatebaileys')
            )
        }
        await m.react('🕕')
        await m.reply('🔄 Mengecek dan menginstall Baileys...')
        const result = await updateBaileys(arg === 'force')
        await m.react('✅')
        if (!result.changed) return m.reply(`✅ Baileys sudah terbaru (${short(result.to)})`)
        await m.reply(`✅ Baileys diupdate: ${short(result.from)} → ${short(result.to)}\n> Bot restart sekarang`)
        await restart()
    } catch (e) {
        await m.react('❌')
        return m.reply(`❌ *Gagal update Baileys*\n\n> ${e.message.slice(0, 400)}`)
    }
}

handler.help = ['updatebaileys']
handler.tags = ['owner']
handler.command = /^(updatebaileys|upbaileys|updatebail)$/i
handler.owner = true

export default handler

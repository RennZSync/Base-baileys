// react-delete.js — react 🗑️ ke pesan bot = pesan bot dihapus (revoke).
//
// Baileys (@rennzsync/baileys, pola yang sama dengan itsliaaa/baileys)
// sudah menyediakan dua potongannya:
//   - event `messages.reaction`  -> { reaction, key }  (key = pesan target)
//   - conn.sendMessage(jid, { delete: key })           -> revoke pesan
// Yang belum ada adalah listener-nya di sisi bot. Itu tugas file ini.
//
// Pakai:
//   import { attachReactionDelete } from './lib/react-delete.js'
//   attachReactionDelete(conn)            // sekali per socket, idempotent
//
// Pengaturan (config.js):
//   global.reactDelete = { enabled: true, mode: 'owner', emojis: ['🗑️'] }
//   mode 'owner' : hanya owner (global.owner) / akun bot sendiri yang bisa
//   mode 'all'   : siapa pun yang react 🗑️ ke pesan bot bisa menghapusnya
//
// Hanya pesan milik bot sendiri (key.fromMe) yang dihapus. Pesan orang
// lain tidak disentuh, jadi fitur ini tidak bisa dipakai menghapus
// chat peserta lain.

const DEFAULT_EMOJIS = ['🗑️']

// 🗑️ bisa datang sebagai '🗑️' (dengan variation selector) atau '🗑' polos.
export const normalizeEmoji = (text) =>
	String(text || '').replace(/\uFE0F/g, '').trim()

const stripDevice = (jid) =>
	typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : jid

const userPart = (jid) => String(jid || '').split('@')[0].split(':')[0]

// Samakan JID reactor ke bentuk PN bila bisa (reactor di grup sering LID).
function resolveJid(conn, jid) {
	if (!jid) return jid
	try {
		if (typeof conn?.getJid === 'function') return stripDevice(conn.getJid(jid))
	} catch {}
	return stripDevice(jid)
}

function ownerJids() {
	const owners = Array.isArray(globalThis.owner) ? globalThis.owner : []
	return owners
		.map((entry) => (Array.isArray(entry) ? entry[0] : entry))
		.map((number) => /x/i.test(String(number || '')) ? String(number).split('@')[0] : String(number || '').replace(/[^0-9]/g, ''))
		.filter(Boolean)
		.map((digits) => `${digits}@s.whatsapp.net`)
}

function getConfig(options = {}) {
	const fromGlobal = globalThis.reactDelete || {}
	return {
		enabled: true,
		mode: 'owner',
		emojis: DEFAULT_EMOJIS,
		allowedJids: [],
		...fromGlobal,
		...options,
	}
}

function isAllowedReactor(conn, reaction, config) {
	if (config.mode === 'all') return true
	// React dari akun bot sendiri (mis. owner pakai nomor yang sama).
	if (reaction?.key?.fromMe) return true

	const reactorRaw =
		reaction?.key?.participantAlt ||
		reaction?.key?.participant ||
		reaction?.key?.remoteJid
	const reactor = resolveJid(conn, reactorRaw)
	const allowed = [
		...ownerJids(),
		...(config.allowedJids || []).map((jid) => resolveJid(conn, jid)),
	]
	return allowed.some(
		(jid) => jid === reactor || userPart(jid) === userPart(reactor)
	)
}

function isBotMessage(conn, targetKey) {
	if (!targetKey?.id || !targetKey?.remoteJid) return false
	if (targetKey.fromMe) return true
	// Cadangan: participant target adalah akun bot sendiri.
	const me = [conn?.user?.jid, conn?.user?.id, conn?.user?.lid]
		.filter(Boolean)
		.map(stripDevice)
	const participant = stripDevice(targetKey.participant)
	return !!participant && me.includes(participant)
}

function buildDeleteKey(conn, targetKey) {
	const key = {
		remoteJid: targetKey.remoteJid,
		fromMe: true,
		id: targetKey.id,
	}
	// Di grup, participant harus pengirim aslinya = bot. Jangan pakai
	// participant dari reaction key, itu bisa berisi si reactor.
	if (String(targetKey.remoteJid).endsWith('@g.us')) {
		key.participant = stripDevice(conn?.user?.jid || conn?.user?.id)
	}
	return key
}

// Cegah hapus dobel kalau event yang sama terkirim dua kali.
const recentlyDeleted = new Map()
function alreadyDeleted(targetKey) {
	const id = `${targetKey.remoteJid}:${targetKey.id}`
	const now = Date.now()
	for (const [k, at] of recentlyDeleted) {
		if (now - at > 60_000) recentlyDeleted.delete(k)
	}
	if (recentlyDeleted.has(id)) return true
	recentlyDeleted.set(id, now)
	return false
}

/**
 * Proses satu batch event `messages.reaction`.
 * Mengembalikan jumlah pesan bot yang dihapus.
 */
export async function handleReactionDelete(conn, reactions, options = {}) {
	const config = getConfig(options)
	if (!config.enabled || !Array.isArray(reactions)) return 0

	const triggers = new Set((config.emojis || DEFAULT_EMOJIS).map(normalizeEmoji))
	let deleted = 0

	for (const entry of reactions) {
		const reaction = entry?.reaction
		const targetKey = entry?.key
		if (!reaction || !targetKey) continue
		if (!triggers.has(normalizeEmoji(reaction.text))) continue
		if (!isBotMessage(conn, targetKey)) continue
		if (!isAllowedReactor(conn, reaction, config)) continue
		if (alreadyDeleted(targetKey)) continue

		try {
			await conn.sendMessage(targetKey.remoteJid, {
				delete: buildDeleteKey(conn, targetKey),
			})
			deleted++
			console.log(
				`[react-delete] pesan bot ${targetKey.id} di ${targetKey.remoteJid} dihapus via react 🗑️`
			)
		} catch (e) {
			console.error('[react-delete] gagal hapus pesan:', e?.message || e)
		}
	}
	return deleted
}

/**
 * Pasang listener ke socket. Aman dipanggil berkali-kali (hot-reload
 * plugin / reload handler): listener yang sama tidak dipasang dobel.
 * Mengembalikan fungsi detach.
 */
export function attachReactionDelete(conn, options = {}) {
	if (!conn?.ev?.on) return () => {}

	const existing = conn.__reactDeleteHandler
	const listeners =
		typeof conn.ev.listeners === 'function'
			? conn.ev.listeners('messages.reaction')
			: []
	if (existing && listeners.includes(existing)) {
		return () => detachReactionDelete(conn)
	}

	const handler = (reactions) => {
		handleReactionDelete(conn, reactions, options).catch((e) =>
			console.error('[react-delete]', e?.message || e)
		)
	}
	conn.__reactDeleteHandler = handler
	conn.ev.on('messages.reaction', handler)
	return () => detachReactionDelete(conn)
}

export function detachReactionDelete(conn) {
	const handler = conn?.__reactDeleteHandler
	if (handler && typeof conn.ev?.off === 'function') {
		conn.ev.off('messages.reaction', handler)
	}
	if (conn) delete conn.__reactDeleteHandler
}

export default attachReactionDelete

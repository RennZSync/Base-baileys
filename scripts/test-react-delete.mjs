// Tes mock react-delete: node scripts/test-react-delete.mjs
import { EventEmitter } from 'node:events'
import assert from 'node:assert'
import {
	attachReactionDelete,
	handleReactionDelete,
	normalizeEmoji,
} from '../lib/react-delete.js'

globalThis.owner = [['628xxxxxx', 'RennZSync', true]]
globalThis.reactDelete = { enabled: true, mode: 'owner', emojis: ['🗑️'] }

const sent = []
const conn = {
	ev: new EventEmitter(),
	user: { id: '628xxxxxx:5@s.whatsapp.net', jid: '628xxxxxx@s.whatsapp.net' },
	getJid: (jid) => jid,
	sendMessage: async (jid, content) => sent.push({ jid, content }),
}

const reaction = (emoji, reactor, target) => [
	{
		reaction: {
			text: emoji,
			key: {
				remoteJid: target.remoteJid,
				fromMe: false,
				id: 'REACT1',
				participant: reactor,
			},
		},
		key: target,
	},
]
const botMsg = (id) => ({
	remoteJid: '120363000000000000@g.us',
	fromMe: true,
	id,
	participant: '628xxxxxx@s.whatsapp.net', // reactor, harus diganti bot
})

let passed = 0
const check = (name, fn) => {
	fn()
	passed++
	console.log('ok -', name)
}

check('emoji dengan/tanpa variation selector sama', () => {
	assert.equal(normalizeEmoji('🗑️'), normalizeEmoji('🗑'))
})

// 1. Owner react 🗑️ ke pesan bot di grup -> terhapus, participant = bot.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('🗑️', '628xxxxxx@s.whatsapp.net', botMsg('A1'))
	),
	1
)
check('owner react 🗑️ menghapus pesan bot', () => {
	assert.equal(sent.length, 1)
	assert.deepEqual(sent[0].content.delete, {
		remoteJid: '120363000000000000@g.us',
		fromMe: true,
		id: 'A1',
		participant: '628xxxxxx@s.whatsapp.net',
	})
})

// 2. Event dobel untuk pesan yang sama -> tidak hapus dua kali.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('🗑️', '628xxxxxx@s.whatsapp.net', botMsg('A1'))
	),
	0
)
check('event dobel diabaikan', () => assert.equal(sent.length, 1))

// 3. Bukan owner di mode owner -> diabaikan.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('🗑️', '628yyyyyy@s.whatsapp.net', botMsg('A2'))
	),
	0
)
check('bukan owner diabaikan di mode owner', () => assert.equal(sent.length, 1))

// 4. Emoji lain -> diabaikan.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('❤️', '628xxxxxx@s.whatsapp.net', botMsg('A3'))
	),
	0
)
check('emoji selain 🗑️ diabaikan', () => assert.equal(sent.length, 1))

// 5. Target bukan pesan bot -> tidak disentuh.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('🗑️', '628xxxxxx@s.whatsapp.net', {
			remoteJid: '120363000000000000@g.us',
			fromMe: false,
			id: 'A4',
			participant: '628yyyyyy@s.whatsapp.net',
		})
	),
	0
)
check('pesan orang lain tidak dihapus', () => assert.equal(sent.length, 1))

// 6. Mode all: siapa pun bisa.
assert.equal(
	await handleReactionDelete(
		conn,
		reaction('🗑', '628xxxxxx@s.whatsapp.net', botMsg('A5')),
		{ mode: 'all' }
	),
	1
)
check('mode all mengizinkan siapa pun', () => assert.equal(sent.length, 2))

// 7. Chat pribadi owner.
assert.equal(
	await handleReactionDelete(conn, [
		{
			reaction: {
				text: '🗑️',
				key: { remoteJid: '628xxxxxx@s.whatsapp.net', fromMe: false, id: 'R7' },
			},
			key: { remoteJid: '628xxxxxx@s.whatsapp.net', fromMe: true, id: 'A6' },
		},
	]),
	1
)
check('chat pribadi owner terhapus tanpa participant', () => {
	assert.deepEqual(sent[2].content.delete, {
		remoteJid: '628xxxxxx@s.whatsapp.net',
		fromMe: true,
		id: 'A6',
	})
})

// 8. attach idempotent + event lewat emitter.
attachReactionDelete(conn)
attachReactionDelete(conn)
check('attach tidak dobel', () =>
	assert.equal(conn.ev.listenerCount('messages.reaction'), 1)
)
conn.ev.emit(
	'messages.reaction',
	reaction('🗑️', '628xxxxxx@s.whatsapp.net', botMsg('A7'))
)
await new Promise((r) => setTimeout(r, 20))
check('event messages.reaction menghapus pesan bot', () =>
	assert.equal(sent.length, 4)
)

console.log(`\n${passed}/10 tes lolos`)

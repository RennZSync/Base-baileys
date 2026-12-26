// core-reactdelete — react 🗑️ ke pesan bot buat menghapus pesan bot itu.
//
// Listener-nya dipasang dari main.js (attachReactionDelete) dan juga
// dipastikan terpasang di sini, jadi plugin ini tetap jalan walau
// main.js versi lama. Command-nya buat cek / ganti mode saat runtime:
//
//   .reactdelete          -> status
//   .reactdelete on|off   -> nyala / mati
//   .reactdelete owner    -> hanya owner yang bisa hapus via react
//   .reactdelete all      -> siapa pun bisa hapus pesan bot via react
//
// Mode runtime ini reset saat bot restart; default permanennya di
// config.js -> global.reactDelete.

import { attachReactionDelete } from '../../lib/react-delete.js'

if (globalThis.conn) attachReactionDelete(globalThis.conn)

let handler = async (m, { conn, args }) => {
	attachReactionDelete(conn)
	globalThis.reactDelete = {
		enabled: true,
		mode: 'owner',
		emojis: ['🗑️'],
		...(globalThis.reactDelete || {}),
	}
	const cfg = globalThis.reactDelete
	const arg = String(args?.[0] || '').toLowerCase()

	if (arg === 'on') cfg.enabled = true
	else if (arg === 'off') cfg.enabled = false
	else if (arg === 'owner' || arg === 'all') {
		cfg.mode = arg
		cfg.enabled = true
	} else if (arg && arg !== 'status') {
		return m.reply(
			'Pakai: .reactdelete [status|on|off|owner|all]\n' +
				'React 🗑️ ke pesan bot buat menghapus pesan bot itu.'
		)
	}

	return m.reply(
		`🗑️ React-delete: *${cfg.enabled ? 'ON' : 'OFF'}*\n` +
			`Mode: *${cfg.mode}*${cfg.mode === 'owner' ? ' (hanya owner)' : ' (siapa pun)'}\n` +
			'Cara pakai: react 🗑️ ke pesan bot, pesan botnya langsung dihapus.'
	)
}

handler.help = ['reactdelete [status|on|off|owner|all]']
handler.tags = ['core']
handler.command = /^(reactdelete|reactdel)$/i
handler.owner = true

export default handler

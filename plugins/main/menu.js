const handler = async (m, { conn, usedPrefix: _p, isOwner }) => {
	const plugins = Object.values(global.plugins).filter((p) => !p.disabled);
	const help = plugins.map((p) => ({
		help: Array.isArray(p.help) ? p.help : [p.help],
		tags: Array.isArray(p.tags) ? p.tags : [p.tags],
		owner: p.owner || false,
	}));

	const tags = [...new Set(help.flatMap((p) => p.tags).filter(Boolean))].sort();
	let text = `╭─「 ${global.namebot || 'Lynna Ai'} 」\n│ Halo @${m.sender.split('@')[0]}\n│`;

	for (const tag of tags) {
		if (tag === 'owner' && !isOwner) continue;
		const items = help
			.filter((p) => p.tags.includes(tag))
			.flatMap((p) => p.help.filter(Boolean).map((h) => `${_p}${h}${p.owner ? ' 🄾' : ''}`));
		if (!items.length) continue;
		text += `\n├─「 ${tag.charAt(0).toUpperCase() + tag.slice(1)} Menu 」\n${items.map((i) => `│ ⭓ ${i}`).join('\n')}`;
	}

	text += `\n╰────────────\n© ${global.namebot || 'Lynna Ai'}`;

	await conn.sendMessage(m.chat, { text, mentions: [m.sender] }, { quoted: m });
};

handler.help = ['menu', 'help'];
handler.tags = ['main'];
handler.command = ['menu', 'help', '?'];

export default handler;

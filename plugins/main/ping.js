const handler = async (m) => {
	const start = Date.now();
	await m.reply(`🏓 Pong! ${Date.now() - start}ms`);
};

handler.help = ['pingpong'];
handler.tags = ['main'];
handler.command = ['pingpong'];

export default handler;

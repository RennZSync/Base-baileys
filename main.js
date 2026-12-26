import './config.js';

import { createRequire } from 'module'; // Bring in the ability to create the 'require' method
import path, { join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
global.__filename = function filename(pathURL = import.meta.url, rmPrefix = process.platform !== 'win32') {
	return rmPrefix ? (/file:\/\/\//.test(pathURL) ? fileURLToPath(pathURL) : pathURL) : pathToFileURL(pathURL).toString();
};
global.__dirname = function dirname(pathURL) {
	return path.dirname(global.__filename(pathURL, true));
};
global.__require = function require(dir = import.meta.url) {
	return createRequire(dir);
};

import fs from 'fs';
import { spawn } from 'child_process';
import { tmpdir } from 'os';
import { format } from 'util';
import { parentPort } from 'worker_threads';
import { makeWASocket, protoType, serialize } from './lib/simple.js';
import { attachReactionDelete } from './lib/react-delete.js';
import { attachWa } from './lib/wa.js';
import './lib/Func.js';
import chalk from 'chalk';
import pino from 'pino';
import syntaxerror from 'syntax-error';
import Database from 'better-sqlite3';

import useSQLiteAuthState from './lib/useSQLite.js';

import { Browsers, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, proto } from '@rennzsync/baileys';

protoType();
serialize();
global.proto = proto;

const __dirname = global.__dirname(import.meta.url);

global.db = {
	sqlite: null,
	data: null,
};

global.loadDatabase = function () {
	if (!global.db.sqlite) {
		const dbFile = path.resolve('./data/database.db');
		fs.mkdirSync(path.dirname(dbFile), { recursive: true });

		global.db.sqlite = new Database(dbFile);
		global.db.sqlite.pragma('journal_mode = WAL');
		global.db.sqlite.pragma('synchronous = NORMAL');
		global.db.sqlite.pragma('wal_autocheckpoint = 1000');

		global.db.sqlite.exec(`
      CREATE TABLE IF NOT EXISTS database (
        id INTEGER PRIMARY KEY,
        data TEXT
      )
    `);
	}

	if (global.db.data !== null) return;

	global.db.data = {
		users: {},
		chats: {},
		stats: {},
		msgs: {},
		sticker: {},
		settings: {},
	};

	const row = global.db.sqlite.prepare('SELECT data FROM database WHERE id = 1').get();

	if (row?.data) {
		try {
			Object.assign(global.db.data, JSON.parse(row.data));
		} catch {
			console.error('[DB] JSON rusak, reset database');
		}
	} else {
		global.db.sqlite.prepare('INSERT OR IGNORE INTO database (id, data) VALUES (1, ?)').run(JSON.stringify(global.db.data));
	}
};
loadDatabase();
for (const dir of ['./tmp', './temp', './sessions', './data']) fs.mkdirSync(path.resolve(dir), { recursive: true });

const { state, saveCreds } = await useSQLiteAuthState('sessions');
const { version } = await fetchLatestBaileysVersion();
const connectionOptions = {
	auth: {
		creds: state.creds,
		keys: makeCacheableSignalKeyStore(state.keys, pino().child({ level: 'fatal', stream: 'store' })),
	},
	version,
	logger: pino({ level: 'silent' }),
	browser: Browsers.ubuntu('Edge'),
	generateHighQualityLinkPreview: true,
	syncFullHistory: false,
	shouldSyncHistoryMessage: () => false,
	markOnlineOnConnect: true,
	connectTimeoutMs: 60_000,
	keepAliveIntervalMs: 30_000,
	retryRequestDelayMs: 250,
	maxMsgRetryCount: 5,
	cachedGroupMetadata: (jid) => global.conn?.chats?.[jid],
};

global.conn = attachWa(makeWASocket(connectionOptions));

let pairingAsked = false;
function armPairing(sock) {
	if (global.loginMethod === 'qr' || sock.authState.creds.registered) return;
	pairingAsked = false;
	sock.ev.on('connection.update', ({ qr }) => {
		if (!qr || pairingAsked) return;
		pairingAsked = true;
		const number = String(global.pairingNumber || '').replace(/[^0-9]/g, '');
		if (!number || String(global.pairingNumber).includes('x')) {
			console.log(chalk.yellow('Isi global.pairingNumber di config.js / PAIRING_NUMBER di .env dulu (sekarang masih 628xxxxxx).'));
			return;
		}
		const rawCustom = String(global.customPairingCode || '').trim().toUpperCase();
		const useCustom = /^[A-Z0-9]{8}$/.test(rawCustom);
		console.log(chalk.bgWhite(chalk.blue('Generating pairing code...')));
		sock.requestPairingCode(number, useCustom ? rawCustom : undefined)
			.then((code) => console.log(chalk.black(chalk.bgGreen('Pairing Code: ')), chalk.black(chalk.white(code?.match(/.{1,4}/g)?.join('-') || code))))
			.catch((e) => { pairingAsked = false; console.log(chalk.red('Gagal minta pairing code:'), e?.message || e); });
	});
}
armPairing(global.conn);

if (global.db) {
	setInterval(() => {
		if (global.db.data) {
			global.db.sqlite.prepare('UPDATE database SET data = ? WHERE id = 1').run(JSON.stringify(global.db.data));
		}

		if ((global.support || {}).find) {
			const tmp = [tmpdir(), 'tmp', path.resolve('./temp')];
			tmp.forEach((filename) => spawn('find', [filename, '-amin', '3', '-type', 'f', '-delete']));
		}
	}, 5000);
}

async function connectionUpdate(update) {
	const { receivedPendingNotifications, connection, lastDisconnect, isOnline, qr } = update;

	if (connection === 'connecting') console.log(chalk.redBright('⚡ Mengaktifkan Bot, Mohon tunggu sebentar...'));

	if (qr && global.loginMethod === 'qr') console.log(chalk.cyan('Scan QR pake WhatsApp kamu.'));
	if (connection === 'open') {
		console.log(chalk.green(`✅ Lynna Ai tersambung sebagai ${conn.user?.id?.split(':')[0]}`));
		if (global.newsletterChannel) Promise.resolve(conn.newsletterFollow(global.newsletterChannel)).catch(() => {});
	}

	if (isOnline === true) console.log(chalk.green('Status Aktif'));
	else if (isOnline === false) console.log(chalk.red('Status Mati'));

	if (receivedPendingNotifications) console.log(chalk.yellow('Menunggu Pesan Baru'));

	// if (connection === 'close') console.log(chalk.red('⏱️ Koneksi terputus & mencoba menyambung ulang...'))

	const output = lastDisconnect?.error?.output;
	if (output?.payload) {
		if (output.statusCode === 401) {
			if (conn.authState.creds.registered) {
				console.log(chalk.red('Session logged out. Recreate session...'));
				fs.rmSync('./sessions', { recursive: true, force: true });
				parentPort?.postMessage('restart');
			} else {
				console.log(chalk.yellow('Pairing belum dipakai/kadaluarsa, coba lagi dalam 5 menit...'));
				setTimeout(() => parentPort?.postMessage('restart'), 300000);
			}
			return;
		} else if (output.statusCode === 403) {
			console.log(chalk.red('WhatsApp account banned :D'));
			process.exit(0);
		} else if (output.statusCode === 515) {
			console.log(chalk.yellow('Restart Required, Restarting....'));
		} else if (output.statusCode === 428) {
			console.log(chalk.yellow('Connection closed, Restarting....'));
		} else if (output.statusCode === 408) {
			console.log(chalk.yellow('Connection timed out, Restarting....'));
		} else {
			console.log(chalk.red(output.payload.message));
		}
		await global.reloadHandler(true);
	}

	if (!global.db.data) await global.loadDatabase();
}

// let strQuot = /(["'])(?:(?=(\\?))\2.)*?\1/

let isInit = true;
let handler = await import('./handler.js');
global.reloadHandler = async function (restatConn) {
	try {
		const Handler = await import(`./handler.js?update=${Date.now()}`).catch(console.error);
		if (Object.keys(Handler || {}).length) handler = Handler;
	} catch (e) {
		console.error(e);
	}
	if (restatConn) {
		const oldChats = global.conn.chats;
		try {
			global.conn.ws.close();
		} catch {}
		conn.ev.removeAllListeners();
		global.conn = attachWa(makeWASocket(connectionOptions, { chats: oldChats }));
		armPairing(global.conn);
		isInit = true;
	}
	if (!isInit) {
		conn.ev.off('messages.upsert', conn.handler);
		conn.ev.off('call', conn.callHandler);
		conn.ev.off('group-participants.update', conn.participantsUpdate);
		conn.ev.off('groups.update', conn.groupsUpdate);
		conn.ev.off('message.delete', conn.onDelete);
		conn.ev.off('connection.update', conn.connectionUpdate);
		conn.ev.off('creds.update', conn.credsUpdate);
	}

	conn.welcome =
		'✦━━━━━━[ *WELCOME* ]━━━━━━✦\n\n┏––––––━━━━━━━━•\n│⫹⫺ @subject\n┣━━━━━━━━┅┅┅\n│( 👋 Hallo @user)\n├[ *INTRO* ]—\n│ *Nama:* \n│ *Umur:* \n│ *Gender:*\n┗––––––━━┅┅┅\n\n––––––┅┅ *DESCRIPTION* ┅┅––––––\n@desc';
	conn.bye = '✦━━━━━━[ *GOOD BYE* ]━━━━━━✦\nSayonara *@user* 👋( ╹▽╹ )';
	conn.spromote = '@user sekarang admin!';
	conn.sdemote = '@user sekarang bukan admin!';
	conn.sDesc = 'Deskripsi telah diubah ke \n@desc';
	conn.sSubject = 'Judul grup telah diubah ke \n@subject';
	conn.sIcon = 'Icon grup telah diubah!';
	conn.sRevoke = 'Link group telah diubah ke \n@revoke';
	conn.handler = handler.handler.bind(global.conn);
	conn.participantsUpdate = handler.participantsUpdate.bind(global.conn);
	conn.groupsUpdate = handler.groupsUpdate.bind(global.conn);
	conn.onDelete = handler.deleteUpdate.bind(global.conn);
	conn.connectionUpdate = connectionUpdate.bind(global.conn);
	conn.credsUpdate = saveCreds.bind(global.conn);

	conn.callHandler = async (calls) => {
		for (const call of calls) {
			const { id, from, status } = call;
			const settings = global.db.data.settings[conn.user.jid] || {};
			if (status === 'offer' && settings.anticall) {
				await conn.rejectCall(id, from).catch(() => {});
				console.log('Menolak panggilan dari', from);
			}
		}
	};
	conn.ev.on('call', conn.callHandler);
	attachReactionDelete(global.conn);

	conn.ev.on('messages.upsert', conn.handler);
	conn.ev.on('group-participants.update', conn.participantsUpdate);
	conn.ev.on('groups.update', conn.groupsUpdate);
	conn.ev.on('message.delete', conn.onDelete);
	conn.ev.on('connection.update', conn.connectionUpdate);
	conn.ev.on('creds.update', conn.credsUpdate);
	conn.isInit = false;
	isInit = false;
	return true;
};

const pluginFolder = join(__dirname, 'plugins');
fs.mkdirSync(pluginFolder, { recursive: true });
const pluginFilter = (filename) => /\.js$/.test(filename);
global.plugins = {};

function toTime(time) {
	const ts = new Date(time).getTime();
	const now = Date.now();
	const diff = Math.floor((now - ts) / 1000);

	const m = Math.floor(diff / 60);
	const h = Math.floor(diff / 3600);
	const d = Math.floor(diff / 86400);
	const mn = Math.floor(diff / 2592000);
	const y = Math.floor(diff / 31536000);

	if (diff < 60) return `${diff} detik yang lalu`;
	if (m < 60) return `${m} menit yang lalu`;
	if (h < 24) return `${h} jam yang lalu`;
	if (d < 30) return `${d} hari yang lalu`;
	if (mn < 12) return `${mn} bulan yang lalu`;
	return `${y} tahun yang lalu`;
}

async function script(m) {
	try {
		const raw = await fetch('https://api.github.com/repos/RennZSync/Lynaa-Ai');
		if (!raw.ok) return m.reply('Gagal Mendapatkan Info Repository');
		const res = await raw.json();

		m.reply(`*Informasi Script*\n
✨ *Nama:* ${res.name}
👤 *Pemilik:* ${res.owner.login ?? '-'}
⭐ *Star:* ${res.stargazers_count ?? 0}
🍴 *Forks:* ${res.forks ?? 0}
📅 *Dibuat sejak:* ${toTime(res.created_at)}
♻️ *Terakhir update:* ${toTime(res.updated_at)}
🚀 *Terakhir publish:* ${toTime(res.pushed_at)}
🔗 *Link:* ${res.html_url}
`);
	} catch (err) {
		console.error(err);
		return m.reply('Coba lagi nanti.');
	}
}

script.help = ['script'];
script.tags = ['info'];
script.command = ['sc', 'script', 'esce'];

global.plugins['info/sc.js'] = script;

function getPluginFiles(dir = pluginFolder, base = pluginFolder) {
	let out = [];
	for (let entry of fs.readdirSync(dir, { withFileTypes: true })) {
		let full = join(dir, entry.name);
		if (entry.isDirectory()) out = out.concat(getPluginFiles(full, base));
		else if (pluginFilter(entry.name)) out.push(full.slice(base.length + 1).split(path.sep).join('/'));
	}
	return out;
}

async function filesInit() {
	for (let filename of getPluginFiles()) {
		try {
			let file = global.__filename(join(pluginFolder, filename));
			const module = await import(file);
			global.plugins[filename] = module.default || module;
		} catch (e) {
			console.error(chalk.red(`❌ Failed to load plugins ${filename}:`), e);
			delete global.plugins[filename];
		}
	}
}
await filesInit();
console.log(chalk.blue(`✓ ${Object.keys(global.plugins).length} plugin Lynna Ai ke-load.`));

global.reload = async (_ev, filename) => {
	if (!filename) return;
	filename = filename.split(path.sep).join('/');
	if (pluginFilter(filename)) {
		let dir = global.__filename(join(pluginFolder, filename), true);
		if (filename in global.plugins) {
			if (fs.existsSync(dir)) conn.logger.info(`re - require plugin '${filename}'`);
			else {
				conn.logger.warn(`deleted plugin '${filename}'`);
				return delete global.plugins[filename];
			}
		} else conn.logger.info(`requiring new plugin '${filename}'`);
		let err = syntaxerror(fs.readFileSync(dir), filename, {
			sourceType: 'module',
			allowAwaitOutsideFunction: true,
		});
		if (err) conn.logger.error(`syntax error while loading '${filename}'\n${format(err)}`);
		else
			try {
				const module = await import(`${global.__filename(dir)}?update=${Date.now()}`);
				global.plugins[filename] = module.default || module;
			} catch (e) {
				conn.logger.error(`error require plugin '${filename}\n${format(e)}'`);
			} finally {
				global.plugins = Object.fromEntries(Object.entries(global.plugins).sort(([a], [b]) => a.localeCompare(b)));
			}
	}
};
Object.freeze(global.reload);
fs.watch(pluginFolder, { recursive: true }, global.reload);
await global.reloadHandler();

// Quick Test
async function _quickTest() {
	let test = await Promise.all(
		[
			spawn('ffmpeg'),
			spawn('ffprobe'),
			spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-filter_complex', 'color', '-frames:v', '1', '-f', 'webp', '-']),
			spawn('convert'),
			spawn('magick'),
			spawn('gm'),
			spawn('find', ['--version']),
		].map((p) => {
			return Promise.race([
				new Promise((resolve) => {
					p.on('close', (code) => {
						resolve(code !== 127);
					});
				}),
				new Promise((resolve) => {
					p.on('error', (_) => resolve(false));
				}),
			]);
		})
	);
	let [ffmpeg, ffprobe, ffmpegWebp, convert, magick, gm, find] = test;
	//console.log(test)
	let s = (global.support = {
		ffmpeg,
		ffprobe,
		ffmpegWebp,
		convert,
		magick,
		gm,
		find,
	});
	// require('./lib/sticker').support = s
	Object.freeze(global.support);

	if (!s.ffmpeg) conn.logger.warn('Please install ffmpeg for sending videos (apt install ffmpeg)');
	if (s.ffmpeg && !s.ffmpegWebp) conn.logger.warn('Stickers may not animated without libwebp on ffmpeg (--enable-ibwebp while compiling ffmpeg)');
	if (!s.convert && !s.magick && !s.gm) conn.logger.warn('Stickers may not work without imagemagick if libwebp on ffmpeg doesnt isntalled (apt install imagemagick)');
}

_quickTest()
	.then(() => conn.logger.info('☑️ Quick Test Done'))
	.catch(console.error);

function closeDB() {
	try {
		global.db.sqlite.close();
		console.log('Database closed');
	} catch (e) {
		console.error(e);
	}
}
process.on('uncaughtException', (err) => console.error(chalk.red('[UNCAUGHT]'), err));
process.on('unhandledRejection', (err) => console.error(chalk.red('[UNHANDLED]'), err));
process.on('exit', closeDB);
process.on('SIGINT', closeDB);
process.on('SIGTERM', closeDB);

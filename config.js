import { watchFile, unwatchFile } from 'fs';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

global.pairingNumber = process.env.PAIRING_NUMBER || '628xxxxxx';
global.customPairingCode = process.env.PAIRING_CODE || 'RENZSYNC';
global.owner = [[process.env.OWNER_NUMBER || '628xxxxxx', 'RennZSync', true]];

global.namebot = 'Lynna Ai';
global.author = 'RennZSync';
global.source = 'https://whatsapp.com/channel/0029VbDQpf48KMqrmeOk7f3P';
global.newsletterChannel = '120363432414660296@newsletter';

global.wait = 'Loading...';
global.eror = 'Terjadi Kesalahan...';
global.prefix = /^[./!#]/;
global.loginMethod = process.env.LOGIN_METHOD || 'pairing';
global.pairingPlatform = 'linux';

global.pakasir = {
	slug: process.env.PAKASIR_SLUG || '',
	apikey: process.env.PAKASIR_API_KEY || '',
	expired: 30,
};

global.stickpack = 'Lynna Ai';
global.stickauth = global.namebot;
global.multiplier = 38;
global.tgToken = process.env.TG_TOKEN || '';
global.antibug = { enabled: false, deleteMode: 'auto', guardOutgoing: false, blockOnBug: false, notifyOwner: true };
global.reactDelete = { enabled: true, mode: 'owner', emojis: ['🗑️'] };

global.rpg = {
	emoticon(string) {
		string = string.toLowerCase();
		let emot = {
			level: '📊',
			limit: '🎫',
			health: '❤️',
			stamina: '🔋',
			exp: '✨',
			money: '💹',
			bank: '🏦',
			potion: '🥤',
			diamond: '💎',
			common: '📦',
			uncommon: '🛍️',
			mythic: '🎁',
			legendary: '🗃️',
			superior: '💼',
			pet: '🔖',
			trash: '🗑',
			armor: '🥼',
			sword: '⚔️',
			pickaxe: '⛏️',
			fishingrod: '🎣',
			wood: '🪵',
			rock: '🪨',
			string: '🕸️',
			horse: '🐴',
			cat: '🐱',
			dog: '🐶',
			fox: '🦊',
			petFood: '🍖',
			iron: '⛓️',
			gold: '🪙',
			emerald: '❇️',
			upgrader: '🧰',
		};
		let results = Object.keys(emot)
			.map((v) => [v, new RegExp(v, 'gi')])
			.filter((v) => v[1].test(string));
		if (!results.length) return '';
		else return emot[results[0][0]];
	},
};

let file = fileURLToPath(import.meta.url);
watchFile(file, () => {
	unwatchFile(file);
	console.log(chalk.redBright("Update 'config.js'"));
	import(`${file}?update=${Date.now()}`);
});

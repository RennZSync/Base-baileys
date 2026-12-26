import { watchFile, unwatchFile } from 'fs';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { Button, ButtonV2, Carousel, AIRich, Toolkit, Typenames, MessageBuilder } from './lib/ui/MessageBuilder.js';

global.Button = Button;
global.ButtonV2 = ButtonV2;
global.Carousel = Carousel;
global.AIRich = AIRich;
global.Toolkit = Toolkit;
global.Typenames = Typenames;
global.BaseBuilder = MessageBuilder;
global.Enums = {};

/*============= MAIN INFO =============*/
global.pairingNumber = '628xxxxxx';
global.customPairingCode = 'RENZSYNC';
global.pairingCode = global.customPairingCode;
global.usePairingCode = true;
global.owner = [['628xxxxxx', 'RennZSync', true]];
global.mods = [];
global.prems = [];
global.nomorbot = '628xxxxxx';
global.nomorown = '628xxxxxx';
global.nameown = 'RennZSync';
global.version = '3.4.0';
global.autotyping = false;
global.autorecording = false;
global.autocorrect = false;
global.backupGroup = '';
global.pairing = { mode: 'code', number: '628xxxxxx', custom: 'RENZSYNC' };
global.saluran = { debug: '', RennZSync: '120363432414660296@newsletter', backup: '' };
global.qpix = true;
global.tokenGH = '';

global.namebot = 'Lynna Ai';
global.author = 'RennZSync';
global.source = 'https://whatsapp.com/channel/0029VbDQpf48KMqrmeOk7f3P';
global.linkch = global.source;
global.newsletterChannel = '120363432414660296@newsletter';
global.chId = global.newsletterChannel;
global.newsletterName = 'Lynna Ai';

/*============= WATERMARK =============*/
global.wm = 'Lynna Ai';
global.watermark = global.wm;
global.readMore = String.fromCharCode(8206).repeat(4001);
global.stickpack = 'Lynna Ai';
global.stickauth = 'by RennZSync';
const _now = new Date();
const _week = _now.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long' });
const _date = _now.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
const _time = _now.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false });
global.botdate = `DATE: ${_week} ${_date}\nTime: ${_time}`;
global.bottime = `T I M E : ${_time}`;
global.week = `${_week} ${_date}`;
global.wibb = _time;

/*============= TAMPILAN MENU =============*/
global.dashmenu = '୨୧ STATISTICS ୨୧';
global.dmenut = '୨୧ ';
global.dmenub = '┊ ';
global.dmenub2 = '┊ ';
global.dmenuf = '୨୧';
global.cmenut = '୨୧ ';
global.cmenuh = '';
global.cmenub = '┊ ✿ ';
global.cmenuf = '୨୧\n';
global.cmenua = '\n';
global.pmenus = '❏';
global.htki = '୨୧';
global.htka = '୨୧';
global.lopr = 'Ⓟ';
global.lolm = 'Ⓛ';
global.htjava = '♡';
global.hsquere = ['❀', '✿', '♡'];

/*============= RESPON =============*/
global.wait = 'Loading...';
global.eror = 'Terjadi Kesalahan...';
global.prefix = /^[./!#]/;
global.loginMethod = 'pairing';
global.pairingPlatform = 'linux';

/*============= API =============*/
global.APIs = {
	faa: 'https://api-faa.my.id',
	lol: 'https://api.lolhuman.xyz',
	deline: 'https://api.deline.web.id',
	ferdev: 'https://api.ferdev.my.id',
	theresav: 'https://api.blckrose.my.id',
	nexray: 'https://api.nexray.eu.cc',
	fgsi: 'https://fgsi.dpdns.org/api',
	exsalapi: 'https://api.exsala.app',
	kyzzz: 'https://api.kyzzz.eu.cc',
	cuki: 'https://api.cuki.biz.id',
	xrina: 'https://apiii-xrina.my.id',
};
global.APIKeys = {
	'https://api.lolhuman.xyz': '',
	'https://api.deline.web.id': '',
	'https://api.ferdev.my.id': '',
	'https://api.blckrose.my.id': '',
	'https://fgsi.dpdns.org/api': '',
	'https://api.exsala.app': '',
	'https://api.kyzzz.eu.cc': '',
	'https://api.cuki.biz.id': '',
};
global.apikey = '';
global.dlApiKey = '';

/*============= PANEL =============*/
global.egg = '15';
global.nestid = '5';
global.loc = '1';
global.domain = '-';
global.capikey = '-';

/*============= PAYMENT / TELEGRAM =============*/
global.pakasir = {
	slug: '',
	apikey: '',
	expired: 30,
};
global.tgToken = '';

global.multiplier = 38;
global.antibug = { enabled: false, deleteMode: 'auto', guardOutgoing: false, blockOnBug: false, notifyOwner: true };
global.reactDelete = { enabled: true, mode: 'owner', emojis: ['🗑️'] };
global.fla = [
	'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=water-logo&script=water-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextColor=%23000&shadowGlowColor=%23000&backgroundColor=%23000&text=',
	'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=crafts-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&text=',
	'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=amped-logo&doScale=true&scaleWidth=800&scaleHeight=500&text=',
];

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

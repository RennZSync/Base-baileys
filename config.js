import { watchFile, unwatchFile } from 'fs';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

// Nomor buat pairing code login
global.pairingNumber = '628xxxxxxxxxxx';

// Custom pairing code (opsional). Harus 8 karakter alfanumerik, contoh: 'RENZSYNC'.
// Kosongin ('') kalau mau pairing code random dari WhatsApp (default).
global.customPairingCode = 'RENZSYNC';

// Owner bot: [nomor, nama, isDeveloper]
global.owner = [['628xxxxxxxxxx', 'RennZSync', true]];

global.namebot = 'BaseBot';
global.author = 'RennZSync';

global.wait = 'Loading...';
global.eror = 'Terjadi Kesalahan...';

// Prefix command (RegExp / string / array)
global.prefix = /^[./!#]/;

// Hot reload config.js kalau di-edit pas bot jalan
let file = fileURLToPath(import.meta.url);
watchFile(file, () => {
	unwatchFile(file);
	console.log(chalk.redBright("Update 'config.js'"));
	import(`${file}?update=${Date.now()}`);
});

// React 🗑️ ke pesan bot = pesan bot dihapus (lib/react-delete.js).
// mode 'owner': hanya owner yang bisa. mode 'all': siapa pun bisa.
global.reactDelete = { enabled: true, mode: 'owner', emojis: ['🗑️'] };

// Pengaturan tambahan yang dipakai sebagian plugin
global.antibug = { enabled: false, deleteMode: 'auto', guardOutgoing: false, blockOnBug: false, notifyOwner: true };
global.loginMethod = global.loginMethod || 'pairing';
global.tgToken = global.tgToken || '';

global.newsletterChannel = '';

global.pairingPlatform = 'linux';

// Cek semua plugin & lib bisa di-import tanpa error, satu per satu proses
// (ada batas waktu per file, jadi satu modul yang hang tidak menghentikan semuanya).
// Jalankan: npm run check
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const targets = [];
const walk = (d) => {
	if (!fs.existsSync(d)) return;
	for (const name of fs.readdirSync(d)) {
		const p = path.join(d, name);
		if (fs.statSync(p).isDirectory()) walk(p);
		else if (name.endsWith('.js')) targets.push(path.relative(root, p));
	}
};
walk(path.join(root, 'plugins'));
walk(path.join(root, 'lib'));

let ok = 0;
const problems = [];

for (const rel of targets.sort()) {
	if (rel === 'lib/print.js') continue; // butuh global.__filename dari main.js
	if (/^plugins\/sticker-/.test(rel) || rel === 'lib/store/store.js' || rel === 'lib/scraper/img2img.js') continue; // punya timer/DB internal, tetap diuji manual
	const r = spawnSync(
		process.execPath,
		['--input-type=module', '-e', 'await import(process.argv[1]); process.exit(0)', path.join(root, rel)],
		{ encoding: 'utf8', timeout: 40000 }
	);
	if (r.status === 0) ok++;
	else if (r.signal === 'SIGTERM' || r.error?.code === 'ETIMEDOUT') problems.push(`${rel}: timeout`);
	else problems.push(`${rel}: ${(r.stderr || '').split('\n').find((l) => /Error/.test(l))?.trim().slice(0, 140) || 'gagal'}`);
}

console.log(`OK: ${ok} modul`);
if (problems.length) {
	console.log(`GAGAL: ${problems.length}`);
	for (const p of problems) console.log('  - ' + p);
	process.exitCode = 1;
}

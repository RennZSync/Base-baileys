// Kumpulan helper kecil yang dipanggil plugin sebagai Func.*
// Sebelumnya tidak ada di base, padahal dipakai plugin (mis. Func.Styles).

const SMALL_CAPS = {
	a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ',
	m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x',
	y: 'ʏ', z: 'ᴢ',
};

const Func = {
	/** Ubah teks biasa jadi small caps, mis. "HALO" -> "ʜᴀʟᴏ" */
	Styles(text) {
		return String(text || '').replace(/[A-Za-z]/g, (c) => {
			const mapped = SMALL_CAPS[c.toLowerCase()];
			if (!mapped) return c;
			return c === c.toUpperCase() ? mapped.toUpperCase() : mapped;
		});
	},

	/** Format angka jadi 1.234.567 */
	formatNumber(n, locale = 'id-ID') {
		return Number(n || 0).toLocaleString(locale);
	},

	/** Acak array */
	randomArray(arr = []) {
		return arr[Math.floor(Math.random() * arr.length)];
	},

	/** Hentikan proses beberapa ms */
	sleep(ms) {
		return new Promise((r) => setTimeout(r, ms));
	},

	/** Waktu Indonesia, mis. 10 Januari 2026 */
	dateTimezone(ms, timeZone = 'Asia/Jakarta') {
		return new Date(ms).toLocaleDateString('id-ID', { timeZone, day: 'numeric', month: 'long', year: 'numeric' });
	},

	/** Jam Indonesia, mis. 14.05 */
	timeTimezone(ms, timeZone = 'Asia/Jakarta') {
		return new Date(ms).toLocaleTimeString('id-ID', { timeZone, hour: '2-digit', minute: '2-digit' });
	},
};

global.Func = Func;
export default Func;
export { Func };

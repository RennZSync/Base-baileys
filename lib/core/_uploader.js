// Pengunggah media generik dengan beberapa backend (ada fallback).
// Dipakai uploadImage.js dan uploadFile.js — sebelumnya dua file itu hilang,
// padahal lib/core/sticker.js mengimpornya.

import axios from 'axios';
import FormData from 'form-data';

const UP = [
	{
		name: 'tmpfiles',
		async run(buf, filename, mime) {
			const fd = new FormData();
			fd.append('file', buf, { filename, contentType: mime });
			const { data } = await axios.post('https://tmpfiles.org/api/v1/upload', fd, {
				headers: fd.getHeaders(),
				maxBodyLength: Infinity,
				timeout: 30000,
			});
			const url = data?.data?.url;
			if (!url) throw new Error('tmpfiles: balasan kosong');
			return url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
		},
	},
	{
		name: 'uguu',
		async run(buf, filename, mime) {
			const fd = new FormData();
			fd.append('files[]', buf, { filename, contentType: mime });
			const { data } = await axios.post('https://uguu.se/upload?output=text', fd, {
				headers: fd.getHeaders(),
				maxBodyLength: Infinity,
				timeout: 30000,
			});
			const url = String(data || '').trim();
			if (!/^https?:\/\//.test(url)) throw new Error('uguu: bukan url');
			return url;
		},
	},
	{
		name: 'catbox',
		async run(buf, filename, mime) {
			const fd = new FormData();
			fd.append('reqtype', 'fileupload');
			fd.append('fileToUpload', buf, { filename, contentType: mime });
			const { data } = await axios.post('https://catbox.moe/user/api.php', fd, {
				headers: fd.getHeaders(),
				maxBodyLength: Infinity,
				timeout: 30000,
			});
			const url = String(data || '').trim();
			if (!/^https?:\/\//.test(url)) throw new Error('catbox: bukan url');
			return url;
		},
	},
];

export async function uploadAny(buf, { fallbackExt = 'bin', mime = 'application/octet-stream', filename } = {}) {
	if (!Buffer.isBuffer(buf)) buf = Buffer.from(buf || '');
	const name = filename || `file_${Date.now()}.${fallbackExt}`;
	let lastErr;
	for (const up of UP) {
		try {
			return await up.run(buf, name, mime);
		} catch (e) {
			lastErr = e;
		}
	}
	throw new Error(`Semua uploader gagal: ${lastErr?.message || 'tidak diketahui'}`);
}

export default uploadAny;

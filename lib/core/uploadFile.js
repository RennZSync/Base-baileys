import { fileTypeFromBuffer } from 'file-type';
import { uploadAny } from './_uploader.js';

/** Unggah buffer file apa pun, kembalikan URL publik. */
export default async function uploadFile(buf) {
	let ext = 'bin';
	let mime = 'application/octet-stream';
	try {
		const t = await fileTypeFromBuffer(buf);
		if (t?.ext) {
			ext = t.ext;
			mime = t.mime;
		}
	} catch {}
	return uploadAny(buf, { fallbackExt: ext, mime, filename: `file_${Date.now()}.${ext}` });
}

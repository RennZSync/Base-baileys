import { fileTypeFromBuffer } from 'file-type';
import { uploadAny } from './_uploader.js';

/** Unggah buffer gambar, kembalikan URL publik. */
export default async function uploadImage(buf) {
	let ext = 'jpg';
	let mime = 'image/jpeg';
	try {
		const t = await fileTypeFromBuffer(buf);
		if (t?.ext) {
			ext = t.ext;
			mime = t.mime;
		}
	} catch {}
	return uploadAny(buf, { fallbackExt: ext, mime, filename: `img_${Date.now()}.${ext}` });
}

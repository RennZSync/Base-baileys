import axios from "axios";
import CryptoJS from "crypto-js";
import { CookieJar } from "tough-cookie";
import { wrapper } from "axios-cookiejar-support";

/**
 * Pencarian + unduh YouTube.
 * Diambil dari lib/scraper/play.js di repo plugins.
 * File ini menyediakan searchYoutube() dan getYoutubeDirectUrl() yang dipakai
 * pluginns/search/ytplay.js — dulu diimpor dari lib/scraper/youtube.js yang
 * tidak pernah ada, jadi sekarang fungsi itu tinggal di sini.
 */

class YouTubeSearch {
  constructor() {
    this.client = wrapper(axios.create({ jar: new CookieJar() }));
  }

  async search(query) {
    const { data: html } = await this.client.get("https://www.youtube.com/results", {
      headers: {
        accept: "*/*",
        "accept-language": "en-US,en;q=0.9",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      params: { search_query: query },
    });

    const match =
      html?.match(/var ytInitialData = (\{[\s\S]*?\});/) ||
      html?.match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*var/);
    if (!match) throw new Error("Gagal parse YouTube data");
    return this._parseResults(JSON.parse(match[1]));
  }

  _parseResults(json) {
    const contents =
      json.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents;
    if (!contents) return [];
    return contents
      .filter((c) => c.videoRenderer)
      .map((c) => {
        const d = c.videoRenderer;
        return {
          id: d.videoId,
          url: `https://www.youtube.com/watch?v=${d.videoId}`,
          title: d.title?.runs?.[0]?.text || "",
          author: d.ownerText?.runs?.[0]?.text || "",
          views: d.viewCountText?.simpleText || "",
          duration: d.lengthText?.accessibility?.accessibilityData?.label || "",
          thumbnail: d.thumbnail?.thumbnails?.pop()?.url || "",
          published: d.publishedTimeText?.simpleText || "",
        };
      });
  }
}

class SavetubeDownloader {
  constructor() {
    this.cryptoKey = "C5D58EF67A7584E4A29F6C35BBC4EB12";
  }

  async _getCdn() {
    const { data } = await axios.get("https://media.savetube.vip/api/random-cdn");
    return data.cdn;
  }

  _decrypt(base64) {
    const raw = Buffer.from(base64, "base64");
    const iv = raw.slice(0, 16);
    const encrypted = raw.slice(16);
    const key = CryptoJS.enc.Hex.parse(this.cryptoKey);
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: CryptoJS.lib.WordArray.create(encrypted) },
      key,
      { iv: CryptoJS.lib.WordArray.create(iv), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
    );
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  }

  async download(videoUrl, quality = "128") {
    const cdn = await this._getCdn();
    const { data } = await axios.post(`https://${cdn}/v2/info`, { url: videoUrl });
    if (!data.status) throw new Error(data.message || "Gagal ambil info video");

    const info = this._decrypt(data.data);
    const { data: dl } = await axios.post(`https://${cdn}/download`, {
      downloadType: "audio",
      quality,
      key: info.key,
    });

    return {
      title: info.title,
      thumbnail: info.thumbnail,
      duration: info.durationLabel,
      downloadUrl: dl.data?.downloadUrl || "",
      format: "mp3",
    };
  }
}

class Ytmp3IngDownloader {
  async download(videoUrl) {
    const res = await axios.get("https://ytmp3.ing/");
    const cookie = res.headers["set-cookie"]?.join("; ") || "";
    const csrf = res.data.match(/value="([^"]+)"/)?.[1];
    if (!csrf) throw new Error("Gagal dapat CSRF token ytmp3.ing");

    const boundary = "----WebKitFormBoundaryAzbry";
    const body = `${boundary}\r\nContent-Disposition: form-data; name="url"\r\n\r\n${videoUrl}\r\n${boundary}--\r\n`;

    const response = await axios.post("https://ytmp3.ing/audio", body, {
      headers: {
        "content-type": `multipart/form-data; boundary=${boundary}`,
        "x-csrftoken": csrf,
        cookie,
      },
    });

    const encryptedUrl = response.data.url;
    const downloadUrl = Buffer.from(encryptedUrl, "base64").toString("utf-8");

    return {
      title: response.data.filename || "Unknown",
      downloadUrl,
      format: "mp3",
    };
  }
}

const YT_URL_RE = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?[^\s]*v=|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i;

function videoFromUrl(url) {
  const id = String(url).match(YT_URL_RE)?.[1];
  if (!id) return null;
  return { id, url: `https://www.youtube.com/watch?v=${id}`, title: "", author: "", views: "", duration: "", thumbnail: "", published: "" };
}

/** Cari video YouTube, kembalikan URL video pertama. */
export async function searchYoutube(query) {
  const direct = videoFromUrl(String(query).trim());
  if (direct) return direct.url;

  const searcher = new YouTubeSearch();
  const results = await searcher.search(query);
  if (!results.length) throw new Error("Tidak ada hasil pencarian");
  return results[0].url;
}

/** Unduh audio, kembalikan { title, thumbnail, duration, downloadUrl, format }. */
export async function ytmp3(query, { quality = "128" } = {}) {
  let video = videoFromUrl(String(query).trim());
  if (!video) {
    const searcher = new YouTubeSearch();
    const results = await searcher.search(query);
    if (!results.length) throw new Error("Tidak ada hasil pencarian");
    video = results[0];
  }
  const videoUrl = video.url;

  const backends = [
    { name: "savetube", fn: () => new SavetubeDownloader().download(videoUrl, quality) },
    { name: "ytmp3ing", fn: () => new Ytmp3IngDownloader().download(videoUrl) },
  ];

  let lastError;
  for (const backend of backends) {
    try {
      const result = await backend.fn();
      return { status: true, backend: backend.name, video, download: result };
    } catch (err) {
      lastError = err;
      console.error(`[FALLBACK] ${backend.name} gagal: ${err.message}`);
    }
  }

  throw new Error(`Semua backend gagal. Error terakhir: ${lastError?.message}`);
}

/**
 * Di plugin ytplay.js, fungsi ini dipanggil getYoutubeDirectUrl(url, '360').
 * ytmp3() tidak menerima kualitas video, hanya audio. Jadi:
 *   - query berupa URL  -> cari lewat pencarian bila perlu, lalu ytmp3()
 *   - kembalikan bentuk { url, thumb, title } yang ditunggu plugin
 */
export async function getYoutubeDirectUrl(youtubeUrl, quality = "360") {
  const result = await ytmp3(String(youtubeUrl), { quality });
  return {
    url: result.download?.downloadUrl || "",
    thumb: result.download?.thumbnail || result.video?.thumbnail || "",
    title: result.download?.title || result.video?.title || "",
    duration: result.download?.duration || result.video?.duration || "",
    backend: result.backend,
    video: result.video,
  };
}

export default ytmp3;

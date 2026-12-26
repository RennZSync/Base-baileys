import os from 'os'
import fs from 'fs'

let handler = async (m) => {
  const start = Date.now()
  await m.react('🍌')
  const totalMem = os.totalmem()
  const freeMem = os.freemem()
  const usedMem = totalMem - freeMem
  const memPercent = ((usedMem / totalMem) * 100).toFixed(1)
  const usage = process.memoryUsage()
  let tmpFiles = 0
  try {
    tmpFiles = fs.readdirSync(os.tmpdir()).length
  } catch {}
  let cap = `\`Server Information\`
* Running On : ${process.env.USER === 'root' ? 'VPS' : 'HOSTING ( PANEL )'}
* Home Dir : ${os.homedir()}
* Tmp Dir : ${os.tmpdir()} *( ${tmpFiles} Files )*
* Hostname : ${os.hostname()}
* Platform : ${os.platform()} ${os.arch()}
* Node Version : ${process.version}
* Cwd : ${process.cwd()}
* PID : ${process.pid}

\`Management Server\`
* Bot Speed : ${Date.now() - start} ms
* Uptime Bot : ${toTime(process.uptime() * 1000)}
* Uptime Server : ${toTime(os.uptime() * 1000)}
* Memory : ${formatSize(usedMem)} / ${formatSize(totalMem)} (${memPercent}%)
* RSS : ${formatSize(usage.rss)}
* Heap Used : ${formatSize(usage.heapUsed)} / ${formatSize(usage.heapTotal)}
* External : ${formatSize(usage.external)}
* CPU : ${os.cpus()[0]?.model || '-'}
* CPU Cores : ${os.cpus().length}
* Load Average : ${os.loadavg().map(n => n.toFixed(2)).join(' / ')}
* Release : ${os.release()}
* Type : ${os.type()}`
  m.reply(cap)
}

handler.help = ['ping', 'speed', 'os', 'rss']
handler.tags = ['info']
handler.command = /^(ping|speed|os|rss)$/i

export default handler

function toTime(ms) {
  let d = Math.floor(ms / 86400000)
  let h = Math.floor((ms % 86400000) / 3600000)
  let m = Math.floor((ms % 3600000) / 60000)
  let s = Math.floor((ms % 60000) / 1000)
  return ((d ? `${d}d ` : '') + (h ? `${h}h ` : '') + (m ? `${m}m ` : '') + (s ? `${s}s` : '')) || '0s'
}

function formatSize(size) {
  const multiplier = Math.pow(10, 1)
  return Math.round((size / (1024 * 1024)) * multiplier) / multiplier + 'MiB'
}

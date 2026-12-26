const pantun = [
  'Pergi ke pasar membeli pepaya,\nPulangnya mampir membeli jamu.\nKalau kamu lagi bahagia,\nJangan lupa traktir aku.',
  'Anak ayam turun sepuluh,\nMati satu tinggal sembilan.\nKalau hidup terasa penuh,\nIstirahat dulu, jangan dipaksakan.',
  'Beli sate di pinggir jalan,\nMakannya sambil minum es teh.\nJangan cuma jadi beban pikiran,\nSesekali santai, boleh.',
  'Ke kebun memetik mangga,\nMangganya jatuh ke tanah.\nKalau rindu jangan ditahan lama,\nSapa saja, jangan gengsi parah.',
  'Naik sepeda ke kota tua,\nSinggah sebentar membeli roti.\nSenyummu itu sederhana,\nTapi bikin hari jadi berarti.'
]
const pick = arr => arr[Math.floor(Math.random() * arr.length)]

let handler = async m => m.reply(pick(pantun))

handler.help = ['pantun']
handler.tags = ['quotes']
handler.command = /^pantun$/i
handler.limit = true

export default handler

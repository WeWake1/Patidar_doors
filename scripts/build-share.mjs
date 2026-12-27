/* The picture a shared link shows (WhatsApp, mostly): the front page's door beside the logo.  npm run share:build */
import sharp from 'sharp'

const door = await sharp('public/images/hero/home-desk.webp').extract({ left: 0, top: 150, width: 1771, height: 930 }).resize(1200, 630).toBuffer()
const logo = await sharp('public/images/logo/patidar-logo-1200.png').resize({ width: 500 }).toBuffer()
const info = await sharp(door).composite([{ input: logo, left: 96, top: 205 }]).jpeg({ quality: 84, mozjpeg: true }).toFile('public/images/share.jpg')
console.log(`share.jpg ${info.width}x${info.height}, ${Math.round(info.size / 1024)} kB`)

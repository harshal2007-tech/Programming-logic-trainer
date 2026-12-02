'use strict';
/**
 * Generate and decode-test the delivery QR codes.
 * Usage: node scripts/make_qr.js <app-url> [apk-url]
 */
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');

const appUrl = process.argv[2];
const apkUrl = process.argv[3];
if (!appUrl || !/^https?:\/\//.test(appUrl)) {
  console.error('Usage: node scripts/make_qr.js <https-app-url> [https-apk-url]');
  process.exit(1);
}
if (apkUrl && !/^https?:\/\//.test(apkUrl)) {
  console.error('APK URL must be http(s).');
  process.exit(1);
}

const outDir = path.join(__dirname, '..', 'dist', 'qr');
fs.mkdirSync(outDir, { recursive: true });

function decode(file) {
  const png = PNG.sync.read(fs.readFileSync(file));
  const pixels = new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.byteLength);
  const result = jsQR(pixels, png.width, png.height);
  return result?.data || null;
}

async function make(name, url) {
  const pngPath = path.join(outDir, `${name}.png`);
  const svgPath = path.join(outDir, `${name}.svg`);
  await QRCode.toFile(pngPath, url, {
    type: 'png', width: 1024, margin: 4, errorCorrectionLevel: 'H',
    color: { dark: '#0b1220', light: '#ffffff' },
  });
  await QRCode.toFile(svgPath, url, {
    type: 'svg', width: 1024, margin: 4, errorCorrectionLevel: 'H',
    color: { dark: '#0b1220', light: '#ffffff' },
  });
  const decoded = decode(pngPath);
  if (decoded !== url) throw new Error(`${name}: QR decode mismatch (${decoded || 'unreadable'})`);
  return { name, url, png: pngPath, svg: svgPath, decoded };
}

(async () => {
  const results = [await make('app-url', appUrl)];
  if (apkUrl) results.push(await make('apk-download', apkUrl));
  console.log(JSON.stringify({ ok: true, outputDir: outDir, codes: results }, null, 2));
})().catch((err) => { console.error(err.stack || err.message); process.exit(1); });

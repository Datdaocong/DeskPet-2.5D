import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('src-tauri/icons');
fs.mkdirSync(outDir, { recursive: true });

// 16x16 pixel-art ByteBot icon
const SPRITE = [
  '.......CC.......',
  '.......CC.......',
  '......SSSS......',
  '....SSSSSSSS....',
  '...SSDDDDDDSS...',
  '...SDDDDDDDDS...',
  '..BSDCCCCCCDSB..',
  '..BSDCWWWWCDSB..',
  '..BSDCCCCCCDSB..',
  '..BSDCCWWCCDSB..',
  '...SDDDDDDDDS...',
  '...SSSSSSSSSS...',
  '....SSBBBBSS....',
  '....SS....SS....',
  '...BBB....BBB...',
  '................',
];

const COLORS = {
  '.': [0, 0, 0, 0],
  'S': [203, 213, 225, 255], // Silver body
  'B': [71, 85, 105, 255],   // Dark slate bevel
  'D': [15, 23, 42, 255],    // Screen dark
  'C': [34, 211, 238, 255],  // Cyan LED
  'W': [224, 242, 254, 255], // Bright cyan/white
};

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makePng(size) {
  const scale = size / 16;
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter type 0
    const sy = Math.floor(y / scale);
    const row = SPRITE[sy];
    for (let x = 0; x < size; x++) {
      const sx = Math.floor(x / scale);
      const rgba = COLORS[row[sx]] ?? [0, 0, 0, 0];
      const idx = rowStart + 1 + x * 4;
      raw[idx] = rgba[0];
      raw[idx + 1] = rgba[1];
      raw[idx + 2] = rgba[2];
      raw[idx + 3] = rgba[3];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function makeIcoFromPng(pngBuf, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(1, 4); // image count

  const entry = Buffer.alloc(16);
  entry[0] = size >= 256 ? 0 : size;
  entry[1] = size >= 256 ? 0 : size;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12); // offset

  return Buffer.concat([header, entry, pngBuf]);
}

const png32 = makePng(32);
const png128 = makePng(128);
const ico = makeIcoFromPng(png32, 32);

fs.writeFileSync(path.join(outDir, '32x32.png'), png32);
fs.writeFileSync(path.join(outDir, '128x128.png'), png128);
fs.writeFileSync(path.join(outDir, 'icon.png'), png128);
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);

console.log('Generated icons in src-tauri/icons/');

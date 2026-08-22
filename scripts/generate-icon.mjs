import fs from 'fs';
import path from 'path';
function createBmpData(size, r, g, b) {
  const headerSize = 40;
  const rowSize = Math.ceil((size * 3) / 4) * 4;
  const pixelDataSize = rowSize * size;
  const maskRow = Math.ceil(size / 8 / 4) * 4;
  const maskSize = maskRow * size;
  const buf = Buffer.alloc(headerSize + pixelDataSize + maskSize);
  buf.writeUInt32LE(40, 0); buf.writeInt32LE(size, 4); buf.writeInt32LE(size, 8);
  buf.writeUInt16LE(1, 12); buf.writeUInt16LE(24, 14);
  buf.writeUInt32LE(pixelDataSize + maskSize, 20);
  let off = headerSize;
  for (let y = size - 1; y >= 0; y--) {
    for (let x = 0; x < size; x++) { buf[off++] = b; buf[off++] = g; buf[off++] = r; }
    while (off % 4 !== 0) buf[off++] = 0;
  }
  return buf;
}
function createIco(sizes) {
  const headerSize = 6 + sizes.length * 16;
  const buffers = sizes.map(s => createBmpData(s.s, s.r, s.g, s.b));
  const totalSize = headerSize + buffers.reduce((a,b)=>a+b.length,0);
  const ico = Buffer.alloc(totalSize);
  ico.writeUInt16LE(0,0); ico.writeUInt16LE(1,2); ico.writeUInt16LE(sizes.length,4);
  let offset = headerSize;
  for (let i = 0; i < sizes.length; i++) {
    const e = 6+i*16;
    ico[e] = sizes[i].s===256?0:sizes[i].s; ico[e+1]=sizes[i].s===256?0:sizes[i].s;
    ico[e+2]=0; ico[e+3]=0;
    ico.writeUInt16LE(1,e+4); ico.writeUInt16LE(24,e+6);
    ico.writeUInt32LE(buffers[i].length,e+8); ico.writeUInt32LE(offset,e+12);
    offset += buffers[i].length;
  }
  for (let i=0;i<buffers.length;i++) buffers[i].copy(ico, headerSize + buffers.slice(0,i).reduce((a,b)=>a+b.length,0));
  return ico;
}
const dir = path.join(import.meta.dirname, '..', 'build');
fs.mkdirSync(dir, { recursive: true });
const icoBuf = createIco([
  { s:16,r:103,g:80,b:164 },{ s:32,r:103,g:80,b:164 },
  { s:48,r:103,g:80,b:164 },{ s:256,r:103,g:80,b:164 },
]);
fs.writeFileSync(path.join(dir, 'icon.ico'), icoBuf);
console.log('Icon written:', path.join(dir,'icon.ico'), icoBuf.length, 'bytes');
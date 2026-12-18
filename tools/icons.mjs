// Draw the stopwatch on an opaque black tile, with a mint hand.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const u = (x+.5)/n - .5, v = (y+.5)/n - .565;
    const r = Math.hypot(u,v);
    const ring = r > .255 && r < .32;
    const crown = (Math.abs(u)<.09 && v>-.445 && v<-.385) ||
      (Math.abs(u)<.03 && v>-.42 && v<-.30);
    const hand = r < .055 || (r < .21 && u-v > 0 && Math.abs(u+.66*v) < .036);
    data.writeUIntBE(hand ? 0x65ebac : ring || crown ? 0xf7f8f6 : 0, y*(n*3+1)+1+x*3, 3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}

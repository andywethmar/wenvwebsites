// minder driehoeken met behoud van vorm, naden en randen. Invoer: map met <naam>.json + .bin; uitvoer: <naam>.out.json
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
import fs from 'fs';
await S.ready; await E.ready;
const J = JSON.parse(fs.readFileSync(process.argv[2] + '.json')), B = fs.readFileSync(process.argv[2] + '.bin'), out = [];
const arr = (T, o, n) => new T(B.buffer.slice(B.byteOffset + o, B.byteOffset + o + n * 4));
for (const m of J) { const pos = arr(Float32Array, m.pos, m.nv * 3), att = arr(Float32Array, m.att, m.nv * m.na), lock = new Uint8Array(arr(Uint32Array, m.lock, m.nv)); let idx = arr(Uint32Array, m.idx, m.ni); const lods = [];
  for (const t of m.targets) { const n = Math.min(idx.length, Math.round(t * 3) ); let r = idx; if (n < idx.length) r = S.simplifyWithAttributes(idx, pos, 3, att, m.na, m.w, lock, n, m.err ?? 1, m.flags ?? ['LockBorder'])[0]; lods.push(Array.from(r)); if (m.chain) idx = r; }
  out.push({ n: m.naam, lods }); }
fs.writeFileSync(process.argv[2] + '.out.json', JSON.stringify(out));

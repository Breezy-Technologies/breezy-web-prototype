// Ground slope of Pedro's Silver Lake lots, from the open AWS Terrain Tiles (USGS 3DEP in LA,
// zoom 15, ~4 m cells): lib/data/sl-slope.json = { apn: [average %, steepest %] }.
// Run: node scripts/build-lot-slopes.mjs (needs python3 with Pillow to read the PNGs).
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const Z = 15, N = 2 ** Z, S = 256;
const lots = JSON.parse(readFileSync("lib/data/silverlake.json", "utf8"));
const X = lng => ((lng + 180) / 360) * N * S;
const Y = lat => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * N * S;
const need = new Set();
for (const l of lots) for (const [x, y] of l.ring) for (const d of [-3, 3]) for (const e of [-3, 3]) need.add(`${Math.floor((X(x) + d) / S)}/${Math.floor((Y(y) + e) / S)}`);
const dir = mkdtempSync(join(tmpdir(), "dem-")), raw = new Map();
for (const k of need) {
  const png = join(dir, k.replace("/", "_") + ".png");
  execFileSync("curl", ["-sSf", "-m", "40", "-o", png, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${k}.png`]);
  raw.set(k, execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert('RGB').tobytes())", png], { maxBuffer: 1e7 }));
}
const h = (px, py) => { const b = raw.get(`${Math.floor(px / S)}/${Math.floor(py / S)}`); if (!b) return NaN; const i = ((py % S) * S + (px % S)) * 3; return b[i] * 256 + b[i + 1] + b[i + 2] / 256 - 32768; };
const inside = (p, r) => { let o = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if (b > p[1] !== d > p[1] && p[0] < ((c - a) * (p[1] - b)) / (d - b) + a) o = !o; } return o; };
const out = {};
for (const l of lots) {
  const r = l.ring.map(([x, y]) => [X(x), Y(y)]), xs = r.map(p => p[0]), ys = r.map(p => p[1]);
  const m = ((2 * Math.PI * 6378137) / (N * S)) * Math.cos((l.c[1] * Math.PI) / 180), v = [];
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    if (!inside([x + 0.5, y + 0.5], r)) continue;
    const s = Math.hypot(h(x + 1, y) - h(x - 1, y), h(x, y + 1) - h(x, y - 1)) / (2 * m);
    if (Number.isFinite(s)) v.push(s * 100);
  }
  if (v.length) out[l.apn] = [Math.round(v.reduce((a, b) => a + b, 0) / v.length), Math.round(Math.max(...v))];
}
writeFileSync("lib/data/sl-slope.json", JSON.stringify(out));
const a = Object.values(out).map(v => v[0]).sort((p, q) => p - q);
console.log(need.size, "tiles", a.length, "lots; average slope quantiles", [0.1, 0.25, 0.5, 0.75, 0.9, 1].map(q => a[Math.min(a.length - 1, Math.floor(q * a.length))]), "15%+:", a.filter(v => v >= 15).length);

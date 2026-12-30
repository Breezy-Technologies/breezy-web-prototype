// @ts-nocheck
/* eslint-disable */
// Pedro's Underbuilt v2 report (pd-bittencourt/underbuilt-roi, branch underbuilt-report),
// recovered from his deployed preview on 30 Dec because the repo isn't readable from here:
// the logic is his, the short names are the bundler's. Replace with his source once it is.
// The model: 31 sample records, the record generator and the page state (renderVals).
var e = [15, 30, 45, 60, 75], // 15% steps (Ann, 24 Dec)
  t = [`#3a8f99`, `#27ad4f`, `#8ccf3e`, `#e3d23a`, `#eba23b`, `#d8473c`],
  n = (t, n = e) => {
    let r = n.findIndex((e) => t < e);
    return r < 0 ? n.length : r;
  },
  r = 0.5,
  i = (e) => Math.min(10, Math.max(1, Math.round(e / r) * r)),
  a = (e) => [1, 3, 5].map((t) => parseInt(e.slice(t, t + 2), 16)),
  o = (e) => `#` + e.map((e) => Math.round(e).toString(16).padStart(2, `0`)).join(``);
function s(e) {
  let n = t.map(a);
  return Array.from({ length: e }, (t, r) => {
    let i = e === 1 ? 0 : (r / (e - 1)) * (n.length - 1),
      a = Math.floor(i),
      s = Math.min(n.length - 1, a + 1),
      c = i - a;
    return o(n[a].map((e, t) => e + (n[s][t] - e) * c));
  });
}
var c = { id: `la`, stops: e, colors: t },
  l = s(11);
function u(e) {
  if (e == null || e === `la` || !Number.isFinite(e)) return c;
  let t = i(e);
  return { id: t, stops: Array.from({ length: 10 }, (e, n) => +((n + 1) * t).toFixed(1)), colors: l };
}
function d(e, t, n, r) {
  let i = new Float32Array(t * n),
    a = (r, i) => e[Math.min(n - 1, Math.max(0, i)) * t + Math.min(t - 1, Math.max(0, r))];
  for (let e = 0; e < n; e++)
    for (let n = 0; n < t; n++) {
      let o = a(n - 1, e - 1),
        s = a(n, e - 1),
        c = a(n + 1, e - 1),
        l = a(n - 1, e),
        u = a(n + 1, e),
        d = a(n - 1, e + 1),
        f = a(n, e + 1),
        p = a(n + 1, e + 1),
        m = (c + 2 * u + p - (o + 2 * l + d)) / (8 * r),
        h = (d + 2 * f + p - (o + 2 * s + c)) / (8 * r),
        g = 100 * Math.hypot(m, h);
      i[e * t + n] = Number.isFinite(g) ? g : 0;
    }
  return i;
}
function f(e) {
  let t = new DataView(e),
    n = t.getUint16(0) === 18761,
    r = (e) => t.getUint16(e, n),
    i = (e) => t.getUint32(e, n),
    a = i(4),
    o = r(a),
    s = new Map();
  for (let e = 0; e < o; e++) {
    let t = a + 2 + e * 12,
      n = r(t),
      o = r(t + 2),
      c = i(t + 4),
      l = c * (o === 3 ? 2 : 4) <= 4 ? t + 8 : i(t + 8);
    s.set(
      n,
      Array.from({ length: c }, (e, t) => (o === 3 ? r(l + t * 2) : i(l + t * 4))),
    );
  }
  let c = (e) => s.get(e)?.[0],
    l = c(256),
    u = c(257);
  if ((c(259) ?? 1) !== 1 || c(258) !== 32) throw Error(`TIFF: only uncompressed float32`);
  let d = new Float32Array(l * u),
    f = (e) => t.getFloat32(e, n);
  if (s.has(324)) {
    let e = c(322),
      t = c(323),
      n = Math.ceil(l / e);
    s.get(324).forEach((r, i) => {
      let a = (i % n) * e,
        o = Math.floor(i / n) * t;
      for (let n = 0; n < t && o + n < u; n++) for (let t = 0; t < e && a + t < l; t++) d[(o + n) * l + a + t] = f(r + (n * e + t) * 4);
    });
  } else {
    let e = 0;
    for (let [t, n] of s.get(273).entries()) {
      let r = s.get(279)[t] / 4;
      for (let t = 0; t < r && e < d.length; t++) d[e++] = f(n + t * 4);
    }
  }
  for (let e = 0; e < d.length; e++) d[e] > -1e3 || (d[e] = NaN);
  return { width: l, height: u, data: d };
}
var p = new Map(),
  m = new Map();
function h(e, t, n = c, r = 260) {
  let i = e.map((e) => e.toFixed(5)).join(`,`) + `@` + r;
  p.has(i) ||
    p.set(
      i,
      x(e, r)
        .catch(() => D(e, t, r))
        .then(({ elev: e, w: t, h: n, m: r, coordinates: i, source: a }) => ({ slope: d(e, t, n, r), w: t, h: n, coordinates: i, source: a }))
        .catch(() => null),
    );
  let a = i + `#` + n.id;
  return (
    m.has(a) ||
      m.set(
        a,
        p.get(i).then((e) => (e ? O(e, n) : null)),
      ),
    m.get(a)
  );
}
var g = 6378137,
  _ = ([e, t]) => [(e * Math.PI * g) / 180, g * Math.log(Math.tan(Math.PI / 4 + (t * Math.PI) / 360))],
  v = ([e, t]) => [(e / g) * (180 / Math.PI), (2 * Math.atan(Math.exp(t / g)) - Math.PI / 2) * (180 / Math.PI)],
  y = `https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage`,
  b = 1;
async function x(e, t) {
  let n = Math.cos((e[1] * Math.PI) / 180),
    r = t / n,
    i = b / n,
    [a, o] = _(e),
    s = Math.round((2 * r) / i),
    [c, l, u, d] = [a - r, o - r, a + r, o + r],
    p = new URLSearchParams({
      bbox: [c, l, u, d].join(`,`),
      bboxSR: `3857`,
      imageSR: `3857`,
      size: `${s},${s}`,
      format: `tiff`,
      pixelType: `F32`,
      interpolation: `RSP_NearestNeighbor`,
      f: `image`,
    }),
    m = await fetch(`${y}?${p}`);
  if (!m.ok || !(m.headers.get(`content-type`) || ``).includes(`tiff`)) throw Error(`USGS ${m.status}`);
  let { width: h, height: g, data: x } = f(await m.arrayBuffer());
  if (x.every((e) => Number.isNaN(e))) throw Error(`USGS: no cover`);
  return { elev: x, w: h, h: g, m: b, source: `USGS 3DEP, ${b} m`, coordinates: [v([c, d]), v([u, d]), v([u, l]), v([c, l])] };
}
var S = 512,
  C = (e, t) => ((e + 180) / 360) * 2 ** t,
  w = (e, t) => {
    let n = (e * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2) * 2 ** t;
  },
  T = (e, t) => (e / 2 ** t) * 360 - 180,
  E = (e, t) => {
    let n = Math.PI - (2 * Math.PI * e) / 2 ** t;
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };
async function D([e, t], n, r) {
  let i = Math.cos((t * Math.PI) / 180),
    a = r / (111320 * i),
    o = r / 110540,
    s = Math.floor(C(e - a, 15)),
    c = Math.floor(C(e + a, 15)),
    l = Math.floor(w(t + o, 15)),
    u = Math.floor(w(t - o, 15)),
    d = (c - s + 1) * S,
    f = (u - l + 1) * S,
    p = document.createElement(`canvas`);
  ((p.width = d), (p.height = f));
  let m = p.getContext(`2d`, { willReadFrequently: !0 }),
    h = [];
  for (let e = l; e <= u; e++)
    for (let t = s; t <= c; t++)
      h.push(
        (async () => {
          let r = await fetch(`https://api.mapbox.com/v4/mapbox.terrain-rgb/15/${t}/${e}@2x.pngraw?access_token=${n}`);
          if (!r.ok) throw Error(`DEM ${r.status}`);
          m.drawImage(await createImageBitmap(await r.blob()), (t - s) * S, (e - l) * S);
        })(),
      );
  await Promise.all(h);
  let g = m.getImageData(0, 0, d, f).data,
    _ = new Float32Array(d * f);
  for (let e = 0; e < d * f; e++) _[e] = -1e4 + (g[e * 4] * 65536 + g[e * 4 + 1] * 256 + g[e * 4 + 2]) * 0.1;
  let v = new Float32Array(d * f);
  for (let e = 0; e < f; e++)
    for (let t = 0; t < d; t++) {
      let n = 0,
        r = 0;
      for (let i = -2; i <= 2; i++)
        for (let a = -2; a <= 2; a++) {
          let o = t + a,
            s = e + i;
          o >= 0 && s >= 0 && o < d && s < f && ((n += _[s * d + o]), r++);
        }
      v[e * d + t] = n / r;
    }
  return {
    elev: v,
    w: d,
    h: f,
    m: (40075016.686 * i) / 2 ** 15 / S,
    source: `Mapbox terrain`,
    coordinates: [
      [T(s, 15), E(l, 15)],
      [T(c + 1, 15), E(l, 15)],
      [T(c + 1, 15), E(u + 1, 15)],
      [T(s, 15), E(u + 1, 15)],
    ],
  };
}
function O({ slope: e, w: t, h: r, coordinates: i, source: o }, s) {
  let c = s.colors.map(a),
    l = document.createElement(`canvas`);
  ((l.width = t), (l.height = r));
  let u = l.getContext(`2d`),
    d = u.createImageData(t, r);
  for (let i = 0; i < t * r; i++) {
    let [t, r, a] = c[n(e[i], s.stops)];
    ((d.data[i * 4] = t), (d.data[i * 4 + 1] = r), (d.data[i * 4 + 2] = a), (d.data[i * 4 + 3] = 255));
  }
  return (u.putImageData(d, 0, 0), { url: l.toDataURL(`image/png`), coordinates: i, source: o });
}
var k = {
    "assets/home-5502-tuxedo.jpg": `/underbuilt/home-5502-tuxedo.jpg`,
    "assets/aerial-1120-canyon.jpg": `/underbuilt/aerial-1120-canyon.jpg`,
    "assets/aerial-1408-harbor.jpg": `/underbuilt/aerial-1408-harbor.jpg`,
    "assets/aerial-2215-maple.jpg": `/underbuilt/aerial-2215-maple.jpg`,
    "assets/aerial-41-linden.jpg": `/underbuilt/aerial-41-linden.jpg`,
    "assets/aerial-5120-cypress.jpg": `/underbuilt/aerial-5120-cypress.jpg`,
    "assets/concept-1408-harbor-6.jpg": `/underbuilt/concept-1408-harbor-6.jpg`,
    "assets/home-1120-canyon.jpg": `/underbuilt/home-1120-canyon.jpg`,
    "assets/home-1408-harbor.jpg": `/underbuilt/home-1408-harbor.jpg`,
    "assets/home-2215-maple.jpg": `/underbuilt/home-2215-maple.jpg`,
    "assets/home-27-linden.jpg": `/underbuilt/home-27-linden.jpg`,
    "assets/home-41-linden.jpg": `/underbuilt/home-41-linden.jpg`,
    "assets/home-418-wren.jpg": `/underbuilt/home-418-wren.jpg`,
    "assets/home-5120-cypress.jpg": `/underbuilt/home-5120-cypress.jpg`,
    "assets/render-2215-maple-addon.jpg": `/underbuilt/render-2215-maple-addon.jpg`,
    "assets/render-2215-maple-today.jpg": `/underbuilt/render-2215-maple-today.jpg`,
    "assets/render-41-linden-addon.jpg": `/underbuilt/render-41-linden-addon.jpg`,
    "assets/render-41-linden-today.jpg": `/underbuilt/render-41-linden-today.jpg`,
    "assets/section-1120-canyon.svg": `/underbuilt/section-1120-canyon.svg`,
    "assets/icons-v3/2-floors.svg": `/underbuilt/icons-v3/2-floors.svg`,
    "assets/icons-v3/basement.svg": `/underbuilt/icons-v3/basement.svg`,
    "assets/icons-v3/bath.svg": `/underbuilt/icons-v3/bath.svg`,
    "assets/icons-v3/bed.svg": `/underbuilt/icons-v3/bed.svg`,
    "assets/icons-v3/blueprint.svg": `/underbuilt/icons-v3/blueprint.svg`,
    "assets/icons-v3/building-site.svg": `/underbuilt/icons-v3/building-site.svg`,
    "assets/icons-v3/car.svg": `/underbuilt/icons-v3/car.svg`,
    "assets/icons-v3/condo.svg": `/underbuilt/icons-v3/condo.svg`,
    "assets/icons-v3/document.svg": `/underbuilt/icons-v3/document.svg`,
    "assets/icons-v3/draw-blueprint.svg": `/underbuilt/icons-v3/draw-blueprint.svg`,
    "assets/icons-v3/draw-sketch.svg": `/underbuilt/icons-v3/draw-sketch.svg`,
    "assets/icons-v3/floor-plan.svg": `/underbuilt/icons-v3/floor-plan.svg`,
    "assets/icons-v3/garage.svg": `/underbuilt/icons-v3/garage.svg`,
    "assets/icons-v3/guide.svg": `/underbuilt/icons-v3/guide.svg`,
    "assets/icons-v3/height.svg": `/underbuilt/icons-v3/height.svg`,
    "assets/icons-v3/home-multiple.svg": `/underbuilt/icons-v3/home-multiple.svg`,
    "assets/icons-v3/house-modern.svg": `/underbuilt/icons-v3/house-modern.svg`,
    "assets/icons-v3/house.svg": `/underbuilt/icons-v3/house.svg`,
    "assets/icons-v3/level.svg": `/underbuilt/icons-v3/level.svg`,
    "assets/icons-v3/lot-paves.svg": `/underbuilt/icons-v3/lot-paves.svg`,
    "assets/icons-v3/setbacks.svg": `/underbuilt/icons-v3/setbacks.svg`,
    "assets/icons-v3/stairs.svg": `/underbuilt/icons-v3/stairs.svg`,
    "assets/aerial-418-wren.jpg": `/underbuilt/aerial-418-wren.jpg`,
  },
  A = {
    "9963ff1920": `/underbuilt/inline/9963ff1920.jpg`,
    "1d0e19ec59": `/underbuilt/inline/1d0e19ec59.svg`,
    "5cb863f05b": `/underbuilt/inline/5cb863f05b.png`,
    "4837bcdeb7": `/underbuilt/inline/4837bcdeb7.png`,
    "4376ec7886": `/underbuilt/inline/4376ec7886.webp`,
    fb272ff374: `/underbuilt/inline/fb272ff374.png`,
    "621ad4d384": `/underbuilt/inline/621ad4d384.png`,
    "474413c8bc": `/underbuilt/inline/474413c8bc.webp`,
  },
  j = class {
    constructor(e) {
      ((this.props = e || {}), (this.state = {}), (this._listeners = new Set()));
    }
    setState(e, t) {
      let n = typeof e == `function` ? e(this.state, this.props) : e;
      if (n == null) return;
      let r = this.state;
      ((this.state = Object.assign({}, this.state, n)), this._listeners.forEach((e) => e(this.state, r)), t && queueMicrotask(t));
    }
    forceUpdate() {
      this._listeners.forEach((e) => e(this.state, this.state));
    }
    subscribe(e) {
      return (this._listeners.add(e), () => this._listeners.delete(e));
    }
  };
function M(e, t, n = 0) {
  let r = e.caps.find((e) => e.of === `floor`);
  return {
    lot: {
      widthFt: e.W,
      depthFt: e.D,
      type: e.lotType ?? `interior`,
      ...(e.pole == null ? {} : { pole: { lengthFt: e.pole, widthFt: e.poleW ?? 0 } }),
      ...(e.pad == null ? {} : { padDepthFt: e.pad }),
    },
    streets: { front: e.street, ...(e.street2 == null ? {} : { second: e.street2 }) },
    setbacks: { front: e.f, side: e.s, otherSide: e.ss ?? e.s, rear: e.r },
    maxHeightFt: e.maxH,
    maxHeightFlatFt: e.maxHFlat,
    existing: { widthFt: e.ex.wid, depthFt: e.ex.dep, footFt2: e.ex.foot, livingFt2: e.ex.living, stories: e.ex.st },
    maxBuildFt2: r ? r.max : null,
    ...(t ? { site: { ring: t.ring, frontEdge: n, footprint: t.bldg } } : {}),
  };
}
var N = (e) => ({ zone: e.zone, hLabel: e.hLabel, caps: e.caps, opts: e.opts, ...(e.combined == null ? {} : { combined: e.combined }) });
function P(e, t) {
  let { lot: n, setbacks: r } = e;
  return {
    W: n.widthFt,
    D: n.depthFt,
    f: r.front,
    s: r.side,
    ...(r.otherSide === r.side ? {} : { ss: r.otherSide }),
    r: r.rear,
    street: e.streets.front,
    ...(e.streets.second == null ? {} : { street2: e.streets.second }),
    ...(n.type === `interior` ? {} : { lotType: n.type }),
    ...(n.pole ? { pole: n.pole.lengthFt, poleW: n.pole.widthFt } : {}),
    ...(n.padDepthFt == null ? {} : { pad: n.padDepthFt }),
    maxH: e.maxHeightFt,
    maxHFlat: e.maxHeightFlatFt,
    ex: { wid: e.existing.widthFt, dep: e.existing.depthFt, foot: e.existing.footFt2, living: e.existing.livingFt2, st: e.existing.stories },
    ...t,
  };
}
var ee = (e) => Math.round(e).toLocaleString(`en-US`),
  te = (e) => (e >= 3 ? 30 : e >= 2.5 ? 25 : e >= 2 ? 20 : 10);
function ne(e, t) {
  let n = e.ss == null ? e.s : e.ss,
    r = (e.s + e.W - n) / 2,
    i = e.W - e.s - n,
    a = e.D - e.f - e.r,
    o = { x: e.f + 2, y: r - e.ex.wid / 2, dep: e.ex.dep, wid: e.ex.wid },
    s = e.opts[t] || {},
    c = { ex: o, bw: i, bd: a };
  if (t === `add`) {
    let t = e.f + a - (o.x + o.dep) - 2,
      n = Math.min(t, s.dep || s.foot / o.wid),
      l = Math.min(i - 2, s.foot / n);
    c.add = { x: o.x + o.dep, y: r - l / 2, dep: n, wid: l };
  }
  if (t === `adu`) {
    let t = s.foot / 24;
    c.adu = { x: e.D - e.r - t - 3, y: e.s + 3, dep: t, wid: 24 };
  }
  if (t === `reb`) {
    let t = Math.min(i - 4, Math.sqrt(s.foot * 1.3)),
      n = s.foot / t;
    (n > a - 4 && ((n = a - 4), (t = s.foot / n)), (c.reb = { x: e.f + 2, y: r - t / 2, dep: n, wid: t }));
  }
  return c;
}
var re = (e) => `data:image/svg+xml,` + encodeURIComponent(e),
  ie = `Inter, Helvetica, Arial, sans-serif`,
  ae = [
    [`Flat`, `#3a8f99`],
    [`Gentle`, `#27ad4f`],
    [`Moderate`, `#c3d33c`],
    [`Steep`, `#eba23b`],
    [`Very steep`, `#d8473c`],
  ];
function F(e, t) {
  let n = ne(e, t),
    r = Math.min(520 / e.D, 330 / e.W),
    i = (e) => 96 + e * r,
    a = (e) => 56 + e * r,
    o = `#1f1a17`,
    s = Math.ceil(i(e.D) + 70),
    c = Math.ceil(a(e.W) + 74),
    l = 2.5,
    u = e.pad || e.D,
    d = (e, t, n, r = ``) => `<text x="${e.toFixed(1)}" y="${t.toFixed(1)}" font-family="${ie}" ${r}>${n}</text>`,
    f = (t, n) => {
      let r =
          0.13 * Math.sin(t * 0.12 + n * 0.08) + 0.09 * Math.sin(t * 0.05 - n * 0.17) + 0.06 * Math.sin((t + n) * 0.23) + 0.03 * Math.sin(t * 0.41 - n * 0.33),
        i;
      return (
        (i =
          t < 0
            ? 0.05
            : t < u - 12
              ? 0.1 + Math.max(0, (t - (u - 34)) / 22) * 0.16
              : t < u + 8
                ? 0.26 + ((t - (u - 12)) / 20) * 0.46
                : 0.68 + 0.1 * Math.sin(n * 0.06)),
        (n < 0 || n > e.W) && (i = Math.min(i, 0.5)),
        Math.max(0, Math.min(1, i + r))
      );
    },
    p = (e) => (e < 0.22 ? 0 : e < 0.38 ? 1 : e < 0.54 ? 2 : e < 0.7 ? 3 : 4),
    m = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${c}"><defs><clipPath id="slc"><rect x="${i(-30)}" y="0" width="${s - i(-30)}" height="${a(e.W) + 20}"/></clipPath></defs><rect width="${s}" height="${c}" fill="#fbf9f6"/>`;
  m += `<g clip-path="url(#slc)"><rect x="${i(-30)}" y="0" width="${s}" height="${a(e.W) + 20}" fill="#4e6d73"/>`;
  for (let t = -30; t < e.D + 24; t += l)
    for (let n = -56 / r; n < e.W + 20 / r; n += l) {
      let e = p(f(t + l / 2, n + l / 2));
      m += `<rect x="${i(t).toFixed(1)}" y="${a(n).toFixed(1)}" width="${(l * r + 0.3).toFixed(1)}" height="${(l * r + 0.3).toFixed(1)}" fill="${ae[e][1]}" fill-opacity="${t < 0 ? 0.45 : 0.82}"/>`;
    }
  ((m += `</g>`),
    (m += d(
      i(-15),
      a(e.W / 2),
      e.street,
      `font-size="10.5" letter-spacing="1.5" fill="#f4f1ec" text-anchor="middle" transform="rotate(-90 ${i(-15)} ${a(e.W / 2)})"`,
    )));
  let h = (e) =>
    `<rect x="${i(e.x) + 4}" y="${a(e.y) + 5}" width="${e.dep * r}" height="${e.wid * r}" fill="rgba(20,16,14,.35)"/><rect x="${i(e.x)}" y="${a(e.y)}" width="${e.dep * r}" height="${e.wid * r}" fill="#ffffff" stroke="#d9d4cf" stroke-width=".6"/>`;
  (t === `reb` ? (m += h(n.reb)) : ((m += h(n.ex)), n.add && (m += h(n.add)), n.adu && (m += h(n.adu))),
    (m += `<rect x="${i(0)}" y="${a(0)}" width="${e.D * r}" height="${e.W * r}" fill="none" stroke="${o}" stroke-width="2.4"/>`),
    e.pad &&
      (m +=
        `<line x1="${i(e.pad)}" x2="${i(e.pad)}" y1="${a(0)}" y2="${a(e.W)}" stroke="#fbf9f6" stroke-width="1.4" stroke-dasharray="6 5"/>` +
        d(i(e.pad) - 6, a(0) + 16, `LEVEL PAD`, `font-size="9.5" font-weight="700" fill="#fbf9f6" text-anchor="end" letter-spacing=".8"`) +
        d(i(e.pad) + 6, a(0) + 16, `SLOPE`, `font-size="9.5" font-weight="700" fill="#fbf9f6" letter-spacing=".8"`)),
    (m += `<g transform="translate(${s - 24} 28)"><circle r="12" fill="#fbf9f6" stroke="${o}" stroke-width=".8"/><path d="M0 -10 L5 7 L0 3.5 L-5 7 Z" fill="${o}"/></g>`));
  let g = a(e.W) + 40,
    _ = (i(e.D) - i(0)) / ae.length;
  return (
    ae.forEach(([e, t], n) => {
      let r = i(0) + n * _;
      m += `<rect x="${r}" y="${g}" width="${_ - 4}" height="8" rx="2" fill="${t}"/>` + d(r, g + 22, e, `font-size="10.5" fill="#494341"`);
    }),
    (m += d(i(0), g - 8, `SLOPE, FLAT TO VERY STEEP`, `font-size="9.5" fill="#8a7f78" letter-spacing=".6"`)),
    m + `</svg>`
  );
}
var I = {
    ex: { top: `#f7f2ec`, a: `#ebe2d8`, b: `#d9cdc1`, ln: `#3a3533`, bar: `#cdbfb2` },
    adu: { top: `#e8f0f7`, a: `#d0deea`, b: `#b5c8d9`, ln: `#33475a`, bar: `#8fb0c8` },
    add: { top: `#e6f4ed`, a: `#cee7db`, b: `#b0d3c2`, ln: `#2c4a40`, bar: `#8ab7a1` },
    reb: { top: `#efe3da`, a: `#ddcbbe`, b: `#c6af9e`, ln: `#45352e`, bar: `#a88d7e` },
    nb: { top: `#f7f7f6`, a: `#efefee`, b: `#e6e6e5`, ln: `#d3d2d1`, bar: `#e6e6e5` },
  },
  oe = (e) =>
    String(e || ``)
      .toLowerCase()
      .replace(/\b[a-z]/g, (e) => e.toUpperCase()),
  se = (e) => e.map((e) => e[0].toFixed(1) + `,` + e[1].toFixed(1)).join(` `),
  L = (e, t, n, r, i, a) => ({ l: ((e / n) * 100).toFixed(2) + `%`, t: ((t / r) * 100).toFixed(2) + `%`, text: i, cls: `dlb ` + a }),
  ce = (e, t, n) =>
    `data:image/svg+xml;charset=utf-8,` + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ` + e + ` ` + t + `">` + n + `</svg>`);
function le(e) {
  e = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]);
  let t = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]),
    n = [],
    r = [];
  for (let r of e) {
    for (; n.length >= 2 && t(n[n.length - 2], n[n.length - 1], r) <= 0;) n.pop();
    n.push(r);
  }
  for (let n = e.length - 1; n >= 0; n--) {
    let i = e[n];
    for (; r.length >= 2 && t(r[r.length - 2], r[r.length - 1], i) <= 0;) r.pop();
    r.push(i);
  }
  return n.slice(0, -1).concat(r.slice(0, -1));
}
function R(e, t, n) {
  let r = ne(e, t),
    i = (e, t, r, i, a) => {
      let o = !!n || !!a,
        s = te(o ? Math.min(r, 2) : r) + 2;
      return { x0: e.x, x1: e.x + e.dep, y0: e.y, y1: e.y + e.wid, h: s, h0: s, roof: o ? `flat` : `hip`, kind: t, name: i };
    };
  if (t === `reb` && r.reb) return { reb: i(r.reb, `reb`, e.opts.reb.st, `New home`, e.opts.reb.flat) };
  let a = { house: i(r.ex, `ex`, e.ex.st, `Home`) };
  return (
    t === `add` && r.add && (a.add = i(r.add, `add`, e.opts.add.st, `Addition`, e.opts.add.flat)),
    t === `adu` && r.adu && (a.adu = i(r.adu, `adu`, 1, `ADU`)),
    a
  );
}
var z = (e) => Math.max(0, Math.min(1, e)),
  B = (e) => 1 - (1 - e) ** 3,
  ue = (e) => e * e * e,
  de = (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);
function fe(e, t, n, r, i) {
  let a = R(e, t, i),
    o = R(e, n, i),
    s = Object.keys(a),
    c = Object.keys(o),
    l = s.filter((e) => c.indexOf(e) < 0),
    u = c.filter((e) => s.indexOf(e) < 0),
    d = c.filter((e) => s.indexOf(e) >= 0),
    f = l.length && u.length,
    p = z(f ? r / 0.5 : r),
    m = z(f ? (r - 0.5) / 0.5 : r),
    h = d.map((e) => ({ ...o[e] })),
    g = n === `reb` || t === `reb`;
  return (
    l.forEach((e) => {
      let t = a[e];
      if (e === `add`) {
        h.push({ ...t, x1: t.x1 - (t.x1 - t.x0) * de(p), op: 1 - z((p - 0.85) / 0.15) });
        return;
      }
      if (g) {
        h.push({ ...t, h: t.h * (1 - ue(p)), y0: t.y0 - 1.5 * Math.sin(p * 30) * (1 - p), op: 1 - z((p - 0.7) / 0.3) });
        return;
      }
      h.push({ ...t, h: t.h * (1 - de(p)), op: 1 - z((p - 0.8) / 0.2) });
    }),
    u.forEach((e) => {
      let t = o[e];
      if (e === `add`) {
        h.push({ ...t, x1: t.x0 + (t.x1 - t.x0) * B(m), op: z(m / 0.12) });
        return;
      }
      h.push({ ...t, h: t.h * B(m), op: z(m / 0.12) });
    }),
    {
      vols: h,
      ghost: n === `reb` && t !== `reb` ? p >= 1 : t === `reb` && n !== `reb` ? m <= 0 : n === `reb`,
      dust: g && l.indexOf(`house`) >= 0 && p > 0 && p < 1 ? p : 0,
    }
  );
}
var pe = (e, t, n, r, i, a) =>
    Array.from({ length: a + 1 }, (o, s) => {
      let c = ((r + ((i - r) * s) / a) * Math.PI) / 180;
      return [e + n * Math.cos(c), t + n * Math.sin(c)];
    }),
  me = (e, t, n) =>
    [
      [0, 0],
      [e, 0],
      [e, t],
    ].concat(pe(n, t - n, n, 90, 180, 10)),
  he = (e, t, n, r, i, a) =>
    [
      [-n, -r],
      [-n, t + n + 2],
      [e + i, t + n + 2],
      [e + i, t + 2],
    ].concat(pe(-2 + a, t + 2 - a, a, 90, 180, 12), [[-2, -r]]),
  V = (e, t) => ({
    D: e.D,
    W: e.W,
    f: e.f,
    r: e.r,
    s: e.s,
    ss: e.ss == null ? e.s : e.ss,
    mh: (t && e.maxHFlat) || e.maxH || 35,
    BX0: e.f,
    BX1: e.D - e.r,
    BY0: e.s,
    BY1: e.W - (e.ss == null ? e.s : e.ss),
  }),
  ge = (e, t) => (e.x0 >= t.x1 - 0.01 || e.y0 >= t.y1 - 0.01 ? 1 : t.x0 >= e.x1 - 0.01 || t.y0 >= e.y1 - 0.01 ? -1 : e.x1 + e.y1 - (t.x1 + t.y1));
function _e(e, t, n) {
  let r = n.W,
    i = n.H,
    a = V(e, n.flat),
    o = a.D,
    s = a.W,
    c = a.BX0,
    l = a.BX1,
    u = a.BY0,
    d = a.BY1,
    f = a.mh,
    p = (e, t, n) => [(e - t) * 0.8660254, (e + t) * 0.5 - n],
    m = Math.max(22, Math.min(34, s * 0.28));
  s * 0.42;
  let h = Math.max(22, (130 - s) / 2),
    g = e.lotType || ``,
    _ = g === `flag` ? e.pole || 100 : 0,
    v = e.poleW || 20,
    y = [
      [-m - 2 - _, -h, 0],
      [-m - 2 - _, s + h, 0],
    ].concat(
      g === `corner`
        ? [
            [-m - 2, s + m + 4, 0],
            [o + h, s + m + 4, 0],
          ]
        : [],
      g === `through`
        ? [
            [o + m + 6, -h, 0],
            [o + m + 6, s + h, 0],
          ]
        : [],
      [
        [o, 0, 0],
        [o, s, 0],
        [o + s * 0.16, s * 1.16, 0],
        [0, s * 1.16, 0],
        [o * 1.16, s * 0.5, 0],
        [0, 0, f + 14],
        [o, 0, f],
        [0, s, f],
        [o, s, f],
        [o * 0.1, -50, 26],
        [o * 0.1 + 135, -50, 0],
      ],
    ),
    b = 1e9,
    x = -1e9,
    S = 1e9,
    C = -1e9;
  y.forEach((e) => {
    let t = p(e[0], e[1], e[2]);
    ((b = Math.min(b, t[0])), (x = Math.max(x, t[0])), (S = Math.min(S, t[1])), (C = Math.max(C, t[1])));
  });
  let w = { l: 24, r: 24, t: 56, b: 64 },
    T = Math.min((r - w.l - w.r) / (x - b), (i - w.t - w.b) / (C - S)),
    E = w.l + (r - w.l - w.r - (x - b) * T) / 2 - b * T,
    D = w.t + (i - w.t - w.b - (C - S) * T) / 2 - S * T,
    O = (e, t, n) => {
      let r = p(e, t, n);
      return [E + r[0] * T, D + r[1] * T];
    },
    k = ``,
    A = [],
    j = (e, t, n, a, o) => {
      let s = O(e, t, n);
      A.push(L(s[0], s[1], r, i, a, o));
    },
    M = (e, t, n, r, i) => {
      k +=
        `<polygon points="` +
        se(e.map((e) => O(e[0], e[1], e[2]))) +
        `" fill="` +
        t +
        `" stroke="` +
        (n || `none`) +
        `" stroke-width="` +
        (r || 1) +
        `" stroke-linejoin="round" ` +
        (i || ``) +
        `/>`;
    },
    N = (e, t, n, r, i) => {
      let a = O(e[0], e[1], e[2]),
        o = O(t[0], t[1], t[2]);
      k +=
        `<line x1="` +
        a[0].toFixed(1) +
        `" y1="` +
        a[1].toFixed(1) +
        `" x2="` +
        o[0].toFixed(1) +
        `" y2="` +
        o[1].toFixed(1) +
        `" stroke="` +
        n +
        `" stroke-width="` +
        (r || 1) +
        `" stroke-linecap="round" ` +
        (i || ``) +
        `/>`;
    },
    P = (e, t, n, r, i) => [
      [e, n, i],
      [t, n, i],
      [t, r, i],
      [e, r, i],
    ],
    ee = (e) => {
      let t = -0.3 * e.h,
        n = 0.8 * e.h,
        r = P(e.x0, e.x1, e.y0, e.y1, 0);
      k +=
        `<polygon points="` + se(le(r.concat(r.map((e) => [e[0] + t, e[1] + n, 0])).map((e) => O(e[0], e[1], e[2])))) + `" fill="#3e4a44" fill-opacity=".13"/>`;
    },
    te = (e, t, n) => {
      let r = e.h;
      if (
        (M(
          [
            [e.x1, e.y0, 0],
            [e.x1, e.y1, 0],
            [e.x1, e.y1, r],
            [e.x1, e.y0, r],
          ],
          t.a,
          t.ln,
          1.1,
        ),
        M(
          [
            [e.x0, e.y1, 0],
            [e.x1, e.y1, 0],
            [e.x1, e.y1, r],
            [e.x0, e.y1, r],
          ],
          t.b,
          t.ln,
          1.1,
        ),
        n)
      )
        for (let n = 10; n < e.h - 1; n += 10)
          (N([e.x1, e.y0, n], [e.x1, e.y1, n], t.ln, 0.7, `stroke-opacity=".4"`), N([e.x0, e.y1, n], [e.x1, e.y1, n], t.ln, 0.7, `stroke-opacity=".4"`));
      if ((M(P(e.x0, e.x1, e.y0, e.y1, r), t.top, t.ln, 1.1), e.roof === `hip`)) {
        let n = e.x1 - e.x0,
          i = e.y1 - e.y0,
          a = e.h0 ? Math.min(1, e.h / e.h0) : 1,
          o = (e.y0 + e.y1) / 2,
          s = (e.x0 + e.x1) / 2;
        if (n >= i) {
          let n = (i / 2) * 0.4 * a,
            s = [e.x0 + i / 2, o, r + n],
            c = [e.x1 - i / 2, o, r + n];
          (M([[e.x0, e.y0, r], [e.x1, e.y0, r], c, s], t.top, t.ln, 1),
            M([[e.x0, e.y0, r], [e.x0, e.y1, r], s], t.top, t.ln, 1),
            M([[e.x0, e.y1, r], [e.x1, e.y1, r], c, s], t.b, t.ln, 1),
            M([[e.x1, e.y0, r], [e.x1, e.y1, r], c], t.a, t.ln, 1));
        } else {
          let i = (n / 2) * 0.4 * a,
            o = [s, e.y0 + n / 2, r + i],
            c = [s, e.y1 - n / 2, r + i];
          (M([[e.x0, e.y0, r], [e.x0, e.y1, r], c, o], t.top, t.ln, 1),
            M([[e.x0, e.y0, r], [e.x1, e.y0, r], o], t.top, t.ln, 1),
            M([[e.x1, e.y0, r], [e.x1, e.y1, r], c, o], t.a, t.ln, 1),
            M([[e.x0, e.y1, r], [e.x1, e.y1, r], c], t.b, t.ln, 1));
        }
      }
    },
    ne = (e, t) => {
      let n = O(e, t, 0),
        r = n[0].toFixed(1),
        i = n[1].toFixed(1);
      k +=
        `<g><ellipse cx="` +
        r +
        `" cy="` +
        i +
        `" rx="7.6" ry="3.8" fill="#186d4e" opacity=".25"/><line x1="` +
        r +
        `" y1="` +
        i +
        `" x2="` +
        r +
        `" y2="` +
        (n[1] - 11.4).toFixed(1) +
        `" stroke="#0e4937" stroke-width="1.3"/><circle cx="` +
        r +
        `" cy="` +
        (n[1] - 13.3).toFixed(1) +
        `" r="9.5" fill="#66ba9b" stroke="#186d4e" stroke-width=".9"/></g>`;
    },
    re = (n.vols || Object.values(R(e, t, n.flat))).filter((e) => e.h > 0.3 && e.x1 - e.x0 > 0.3).sort(ge),
    ie = n.ghost == null ? t === `reb` : n.ghost;
  ((k +=
    `<defs><linearGradient id="dStreetFade" gradientUnits="userSpaceOnUse" x1="` +
    O(-m / 2 - _, -h, 0)[0].toFixed(1) +
    `" y1="` +
    O(-m / 2 - _, -h, 0)[1].toFixed(1) +
    `" x2="` +
    O(-m / 2 - _, s + h, 0)[0].toFixed(1) +
    `" y2="` +
    O(-m / 2 - _, s + h, 0)[1].toFixed(1) +
    `"><stop offset="0" stop-color="#ece6e2" stop-opacity="0"/><stop offset=".18" stop-color="#ece6e2"/><stop offset=".82" stop-color="#ece6e2"/><stop offset="1" stop-color="#ece6e2" stop-opacity="0"/></linearGradient></defs>`),
    g === `corner`
      ? (M(
          he(o, s, m, h, h, 22).map((e) => [e[0], e[1], 0]),
          `#ece6e2`,
          `none`,
        ),
        N([-m / 2 - 1, -h * 0.7, 0], [-m / 2 - 1, s - 6, 0], `#ffffff`, 1.4, `stroke-dasharray="6 6"`),
        N([6, s + m / 2 + 2, 0], [o + h * 0.7, s + m / 2 + 2, 0], `#ffffff`, 1.4, `stroke-dasharray="6 6"`),
        j(o * 0.62, s + m / 2 + 2, 0, oe(e.street2 || `Second street`), `street-iso2`))
      : (M(P(-m - _, -2 - _, -h, s + h, 0), `url(#dStreetFade)`, `none`),
        N([-m / 2 - 1 - _, -h * 0.7, 0], [-m / 2 - 1 - _, s + h * 0.7, 0], `#ffffff`, 1.4, `stroke-dasharray="6 6"`)),
    g === `through` &&
      ((k +=
        `<defs><linearGradient id="dStreetFade2" gradientUnits="userSpaceOnUse" x1="` +
        O(o + m / 2, -h, 0)[0].toFixed(1) +
        `" y1="` +
        O(o + m / 2, -h, 0)[1].toFixed(1) +
        `" x2="` +
        O(o + m / 2, s + h, 0)[0].toFixed(1) +
        `" y2="` +
        O(o + m / 2, s + h, 0)[1].toFixed(1) +
        `"><stop offset="0" stop-color="#ece6e2" stop-opacity="0"/><stop offset=".18" stop-color="#ece6e2"/><stop offset=".82" stop-color="#ece6e2"/><stop offset="1" stop-color="#ece6e2" stop-opacity="0"/></linearGradient></defs>`),
      M(P(o + 2, o + m + 2, -h, s + h, 0), `url(#dStreetFade2)`, `none`),
      N([o + m / 2 + 2, -h * 0.7, 0], [o + m / 2 + 2, s + h * 0.7, 0], `#ffffff`, 1.4, `stroke-dasharray="6 6"`),
      j(o + m / 2 + 2, s * 0.75, 0, oe(e.street2 || `Second street`), `street-iso`)),
    g === `flag` &&
      (M(P(-_, -2, v + 3, s + h * 0.6, 0), `#eef0ea`, `#c9c0ba`, 1, `stroke-dasharray="4 4"`),
      (k += `<g opacity=".7">`),
      te({ x0: -_ * 0.72, x1: -_ * 0.72 + Math.min(44, _ * 0.5), y0: v + 12, y1: v + 12 + Math.min(36, s * 0.45), h: 20 }, I.nb, !1),
      (k += `</g>`),
      M(P(-_, 0.5, 0, v, 0), `#dcefe6`, `#6fb796`, 1.4),
      j(-_ / 2, v / 2, 0, `Access strip ` + v + `\xA0ft`, `setb`)),
    j(-m / 2 - 1 - _, s < 70 || g === `corner` ? -h * 0.35 : s / 2, 0, oe(e.street), `street-iso`),
    (k += `<g opacity=".7">`));
  {
    let e = o * 0.1;
    [
      { x0: e, x1: e + 62, y0: -48, y1: -10, h: 24 },
      { x0: e + 76, x1: e + 134, y0: -44, y1: -10, h: 18 },
    ].forEach((e) => te(e, I.nb, !1));
  }
  k += `</g>`;
  let ae = (e) => (g === `corner` ? me(o, s, 16).map((t) => [t[0], t[1], e]) : P(0, o, 0, s, e));
  if (
    (M(ae(0), `#dcefe6`, `#6fb796`, 1.4),
    M(P(c, l, u, d, 0.2), `#d1e9dd`, `#2f6b52`, 1.2, `stroke-dasharray="6 5"`),
    ne(o * 0.04, s * 0.07),
    ne(o * 0.97, s * 0.07),
    [[0, 0], [o, 0], g === `corner` ? [0, s - 16] : [0, s]].forEach((e) =>
      N([e[0], e[1], 0], [e[0], e[1], f], `#4f97bf`, 1, `stroke-dasharray="2 3" stroke-opacity=".85"`),
    ),
    re.forEach((e) => {
      ((k += `<g opacity="` + (e.op == null ? 1 : e.op) + `">`), ee(e), (k += `</g>`));
    }),
    re.forEach((e) => {
      ((k += `<g opacity="` + (e.op == null ? 1 : e.op) + `">`), te(e, I[e.kind], !0), (k += `</g>`));
    }),
    ie)
  ) {
    let t = R(e, `asis`, n.flat).house,
      r = t.h,
      i = `#6b5d55`,
      a = `stroke-dasharray="3 3" stroke-opacity=".9"`,
      o = [
        [t.x0, t.y0],
        [t.x1, t.y0],
        [t.x1, t.y1],
        [t.x0, t.y1],
      ];
    if (
      (o.forEach((e, t) => {
        let n = o[(t + 1) % 4];
        (N([e[0], e[1], 0], [n[0], n[1], 0], i, 1.1, a), N([e[0], e[1], r], [n[0], n[1], r], i, 1.1, a), N([e[0], e[1], 0], [e[0], e[1], r], i, 1.1, a));
      }),
      t.roof === `hip`)
    ) {
      let e = t.x1 - t.x0,
        n = t.y1 - t.y0,
        o = (t.y0 + t.y1) / 2,
        s = (t.x0 + t.x1) / 2,
        c = e >= n ? [t.x0 + n / 2, o, r + (n / 2) * 0.4] : [s, t.y0 + e / 2, r + (e / 2) * 0.4],
        l = e >= n ? [t.x1 - n / 2, o, r + (n / 2) * 0.4] : [s, t.y1 - e / 2, r + (e / 2) * 0.4];
      (N(c, l, i, 1.1, a),
        e >= n
          ? ([
              [t.x0, t.y0],
              [t.x0, t.y1],
            ].forEach((e) => N([e[0], e[1], r], c, i, 1.1, a)),
            [
              [t.x1, t.y0],
              [t.x1, t.y1],
            ].forEach((e) => N([e[0], e[1], r], l, i, 1.1, a)))
          : ([
              [t.x0, t.y0],
              [t.x1, t.y0],
            ].forEach((e) => N([e[0], e[1], r], c, i, 1.1, a)),
            [
              [t.x0, t.y1],
              [t.x1, t.y1],
            ].forEach((e) => N([e[0], e[1], r], l, i, 1.1, a))));
    }
  }
  if (n.dust) {
    let t = R(e, `asis`, n.flat).house,
      r = n.dust;
    [
      [t.x0, t.y1],
      [t.x1, t.y1],
      [(t.x0 + t.x1) / 2, t.y1 + 4],
      [t.x1, (t.y0 + t.y1) / 2],
      [(t.x0 + t.x1) / 2, t.y0],
    ].forEach((e, t) => {
      let n = O(e[0], e[1], 2 + r * 8);
      k +=
        `<circle cx="` +
        n[0].toFixed(1) +
        `" cy="` +
        n[1].toFixed(1) +
        `" r="` +
        (5 + r * 18 + t * 2).toFixed(1) +
        `" fill="#d9cdc1" fill-opacity="` +
        (0.5 * (1 - r)).toFixed(2) +
        `"/>`;
    });
  }
  (M(ae(f), `#bfe0f3`, `#4f97bf`, 1.2, `fill-opacity=".34" stroke-dasharray="6 4"`), j(0, 0, f, `Max height ` + f + `\xA0ft`, `pill-top`));
  let F = Math.max(5, s * 0.05),
    z = (e, t, n, r, i) => {
      let a = `#2f5d4a`;
      (N(e, t, a, 1, `stroke-opacity=".85"`),
        [e, t].forEach((e) => N([e[0] - n[0], e[1] - n[1], 0], [e[0] + n[0] * 0.4, e[1] + n[1] * 0.4, 0], a, 1, `stroke-opacity=".6"`)),
        j(r[0], r[1], 0, i, `setb`));
    };
  if (g === `corner`) {
    let e = u + (d - u) * 0.2,
      t = `#2f5d4a`;
    (N([0, e, 0], [c, e, 0], t, 1, `stroke-opacity=".85"`),
      [0, c].forEach((n) => N([n, e - 2.5, 0], [n, e + 2.5, 0], t, 1, `stroke-opacity=".6"`)),
      j(c / 2, e - F * 1.4, 0, `Front ` + a.f + `\xA0ft`, `setb`));
  } else z([0, s + F, 0], [c, s + F, 0], [0, F], [c / 2, s + F * 2.6], `Front ` + a.f + `\xA0ft`);
  {
    let e = s / 2,
      t = `#2f5d4a`;
    (N([l, e, 0], [o, e, 0], t, 1, `stroke-opacity=".85"`),
      [l, o].forEach((n) => N([n, e - 2.5, 0], [n, e + 2.5, 0], t, 1, `stroke-opacity=".6"`)),
      N([o, e, 0], [o + F * 1.6, e, 0], t, 1, `stroke-opacity=".4" stroke-dasharray="2 2"`),
      g === `through` ? j(o - a.r / 2, e - F * 2.2, 0, `Second front ` + a.r + `\xA0ft`, `setb`) : j(o + F * 2.8, e, 0, `Rear ` + a.r + `\xA0ft`, `setb`));
  }
  {
    let e = o * 0.5,
      t = `#2f5d4a`;
    (N([e, d, 0], [e, s, 0], t, 1, `stroke-opacity=".85"`),
      [d, s].forEach((n) => N([e - 2.5, n, 0], [e + 2.5, n, 0], t, 1, `stroke-opacity=".6"`)),
      g === `corner`
        ? j(e + (l - e) * 0.55, (d + s) / 2, 0, `Corner side ` + a.ss + `\xA0ft`, `setb`)
        : (N([e, s, 0], [e, s + F * 1.6, 0], t, 1, `stroke-opacity=".4" stroke-dasharray="2 2"`),
          j(e, s + F * 2.6, 0, `Interior side ` + a.s + `\xA0ft`, `setb`)));
  }
  let B = re[re.length - 1];
  return (B && !n.vols && j((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.h, B.name, `vol vol-` + B.kind), { uri: ce(r, i, k), labels: A });
}
function ve(e, t, n) {
  let r = n.W,
    i = n.H,
    a = V(e, n.flat),
    o = a.D,
    s = a.W,
    c = { l: 56, r: 50, t: 44, b: 70 },
    l = Math.max(22, Math.min(34, s * 0.28)),
    u = e.lotType || ``,
    d = u === `flag` ? e.pole || 100 : 0,
    f = e.poleW || 20,
    p = o + l + d + (u === `through` ? l + 4 : 0),
    m = s + (u === `corner` ? l + 4 : 0),
    h = Math.min((r - c.l - c.r) / p, (i - c.t - c.b) / m),
    g = c.l + (r - c.l - c.r - p * h) / 2 + (l + d) * h,
    _ = c.t + (i - c.t - c.b - m * h) / 2,
    v = (e) => g + e * h,
    y = (e) => _ + e * h,
    b = ``,
    x = [],
    S = (e, t, n, a) => x.push(L(v(e), y(t), r, i, n, a)),
    C = (e, t, n, r, i, a, o, s) => {
      b +=
        `<rect x="` +
        v(e).toFixed(1) +
        `" y="` +
        y(n).toFixed(1) +
        `" width="` +
        ((t - e) * h).toFixed(1) +
        `" height="` +
        ((r - n) * h).toFixed(1) +
        `" fill="` +
        i +
        `" stroke="` +
        (a || `none`) +
        `" stroke-width="` +
        (o || 1) +
        `" ` +
        (s || ``) +
        `/>`;
    },
    w = (e, t, n, r, i, a, o) => {
      b +=
        `<line x1="` +
        v(e).toFixed(1) +
        `" y1="` +
        y(t).toFixed(1) +
        `" x2="` +
        v(n).toFixed(1) +
        `" y2="` +
        y(r).toFixed(1) +
        `" stroke="` +
        i +
        `" stroke-width="` +
        (a || 1) +
        `" ` +
        (o || ``) +
        `/>`;
    },
    T = u === `corner` ? s - 4 : s + 14;
  if (
    (u === `corner` &&
      (b +=
        `<polygon points="` +
        he(o, s, l, 14, 14, 22)
          .map((e) => v(e[0]).toFixed(1) + `,` + y(e[1]).toFixed(1))
          .join(` `) +
        `" fill="#ece6e2"/>`),
    u !== `corner` && C(-l - d, -2 - d, -14, T, `#ece6e2`),
    w(-l / 2 - 1 - d, -14, -l / 2 - 1 - d, T, `#ffffff`, 1.4, `stroke-dasharray="6 6"`),
    u === `corner` && w(4, s + l / 2 + 2, o + 14, s + l / 2 + 2, `#ffffff`, 1.4, `stroke-dasharray="6 6"`),
    u === `through` && (C(o + 2, o + l + 2, -14, s + 14, `#ece6e2`), w(o + l / 2 + 2, -14, o + l / 2 + 2, s + 14, `#ffffff`, 1.4, `stroke-dasharray="6 6"`)),
    u === `flag` && (C(-d, 0, f + 3, s + 14, `#f8f5f2`, `#b9aea8`, 1, `stroke-dasharray="4 4"`), C(-d, 0.5, 0, f, `#f5f2ed`, `#3a3533`, 1.6)),
    u === `corner`
      ? ((e, t, n, r) => {
          b +=
            `<polygon points="` +
            e.map((e) => v(e[0]).toFixed(1) + `,` + y(e[1]).toFixed(1)).join(` `) +
            `" fill="` +
            t +
            `" stroke="` +
            (n || `none`) +
            `" stroke-width="` +
            (r || 1) +
            `" stroke-linejoin="round"/>`;
        })(me(o, s, 16), `#f5f2ed`, `#3a3533`, 1.6)
      : C(0, o, 0, s, `#f5f2ed`, `#3a3533`, 1.6),
    u === `flag` && C(-0.6, 0.6, 0.6, f - 0.6, `#f5f2ed`),
    C(a.BX0, a.BX1, a.BY0, a.BY1, `#eef6f1`, `#2f6b52`, 1.1, `stroke-dasharray="6 5"`),
    n.ghost == null ? t === `reb` : n.ghost)
  ) {
    let t = R(e, `asis`, n.flat).house;
    C(t.x0, t.x1, t.y0, t.y1, `none`, `#8b7f78`, 1, `stroke-dasharray="4 4"`);
  }
  return (
    (n.vols || Object.values(R(e, t, n.flat)))
      .filter((e) => e.x1 - e.x0 > 0.3 && (e.op == null || e.op > 0.02))
      .forEach((e) => {
        let t = I[e.kind],
          r = e.op == null ? 1 : e.op;
        ((b +=
          `<g opacity="` +
          r +
          `"><rect x="` +
          (v(e.x0) + 3).toFixed(1) +
          `" y="` +
          (y(e.y0) + 4).toFixed(1) +
          `" width="` +
          ((e.x1 - e.x0) * h).toFixed(1) +
          `" height="` +
          ((e.y1 - e.y0) * h).toFixed(1) +
          `" fill="#3e4a44" fill-opacity=".12"/>`),
          C(e.x0, e.x1, e.y0, e.y1, t.top, t.ln, 1.3));
        let i = Math.min(e.x1 - e.x0, e.y1 - e.y0) / 2,
          a = (e.y0 + e.y1) / 2,
          o = (e.x0 + e.x1) / 2,
          s = `stroke-opacity=".5"`;
        (e.roof !== `hip` ||
          (e.x1 - e.x0 >= e.y1 - e.y0
            ? (w(e.x0, e.y0, e.x0 + i, a, t.ln, 0.7, s),
              w(e.x0, e.y1, e.x0 + i, a, t.ln, 0.7, s),
              w(e.x1, e.y0, e.x1 - i, a, t.ln, 0.7, s),
              w(e.x1, e.y1, e.x1 - i, a, t.ln, 0.7, s),
              w(e.x0 + i, a, e.x1 - i, a, t.ln, 0.7, s))
            : (w(e.x0, e.y0, o, e.y0 + i, t.ln, 0.7, s),
              w(e.x1, e.y0, o, e.y0 + i, t.ln, 0.7, s),
              w(e.x0, e.y1, o, e.y1 - i, t.ln, 0.7, s),
              w(e.x1, e.y1, o, e.y1 - i, t.ln, 0.7, s),
              w(o, e.y0 + i, o, e.y1 - i, t.ln, 0.7, s))),
          (b += `</g>`),
          !n.vols && e.x1 - e.x0 > 14 && e.y1 - e.y0 > 10 && S(o, a, e.name, `vol vol-` + e.kind));
      }),
    S(-l / 2 - 1 - d, s / 2, oe(e.street), `street`),
    u === `corner` && S(o / 2, s + l / 2 + 2, oe(e.street2 || `Second street`), `street-h`),
    u === `through` && S(o + l / 2 + 2, s / 2, oe(e.street2 || `Second street`), `street`),
    u === `flag` && (S(-d / 2, f / 2, `Access strip ` + f + `\xA0ft`, `dim`), S(-d / 2, (f + s) / 2 + 4, `Neighbor lot`, `dim-s`)),
    S(a.BX0 / 2, s / 2, `Front ` + a.f + `\xA0ft`, `dim`),
    u === `flag` && S(0, s + 9, `Flag line`, `dim-s`),
    S(o - a.r / 2, s / 2, (u === `through` ? `Second front ` : `Rear `) + a.r + `\xA0ft`, `dim`),
    S(o / 2, a.BY0 / 2, `Interior side ` + a.s + `\xA0ft`, `dim`),
    S(o / 2, s - (s - a.BY1) / 2, (u === `corner` ? `Corner side ` + a.ss : `Interior side ` + a.s) + `\xA0ft`, `dim`),
    S(o / 2, -9, o + `\xA0ft`, `dim-s`),
    S(u === `through` ? o + l + 10 : o + 8, s / 2, s + `\xA0ft`, `dim-v`),
    { uri: ce(r, i, b), labels: x }
  );
}
function ye(e, t, n) {
  let r = n.W,
    i = n.H,
    a = V(e, n.flat),
    o = a.D,
    s = a.mh,
    c = { l: 40, r: 50, t: 74, b: 84 },
    l = o + 50,
    u = s + 7,
    d = (r - c.l - c.r) / l,
    f = Math.min(d * 1.8, (i - c.t - c.b) / u),
    p = c.l,
    m = c.t + (i - c.t - c.b - u * f) / 2 + u * f,
    h = (e) => p + (e + 30) * d,
    g = (e) => m - e * f,
    _ = ``,
    v = [],
    y = (e, t, n, a) => v.push(L(h(e), g(t), r, i, n, a)),
    b = (e, t, n, r, i, a, o, s) => {
      _ +=
        `<rect x="` +
        h(e).toFixed(1) +
        `" y="` +
        g(r).toFixed(1) +
        `" width="` +
        ((t - e) * d).toFixed(1) +
        `" height="` +
        ((r - n) * f).toFixed(1) +
        `" fill="` +
        i +
        `" stroke="` +
        (a || `none`) +
        `" stroke-width="` +
        (o || 1) +
        `" ` +
        (s || ``) +
        `/>`;
    },
    x = (e, t, n, r, i, a, o) => {
      _ +=
        `<line x1="` +
        h(e).toFixed(1) +
        `" y1="` +
        g(t).toFixed(1) +
        `" x2="` +
        h(n).toFixed(1) +
        `" y2="` +
        g(r).toFixed(1) +
        `" stroke="` +
        i +
        `" stroke-width="` +
        (a || 1) +
        `" ` +
        (o || ``) +
        `/>`;
    };
  if (
    (b(-30, o + 20, -6, 0, `#ece6e2`),
    b(0, o, -6, 0, `#dcefe6`),
    x(-30, 0, o + 20, 0, `#3a3533`, 1.4),
    b(a.BX0, a.BX1, 0, s, `#c4e5f6`, `#4f97bf`, 1.2, `fill-opacity=".25" stroke-dasharray="6 4"`),
    [0, o].forEach((e) => x(e, -6, e, s + 5, `#3a3533`, 1, `stroke-dasharray="2 4" stroke-opacity=".5"`)),
    n.ghost == null ? t === `reb` : n.ghost)
  ) {
    let t = R(e, `asis`, n.flat).house;
    b(t.x0, t.x1, 0, t.h, `none`, `#8b7f78`, 1, `stroke-dasharray="4 4"`);
  }
  return (
    (n.vols || Object.values(R(e, t, n.flat)))
      .filter((e) => e.h > 0.3 && e.x1 - e.x0 > 0.3)
      .forEach((e) => {
        let t = I[e.kind];
        if ((b(e.x0, e.x1, 0, e.h, t.a, t.ln, 1.3, `opacity="` + (e.op == null ? 1 : e.op) + `"`), e.roof === `hip`)) {
          let n = e.x1 - e.x0,
            r = e.y1 - e.y0,
            i = e.h0 ? Math.min(1, e.h / e.h0) : 1,
            a =
              n >= r
                ? [
                    [e.x0, e.h],
                    [e.x0 + r / 2, e.h + (r / 2) * 0.4 * i],
                    [e.x1 - r / 2, e.h + (r / 2) * 0.4 * i],
                    [e.x1, e.h],
                  ]
                : [
                    [e.x0, e.h],
                    [(e.x0 + e.x1) / 2, e.h + (n / 2) * 0.4 * i],
                    [e.x1, e.h],
                  ];
          _ +=
            `<polygon points="` +
            a.map((e) => h(e[0]).toFixed(1) + `,` + g(e[1]).toFixed(1)).join(` `) +
            `" fill="` +
            t.top +
            `" stroke="` +
            t.ln +
            `" stroke-width="1.2" stroke-linejoin="round" opacity="` +
            (e.op == null ? 1 : e.op) +
            `"/>`;
        }
        for (let n = 10; n < e.h - 1; n += 10) x(e.x0, n, e.x1, n, t.ln, 0.7, `stroke-opacity=".4"`);
        !n.vols && e.x1 - e.x0 > 14 && y((e.x0 + e.x1) / 2, e.h / 2, e.name, `vol vol-` + e.kind);
      }),
    [-18, o + 12].forEach((e) => {
      _ +=
        `<line x1="` +
        h(e).toFixed(1) +
        `" y1="` +
        g(0).toFixed(1) +
        `" x2="` +
        h(e).toFixed(1) +
        `" y2="` +
        g(9).toFixed(1) +
        `" stroke="#2f5d4a" stroke-width="1.4"/><circle cx="` +
        h(e).toFixed(1) +
        `" cy="` +
        g(11).toFixed(1) +
        `" r="` +
        (4.5 * d).toFixed(1) +
        `" fill="#6fbf98" stroke="#2f5d4a" stroke-width="1.1"/>`;
    }),
    y((a.BX0 + a.BX1) / 2, s, `Max height ` + s + `\xA0ft`, `pill`),
    y(a.BX0 / 2, -3, `Front ` + a.f + `\xA0ft`, `dim-s`),
    y(o - a.r / 2, -3, (e.lotType === `through` ? `Second front ` : `Rear `) + a.r + `\xA0ft`, `dim-s`),
    y(-15, -3, e.lotType === `flag` ? `Neighbor lot` : `Street`, `dim-s`),
    e.lotType === `through` && y(o + 12, -3, `Street`, `dim-s`),
    { uri: ce(r, i, _), labels: v }
  );
}
function be(e, t, n, r) {
  let i = [`asis`, `adu`, `add`, `reb`].filter((t) => t === `asis` || e.opts[t]),
    a = { asis: `As is`, adu: `Add an ADU`, add: `Add on`, reb: `Rebuild` },
    o = (t) => (t === `asis` ? e.ex.foot : t === `reb` ? e.opts.reb.foot : e.ex.foot + (e.opts[t].foot || 0));
  return e.caps.map((s) => {
    let c = (r && s.maxFlat) || s.max,
      l = (e) => (s.of === `foot` ? o(e) : n[e]),
      u = Math.max(c, ...i.map(l)) * 1.08,
      d = (e) => ((100 * e) / u).toFixed(2) + `%`;
    return {
      k: s.k,
      limit: ee(c),
      limPos: d(c),
      rows: i.map((n) => {
        let r = l(n),
          i = n === `reb` ? 0 : s.of === `foot` ? e.ex.foot : e.ex.living;
        return {
          name: a[n],
          cls: n === t ? ` on` : ``,
          exW: d(Math.min(i, r)),
          exC: I.ex.bar,
          nwW: d(Math.max(0, r - i)),
          nwC: I[n === `asis` ? `ex` : n].bar,
          val: ee(r) + ` ft²`,
        };
      }),
    };
  });
}
function xe(e, t, n) {
  return Se(e, t, n, !1);
}
function Se(e, t, n, r) {
  let i = n.W,
    a = n.H,
    o = V(e),
    s = o.D,
    c = o.W,
    l = e.lotType || ``,
    u = l === `flag` ? e.pole || 100 : 0,
    d = e.poleW || 20,
    f = -0.75 * s - u,
    p = 1.45 * s + (l === `through` ? 20 : 0),
    m = -0.8 * c,
    h = 1.8 * c,
    g = n.visW || i,
    _ = n.visW ? Math.min(g / (p - f), a / (h - m)) : Math.max(i / (p - f), a / (h - m)),
    v = (n.cx == null ? i / 2 : n.cx) - ((f + p) / 2) * _,
    y = a / 2 - ((m + h) / 2) * _,
    b = (e) => v + e * _,
    x = (e) => y + e * _,
    S = r
      ? {
          bg: `#56683f`,
          road: `#5e5f5c`,
          walk: `#a9a69c`,
          lot: [`#62794a`, `#5b7044`, `#6a8150`, `#587043`],
          ln: `#4d5f39`,
          roof: [`#8a8580`, `#7b6f66`, `#9a948c`, `#6e6a66`],
          roofLn: `#55504b`,
          subj: `#6d8a52`,
        }
      : null,
    C = `<rect width="` + i + `" height="` + a + `" fill="` + (r ? S.bg : `#efe8e3`) + `"/>`,
    w = [],
    T = (e, t, n, r) => {
      C +=
        `<polygon points="` +
        e.map((e) => b(e[0]).toFixed(1) + `,` + x(e[1]).toFixed(1)).join(` `) +
        `" fill="` +
        t +
        `" stroke="` +
        (n || `none`) +
        `" stroke-width="` +
        (r || 1) +
        `"/>`;
    },
    E = (e, t, n) => {
      C +=
        `<circle cx="` +
        b(e).toFixed(1) +
        `" cy="` +
        x(t).toFixed(1) +
        `" r="` +
        (n * _).toFixed(1) +
        `" fill="#2f4a26" opacity=".9"/><circle cx="` +
        (b(e) - n * _ * 0.25).toFixed(1) +
        `" cy="` +
        (x(t) - n * _ * 0.25).toFixed(1) +
        `" r="` +
        (n * _ * 0.6).toFixed(1) +
        `" fill="#4b6b37" opacity=".9"/>`;
    },
    D = (e, t, n, r, i, a, o, s) => {
      C +=
        `<rect x="` +
        b(e).toFixed(1) +
        `" y="` +
        x(n).toFixed(1) +
        `" width="` +
        ((t - e) * _).toFixed(1) +
        `" height="` +
        ((r - n) * _).toFixed(1) +
        `" fill="` +
        i +
        `" stroke="` +
        (a || `none`) +
        `" stroke-width="` +
        (o || 1) +
        `" ` +
        (s || ``) +
        `/>`;
    },
    O = r ? S.lot : [`#f0dcd6`, `#d9e2e8`, `#f4efe9`, `#e9cbc4`, `#cbd7df`, `#ede3dd`],
    k = r ? S.ln : `#d2c4bf`,
    A = r ? S.road : `#f8f4f1`,
    j = r ? S.walk : `#e4d9d4`;
  (D(-36 - u, -2 - u, -20 * c, 20 * c, A, j, r ? 2.4 : 1.2), r && D(-18.4 - u, -17.6 - u, -20 * c, 20 * c, `#d9d5c8`, `none`, 1, `stroke-dasharray="1"`));
  let M = 0,
    N = [
      [0, s, 0],
      [-36 - s - u, -36 - u, c * 0.4],
      [s, 2 * s, c * 0.25],
      [2 * s, 3 * s, c * 0.6],
      [-36 - 2 * s - u, -36 - s - u, c * 0.1],
    ].concat(u ? [[-u, -2, c * 0.15]] : []);
  for (let e = -6; e <= 6; e++)
    N.map((t) => [t[0], t[1], e * c + t[2]]).forEach((t) => {
      if ((M++, t[0] === 0 && e === 0)) return;
      let n = t[2];
      (u && t[0] === -u && n < d + 2 && n + c > 0 && (n = Math.max(n, d + 2)), D(t[0], t[1], n, t[2] + c, O[M % O.length], k, 1));
      let i = t[0] >= 0 ? t[0] + s * 0.16 : t[1] - (t[1] - t[0]) * 0.16 - (t[1] - t[0]) * 0.28,
        a = (t[1] - t[0]) * (0.26 + (M % 4) * 0.03),
        o = Math.max(n + 3, t[2] + c * 0.28 + (M % 3) * 2);
      (D(i, i + a, o, o + c * (0.34 + (M % 2) * 0.08), r ? S.roof[M % 4] : `#d8ccce`, r ? S.roofLn : `#bfb1b3`, 1),
        r && (E(t[0] + (t[1] - t[0]) * 0.82, t[2] + c * 0.2, 7 + (M % 3)), E(t[0] + (t[1] - t[0]) * 0.9, t[2] + c * 0.78, 6 + (M % 4))));
    });
  if (l === `corner`) {
    D(-20 * s, 20 * s, c + 2, c + 36 + 2, A, j, r ? 2.4 : 1.2);
    let e = c + 2,
      t = c + 36 + 2;
    ([
      [[-2, e], 20, e - 22, 180, 90],
      [[-36, e], -58, e - 22, 0, 90],
      [[-2, t], 20, t + 22, 180, 270],
      [[-36, t], -58, t + 22, 360, 270],
    ].forEach(([e, t, n, r, i]) => T([e].concat(pe(t, n, 22, r, i, 10)), A)),
      r && D(-20 * s, 20 * s, c + 18 + 1.6, c + 18 + 2.4, `#d9d5c8`, `none`));
  }
  (l === `through` && (D(s + 2, s + 36 + 2, -20 * c, 20 * c, A, j, r ? 2.4 : 1.2), r && D(s + 18 + 1.6, s + 18 + 2.4, -20 * c, 20 * c, `#d9d5c8`, `none`)),
    u && D(-u, 0.5, 0, d, r ? `#8d8a80` : `#efd6cf`, `none`),
    l === `corner` ? T(me(s, c, 16), r ? S.subj : `#efd6cf`) : D(0, s, 0, c, r ? S.subj : `#efd6cf`, `none`),
    r && (E(s * 0.9, c * 0.15, 8), E(s * 0.86, c * 0.85, 7), E(s * 0.08, c * 0.1, 6)));
  let P = !r || n.setbacks !== !1;
  if (
    (r || D(o.BX0, o.BX1, o.BY0, o.BY1, `none`, `#7a5a50`, 1, `stroke-dasharray="5 4" stroke-opacity=".6"`),
    (n.vols || Object.values(R(e, t, n.flat)))
      .filter((e) => e.x1 - e.x0 > 0.3)
      .forEach((e) =>
        D(
          e.x0,
          e.x1,
          e.y0,
          e.y1,
          r ? (e.kind === `ex` ? S.roof[0] : `#b9c2b8`) : I[e.kind].top,
          r ? S.roofLn : I[e.kind].ln,
          1.3,
          `opacity="` + (e.op == null ? 1 : e.op) + `"`,
        ),
      ),
    n.ghost == null ? t === `reb` : n.ghost)
  ) {
    let t = R(e, `asis`, n.flat).house;
    D(t.x0, t.x1, t.y0, t.y1, `none`, r ? `#ffffff` : `#6b5d55`, 1.1, `stroke-dasharray="3 3"`);
  }
  if (r) {
    if (
      ((C += `<rect width="` + i + `" height="` + a + `" fill="#000" fill-opacity=".12"/>`),
      l === `corner` ? T(me(s, c, 16), `none`, `#ffffff`, 2) : D(0, s, 0, c, `none`, `#ffffff`, 2),
      u && D(-u, 0.5, 0, d, `none`, `#ffffff`, 1.6),
      P)
    ) {
      D(o.BX0, o.BX1, o.BY0, o.BY1, `#ffffff`, `#ffffff`, 2, `fill-opacity=".06" stroke-dasharray="9 7"`);
      let e = (e, t, n, r) => w.push(L(b(e), x(t), i, a, n, r));
      (e(o.BX0 / 2, c / 2, `Front ` + o.f + `\xA0ft`, `sat`),
        e(s - o.r / 2, c / 2, (l === `through` ? `Second front ` : `Rear `) + o.r + `\xA0ft`, `sat`),
        e(s / 2, o.BY0 / 2, `Interior side ` + o.s + `\xA0ft`, `sat`),
        e(s / 2, c - (c - o.BY1) / 2, (l === `corner` ? `Corner side ` + o.ss : `Interior side ` + o.s) + `\xA0ft`, `sat`));
    }
  } else (l === `corner` ? T(me(s, c, 16), `none`, `#5c4741`, 2.6) : D(0, s, 0, c, `none`, `#5c4741`, 2.6), u && D(-u, 0.5, 0, d, `none`, `#5c4741`, 1.8));
  return (
    w.push(L(b(-18 - u), x(c * 1.25), i, a, String(e.street || ``).toUpperCase(), r ? `sat-street` : `street-map`)),
    l === `corner` && w.push(L(b(s * 0.6), x(c + 18 + 2), i, a, String(e.street2 || ``).toUpperCase(), r ? `sat-street-h` : `street-map-h`)),
    l === `through` && w.push(L(b(s + 18 + 2), x(c * 1.25), i, a, String(e.street2 || ``).toUpperCase(), r ? `sat-street` : `street-map`)),
    u && w.push(L(b(-u / 2), x(d / 2), i, a, `Access strip`, r ? `sat` : `dim-s`)),
    { uri: ce(i, a, C), labels: w }
  );
}
function Ce(e, t, n, r) {
  let i = r || e,
    a = 1636,
    o = 1208,
    s = Math.max(i / a, t / o),
    c = a * s,
    l = o * s;
  return { s, ox: Math.min(0, Math.max(12 + i - c, n - c / 2)), oy: (t - l) / 2, dw: c, dh: l };
}
function we(e, t) {
  let n = t.W,
    r = t.H,
    i = V(e),
    a = Ce(n, r, t.cx == null ? n / 2 : t.cx, t.visW),
    o = 0.4388753056234719,
    s = (e, t) => [(e * 718 - 0) / o, (t * 498 - -16.080684596576987) / o],
    c = (e) => [a.ox + e[0] * a.s, a.oy + e[1] * a.s],
    l = (e, t, n, r) => {
      let i = c(s(e, t)),
        a = c(s(n, r));
      return { x: i[0], y: i[1], w: a[0] - i[0], h: a[1] - i[1] };
    },
    u = l(0.059, 0.095, 0.926, 0.874),
    d = l(0.214, 0.192, 0.796, 0.777),
    f = (e, t) => `<rect x="` + e.x.toFixed(1) + `" y="` + e.y.toFixed(1) + `" width="` + e.w.toFixed(1) + `" height="` + e.h.toFixed(1) + `" ` + t + `/>`,
    p = `<rect width="` + n + `" height="` + r + `" fill="#000" fill-opacity=".18"/>`;
  ((p += f(u, `fill="none" stroke="#ffffff" stroke-width="2"`)),
    (p += f(d, `fill="#ffffff" fill-opacity=".06" stroke="#ffffff" stroke-width="2" stroke-dasharray="9 7"`)));
  let m = i.W - 2 * i.s,
    h = i.D - i.f - i.r,
    g = (e, t, i, a) => L(e, t, n, r, i, a),
    _ = [
      g((u.x + d.x) / 2, u.y + u.h / 2, `Front ` + i.f + `\xA0ft`, `sat`),
      g((d.x + d.w + u.x + u.w) / 2, u.y + u.h / 2, `Rear ` + i.r + `\xA0ft`, `sat`),
      g(u.x + u.w / 2, (u.y + d.y) / 2, `Interior side ` + i.s + `\xA0ft`, `sat`),
      g(u.x + u.w / 2, (d.y + d.h + u.y + u.h) / 2, `Interior side ` + i.s + `\xA0ft`, `sat`),
      g(d.x + d.w * 0.77, d.y + d.h * 0.18, `Buildable area ` + m + ` × ` + h + `\xA0ft`, `satb`),
      g(u.x - 18, u.y + u.h / 2, oe(e.street), `sat-street`),
    ];
  return { uri: ce(n, r, p), labels: _, img: { l: a.ox.toFixed(1) + `px`, t: a.oy.toFixed(1) + `px`, w: a.dw.toFixed(1) + `px`, h: a.dh.toFixed(1) + `px` } };
}
function Te(e, t, n) {
  let r = n.W,
    i = n.H,
    a = V(e);
  if (!t) return { uri: ce(r, i, ``), labels: [] };
  let o = { x0: 0.059, x1: 0.926, y0: 0.095, y1: 0.874 },
    s = { x0: 0.214, x1: 0.796, y0: 0.192, y1: 0.777 },
    c = (e, t) =>
      `<rect x="` +
      (e.x0 * r).toFixed(1) +
      `" y="` +
      (e.y0 * i).toFixed(1) +
      `" width="` +
      ((e.x1 - e.x0) * r).toFixed(1) +
      `" height="` +
      ((e.y1 - e.y0) * i).toFixed(1) +
      `" ` +
      t +
      `/>`,
    l = `<rect width="` + r + `" height="` + i + `" fill="#000" fill-opacity=".18"/>`;
  ((l += c(o, `fill="none" stroke="#ffffff" stroke-width="2"`)),
    (l += c(s, `fill="#ffffff" fill-opacity=".06" stroke="#ffffff" stroke-width="2" stroke-dasharray="9 7"`)));
  let u = a.W - 2 * a.s,
    d = a.D - a.f - a.r,
    f = (e, t, n, a) => L(e, t, r, i, n, a),
    p = [
      f(((o.x0 + s.x0) / 2) * r, 0.5 * i, `Front ` + a.f + `\xA0ft`, `sat`),
      f(((s.x1 + o.x1) / 2) * r, 0.5 * i, `Rear ` + a.r + `\xA0ft`, `sat`),
      f(0.5 * r, ((o.y0 + s.y0) / 2) * i, `Interior side ` + a.s + `\xA0ft`, `sat`),
      f(0.5 * r, ((s.y1 + o.y1) / 2) * i, `Interior side ` + a.s + `\xA0ft`, `sat`),
      f(0.66 * r, 0.3 * i, `Buildable area ` + u + ` × ` + d + `\xA0ft`, `satb`),
      f(0.028 * r, 0.5 * i, oe(e.street), `sat-street`),
      f(0.5 * r, 0.94 * i, a.D + `\xA0ft`, `sat`),
    ];
  return { uri: ce(r, i, l), labels: p };
}
var H = {
    c: { label: `Confirmed`, color: `#38514a`, meaning: `Taken directly from the zoning code or public records.` },
    k: { label: `Calculated`, color: `#3f4e63`, meaning: `We worked this out from confirmed rules and this lot’s measurements.` },
    a: {
      label: `Advisory`,
      color: `#8e5f3e`,
      meaning: `The code does not settle this clearly. Treat it as guidance and confirm with the local planning office before you rely on it.`,
    },
  },
  Ee = {
    c: `<path d="M5 8.3l2 2 4-4.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
    a: `<path d="M8 4.3v4.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="11.6" r="1.05" fill="#fff"/>`,
    k: `<circle cx="8" cy="4.6" r="1.05" fill="#fff"/><path d="M8 7.2v4.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  De = {};
for (let e in H)
  De[e] =
    `data:image/svg+xml,` +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="` + H[e].color + `"/>` + Ee[e] + `</svg>`,
    );
var Oe = [
    {
      g: `Lot and drawings`,
      items: [
        [`outline`, `Parcel outline`, `On: drawings follow the real lot. Off: a standard rectangle, marked as illustrative.`],
        [`streetNames`, `Street names on drawings`, `Off: drawings show “Street” instead of the name.`],
        [`sat`, `Satellite image`, `The Satellite tab with the aerial photo.`],
        [`satSetbacks`, `Setbacks on satellite`, `Lines and measurements over the photo.`],
        [`slope`, `Slope`, `The Slope tab on hillside lots. Needs terrain data.`],
        [`frontage`, `Frontage and lot type`, `Street frontage, number of frontages, and Interior or Corner.`],
        [`lotDims`, `Lot width × depth`, `Also buildable area, setback loss and buildable width × depth.`],
      ],
    },
    {
      g: `Property records`,
      items: [
        [`legal`, `Legal description`, `Shown only when the record has it.`],
        [`roadClass`, `Street classification`, `“local street” next to the frontage road.`],
      ],
    },
    {
      g: `Zoning content`,
      items: [
        [`verified`, `Verified badge`, `Seal and drawer.`],
        [`overlays`, `Historic and fire hazard layers`, `Off: “Not checked”.`],
        [`generated`, `Generated summaries`, `Neighborhood summary and District intent.`],
      ],
    },
  ],
  ke = Oe.flatMap((e) => e.items.map((e) => e[0])),
  Ae = Object.fromEntries(ke.map((e) => [e, !0])),
  je = { ...Ae, outline: !1, streetNames: !1, satSetbacks: !1, slope: !1, frontage: !1, lotDims: !1, roadClass: !1 },
  Me = [
    [`target`, `Target`, Ae],
    [`today`, `Available today`, je],
  ],
  Ne = {
    outline: { sel: `#b-options .dopt-card` },
    streetNames: { sel: `#b-options .dopt-card` },
    sat: { view: `Satellite` },
    satSetbacks: { view: `Satellite` },
    slope: { view: `Slope` },
    frontage: { names: [`Street frontage`, `Street frontages`, `Lot type`] },
    lotDims: { names: [`Lot width × depth`, `Buildable area (inside setbacks)`, `Setback loss`, `Buildable width × depth`] },
    legal: { names: [`Legal description`] },
    hoa: { re: /HOA or special overlay|HOA not checked|No HOA on record/ },
    roadClass: { names: [`Frontage road`] },
    verified: { re: /^Verified by the Underbuilt Data Team$|^Our team has reviewed and verified this data$/ },
    ruleCount: { re: /^rules confirmed$|confirmed \d+ of \d+ rules/ },
    timing: { re: /\d+ to \d+ (months|days)/ },
    overlays: { names: [`Fire safety`, `Fire hazard zone`, `Historic or design review`], re: /historic district, HOA or special overlay/ },
    generated: { sel: `#b-options .nb-card`, names: [`District intent`] },
  };
function Pe(e) {
  let t = Ne[e],
    n = document.getElementById(`r-body`);
  if (!t || !n) return null;
  if (t.view) {
    let e = n.querySelector(`.dopt-view[aria-label="` + t.view + `"]`);
    return e ? { el: e.closest(`.dopt-card`) || e, click: e } : null;
  }
  if (t.sel) {
    let e = n.querySelector(t.sel);
    if (e) return { el: e };
  }
  let r = document.createTreeWalker(n, NodeFilter.SHOW_TEXT),
    i;
  for (; (i = r.nextNode());) {
    let e = i.nodeValue.trim();
    if (e && ((t.names && t.names.includes(e)) || (t.re && t.re.test(e)))) {
      let r = i.parentElement;
      if (!r || !r.getClientRects().length) continue;
      let a = r,
        o = r.closest(`section`) || n,
        s = o.getBoundingClientRect().width * 0.6;
      if (t.names && t.names.includes(e)) for (; a.parentElement && a.parentElement !== o && a.getBoundingClientRect().width < s;) a = a.parentElement;
      return { el: a };
    }
  }
  return null;
}
function Fe(e) {
  let t = Pe(e);
  if (!t) return;
  (t.el.scrollIntoView({ behavior: `smooth`, block: `center` }), t.click && setTimeout(() => t.click.click(), 380));
  let n = t.el;
  (n.classList.remove(`dt-flash`), n.offsetWidth, n.classList.add(`dt-flash`), setTimeout(() => n.classList.remove(`dt-flash`), 2200));
}
var Ie = { ruleCount: !1, timing: !1, hoa: !0 };
function Le(e) {
  let t = { ...Ae };
  return (
    e &&
      typeof e == `object` &&
      ke.forEach((n) => {
        typeof e[n] == `boolean` && (t[n] = e[n]);
      }),
    Object.assign(t, Ie)
  );
}
var Re = [
  [` (Planning Board, about 3 to 4 months)`, ` (Planning Board)`],
  [` About 3 to 4 months when required.`, ``],
  [`. About 3 to 4 months.`, `.`],
  [`, about 45 to 60 days.`, `.`],
  [` About 30 to 45 days.`, ``],
  [` Plan 3 to 4 months.`, ``],
  [
    `Plan about 3 to 4 months for the Planning Board, plus 45 to 60 days for the Certificate of Appropriateness, then the building permit.`,
    `Get Planning Board approval and the Certificate of Appropriateness, then the building permit.`,
  ],
  [`Plan 45 to 60 days for the Certificate of Appropriateness, then the building permit.`, `Get the Certificate of Appropriateness, then the building permit.`],
  [`Plan 3 to 4 months for Planning Board approval if you want a detached ADU.`, `A detached ADU needs Planning Board approval.`],
  [`Plan 3 to 4 months for a Planning Board decision.`, `Expect a Planning Board decision before you build.`],
];
function ze(e, t) {
  if (Object.keys(t).every((e) => t[e])) return e;
  let n = new Set(
      [].concat(
        t.legal ? [] : [`Legal description`],
        t.frontage ? [] : [`Street frontage`, `Street frontages`, `Lot type`],
        t.lotDims ? [] : [`Lot width × depth`, `Buildable area (inside setbacks)`, `Setback loss`, `Buildable width × depth`],
        t.generated ? [] : [`District intent`],
      ),
    ),
    r = { "Side setbacks": `Interior side setbacks`, "Side setback, interior": `Interior side setback`, "Each side": `Interior sides` },
    i = {};
  t.overlays ||
    ((i[`Fire hazard zone`] = () => `Not checked`),
    (i[`Fire safety`] = () => `Not checked`),
    (i[`Historic or design review`] = () => `Not checked. Confirm with the township.`));
  let a = t.overlays
      ? {}
      : {
          "Fire safety": `Fire hazard data is not checked for this lot. Check the state fire hazard map for this address and confirm the requirements with the local fire department.`,
        },
    o = [].concat(
      t.timing ? [] : Re,
      t.hoa ? [] : [[`No HOA on record. Confirm with your title report.`, `HOA not checked. Confirm with your title report.`]],
      t.hoa && t.overlays ? [] : [[`, and no historic district, HOA or special overlay applies to this lot.`, `.`]],
    ),
    s = !t.roadClass,
    c = t.ruleCount ? null : /^We confirmed \d+ of \d+ rules/,
    l = (e) => {
      if (e.length > 3e3) return e;
      e.indexOf(` · Sides `) >= 0 && (e = e.split(` · Sides `).join(` · Interior sides `));
      for (let [t, n] of o) e.indexOf(t) >= 0 && (e = e.split(t).join(n));
      return (s && /, (local|collector|arterial) street/.test(e) && (e = e.replace(/, (local|collector|arterial) street/g, ``)), e);
    },
    u = new WeakMap(),
    d = (e, t) => {
      if (typeof e == `string`) return l(e);
      if (!e || typeof e != `object` || t > 14) return e;
      if (u.has(e)) return u.get(e);
      if (Array.isArray(e)) {
        let r = [];
        return (
          u.set(e, r),
          e.forEach((e) => {
            if (e && typeof e == `object` && !Array.isArray(e)) {
              let t = e.n || e.k;
              if ((typeof t == `string` && n.has(t)) || (c && typeof e.t == `string` && c.test(e.t))) return;
            }
            (c && typeof e == `string` && c.test(e)) || r.push(d(e, t + 1));
          }),
          r
        );
      }
      let o = Object.getPrototypeOf(e);
      if (o !== Object.prototype && o !== null) return e;
      let s = {};
      u.set(e, s);
      for (let n in e) s[n] = d(e[n], t + 1);
      (typeof s.n == `string` && r[s.n] && (s.n = r[s.n]), typeof s.k == `string` && r[s.k] && (s.k = r[s.k]));
      let f = s.n || s.k;
      return (
        typeof f == `string` &&
          i[f] &&
          (typeof s.v == `string` && (s.v = i[f](s.v)),
          typeof s.a == `string` && ((s.a = i[f](s.a)), typeof s.why == `string` && a[f] && ((s.why = a[f]), (s.proofs = []), (s.important = !1)))),
        s
      );
    },
    f = { shell: 1 },
    p = {};
  for (let t in e) p[t] = f[t] ? e[t] : d(e[t], 0);
  return p;
}
function U(e, t, n, r) {
  return Object.assign({ n: e, v: t, m: n || `c` }, r || {});
}
var Be = [
    {
      k: `A`,
      name: `Record`,
      what: `A paginated, print-first document. 13 pages mirror the PDF; every rule sits in one row with its answer, mark and source.`,
      best: `Lenders, architects and anyone who will print, file or forward the report.`,
      trade: `Dense and linear. Least scannable on a phone; no interaction.`,
    },
    {
      k: `B`,
      name: `Answers`,
      what: `A question-led web report. Each section answers one homeowner question; key rules open to show why and where the number comes from.`,
      best: `Homeowners reading on screen, start to finish or jumping by question.`,
      trade: `Long scroll. Comparing options happens one at a time.`,
    },
    {
      k: `C`,
      name: `Envelope`,
      what: `A drawing-first explorer. Pick an option, switch plan and section, hover a rule to find it in the drawing. The full record follows below.`,
      best: `Designers, flippers and buyers comparing scenarios before a site visit.`,
      trade: `Needs desktop width to shine; the most visually dense.`,
    },
    {
      k: `D`,
      name: `Property`,
      what: `Version B with the property as a sticky sidebar card: photo, facts, section chips, key facts and approval path. The main column opens with the verified band, the headline answer and the three build numbers.`,
      best: `Homeowners and buyers who want the property in view while reading the answers.`,
      trade: `Narrower reading column; the sidebar gets long on short screens and scrolls on its own.`,
    },
    {
      k: `E`,
      name: `Cards`,
      what: `Version D with every rule section as one card: the title sits inside the card, and each rule reads as a row with its icon and name, the answer and why, an outline mark, and View Details.`,
      best: `Homeowners scanning rule by rule, in the same row layout as the Build Guidelines card.`,
      trade: `Longer page; the cards need desktop width for the three-column rows.`,
    },
    {
      k: `F`,
      name: `Limits`,
      what: `Version E with setbacks folded into What limits the house: the separate setbacks card is gone, and the setbacks rule opens to show every setback, porch, projection and garage rule.`,
      best: `Homeowners who want each limit and its details in one place, with no repeated setback tables.`,
      trade: `Setback details sit one click deeper, inside the setbacks rule.`,
    },
    {
      k: `G`,
      name: `Headline`,
      what: `Version F with the scenario-matrix headline: the build potential band (high, moderate, low, max reached) in bold with a gradient, and a one-line subheadline with what stands, the lot, the zone and what the city allows.`,
      best: `Testing the new headline and subheadline copy from the Build guidelines scenario matrix.`,
    },
  ],
  Ve = [`4 bed`, `2.5 bath`, `2,640\xA0ft² home`, `24,000\xA0ft² lot (120 × 200\xA0ft)`, `Zone R-40`, `APN 1204-0031-007`, `Built 1987`],
  He = [
    { k: `Room to grow`, v: `9,360\xA0ft² more floor area` },
    { k: `What limits the build`, v: `Lot coverage, 20%` },
    { k: `Accessory dwelling`, v: `Yes, attached, by right` },
    { k: `Homes allowed on this lot`, v: `1 single-family home` },
    { k: `Site`, v: `Level lot` },
    { k: `Max height`, v: `35\xA0ft, 2.5 stories` },
  ],
  Ue = [
    U(`Lot area`, `24,000\xA0ft²`, `c`, { sub: `Ocean Bay County Assessor, Jul 2026` }),
    U(`Max lot coverage`, `20%`, `c`, { sub: `Township Code §245-14(C)` }),
    U(`Largest footprint`, `4,800\xA0ft²`, `k`, { sub: `24,000 × 20%` }),
    U(`Stories allowed`, `2.5`, `c`, { sub: `§245-14(B). The half story is up to 50% of the floor below.` }),
    U(`Max floor area`, `12,000\xA0ft²`, `k`, { sub: `4,800 × 2.5 stories` }),
  ],
  We = [
    U(`Buildable area (inside setbacks)`, `12,150\xA0ft²`, `k`, { how: `(120 − 30) × (200 − 65)` }),
    U(`Setback loss`, `49%`, `k`, { note: `Share of the lot where buildings cannot go.`, how: `1 − (12,150 ÷ 24,000)` }),
    U(`Buildable width × depth`, `90 × 135\xA0ft`, `k`, { how: `120 − 30, 200 − 65` }),
    U(`Effective FAR`, `0.50`, `k`, { how: `12,000 ÷ 24,000` }),
    U(`Buildable area of the lot`, `20%`, `k`, { how: `4,800 ÷ 24,000` }),
    U(`Width / depth used`, `75% / 68%`, `k`, { how: `90 ÷ 120, 135 ÷ 200` }),
  ],
  Ge = [38, 42, 55, 36],
  Ke = [
    {
      num: 1,
      name: `Add on`,
      total: `12,000`,
      delta: `+9,360\xA0ft²`,
      foot: `1,980 + 2,820 = 4,800\xA0ft²`,
      far: `4,800 × 2.5 stories = 12,000\xA0ft²`,
      share: `100%`,
      stories: `Up to 2.5`,
      change: `+9,360\xA0ft²`,
      homes: `1`,
      approval: `Building permit`,
      exist: !0,
      neu: [93, 30, 60, 47],
      footN: 4800,
      farN: 12e3,
      exF: 1980,
      exA: 2640,
    },
    {
      num: 2,
      name: `Rebuild`,
      total: `12,000`,
      delta: `+9,360\xA0ft²`,
      foot: `4,800\xA0ft² (new home)`,
      far: `4,800 × 2.5 stories = 12,000\xA0ft²`,
      share: `100%`,
      stories: `Up to 2.5`,
      change: `+9,360\xA0ft²`,
      homes: `1`,
      approval: `Building permit`,
      exist: !1,
      neu: [40, 30, 80, 60],
      footN: 4800,
      farN: 12e3,
      exF: 0,
      exA: 0,
    },
    {
      num: 3,
      name: `Add an ADU`,
      total: `3,432`,
      delta: `+792\xA0ft² second home`,
      foot: `1,980 + 792 = 2,772\xA0ft²`,
      far: `2,640 + 792 ADU = 3,432\xA0ft²`,
      share: `58%`,
      stories: `2 + 1-story ADU`,
      change: `+792\xA0ft²`,
      homes: `1 + ADU`,
      approval: `Building permit (owner occupancy)`,
      exist: !0,
      neu: [93, 42, 22, 36],
      footN: 2772,
      farN: 3432,
      exF: 1980,
      exA: 2640,
    },
    {
      num: 4,
      name: `As is`,
      total: `2,640`,
      delta: `Today`,
      foot: `1,980\xA0ft²`,
      far: `2,640\xA0ft²`,
      share: `41%`,
      stories: `2`,
      change: `None`,
      homes: `1`,
      approval: `None needed`,
      exist: !0,
      neu: null,
      footN: 1980,
      farN: 2640,
      exF: 1980,
      exA: 2640,
    },
  ],
  qe = [
    [`Footprint`, (e) => e.foot.split(` = `).pop(), (e) => (e.foot.includes(` = `) ? e.foot.split(` = `)[0] : ``)],
    [`Share of the 4,800\xA0ft² coverage limit`, (e) => e.share, () => ``],
    [`Stories`, (e) => e.stories, () => ``],
    [`Floor area`, (e) => e.far.split(` = `).pop(), (e) => (e.far.includes(` = `) ? e.far.split(` = `)[0] : ``)],
    [`Change from today`, (e) => e.change, () => ``],
    [`Homes on the lot`, (e) => e.homes, () => ``],
  ],
  Je = [
    {
      id: `zoning`,
      page: 5,
      title: `Zoning`,
      q: `What does the zoning say?`,
      sub: `The property record, the district, and the rules that shape the house.`,
      groups: [
        {
          title: `Property and lot`,
          sub: `From the county assessor and GIS parcel layer.`,
          rows: [
            U(`Jurisdiction`, `Larchmere Township (township)`),
            U(`County`, `Ocean Bay County, NJ`),
            U(`Legal description`, `Wren Hollow Estates, Block 31, Lot 7`),
            U(`Platted lots on parcel`, `1`),
            U(`Lot area (tax record)`, `24,000\xA0ft²`, `c`, { src: `Ocean Bay County Assessor` }),
            U(`Lot area (GIS shape)`, `23,880\xA0ft²`, `k`, {
              note: `Within 1% of the tax record, so the tax record is used for every calculation.`,
              how: `Area of the parcel polygon`,
            }),
            U(`Lot area (acres)`, `0.55 ac`, `k`, { how: `24,000 ÷ 43,560` }),
            U(`Lot width × depth`, `120 × 200\xA0ft`),
            U(`Lot type`, `Interior`),
            U(`Street frontage`, `120\xA0ft on Wren Hollow Lane`),
            U(`Street frontages`, `1`),
          ],
        },
        {
          title: `District and building rules`,
          sub: `Larchmere Township Code Ch. 245`,
          rows: [
            U(`District intent`, `Low-density single-family neighborhoods on large lots with open, landscaped yards.`, `c`, { src: `§245-12` }),
            U(`Second-floor deck or balcony`, `Permitted`, `c`, {
              note: `Elevated decks must be 15\xA0ft from side lot lines and 30\xA0ft from the rear lot line. Shown because the code addresses upper decks directly.`,
            }),
            U(`Min lot area`, `40,000\xA0ft²`),
            U(`Min lot width`, `150\xA0ft`),
            U(`Min open space`, `Not regulated`, `c`, {
              note: `Open land is protected by the 35% impervious limit and the 50% landscaped front yard instead.`,
            }),
            U(`Lot conforming`, `No, preexisting undersized lot`, `c`, { note: `Lots recorded before 1978 may be built on using R-40 setbacks and coverage.` }),
            U(`FAR (code)`, `Not regulated`),
          ],
        },
      ],
    },
    {
      id: `floors`,
      page: 6,
      title: `Floors and accessory structures`,
      q: `What counts as floor area, and what can go in the yard?`,
      sub: `What counts as floor area and stories above and below the main floors, plus fences, sheds and pools.`,
      groups: [
        {
          title: `Half story, attic, and basement`,
          sub: `Above and below the main floors.`,
          rows: [
            U(`Half story (the .5 in 2.5 stories)`, `Up to 50% of the floor below, under the roof`, `c`, {
              note: `Must sit under a pitched roof, with knee walls no taller than 4\xA0ft.`,
              src: `§245-4, definitions`,
            }),
            U(`Attic`, `Space with a ceiling under 7\xA0ft does not count as floor area`, `c`, {
              note: `Area at 7\xA0ft or more counts toward the half story.`,
            }),
            U(`Finished attic`, `Allowed as living space`),
            U(`Basement`, `Allowed`, `c`),
            U(`Basement as floor area`, `Not counted when the floor above is 2\xA0ft or less above grade`),
            U(`Basement as a story`, `Counts as a story when the floor above is more than 6\xA0ft above grade`),
            U(`Finished basement`, `Allowed as living space, with egress windows`),
          ],
        },
        {
          title: `Fences and accessory structures`,
          sub: `How tall fences can be, and how far sheds and pools must sit from your property lines.`,
          rows: [
            U(`Fence height, front yard`, `4\xA0ft maximum`),
            U(`Fence height, side and back yards`, `6\xA0ft maximum`),
            U(`Accessory building height (sheds, studios)`, `15\xA0ft maximum`),
            U(`Total accessory building area`, `No separate cap; counts toward the 4,800\xA0ft² coverage limit`),
            U(`Pool distance from side and back property lines`, `12\xA0ft minimum`),
            U(`Corner visibility area (no tall fences or plants)`, `Does not apply, this is not a corner lot`),
          ],
        },
      ],
    },
    {
      id: `density`,
      page: 7,
      title: `Density`,
      q: `How many homes can this lot hold?`,
      sub: `How many homes this lot can hold, and which rule decides it. Multifamily standards appear only on reports for zones that allow two or more homes; R-40 does not.`,
      groups: [
        {
          title: `Density`,
          sub: ``,
          rows: [
            U(`Homes allowed`, `1 home`, `c`, { note: `The lot of record rule guarantees one single-family home on this lot.` }),
            U(`Controlling rule`, `Lot of record (§245-9)`),
            U(`Existing vs allowed`, `1 of 1; no added primary homes`, `c`, {
              note: `An attached ADU is still possible because ADUs do not count toward density here.`,
            }),
            U(`ADUs count toward density`, `No`),
            U(`Density method`, `Units per acre`),
            U(`Max density`, `1 home / acre`),
            U(`Rounding rule`, `Round down`),
            U(`Area basis`, `Gross lot area`),
            U(`Net developable area`, `24,000\xA0ft²`, `k`, { how: `No wetlands, steep slopes, or right-of-way deductions` }),
            U(`Min lot area per home`, `40,000\xA0ft²`),
            U(`Min density`, `None`),
            U(`Max homes per building`, `1`),
            U(`Comp plan density cap`, `1 home / acre (Low Density Residential)`),
            U(`Local density bonus`, `None`),
            U(`State law unit bonus`, `None in NJ`),
            U(`Lot split eligible`, `No`),
          ],
        },
      ],
    },
    {
      id: `setbacks`,
      page: 8,
      title: `Setbacks and garage`,
      q: `How close to the lot lines can I build?`,
      sub: `Setbacks, porches, projections, road rules, and garages.`,
      groups: [
        {
          title: `Setbacks`,
          sub: `§245-14(A)`,
          rows: [
            U(`Front`, `35\xA0ft`, `c`, { src: `§245-14(A)` }),
            U(`Each side`, `15\xA0ft`, `c`, { src: `§245-14(A)` }),
            U(`Rear`, `30\xA0ft`, `c`, { src: `§245-14(A)`, note: `A 10\xA0ft utility easement sits inside this setback.` }),
          ],
        },
        {
          title: `Additional setback information`,
          sub: `Porches, projections, and road rules.`,
          rows: [
            U(`Front porch`, `May extend 8\xA0ft into front setback`, `c`, {
              note: `Open porches, covered or uncovered, may project 8\xA0ft. Enclosed porches follow the full setback. Covered porches count toward lot coverage.`,
              src: `§245-31`,
            }),
            U(`Lot type`, `Interior`),
            U(`Frontage road`, `Wren Hollow Lane, local street`),
            U(`Highway setback`, `Not applicable (local street)`),
            U(`Prevailing front setback`, `Not used in R-40`),
            U(`Other projections`, `Eaves 2\xA0ft; steps 5\xA0ft; bay windows 2\xA0ft`, `c`, { src: `§245-31` }),
          ],
        },
        {
          title: `Garage`,
          sub: `Attached garages follow the house setbacks. Detached garages have their own.`,
          rows: [
            U(`Attached garage, front`, `35\xA0ft`, `c`, { note: `An attached garage is part of the house and follows the same setbacks.` }),
            U(`Detached garage, front`, `Behind the front of the house`, `c`, {
              note: `A detached garage cannot sit closer to the street than the front wall of the house, and never less than 35\xA0ft.`,
            }),
            U(`Attached garage, side`, `15\xA0ft`),
            U(`Detached garage, side`, `10\xA0ft`),
            U(`Attached garage, rear`, `30\xA0ft`),
            U(`Detached garage, rear`, `10\xA0ft`),
            U(`Existing garage`, `2-car attached, 480\xA0ft²`),
            U(`Counts toward lot coverage`, `Yes, attached and detached`),
            U(`Detached garage, max height`, `18\xA0ft`),
            U(`Detached garage, max size`, `900\xA0ft²`),
          ],
        },
      ],
    },
    {
      id: `adu`,
      page: 9,
      title: `Parking and accessory dwelling`,
      q: `Can I add a second home?`,
      sub: `Spaces required for the main home, and second-unit options on this lot.`,
      groups: [
        {
          title: `Parking`,
          sub: `Spaces required for the main home.`,
          rows: [
            U(`Required for 4 bedrooms`, `2.5 spaces`),
            U(`Each added bedroom`, `+0.5 space`),
            U(`Garage spaces count`, `Yes`, `a`, {
              note: `Based on township zoning office practice. Confirm with the township when your plans rely on the garage to meet the requirement.`,
            }),
            U(`Max driveway width`, `20\xA0ft`),
          ],
        },
        {
          title: `Accessory dwelling`,
          sub: `Second-unit options on this lot.`,
          rows: [
            U(`Attached ADU`, `Permitted by right`),
            U(`Detached ADU`, `Conditional use`, `c`, { note: `Requires a Planning Board hearing. Plan 3 to 4 months.` }),
            U(`ADUs allowed per lot`, `1`),
            U(`Max ADU size`, `792\xA0ft²`, `k`, { how: `Lesser of 800\xA0ft² and 30% of 2,640` }),
            U(`Owner occupancy`, `Required`),
            U(`ADU parking`, `1 space`),
            U(`Kitchen allowed`, `Yes`),
            U(`State ADU law`, `No statewide mandate`),
            U(`ADU height`, `35\xA0ft attached; 20\xA0ft detached`),
            U(`Detached ADU distance from side and back property lines`, `10\xA0ft minimum`),
            U(`Junior ADU (JADU)`, `Not addressed in the township code`, `a`, {
              note: `A JADU is a small unit of up to about 500\xA0ft² created inside the existing home. New Jersey has no JADU law, and this township’s code does not address one.`,
            }),
          ],
        },
      ],
    },
    {
      id: `home`,
      page: 10,
      title: `Existing home and terrain`,
      q: `What is on the lot today?`,
      sub: `The house from assessor records, plus slope and level ground.`,
      groups: [
        {
          title: `Existing home`,
          sub: `From assessor records.`,
          rows: [
            U(`Living area`, `2,640\xA0ft²`),
            U(`Total footprint`, `1,980\xA0ft²`),
            U(`Current coverage`, `8.3%`, `k`, { how: `1,980 ÷ 24,000` }),
            U(`Remaining footprint`, `2,820\xA0ft²`, `k`, { how: `4,800 − 1,980` }),
            U(`Stories`, `2`),
            U(`Units`, `1`),
          ],
        },
        {
          title: `Terrain`,
          sub: `Slope and level ground on the lot.`,
          rows: [
            U(`Average slope`, `3.8%`, `c`, { note: `Gentle grade. No special grading or foundation design expected.` }),
            U(`Level pad area`, `21,400\xA0ft²`, `k`, {
              note: `89% of the lot is level enough to build on without major grading.`,
              how: `Area under 10% slope`,
            }),
            U(`Hillside rules`, `Do not apply`),
            U(`Max slope`, `9.2%`),
            U(`Slope-based reductions`, `None (start above 15% slope)`),
          ],
        },
      ],
    },
    {
      id: `site`,
      page: 11,
      title: `Utilities, site, and uses`,
      q: `What about the land?`,
      sub: `Sewer, environmental layers, and what the R-40 district allows.`,
      groups: [
        {
          title: `Utilities and septic`,
          sub: `Sewer and service lines.`,
          rows: [
            U(`Sewer`, `Public sewer, Larchmere MUA`),
            U(`Septic`, `Not applicable, the home is on public sewer`, `c`, { note: `On septic lots, adding bedrooms can require a larger system.` }),
            U(`Utility easement`, `10\xA0ft along the rear lot line`, `c`, { note: `No buildings in the easement.`, src: `County GIS` }),
          ],
        },
        {
          title: `Site conditions and landscaping`,
          sub: `Environmental layers and front-yard planting.`,
          rows: [
            U(`Min landscaped front yard`, `50%`, `c`, { note: `Half the front yard must stay planted. Limits driveway and front additions.`, src: `Ch. 248` }),
            U(`Landscape plan required`, `No, not for a single-family home`),
            U(`Required trees`, `3 trees`, `k`, { how: `1 tree per 8,000\xA0ft² of lot: 24,000 ÷ 8,000` }),
            U(`Wetlands`, `None mapped`),
            U(`Deed restrictions`, `Check title for subdivision covenants`, `a`, {
              note: `Subdivision covenants can limit additions or second units even where zoning allows them.`,
            }),
          ],
        },
      ],
    },
  ],
  Ye = [
    {
      t: `Permitted by right`,
      tone: `success`,
      color: `#38514a`,
      items: [`Single-family home · §245-13(A)`, `Family day care, up to 6 · §245-13(A)`, `Agriculture, non-commercial · §245-13(A)`],
    },
    {
      t: `Accessory to the home`,
      tone: `success`,
      color: `#38514a`,
      items: [`Attached ADU · §245-13(B)`, `Home occupation, minor · §245-13(B)`, `Garage, shed, pool · §245-13(B)`],
    },
    { t: `Conditional (zoning officer review)`, tone: `info`, color: `#3f4e63`, items: [`Bed and breakfast, 2 rooms · §245-13(C)`] },
    {
      t: `Special exception (Planning Board hearing)`,
      tone: `info`,
      color: `#3f4e63`,
      items: [`Detached ADU · §245-13(D)`, `House of worship · §245-13(D)`, `School · §245-13(D)`],
    },
    { t: `Not allowed`, tone: `error`, color: `#591b2a`, items: [`Duplex or two-family · §245-13(E)`, `Multifamily · §245-13(E)`, `Townhouse · §245-13(E)`] },
  ],
  Xe = [
    {
      t: `Permitted`,
      color: `#38514a`,
      bg: `#edf5f1`,
      line: `rgba(56,81,74,.18)`,
      sym: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22ugG%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%237cc09d%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%232f6b4f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22url(%23ugG)%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2211.5%22%20fill%3D%22none%22%20stroke%3D%22rgba(20%2C70%2C45%2C.35)%22%20stroke-width%3D%221%22%2F%3E%3Cpath%20d%3D%22M7.3%2012.3l3.1%203.1%206.4-6.6%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.3%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
      groups: [
        { label: `By right`, src: 0 },
        { label: `Accessory to the home`, src: 1 },
      ],
    },
    {
      t: `Conditional`,
      color: `#7A5410`,
      bg: `#FDF6E6`,
      line: `#E9CF8F`,
      sym: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22ugY%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ffe078%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23e8b840%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22url(%23ugY)%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2211.5%22%20fill%3D%22none%22%20stroke%3D%22rgba(150%2C110%2C20%2C.35)%22%20stroke-width%3D%221%22%2F%3E%3Cpath%20d%3D%22M12%206.6v6.8%22%20stroke%3D%22%236e4e0a%22%20stroke-width%3D%222.3%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2217.1%22%20r%3D%221.35%22%20fill%3D%22%236e4e0a%22%2F%3E%3C%2Fsvg%3E`,
      groups: [
        { label: `Conditional · zoning officer review`, src: 2 },
        { label: `Special exception · Planning Board hearing`, src: 3 },
      ],
    },
    {
      t: `Not allowed`,
      color: `#591b2a`,
      bg: `var(--breezy-color-primitives-feedback-error-lightest, #fbeff0)`,
      line: `rgba(89,27,42,.18)`,
      sym: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22ugR%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ec9097%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23a8323f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22url(%23ugR)%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2211.5%22%20fill%3D%22none%22%20stroke%3D%22rgba(110%2C20%2C30%2C.35)%22%20stroke-width%3D%221%22%2F%3E%3Cpath%20d%3D%22M8%208l8%208M16%208l-8%208%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.3%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
      groups: [{ label: ``, src: 4 }],
    },
  ],
  W = (e, t, n) => ({ n: e, ref: t, mine: !!n }),
  Ze = {
    "Single family": [
      [W(`Single-family home`, `§245-13(A)`, 1), W(`Family day care, up to 6`, `§245-13(A)`), W(`Agriculture, non-commercial`, `§245-13(A)`)],
      [W(`Attached ADU`, `§245-13(B)`), W(`Home occupation, minor`, `§245-13(B)`), W(`Garage, shed, pool`, `§245-13(B)`)],
      [W(`Bed and breakfast, 2 rooms`, `§245-13(C)`)],
      [W(`Detached ADU`, `§245-13(D)`), W(`House of worship`, `§245-13(D)`), W(`School`, `§245-13(D)`)],
      [W(`Duplex or two-family`, `§245-13(E)`), W(`Multifamily`, `§245-13(E)`), W(`Townhouse`, `§245-13(E)`)],
    ],
    "Two family": [
      [W(`Two-family home, shared wall`, `§245-14(A)`, 1), W(`Single-family home`, `§245-14(A)`), W(`Family day care, up to 6`, `§245-14(A)`)],
      [W(`Home occupation, minor`, `§245-14(B)`), W(`Garage, shed, pool`, `§245-14(B)`)],
      [W(`Bed and breakfast, 2 rooms`, `§245-14(C)`)],
      [W(`House of worship`, `§245-14(D)`), W(`School`, `§245-14(D)`)],
      [W(`Multifamily, 3+ units`, `§245-14(E)`), W(`Townhouse`, `§245-14(E)`)],
    ],
    Duplex: [
      [W(`Duplex, 2 units in one building`, `§245-14(A)`, 1), W(`Single-family home`, `§245-14(A)`), W(`Two-family home`, `§245-14(A)`)],
      [W(`Home occupation, minor`, `§245-14(B)`), W(`Garage, shed, pool`, `§245-14(B)`)],
      [W(`Bed and breakfast, 2 rooms`, `§245-14(C)`)],
      [W(`House of worship`, `§245-14(D)`), W(`School`, `§245-14(D)`)],
      [W(`Multifamily, 3+ units`, `§245-14(E)`), W(`Townhouse`, `§245-14(E)`)],
    ],
    Townhome: [
      [W(`Townhomes, 2 to 8 units`, `§245-16(A)`, 1), W(`Two-family home or duplex`, `§245-16(A)`), W(`Single-family home`, `§245-16(A)`)],
      [W(`Garage, shed`, `§245-16(B)`), W(`Home occupation, minor`, `§245-16(B)`)],
      [W(`Shared clubhouse or amenity`, `§245-16(C)`)],
      [W(`House of worship`, `§245-16(D)`), W(`School`, `§245-16(D)`)],
      [W(`Multifamily over 8 units`, `§245-16(E)`), W(`Commercial uses`, `§245-16(E)`)],
    ],
  };
function Qe(e, t) {
  let n = (Ze[e] || Ze[`Single family`]).map((e) => e.slice());
  if (!t) {
    let e = n[0].findIndex((e) => e.mine);
    e >= 0 && n[3].unshift(n[0].splice(e, 1)[0]);
  }
  return Xe.map((e) => ({
    ...e,
    groups: e.groups.map((e) => ({ label: e.label, items: n[e.src].map((e) => ({ ...e, fw: e.mine ? 700 : 400 })) })).filter((e) => e.items.length),
  }));
}
var $e = (e) => `data:image/svg+xml,` + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">` + e + `</svg>`),
  et = {
    c: $e(
      `<circle cx="10" cy="10" r="8.25" fill="none" stroke="#38514a" stroke-width="1.5"/><path d="M6.4 10.3l2.4 2.4 4.8-5" fill="none" stroke="#38514a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
    k: $e(
      `<circle cx="10" cy="10" r="8.25" fill="none" stroke="#3f4e63" stroke-width="1.5"/><circle cx="10" cy="6.3" r="1" fill="#3f4e63"/><path d="M10 9.2v5" stroke="#3f4e63" stroke-width="1.5" stroke-linecap="round"/>`,
    ),
    a: $e(
      `<path d="M10 2.6 18.2 16.8H1.8Z" fill="none" stroke="#8e5f3e" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 7.6v4.4" stroke="#8e5f3e" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="14.4" r=".95" fill="#8e5f3e"/>`,
    ),
  },
  tt = {
    "245-4": {
      name: `Definitions`,
      text: `“Half story”: a story under a pitched roof whose floor area is no more than 50% of the floor below, with knee walls no taller than 4\xA0ft. “Story” excludes a basement whose floor above is 6\xA0ft or less above grade.`,
    },
    "245-9": {
      name: `Lots of record`,
      text: `A lot lawfully created and recorded before this chapter was adopted may be used for one single-family dwelling, even where it does not meet the current minimum lot area or width, provided every other standard of the district is met.`,
    },
    "245-12": {
      name: `R-40 Low Density Residential: purpose`,
      text: `The R-40 district preserves low-density single-family neighborhoods on large lots with open, landscaped yards.`,
    },
    "245-13": {
      name: `R-40: uses`,
      text: `Uses in the R-40 district are permitted, accessory, conditional, special exception or prohibited as listed in this section.`,
      p: {
        A: [`Permitted uses`, `Single-family detached dwellings; family day care homes for up to 6 children; non-commercial agriculture.`],
        B: [`Accessory uses`, `Attached accessory dwelling units; minor home occupations; private garages, sheds and swimming pools.`],
        C: [`Conditional uses`, `Bed and breakfast with no more than 2 guest rooms, subject to review by the zoning officer.`],
        D: [
          `Special exceptions`,
          `Detached accessory dwelling units, houses of worship and schools, subject to Planning Board approval after a public hearing.`,
        ],
        E: [`Prohibited uses`, `Two-family and multifamily dwellings, townhouses, and short-term rentals of less than 30 days.`],
      },
    },
    "245-14": {
      name: `R-40: area, bulk and yard standards`,
      text: `Minimum lot area 40,000\xA0ft² per dwelling; maximum density 1 dwelling per acre; minimum lot width 150\xA0ft.`,
      p: {
        A: [`Yards (setbacks)`, `Front yard 35\xA0ft; each side yard 15\xA0ft; rear yard 30\xA0ft.`],
        B: [
          `Height`,
          `Maximum height 35\xA0ft, measured from average finished grade to the midpoint of a pitched roof, or 30\xA0ft for a flat roof. Maximum 2.5 stories. Chimneys and cupolas may extend 5\xA0ft above the limit.`,
        ],
        C: [`Lot coverage`, `Buildings and roofed structures, including garages and covered porches, shall not cover more than 20% of the lot area.`],
        D: [`Impervious surface`, `Roofs, driveways, walks and patios together shall not exceed 35% of the lot area.`],
        E: [`Prohibited uses`, `Uses not listed as permitted, accessory or conditional are prohibited.`],
      },
    },
    "245-16": {
      name: `Multifamily districts: uses`,
      text: `Uses in the multifamily districts are permitted, accessory, conditional or prohibited as listed in this section.`,
    },
    "245-11": {
      name: `Zoning districts and zoning map`,
      text: `The township is divided into the zoning districts listed in this section. District boundaries are shown on the Zoning Map, which is part of this chapter.`,
    },
    "245-15": {
      name: `Village residential districts (R-7.5, MR-1): area, bulk and yard standards`,
      text: `Minimum lot area 7,500 ft² and width 50 ft. Maximum height 35 ft and 2.5 stories. Floor area may not exceed 0.50 of the lot area. Buildings may cover up to 30% of the lot.`,
    },
    "245-17": {
      name: `Multifamily districts (RM-8, RM-12): area, bulk and yard standards`,
      text: `Minimum lot area, lot width, height, stories, coverage, floor area ratio and impervious surface for each multifamily district are listed in the schedule in this section.`,
    },
    "245-18": {
      name: `Townhomes on unit lots`,
      text: `Townhomes may be built on unit lots within a development parcel. Unit lot area and width, shared walls on the lot line and the number of homes per row are set in this section.`,
    },
    "245-19": {
      name: `Density calculation`,
      text: `Density is the lot area divided by the area required per home for the district, rounded down to a whole number, after the deductions listed in this section.`,
    },
    "245-20": { name: `Lot splits and subdivision`, text: `A lot may be split only when each new lot meets the minimum lot area and width of its district.` },
    "245-24": {
      name: `Accessory dwelling units`,
      text: `One accessory dwelling unit is allowed per lot with a home, attached or detached, subject to the size, height, setback, parking and occupancy rules in this section.`,
    },
    "245-27": {
      name: `Off-street parking`,
      text: `Off-street parking is required for each home as listed in this section and in the NJ Residential Site Improvement Standards. Garage spaces count toward the requirement.`,
    },
    "245-29": {
      name: `Fences, walls and accessory structures`,
      text: `Fence heights by yard, accessory building size and height, distance from property lines, pools and the corner visibility area are set in this section.`,
    },
    "248-6": {
      name: `Landscaping: required plantings`,
      text: `Front yards must keep the minimum landscaped area for the district. A landscape plan and street trees are required for new homes and major additions.`,
    },
    "245-31": {
      name: `Permitted projections into required yards`,
      text: `Open, unroofed porches may extend up to 8\xA0ft into a required front yard. Eaves may project 2\xA0ft, steps 5\xA0ft and bay windows 2\xA0ft into any required yard.`,
    },
  };
function nt(e, t, n, r) {
  let i = [`wren`, `wrenCond`, `linden`, `linden27`, `maple`, `harbor`].includes(e),
    a = { linden: `245-15`, linden27: `245-15`, maple: `245-17`, harbor: `245-17` }[e] || `245-14`,
    o = { linden: `245-15`, linden27: `245-15`, maple: `245-16`, harbor: `245-16` }[e] || `245-13`,
    s = r.toLowerCase(),
    c = n.toLowerCase();
  return e === `cypress`
    ? t === `zoning`
      ? `Marlow County Development Services`
      : /septic|well|perc|drainfield|sewer|water/.test(s)
        ? `Marlow County Health Dept.`
        : /covenant/.test(s)
          ? `County deed records`
          : /flood/.test(s)
            ? `FEMA flood map`
            : /slope/.test(s)
              ? `USGS 3DEP elevation`
              : t === `home`
                ? `Marlow County Appraisal District`
                : `County GIS`
    : e === `tuxedo`
      ? t === `zoning` || /parking|garage/i.test(s + c)
        ? `LAMC Sec. 12.21 C.10 and 12.21 A.4`
        : t === `adu`
          ? `LAMC Sec. 12.22 A.33 and state ADU law`
          : /basement/i.test(s)
            ? `LAMC Sec. 12.21.1`
            : /fire|brush|sprinkler/.test(s + c)
              ? `CAL FIRE hazard zones`
              : /slope|pad/.test(s) || /terrain/.test(c)
                ? `USGS 3DEP elevation`
                : t === `home`
                  ? `Los Angeles County Assessor`
                  : `ZIMAS (Los Angeles City Planning)`
      : e === `canyon`
        ? t === `zoning` || /parking/.test(c)
          ? `BHMC Title 10, Ch. 3, Art. 25`
          : t === `adu`
            ? `State ADU law`
            : /fire|brush|sprinkler/.test(s + c)
              ? `CAL FIRE hazard zones`
              : /flood/.test(s)
                ? `FEMA flood map`
                : /deed/.test(s)
                  ? `County deed records`
                  : /slope|pad/.test(s) || /terrain/.test(c)
                    ? `USGS 3DEP elevation`
                    : t === `home`
                      ? `Los Angeles County Assessor`
                      : `County GIS`
        : i
          ? t === `zoning` && /property and lot/.test(c)
            ? /gis|frontage|waterfront|lot type|width/.test(s)
              ? `County GIS`
              : `Ocean Bay County Assessor`
            : t === `zoning`
              ? /^(district|base district|zoning code|zoning map)$/.test(s)
                ? `§245-11`
                : /classification|intent/.test(s)
                  ? `§` + o
                  : /conforming/.test(s)
                    ? `§245-9`
                    : /deck|balcony/.test(s)
                      ? `§245-31`
                      : /height|stor|roof/.test(s)
                        ? `§` + a + `(B)`
                        : /coverage|far|floor area/.test(s)
                          ? `§` + a + `(C)`
                          : /impervious/.test(s)
                            ? `§` + a + `(D)`
                            : `§` + a + `(A)`
              : t === `floors`
                ? /basement|attic|half story|dormer/.test(c + ` ` + s) && !/fence|garage/.test(c)
                  ? `§245-4`
                  : `§245-29`
                : t === `density`
                  ? /townhome rules|unit lot|shared wall|per row|subdivision required|rules measured/.test(c + ` ` + s)
                    ? `§245-18`
                    : /^townhome$/.test(s)
                      ? `§` + o
                      : /built today/.test(s)
                        ? `Ocean Bay County Assessor`
                        : /comp plan/.test(s)
                          ? `Township Master Plan`
                          : /state law/.test(s)
                            ? `State law`
                            : /adus count/.test(s)
                              ? `§245-24`
                              : /lot split/.test(s)
                                ? `§245-20`
                                : /min lot area per home|homes per building/.test(s)
                                  ? `§` + a + `(A)`
                                  : `§245-19`
                  : t === `adu`
                    ? /parking/.test(c)
                      ? `§245-27`
                      : /state/.test(s)
                        ? `State ADU law`
                        : `§245-24`
                    : t === `home`
                      ? /terrain/.test(c)
                        ? `USGS 3DEP elevation`
                        : `Ocean Bay County Assessor`
                      : t === `site`
                        ? /flood/.test(s)
                          ? `FEMA FIRM 34029C0312F`
                          : /landscap|tree/.test(s)
                            ? `§248-6`
                            : /deed/.test(s)
                              ? `County deed records`
                              : /wall|sprinkler/.test(s)
                                ? `State building code`
                                : /wetland/.test(s)
                                  ? `NJDEP wetlands map`
                                  : `County GIS`
                        : ``
          : ``;
}
function rt(e) {
  let t = /§\s?(\d+-\d+)((?:\([A-Z0-9]\))*)/.exec(e || ``);
  if (!t) return { has: !1 };
  let n = tt[t[1]],
    r = (/\(([A-Z])\)/.exec(t[2]) || [])[1],
    i = n && n.p && r ? n.p[r] : null;
  return {
    has: !0,
    ref: `§` + t[1] + t[2],
    title: n ? n.name + (i ? ` · ` + i[0] : ``) : `Larchmere Township Code, Ch. 245`,
    text: i ? i[1] : n ? n.text : `The excerpt for this section is not loaded in this sample.`,
  };
}
function it(e) {
  let t = [];
  if ((e.historic && t.push(`Caution: historic`), e.pud && t.push(`Caution: PUD`), e.hoa && t.push(`Caution: HOA`), !t.length)) return null;
  let n = [
    e.historic ? `Historic district: exterior changes need historic review.` : ``,
    e.pud ? `Planned unit development: the PUD plan can replace the base zoning rules.` : ``,
    e.hoa ? `HOA: the homeowners association reviews exterior changes.` : ``,
  ]
    .filter(Boolean)
    .join(` `);
  return {
    tone: `caution`,
    title: t.length > 1 ? `Extra approvals needed` : `Extra approval needed`,
    tags: t,
    text: n + ` The score shows what zoning allows; approval is not guaranteed.`,
  };
}
function at(e) {
  if (!e) return { show: !1, title: ``, text: ``, tags: [], bg: `transparent`, line: `transparent`, fg: `#121212`, tagBg: `transparent`, icon: `` };
  let t =
    e.tone === `caution`
      ? {
          bg: `linear-gradient(160deg, color-mix(in srgb, #FDF6E6 45%, transparent) 0%, color-mix(in srgb, #FDF6E6 85%, transparent) 100%)`,
          line: `transparent`,
          fg: `#7A5410`,
          tagBg: `#F6E3B4`,
          icon: Xe[1].sym,
        }
      : e.tone === `error`
        ? {
            bg: `linear-gradient(160deg, color-mix(in srgb, #FBEFF0 45%, transparent) 0%, color-mix(in srgb, #FBEFF0 85%, transparent) 100%)`,
            line: `transparent`,
            fg: `#591B2A`,
            tagBg: `#F4D8DD`,
            icon: Xe[2].sym,
          }
        : e.tone === `neutral`
          ? {
              bg: `#F3EFED`,
              line: `#DDD3CF`,
              fg: `#36312E`,
              tagBg: `#E6DEDA`,
              icon: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2210.75%22%20fill%3D%22none%22%20stroke%3D%22%23605B57%22%20stroke-width%3D%221.8%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.4%22%20r%3D%221.25%22%20fill%3D%22%23605B57%22%2F%3E%3Cpath%20d%3D%22M12%2010.8v6.4%22%20stroke%3D%22%23605B57%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
            }
          : {
              bg: `linear-gradient(160deg, color-mix(in srgb, #EAF1F8 45%, transparent) 0%, color-mix(in srgb, #EAF1F8 85%, transparent) 100%)`,
              line: `transparent`,
              fg: `#24496B`,
              tagBg: `#D5E3F1`,
              icon: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22ugB%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%2386b4e0%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%233b6894%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22url(%23ugB)%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2211.5%22%20fill%3D%22none%22%20stroke%3D%22rgba(30%2C60%2C95%2C.35)%22%20stroke-width%3D%221%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.2%22%20r%3D%221.35%22%20fill%3D%22%23fff%22%2F%3E%3Cpath%20d%3D%22M12%2010.6v6.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.3%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
            };
  return { show: !0, title: e.title, text: e.text, paras: e.paras || null, tags: (e.tags || []).map((e) => ({ t: e })), ...t };
}
var ot = {
    ok: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22%2338514a%22%2F%3E%3Cpath%20d%3D%22M7%2012.3l3.3%203.3%206.7-6.9%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
    info: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22%233f4e63%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Cpath%20d%3D%22M12%2010.5v7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E`,
    warn: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2212%22%20fill%3D%22%238e5f3e%22%2F%3E%3Cpath%20d%3D%22M12%206.5v7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2217.2%22%20r%3D%221.3%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E`,
  },
  st = [
    [
      `Cover more than 4,800\xA0ft² of the lot with roofed structures.`,
      `No more than 4,800\xA0ft² under roofs`,
      `House, garage, porches and sheds all count toward lot coverage.`,
    ],
    [`Build a second home or duplex. R-40 allows one single-family home.`, `No second home or duplex`, `R-40 allows one single-family home per lot.`],
    [
      `Exceed 35\xA0ft to the roof midpoint (30\xA0ft for flat roofs) or 2.5 stories.`,
      `No taller than 35\xA0ft or 2.5 stories`,
      `Measured to the roof midpoint. Flat roofs stop at 30\xA0ft.`,
    ],
    [
      `Build a detached ADU without a Planning Board conditional use approval.`,
      `No detached ADU without approval`,
      `A detached ADU needs Planning Board conditional use approval first.`,
    ],
    [`Put up a front-yard fence taller than 4\xA0ft.`, `No front fence over 4\xA0ft`, `Front-yard fences must stay 4\xA0ft or lower.`],
    [
      `Pave more than 35% of the lot or plant less than half the front yard.`,
      `No more than 35% paved`,
      `Driveways and patios count, and at least half the front yard stays planted.`,
    ],
  ].map(([e, t, n], r) => ({ n: String(r + 1).padStart(2, `0`), t: e, k: t, d: n })),
  ct = [
    `Order a survey to confirm lot lines and the location of the existing home.`,
    `Review your title report for subdivision covenants.`,
    `Plan 3 to 4 months for Planning Board approval if you want a detached ADU.`,
  ],
  lt = [
    `Code section (§)`,
    `A citation to the township zoning code. §245-14(C) means Chapter 245 (Zoning), section 14, paragraph C. Every rule in this report cites the section it comes from: select any § reference to read that section.`,
  ],
  ut = [
    lt,
    [`Setback`, `The minimum distance a building must stay from a property line. Front, side, and rear setbacks together define where you can build.`],
    [`Buildable area`, `The part of the lot left inside all the setbacks.`],
    [
      `Lot coverage`,
      `The share of the lot covered by roofed buildings, including garages and covered porches. Patios, pools, and driveways usually do not count.`,
    ],
    [`Footprint`, `The ground area a building covers.`],
    [`Floor area`, `Total interior space across all floors.`],
    [`FAR (floor area ratio)`, `Total floor area divided by lot area. A FAR of 0.50 means floor area equal to half the lot size.`],
    [`Binding constraint`, `The one rule that limits your build the most. Here, lot coverage.`],
    [`Density`, `How many homes the zoning allows per acre of land.`],
    [`Lot of record`, `A lot legally created before current rules. It can usually be built on even if it is smaller than today’s minimum.`],
    [`ADU (accessory dwelling unit)`, `A second, smaller home on the same lot, attached to the house or detached.`],
    [`By right`, `Allowed with a standard permit. No public hearing needed.`],
    [`Conditional use`, `Allowed only after a Planning Board hearing and approval.`],
    [`Encroachment`, `A part of a building, such as a porch, steps, or eaves, allowed to extend into a setback.`],
    [`Impervious surface`, `Hard surfaces water cannot soak into: roofs, driveways, patios.`],
    [`Level pad`, `Ground flat enough (under 10% slope) to build on without major grading.`],
    [`Underbuilt Score`, `The share of your lot’s allowed floor area that is not built yet. Higher means more room to grow.`],
  ].map(([e, t]) => ({ t: e, d: t })),
  dt = [
    { d: `Zoning rules`, s: `Larchmere Township Code, Ch. 245 (amended Mar 2026)`, a: `Mar 2026` },
    { d: `Landscaping`, s: `Larchmere Township Code, Ch. 248`, a: `Mar 2026` },
    { d: `Lot and home`, s: `Ocean Bay County Assessor`, a: `Jul 2026` },
    { d: `Parcel shape and roads`, s: `County GIS parcel and road layers`, a: `Sep 2026` },
    { d: `Slope`, s: `GIS slope table from USGS 3DEP 1 m elevation`, a: `2025` },
    { d: `Parking`, s: `NJ Residential Site Improvement Standards`, a: `2024` },
  ],
  ft = `Development potential is calculated from the zoning ordinance, assessor records, and GIS data listed above. This report is informational and is not legal, architectural, or engineering advice. Confirm with the Larchmere Township Zoning Office before designing or financing.`,
  pt = [
    {
      q: `How much of the lot can the house cover?`,
      k: `Lot coverage`,
      a: `4,800\xA0ft²`,
      binding: !0,
      why: `Roofed structures can cover 20% of the lot. That includes the garage and any covered porch. Pools, patios and driveways don’t count. Today you use 1,980\xA0ft², leaving 2,820\xA0ft².`,
      proofs: [
        { m: `c`, t: `20% from Township Code §245-14(C)` },
        { m: `k`, t: `24,000 × 20% = 4,800` },
      ],
    },
    {
      q: `How close to the lot lines can I build?`,
      k: `Setbacks`,
      a: `Front 35 · Sides 15 · Rear 30\xA0ft`,
      why: `35\xA0ft from the front, 15\xA0ft from each side, 30\xA0ft from the rear. That leaves a 90 × 135\xA0ft area to build in, which is 12,150\xA0ft², far more than the 4,800\xA0ft² you can cover. An open front porch may reach 8\xA0ft into the front setback.`,
      proofs: [
        { m: `c`, t: `§245-14(A), porch §245-31` },
        { m: `k`, t: `(120 − 30) × (200 − 65) = 12,150` },
      ],
    },
    {
      q: `How tall can the house be?`,
      k: `Height and stories`,
      a: `35\xA0ft, 2.5 stories`,
      why: `Height is measured from average finished grade to the midpoint of a pitched roof, so the peak can sit above 35\xA0ft. A flat roof is capped at 30\xA0ft and does not allow a half story, which lowers the maximum to 9,600\xA0ft². Chimneys and cupolas may rise 5\xA0ft above the limit.`,
      proofs: [
        { m: `c`, t: `§245-14(B)` },
        { m: `k`, t: `Flat roof: 4,800 × 2 = 9,600` },
      ],
    },
    {
      q: `How many homes can this lot hold?`,
      k: `Density, unit count and minimum lot size`,
      a: `1 home`,
      why: `R-40 allows 1 home per acre and needs 40,000\xA0ft² of lot per home. The lot of record rule guarantees one single-family home on this 24,000\xA0ft² lot. An attached ADU does not count toward density.`,
      proofs: [
        { m: `c`, t: `1 home / acre, 40,000\xA0ft² minimum lot, §245-14` },
        { m: `c`, t: `Lot of record: 1 home (§245-9)` },
      ],
    },
    {
      q: `How much parking do I need?`,
      k: `Parking`,
      a: `2.5 spaces`,
      important: !0,
      why: `A 4-bedroom home needs 2.5 spaces, and each added bedroom adds 0.5. An attached ADU needs 1 more. The driveway can be up to 20\xA0ft wide, and half the front yard must stay planted, so parking can limit an addition before zoning does.`,
      proofs: [
        { m: `c`, t: `NJ Residential Site Improvement Standards, 2024` },
        { m: `a`, t: `Whether garage spaces count: confirm with the township` },
      ],
    },
  ],
  mt = [
    {
      title: `Where it can sit`,
      rows: [
        U(`Front setback`, `35\xA0ft`, `c`, { src: `§245-14(A)`, hl: `setbacks`, view: `plan` }),
        U(`Side setbacks`, `15\xA0ft each`, `c`, { src: `§245-14(A)`, hl: `setbacks`, view: `plan` }),
        U(`Rear setback`, `30\xA0ft`, `c`, { src: `§245-14(A)`, hl: `setbacks`, view: `plan` }),
        U(`Utility easement`, `10\xA0ft, rear`, `c`, { src: `County GIS. Inside the rear setback.`, hl: `easement`, view: `plan` }),
        U(`Open front porch`, `8\xA0ft in`, `c`, { src: `§245-31`, hl: `setbacks`, view: `plan` }),
        U(`Buildable area`, `12,150\xA0ft²`, `k`, { how: `(120 − 30) × (200 − 65)`, hl: `buildable`, view: `plan` }),
      ],
    },
    {
      title: `How much it can cover`,
      rows: [
        U(`Lot coverage`, `4,800\xA0ft²`, `k`, { how: `24,000 × 20%, rate §245-14(C)`, binding: !0, hl: `coverage`, view: `plan` }),
        U(`Used today`, `1,980\xA0ft²`, `k`, { how: `Assessor footprint, 8.3%`, hl: `coverage`, view: `plan` }),
        U(`Impervious surface`, `8,400\xA0ft²`, `k`, { how: `24,000 × 35%, rate §245-14(D)`, hl: `coverage`, view: `plan` }),
        U(`Impervious today`, `Not available`, `a`, { src: `Driveway and patio are not in county records. Needs a survey.` }),
        U(`Effective FAR`, `0.50`, `k`, { how: `12,000 ÷ 24,000` }),
      ],
    },
    {
      title: `How tall it can be`,
      rows: [
        U(`Pitched roof`, `35\xA0ft`, `c`, { src: `To roof midpoint, §245-14(B)`, hl: `height`, view: `section`, roof: `pitched` }),
        U(`Flat roof`, `30\xA0ft`, `c`, { src: `§245-14(B). No half story.`, hl: `height`, view: `section`, roof: `flat` }),
        U(`Stories`, `2.5`, `c`, { src: `Half story up to 50% of floor below`, hl: `half`, view: `section`, roof: `pitched` }),
        U(`Chimneys, cupolas`, `+5\xA0ft`, `c`, { src: `§245-14(B)(2)`, hl: `height`, view: `section` }),
      ],
    },
  ],
  ht = [
    [`b-answer`, `How much can I build?`],
    [`b-options`, `What are my options?`],
  ].concat(
    [...Je].sort((e, t) => (t.id === `setbacks`) - (e.id === `setbacks`)).map((e) => [`b-` + e.id, e.q]),
    [
      [`b-cannot`, `What is not allowed?`],
      [`b-next`, `What do I do next?`],
      [`b-words`, `Words and sources`],
    ],
  ),
  gt = {
    "icons-1": `setbacks`,
    "icons-2": `building-site`,
    "icons-3": `floor-plan`,
    "icons-4": `car`,
    "icons-5": `home-multiple`,
    "icons-6": `garage`,
    "icons-8": `document`,
    "icons-10": `guide`,
    basement: `basement`,
    stories: `2-floors`,
    height: `height`,
  },
  _t = (e) => k[`assets/icons-v3/` + (gt[e] || e) + `.svg`],
  vt = [
    [/basement/i, `basement`],
    [/bedroom/i, `bed`],
    [/bath/i, `bath`],
    [/garage/i, `garage`],
    [/parking|driveway|spaces/i, `car`],
    [/stair/i, `stairs`],
    [/condo|townho|duplex|two.family|multifamily/i, `condo`],
    [/adu|accessory dwelling|jadu|homes|units|density|lot split/i, `home-multiple`],
    [/kitchen|owner occupancy|rental|selling|existing|year built|house|home/i, `house`],
    [/half story|stor/i, `2-floors`],
    [/height|chimney|roof|cupola/i, `height`],
    [/slope|level pad|terrain|hillside|grade/i, `level`],
    [/impervious|pave|coverage/i, `lot-paves`],
    [/setback|porch|projection|easement|buildable|^front|each side|^rear|side setback|frontage|open front|distance/i, `setbacks`],
    [/floor area|footprint|far|living area|home size|attic|dormer|room to grow/i, `floor-plan`],
    [/code|rule|district|zone|zoning|legal|parcel|approval|permit|law/i, `document`],
    [/lot|flood|wetland|overlay|historic|landscap|site|area basis|net developable|fence|shed|pool|corner|road|highway/i, `building-site`],
  ],
  yt = (e) => {
    for (let [t, n] of vt) if (t.test(e)) return _t(n);
    return _t(`blueprint`);
  },
  bt = { zoning: `icons-8`, floors: `icons-3`, density: `icons-5`, setbacks: `icons-1`, adu: `icons-5`, home: `icons-2`, site: `icons-2` },
  xt = (e) => e.toLocaleString(`en-US`),
  St = (e) => e.map(([e, t]) => ({ v: e, l: t })),
  G = (e) => e.map(([e, t]) => ({ k: e, v: t })),
  K = (e, t, n) => ({ title: e, sub: t, rows: n }),
  q = (e, t, n, r, i, a) => ({ id: e, page: t, title: n, q: r, sub: i, groups: a }),
  Ct = [
    lt,
    [`Setback`, `The minimum distance a building must stay from a property line.`],
    [`Buildable area`, `The part of the lot left inside all the setbacks.`],
    [`Lot coverage`, `The share of the lot covered by roofed buildings.`],
    [`Floor area`, `Total interior space across all floors.`],
    [`FAR (floor area ratio)`, `Total floor area divided by lot area.`],
    [`Density`, `How many homes the zoning allows per acre of land.`],
    [`Duplex`, `Two homes in one building on one lot.`],
    [`Townhome`, `Attached homes, each on its own lot with its own entrance.`],
    [`By right`, `Allowed with a standard permit. No public hearing needed.`],
    [`Conditional use`, `Allowed only after a Planning Board hearing and approval.`],
    [`Main zone`, `The zoning district the property sits in.`],
    [`Property type`, `The kind of property: single-family residential, single-family attached, or multifamily residential.`],
    [
      `Subtype`,
      `The kind of home within the property type, such as single-family detached, two-family, townhome, duplex, triplex, or fourplex. The subtype decides which report runs.`,
    ],
    [`Permission`, `How the zone allows the subtype: by right (green), conditional or special (yellow), or not allowed (red).`],
    [`Encroachment`, `A porch, steps, or eaves allowed to extend into a setback.`],
    [`Fire-rated wall`, `A wall built to hold back fire for a set time.`],
    [`Level pad`, `Ground flat enough (under 10% slope) to build on without major grading.`],
    [`Underbuilt Score`, `The share of your lot’s allowed floor area that is not built yet.`],
  ].map(([e, t]) => ({ t: e, d: t })),
  wt = [
    { d: `Zoning rules`, s: `Larchmere Township Code, Ch. 245 (amended Mar 2026)`, a: `Mar 2026` },
    { d: `Landscaping`, s: `Larchmere Township Code, Ch. 248`, a: `Mar 2026` },
    { d: `Lot and home`, s: `Ocean Bay County Assessor`, a: `Jul 2026` },
    { d: `Parcel shape and roads`, s: `County GIS parcel and road layers`, a: `Sep 2026` },
    { d: `Slope`, s: `GIS slope table from USGS 3DEP 1 m elevation`, a: `2025` },
    { d: `Building and fire code`, s: `State building code adoption with township amendments`, a: `2025` },
    { d: `Parking`, s: `NJ Residential Site Improvement Standards`, a: `2024` },
  ],
  Tt = `Development potential is calculated from the zoning ordinance, assessor records, and GIS data listed above. This report is informational and is not legal, architectural, or engineering advice. Confirm with the Larchmere Township Zoning Office before designing or financing.`,
  Et = (e) => e.map(([e, t, n], r) => ({ n: String(r + 1).padStart(2, `0`), t: e, k: t, d: n })),
  J = `Single-family residential`,
  Dt = `Single-family attached`,
  Ot = `Multifamily residential`,
  kt = {
    wren: [`R-40`, J, `Single-family detached`, `By right`, `No`],
    linden27: [`R-7.5`, J, `Single-family detached`, `By right`, `Yes (historic)`],
    linden: [`MR-1`, J, `Single-family detached`, `Conditional`, `Yes (historic)`],
    bonus: [`R-20`, J, `Single-family detached`, `By right`, `No`],
    lotCorner: [`R-10`, J, `Single-family detached`, `By right`, `No`],
    lotThrough: [`R-10`, J, `Single-family detached`, `By right`, `No`],
    lotFlag: [`R-10`, J, `Single-family detached`, `By right`, `No`],
    lotNoShape: [`R-10`, J, `Single-family detached`, `By right`, `No`],
    canyon: [`R-1`, J, `Single-family detached`, `By right`, `Yes (hillside)`],
    tuxedo: [`RE9`, J, `Single-family detached`, `By right`, `Yes (HCR hillside)`],
    ag: [`A Agricultural`, J, `Single-family detached`, `By right`, `No`],
    agBig: [`A Agricultural`, J, `Single-family detached`, `By right`, `No`],
    sfdUnk: [`R-10`, J, `Subtype unknown`, `By right`, `No`],
    twofam: [`R-2`, J, `Two-family (walls attached)`, `By right`, `No`],
    sfaTown: [`RA-5`, Dt, `Townhome/townhouse`, `By right`, `No`],
    sfaTwin: [`RA-5`, Dt, `2 unit attached`, `By right`, `No`],
    sfaUnk: [`R-3`, Dt, `Subtype unknown`, `Conditional (use permit)`, `No`],
    mfr2fam: [`RM-20`, Ot, `Two-family`, `By right`, `No`],
    maple: [`RM-8`, Ot, `Duplex`, `By right`, `No`],
    triplex: [`RM-12`, Ot, `Triplex (3 units)`, `By right`, `No`],
    fourplex: [`RM-12`, Ot, `Fourplex (4 units)`, `By right`, `No`],
    harbor: [`RM-12`, Ot, `Townhome`, `Conditional`, `No`],
    mfr: [`RM-16`, Ot, ``, `By right`, `No`],
    mfrCatch: [`RM-16`, Ot, `Subtype unknown`, `By right`, `No`],
    t2a: [`R7`, J, `Single-family detached`, `By right`, `No`],
    t2b: [`R-2`, J, `Single-family detached`, `By right`, `No`],
    notallowed: [`R-15`, Ot, `Duplex`, `Not allowed`, `No`],
    errlot: [`R-40`, J, `Single-family detached`, `By right`, `No`],
  },
  At = [
    [
      `1 · Single-family residential detached`,
      [
        [`Detached, by right`, `wren`],
        [`Detached, by right + historic`, `linden27`],
        [`Detached, conditional + historic`, `linden`],
        [`Detached, by right + floor area bonus`, `bonus`],
        [`Corner lot (mock)`, `lotCorner`],
        [`Through lot (mock)`, `lotThrough`],
        [`Flag lot (mock)`, `lotFlag`],
        [`Lot shape unknown (mock)`, `lotNoShape`],
        [`Hillside, by right`, `canyon`],
        [`Hillside, by right (Los Angeles)`, `tuxedo`],
        [`Agricultural, 3 acres or less`, `ag`],
        [`Agricultural, over 3 acres`, `agBig`],
        [`Subtype unknown (catch-all)`, `sfdUnk`],
      ],
    ],
    [
      `2 · Single-family residential attached`,
      [
        [`Townhome, 1 unit, by right`, `sfaTown`],
        [`Twin home, max reached`, `sfaTwin`],
        [`Subtype unknown, conditional`, `sfaUnk`],
        [`Two-family on one lot, by right`, `twofam`],
        [`Two-family, by right`, `mfr2fam`],
        [`Duplex, by right`, `maple`],
      ],
    ],
    [
      `3 · Multifamily residential`,
      [
        [`Triplex, by right`, `triplex`],
        [`Fourplex, by right`, `fourplex`],
        [`Townhome, conditional`, `harbor`],
        [`Multifamily (broad), by right`, `mfr`],
        [`Subtype unknown, by right`, `mfrCatch`],
      ],
    ],
    [
      `4 · Tier 2`,
      [
        [`Path A, no score`, `t2a`],
        [`Path B, max build score`, `t2b`],
      ],
    ],
    [`5 · Tier 3: no zoning`, [[`No zoning code`, `cypress`]]],
    [
      `6 · Edge cases`,
      [
        [`Subtype not allowed`, `notallowed`],
        [`Zone under review`, `errzone`],
        [`Missing lot size`, `errlot`],
      ],
    ],
    [`7 · Example`, [[`Every section`, `all`]]],
  ],
  jt = A[`474413c8bc`],
  Mt = [
    [`det`, `1`, `SFR detached`],
    [`att`, `2`, `SFR attached`],
    [`mfr`, `3`, `MFR`],
  ],
  Nt = [
    [`t1`, `Tier 1`],
    [`t2`, `Tier 2`],
    [`t3`, `Tier 3`],
    [`edge`, `Edge cases`],
  ],
  Pt = `https://claude.ai/artifact/`,
  Ft = {
    all: {
      code: `All`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `418 Wren Hollow Ln · every section`,
    },
    wren: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `418 Wren Hollow Ln · R-40`,
      smp: `3jjgkrQGtdGhYojiXBMf35`,
    },
    linden27: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Historic`, `y`],
      tier: `Tier 1`,
      ad: `27 Linden St · R-7.5`,
      smp: `5vWYtUy7gPcAf3MWtSeruU`,
    },
    linden: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `Conditional`,
      units: `1`,
      score: `Yes`,
      cau: [`Conditional + historic`, `y`],
      tier: `Tier 1`,
      ad: `41 Linden St · MR-1`,
      smp: `9DNs14iyavoYv6fJ12UJKV`,
    },
    bonus: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `77 Aspen Way · R-20`,
      smp: ``,
    },
    lotCorner: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Mock: corner lot`, `b`],
      tier: `Tier 1`,
      ad: `90 Hazel St · R-10, corner`,
      smp: ``,
    },
    lotThrough: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Mock: through lot`, `b`],
      tier: `Tier 1`,
      ad: `44 Fenwick Rd · R-10, through`,
      smp: ``,
    },
    lotFlag: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Mock: flag lot`, `b`],
      tier: `Tier 1`,
      ad: `12R Quarry Ln · R-10, flag`,
      smp: ``,
    },
    lotNoShape: {
      code: `1A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Mock: no lot shape`, `b`],
      tier: `Tier 1`,
      ad: `7 Linwood Ct · R-10, no lot shape`,
      smp: ``,
    },
    canyon: {
      code: `1C`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Hillside`, `y`],
      tier: `Tier 1`,
      ad: `1120 Larchmere Canyon Dr · R-1`,
      smp: `XYUaZPBzKDCpc6HxczqnfS`,
    },
    tuxedo: {
      code: `1C2`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Hillside`, `y`],
      tier: `Tier 1`,
      ad: `5502 Tuxedo Ter · RE9-1D-HCR`,
    },
    ag: {
      code: `1D`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `980 Orchard Rd · A`,
      smp: `ERqQiv79JPcowgpwoaV5fj`,
    },
    sfdUnk: {
      code: `1G`,
      t: `det`,
      sub: `Subtype unknown`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`Catch-all`, `y`],
      tier: `Tier 1`,
      ad: `58 Cedar Knoll Rd · R-10`,
      smp: ``,
    },
    agBig: {
      code: `1E`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `2`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 2`,
      ad: `13702 NW 112th Ave, Alachua · A`,
      smp: `RazgphJ6kGbukuQJzNdzLE`,
    },
    twofam: {
      code: `2D`,
      t: `att`,
      sub: `Two-family (walls attached)`,
      perm: `By right`,
      units: `2`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `36 Birch Ln · R-2`,
      smp: `98cobtv6sZknL5iqkjcoMC`,
    },
    sfaTown: {
      code: `2A`,
      t: `att`,
      sub: `Townhome, 1 unit`,
      perm: `By right`,
      units: `1 per lot`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `14 Juniper Row · RA-5`,
      smp: `QiqhmdMt6nezMBupPsRA21`,
    },
    sfaTwin: {
      code: `2B`,
      t: `att`,
      sub: `Twin home, 2 units`,
      perm: `By right`,
      units: `1 per lot`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `62 Alder Ct, Unit B · RA-5`,
      smp: `JzJH295of8VqdjX3m5kwug`,
    },
    sfaUnk: {
      code: `2C`,
      t: `att`,
      sub: `Subtype unknown`,
      perm: `Conditional`,
      units: `1 per lot`,
      score: `Yes`,
      cau: [`Catch-all + conditional`, `y`],
      tier: `Tier 1`,
      ad: `88 Sumac Ct, Unit 4 · R-3`,
      smp: `WfJYPqSgHybZPuAcGWYMM2`,
    },
    mfr: {
      code: `3A`,
      t: `mfr`,
      sub: `Subtype unknown`,
      perm: `By right`,
      units: `2 to max`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `1650 Laurel Ct · RM-16`,
      smp: `PhhNJLbbsh25ogCMdGv7qv`,
    },
    mfrCatch: {
      code: `3A`,
      t: `mfr`,
      sub: `Subtype unknown`,
      perm: `By right`,
      units: `2 to max`,
      score: `Yes`,
      cau: [`Catch-all`, `y`],
      tier: `Tier 1`,
      ad: `1650 Laurel Ct · RM-16`,
      smp: `9nxYVyJMaaEM7N1frvwemu`,
    },
    mfr2fam: {
      code: `2E`,
      t: `att`,
      sub: `Two-family`,
      perm: `By right`,
      units: `2`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `319 Dune Rd · RM-20`,
      smp: `423jSPe8f1CWFtXyj3dn7z`,
    },
    maple: {
      code: `2F`,
      t: `att`,
      sub: `Duplex`,
      perm: `By right`,
      units: `2 to max`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `2215 Maple Crest Dr, Unit A · RM-8`,
      smp: `6a9YCHXZCLeDQbMjmng4Mj`,
    },
    harbor: {
      code: `3D`,
      t: `mfr`,
      sub: `Townhome`,
      perm: `Conditional`,
      units: `1 to max`,
      score: `Yes`,
      cau: [`Conditional + HOA`, `y`],
      tier: `Tier 1`,
      ad: `1408 Harbor View Ct, Unit 2 · RM-12`,
      smp: `Cg7sGK6FFC2VrrroMuXeyW`,
    },
    triplex: {
      code: `3E`,
      t: `mfr`,
      sub: `Triplex`,
      perm: `By right`,
      units: `3`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `3716 Hawthorne Ave · RM-12`,
      smp: `YX2tZedsZqY4ZyWvTtc9cP`,
    },
    fourplex: {
      code: `3F`,
      t: `mfr`,
      sub: `Fourplex`,
      perm: `By right`,
      units: `4`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 1`,
      ad: `3733 Hawthorne Ave · RM-12`,
      smp: `XuwsTnVZxY3UWSrNHftGkW`,
    },
    t2a: {
      code: `4A`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `No`,
      cau: [`None`, ``],
      tier: `Tier 2`,
      ad: `11705 SW Bruce Dr, Beaverton · R7`,
      smp: `JgrGNCBySuibMGvXkkpMGK`,
    },
    t2b: {
      code: `4B`,
      t: `det`,
      sub: `Single-family detached`,
      perm: `By right`,
      units: `1`,
      score: `Yes`,
      cau: [`None`, ``],
      tier: `Tier 2`,
      ad: `816 Calloway St · R-2 (sample)`,
      smp: `4b1PHtGz78Ts9xkPxqP5iQ`,
    },
    cypress: {
      code: `5`,
      t: `any`,
      sub: `Any`,
      perm: `Not regulated`,
      units: `None`,
      score: `No`,
      cau: [`Blue information`, `b`],
      tier: `Tier 3`,
      ad: `5120 Cypress Hollow Rd · No zoning`,
      smp: `4SazKYrj5NJT89vhY2kcua`,
    },
    notallowed: {
      code: `6`,
      t: `any`,
      sub: `Any`,
      perm: `Not allowed`,
      units: `None`,
      score: `No`,
      cau: [`Red banner`, `r`],
      tier: `All tiers`,
      ad: `2231 Maple Crest Dr · R-15`,
      smp: `7mtFQpPT7UHPU22CZG9Tgy`,
    },
    errzone: {
      code: `6`,
      t: `any`,
      sub: `Any`,
      perm: `Any`,
      units: `None`,
      score: `No`,
      cau: [`Blue information`, `b`],
      tier: `All tiers`,
      ad: `77 Orchard Way · Zone under review`,
      smp: `JBmk5wwyC4Au7B9TbD7eBk`,
    },
    errlot: {
      code: `6`,
      t: `any`,
      sub: `Any`,
      perm: `Any`,
      units: `None`,
      score: `No`,
      cau: [`Blue information`, `b`],
      tier: `All tiers`,
      ad: `12 Pine Ridge Rd · R-40`,
      smp: `6YB7b9WGLkfM5gTV6qa9hr`,
    },
  },
  Y = At.flatMap(([e, t]) => t.map(([t, n]) => [t, n, e])),
  X = {
    harbor: {
      rt: { label: `Townhome`, zonePill: `Zone RM-12` },
      hasMax: !1,
      side: {
        city: `Larchmere Township`,
        addr: `1408 Harbor View Ct, Unit 2, Larchmere Township, NJ 08799`,
        photo: k[`assets/home-1408-harbor.jpg`],
        photoAlt: `1408 Harbor View Court, Unit 2`,
        pill: `Zone RM-12`,
        stats: St([
          [`3`, `Bed`],
          [`2.5`, `Bath`],
          [`1,820`, `ft² Home`],
          [`2,400`, `ft² Unit lot`],
          [`2004`, `Built`],
        ]),
        record: G([
          [`APN`, `1209-0044-018`],
          [`Unit lot`, `2,400\xA0ft²`],
          [`Dimensions`, `24 × 100\xA0ft`],
          [`Lot type`, `Interior unit`],
          [`County`, `Ocean Bay`],
          [`Subtype`, `Conditional use`],
        ]),
        prepared: `Prepared Oct 23, 2026 · UB-000232 v5`,
      },
      keyfacts: G([
        [`Homes on this lot`, `1 townhome, in a 4-unit row`],
        [`What it would take`, `Planning Board approval`],
        [`Shared walls`, `2-hour fire-rated walls`],
        [`Parking`, `2 spaces per home`],
        [`Site`, `Level lot`],
        [`Max height`, `40\xA0ft, 3 stories`],
      ]),
      hero: {
        title: `The max build for this home depends on a Planning Board decision.`,
        sub: `Townhomes are a conditional use in RM-12, so the outcome depends on a Planning Board hearing. Your townhome is 1,820\xA0ft², and the rules below still apply.`,
        noMaxWhy: `Townhomes are a conditional use in RM-12, so any new or expanded townhome depends on a Planning Board hearing.`,
        cols: [
          {
            num: `1,820`,
            unit: !0,
            numC: `#121212`,
            title: `Existing Property`,
            body: `1408 Harbor View Court, Unit 2 is not scored. The score needs a by-right max build.`,
            cta: !0,
          },
          {
            num: `–`,
            unit: !1,
            numC: `#a98c84`,
            title: `Addition & Remodel`,
            body: `Not calculated. Depends on what the Planning Board and the HOA approve.`,
            cta: !1,
          },
          {
            num: `+2`,
            unit: !1,
            numC: `#121212`,
            title: `Townhomes in the row`,
            body: `The development could hold 6 townhomes. Today there are 4. The new ones need association and Planning Board approval.`,
            cta: !1,
          },
        ],
      },
      ring: null,
      verifiedText: `Our team has verified the zoning rules. The max build waits on Planning Board approval.`,
      useZoneLine: `What the RM-12 district allows on this lot.`,
      uses: [
        [
          W(`Apartments and multifamily buildings`, `RM-12`),
          W(`Duplex (two-family)`, `RM-12`),
          W(`Single-family home`, `RM-12`),
          W(`Home occupation`, `RM-12`),
        ],
        [],
        [],
        [W(`Townhomes`, `RM-12`, 1), W(`Day care center`, `RM-12`)],
        [W(`Commercial uses`, `RM-12`)],
      ],
      reviewRows: [
        {
          k: `Permit path for your plan`,
          v: `Not by right. Townhomes need a conditional use approval first. Interior remodels and repairs need only a building permit.`,
          s: `warn`,
        },
        { k: `Planning Board hearing`, v: `Yes, for new or expanded townhomes. About 3 to 4 months.`, s: `warn` },
        { k: `Historic or design review`, v: `None. The lot is outside any historic district.`, s: `ok` },
        { k: `HOA or private review`, v: `Yes. Harbor View Townhome Association reviews exterior changes.`, s: `warn` },
      ],
      scoreNote: `For this home, townhomes need a conditional use approval, so no max build score is shown.`,
      scoreBox: {
        body: `The score and the max build count only what you can build by right. Anything that needs a conditional or special use approval gets no max build score, because the outcome depends on a hearing.`,
        byRight: `Apartments and multifamily, duplex, single-family home. Interior remodels and repairs to the existing townhome.`,
        cond: `Townhomes, day care center. Needs Planning Board approval.`,
      },
      optIntro: ``,
      optMath: {
        title: `The math behind 6`,
        sub: `How the development reaches 6 townhomes and stays within the limits.`,
        rows: [
          U(`Townhomes per row`, `6 of 6 allowed`),
          U(`Lot coverage with 6`, `5,760\xA0ft² (24% of 50% allowed)`, `k`, { how: `6 × 960\xA0ft² footprint` }),
          U(`Floor area with 6`, `10,920\xA0ft² (FAR 0.46 of 1.0 allowed)`, `k`, { how: `6 × 1,820\xA0ft²` }),
          U(`Parking with 6`, `12 spaces plus 3 guest spaces`, `k`, { how: `2 per home + 0.5 guest per home` }),
        ],
      },
      bLimits: [
        {
          q: `How many townhomes can the development hold?`,
          k: `Density`,
          a: `6 townhomes`,
          binding: !0,
          why: `RM-12 allows 12 homes per acre, measured on the whole 24,000\xA0ft² development parcel: 6.6, rounded down to 6. Four are built, so 2 more are possible, and only on the association’s open space. Your unit lot holds one home.`,
          proofs: [
            { m: `c`, t: `12 homes per acre, Ch. 245` },
            { m: `k`, t: `24,000 ÷ 43,560 × 12 = 6.6, rounded down to 6` },
          ],
        },
        {
          q: `How much of the development can be covered?`,
          k: `Lot coverage`,
          a: `12,000\xA0ft²`,
          why: `Roofed buildings can cover 50% of the development parcel. The 4 townhomes cover 3,840\xA0ft² today (16%), so coverage does not limit a 6-unit row.`,
          proofs: [
            { m: `c`, t: `50% max lot coverage` },
            { m: `k`, t: `4 × 960 = 3,840\xA0ft²` },
          ],
        },
        {
          q: `How much floor area can the development have?`,
          k: `Floor area ratio`,
          a: `24,000\xA0ft²`,
          why: `Total floor area across the development can equal the parcel area (FAR 1.0). 7,280\xA0ft² is built today.`,
          proofs: [
            { m: `c`, t: `FAR 1.0` },
            { m: `k`, t: `4 × 1,820 = 7,280\xA0ft²` },
          ],
        },
        {
          q: `How tall can a townhome be?`,
          k: `Height and stories`,
          a: `40\xA0ft, 3 stories`,
          why: `Measured from average finished grade to the roof midpoint. Chimneys and parapets may rise 4\xA0ft above the limit. A finished attic counts as a story.`,
          proofs: [{ m: `c`, t: `Max height 40\xA0ft, 3 stories` }],
        },
        {
          q: `How close to the lot lines can the row sit?`,
          k: `Setbacks`,
          a: `Front 30 · Rear 30 · Ends 10\xA0ft`,
          why: `Setbacks are measured on the development parcel. End units (Units 1 and 4) carry the 10\xA0ft end-unit setback. Interior units share walls on both sides.`,
          proofs: [{ m: `c`, t: `Development setbacks, Ch. 245` }],
        },
        {
          q: `What does a shared wall need?`,
          k: `Fire-rated walls`,
          a: `2-hour wall`,
          important: !0,
          why: `Walls between homes must hold back a fire for 2 hours, or be two separate 1-hour walls, from foundation to roof. Sprinklers are not required for townhomes in this township.`,
          proofs: [{ m: `c`, t: `State building code with township amendments` }],
        },
      ],
      limits: [
        U(`Development parcel`, `24,000\xA0ft²`),
        U(`Max lot coverage`, `50% (12,000\xA0ft²)`),
        U(`Coverage used today`, `3,840\xA0ft² (16%)`, `k`, { how: `4 townhomes × 960\xA0ft² footprint` }),
        U(`Floor area ratio (FAR)`, `1.0 (24,000\xA0ft²)`),
        U(`Floor area built today`, `7,280\xA0ft²`, `k`, { how: `4 × 1,820\xA0ft²` }),
        U(`Setbacks (development)`, `Front 30, rear 30, end units 10\xA0ft`),
      ],
      lot: {
        sub: `This unit lot within the townhome row and the full development parcel.`,
        aerial: k[`assets/aerial-1408-harbor.jpg`],
        aerialAlt: `Aerial view of the townhome row and the development parcel`,
        buildTitle: `What 6 townhomes could look like`,
        buildSub: `Code density allows 6 townhomes on this development parcel. Today there are 4.`,
        renders: [{ src: k[`assets/concept-1408-harbor-6.jpg`], cap: `Two new townhomes extend the row to 6. This home is Unit 2.` }],
        note: `The two new townhomes would sit on the development’s open space, which the Harbor View Townhome Association owns, so they need the association’s approval and Planning Board approval (conditional use). They cannot be built on your unit lot, and buying a neighbor’s townhome does not add homes: each unit lot holds one.`,
      },
      sections: [
        q(`zoning`, 4, `Zoning`, `What does the zoning say?`, `District, classification, and the rules that shape the building.`, [
          K(`Property and lot`, `From the county assessor and GIS parcel layer.`, [
            U(`Jurisdiction`, `Larchmere Township (township)`),
            U(`County`, `Ocean Bay County, NJ`),
            U(`APN`, `1209-0044-018`),
            U(`Unit lot`, `2,400\xA0ft² (24 × 100\xA0ft)`),
            U(`Development parcel`, `24,000\xA0ft²`),
            U(`Lot type`, `Interior unit, shared walls on both sides`),
            U(`Frontage road`, `Harbor View Court, local street`),
          ]),
          K(`District and building rules`, `Larchmere Township Code Ch. 245`, [
            U(`Classification`, `Multifamily (MFR)`),
            U(`Max height`, `40\xA0ft`, `c`, { note: `Measured from average finished grade to the roof midpoint.` }),
            U(`Max stories`, `3`),
            U(`Roof form`, `Pitched or flat`),
            U(`Height exceptions`, `Chimneys and parapets up to 4\xA0ft above max`),
            U(`Second-floor deck or balcony`, `Permitted, rear only`),
            U(`Min development parcel`, `15,000\xA0ft²`),
            U(`Lot conforming`, `Yes`),
          ]),
        ]),
        q(
          `floors`,
          4,
          `Floors and accessory structures`,
          `What counts as floor area, and what can go in the yard?`,
          `What counts as floor area and stories, plus fences, sheds and pools.`,
          [
            K(`Half story, attic, and basement`, `Above and below the main floors.`, [
              U(`Half story`, `Not used in RM-12 (stories are counted as full floors)`),
              U(`Attic`, `Space with a ceiling under 7\xA0ft does not count as floor area`),
              U(`Finished attic`, `Allowed, counts as a story`),
              U(`Basement`, `Allowed`, `c`),
              U(`Basement as floor area`, `Not counted when the floor above is 2\xA0ft or less above grade`),
              U(`Basement as a story`, `Counts as a story when the floor above is more than 6\xA0ft above grade`),
            ]),
            K(`Fences and accessory structures`, `How tall fences can be, and how far sheds must sit from property lines.`, [
              U(`Fence height, front yard`, `3\xA0ft maximum`),
              U(`Fence height, rear yard`, `6\xA0ft maximum (privacy fence between units allowed)`),
              U(`Shed distance from rear property line`, `5\xA0ft minimum`),
              U(`Sheds and pools`, `HOA approval required`),
            ]),
          ],
        ),
        q(`density`, 5, `Density and units`, `How many homes can this lot hold?`, `How many townhomes this lot and the whole development can hold.`, [
          K(`Density`, ``, [
            U(`Homes on this lot`, `1 townhome`, `k`, {
              note: `Each townhome sits on its own unit lot, and one unit lot holds one home.`,
              how: `2,400\xA0ft² unit lot, minimum 2,200\xA0ft² per townhome`,
            }),
            U(`Density method`, `Units per acre`),
            U(`Density`, `12 homes per acre`, `c`, { note: `Measured on the whole development, not each unit lot.` }),
            U(`Townhomes allowed in the development`, `6`, `k`, { how: `24,000\xA0ft² ÷ 43,560 × 12 = 6.6, rounded down to 6` }),
            U(`Townhomes built today`, `4`),
            U(`Additional townhomes possible`, `2`, `k`, { how: `6 allowed − 4 built` }),
            U(`Rounding rule`, `Round down`),
            U(`Area basis`, `Gross development parcel`),
            U(`Comp plan density cap`, `14 homes per acre (High Density Residential)`),
            U(`ADUs count toward density`, `Yes`),
            U(`Local density bonus`, `None`),
            U(`State law unit bonus`, `None in NJ`),
          ]),
          K(`Townhome rules in this zone`, `What the Planning Board would apply to a townhome project.`, [
            U(`Unit lot, minimum width`, `22\xA0ft`),
            U(`Unit lot, minimum area`, `2,200\xA0ft²`),
            U(`Rules measured on`, `The whole development, not each unit lot`),
            U(`Subdivision required`, `Yes, each home is platted as its own lot`),
            U(`Shared walls on the lot line`, `Allowed`),
            U(`Townhomes per row`, `Up to 6`),
          ]),
        ]),
        q(
          `setbacks`,
          6,
          `Setbacks and garage`,
          `How close to the lot lines can I build?`,
          `Development setbacks, porches, projections, road rules, and garages.`,
          [
            K(`Setbacks`, `Measured on the development parcel.`, [
              U(`Front`, `30\xA0ft`),
              U(`Rear`, `30\xA0ft`),
              U(`End units`, `10\xA0ft`, `c`, { note: `End units (Units 1 and 4) carry the 10\xA0ft end-unit setback.` }),
            ]),
            K(`Additional setback information`, `Porches, projections, and road rules.`, [
              U(`Front porch`, `May extend 5\xA0ft into front setback`),
              U(`Frontage road`, `Harbor View Court, local street`),
              U(`Highway setback`, `Not applicable (local street)`),
              U(`Other projections`, `Eaves 2\xA0ft; steps 4\xA0ft`),
            ]),
            K(`Garage`, `Garage rules for townhomes.`, [
              U(`Existing garage`, `1-car attached, 240\xA0ft²`),
              U(`Attached garage`, `Allowed, follows the townhome setbacks`),
              U(`Detached garage`, `Not allowed on townhome unit lots`),
              U(`Counts toward lot coverage`, `Yes`),
            ]),
          ],
        ),
        q(`adu`, 7, `Parking and accessory dwelling`, `Can I add a second home?`, `Spaces required for each home, and second-unit options on this lot.`, [
          K(`Parking`, `Spaces required for each home.`, [
            U(`Required per townhome`, `2 spaces`),
            U(`Guest parking`, `0.5 space per home in the shared lot`),
            U(`Garage spaces count`, `Yes`),
          ]),
          K(`Accessory dwelling`, `Second-unit options on this lot.`, [
            U(`ADU`, `Not allowed on townhome unit lots`),
            U(`Junior ADU (JADU)`, `Not addressed in the township code`, `a`),
          ]),
        ]),
        q(`home`, 8, `Existing home and terrain`, `What is on the lot today?`, `The townhome from assessor records, plus slope and level ground.`, [
          K(`Existing home`, `From assessor records.`, [U(`Living area`, `1,820\xA0ft²`), U(`Footprint`, `960\xA0ft²`), U(`Stories`, `2`), U(`Units`, `1`)]),
          K(`Terrain`, `Slope and level ground on the lot.`, [
            U(`Average slope`, `1.8%`),
            U(`Level pad area`, `2,400\xA0ft² (full unit lot)`),
            U(`Hillside rules`, `Do not apply`),
          ]),
        ]),
        q(`site`, 9, `Utilities, safety, and site`, `What about the land?`, `Sewer, fire safety, overlays and landscaping.`, [
          K(`Utilities and septic`, `Sewer and service lines.`, [
            U(`Sewer`, `Public sewer, Larchmere MUA`),
            U(`Septic`, `Not applicable`),
            U(`Utility easement`, `10\xA0ft along the front lot line`),
          ]),
          K(`Fire and life safety`, `Fire truck access, hydrants, sprinklers, and fire-rated walls.`, [
            U(`Shared walls between homes`, `Must hold back a fire for 2 hours`, `c`, { note: `Or two separate 1-hour walls, from foundation to roof.` }),
            U(`Sprinklers`, `Not required for townhomes in this township`),
            U(`Fire truck access`, `Meets`, `k`, { how: `rear wall about 70\xA0ft from Harbor View Court (limit 150\xA0ft)` }),
            U(`Nearest fire hydrant`, `90\xA0ft (must be within 400\xA0ft)`),
          ]),
          K(`Site conditions and landscaping`, `Environmental layers and planting.`, [
            U(`Min landscaped area`, `35% of the development parcel`),
            U(`Wetlands`, `None mapped`),
          ]),
        ]),
      ],
      cannot: Et([
        [`Build or expand townhomes without Planning Board approval.`, `No new townhomes without approval`, `Townhomes are a conditional use in RM-12.`],
        [`Exceed 40\xA0ft or 3 stories.`, `No taller than 40\xA0ft or 3 stories`, `Measured to the roof midpoint. A finished attic counts as a story.`],
        [`Add an ADU to a townhome unit lot.`, `No ADU on this lot`, `ADUs are not allowed on townhome unit lots.`],
        [`Change the exterior without HOA approval.`, `No exterior change without the HOA`, `The Harbor View Townhome Association reviews exterior changes.`],
        [`Put up a front-yard fence taller than 3\xA0ft.`, `No front fence over 3\xA0ft`, `Front-yard fences must stay 3\xA0ft or lower.`],
      ]),
      next: [
        `Talk to the Larchmere Township Planning Office about a conditional use application.`,
        `Check with the Harbor View Townhome Association before any exterior change.`,
        `Plan 3 to 4 months for a Planning Board decision.`,
      ],
      verifyDate: `Oct 23, 2026`,
    },
    maple: {
      rt: { label: `Duplex`, zonePill: `Zone RM-8` },
      hasMax: !0,
      side: {
        city: `Larchmere Township`,
        addr: `2215 Maple Crest Dr, Unit A, Larchmere Township, NJ 08799`,
        photo: k[`assets/home-2215-maple.jpg`],
        photoAlt: `2215 Maple Crest Drive, Units A and B`,
        pill: `Zone RM-8`,
        stats: St([
          [`2`, `Homes`],
          [`3 / 1`, `Bed / bath`],
          [`2,400`, `ft² Total`],
          [`0.24`, `/ac Lot`],
          [`1962`, `Built`],
        ]),
        record: G([
          [`APN`, `1207-0112-004`],
          [`Lot size`, `10,500\xA0ft²`],
          [`Dimensions`, `75 × 140\xA0ft`],
          [`Homes`, `Units A and B`],
          [`County`, `Ocean Bay`],
          [`Subtype`, `By right`],
        ]),
        prepared: `Prepared Oct 23, 2026 · UB-000231 v5`,
      },
      keyfacts: G([
        [`Homes on this lot`, `2 of 2 allowed (duplex)`],
        [`Room to grow`, `3,900\xA0ft² more floor area`],
        [`What limits the build`, `Floor area ratio, 0.60`],
        [`Parking`, `4 spaces (2 per home)`],
        [`Site`, `Level lot`],
        [`Max height`, `35\xA0ft, 2.5 stories`],
      ]),
      hero: {
        title: `This property has room to grow: up to 6,300\xA0ft² of build potential.`,
        sub: `The two homes today use 38% of that. Floor area ratio is the rule that limits the build.`,
        noMaxWhy: ``,
        cols: [
          { num: `2,400`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `2215 Maple Crest Drive is 62% Underbuilt.`, cta: !0 },
          {
            num: `6,300`,
            unit: !0,
            numC: `#121212`,
            title: `Addition & Remodel`,
            body: `+3,900\xA0ft² with a second floor and rear addition across both homes.`,
            cta: !0,
          },
          {
            num: `6,300`,
            unit: !0,
            numC: `#121212`,
            title: `Teardown & Rebuild`,
            body: `+3,900\xA0ft² as a new 2.5-story duplex, about 3,150\xA0ft² per home.`,
            cta: !0,
          },
        ],
      },
      ring: { pct: `62`, dash: `202.6 326.7`, aria: `62% underbuilt`, tip: `Share of the lot’s allowed floor area that is not built yet: 1 − 2,400 ÷ 6,300.` },
      verifiedText: `Our team has reviewed and verified this data`,
      useZoneLine: `What the RM-8 district allows on this lot.`,
      uses: [
        [W(`Duplex (two-family)`, `RM-8`, 1), W(`Single-family home`, `RM-8`), W(`Family day care, up to 6`, `RM-8`)],
        [W(`Attached ADU (single-family only)`, `RM-8`)],
        [],
        [W(`Townhomes`, `RM-8`), W(`Triplex and fourplex`, `RM-8`), W(`House of worship`, `RM-8`)],
        [W(`Apartments, 5 or more homes`, `RM-8`), W(`Commercial uses`, `RM-8`)],
      ],
      reviewRows: [
        { k: `Permit path for your plan`, v: `By right. A building permit is enough for additions to the duplex or rebuilding as a duplex.`, s: `ok` },
        { k: `Planning Board hearing`, v: `Not needed for your plan.`, s: `info` },
        { k: `Historic or design review`, v: `None. The lot is outside any historic district.`, s: `ok` },
        { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, s: `warn` },
      ],
      scoreNote: `For this lot, the duplex is allowed by right, so the 62% score applies.`,
      scoreBox: {
        body: `The score and the 6,300\xA0ft² maximum count only what you can build by right. Anything that needs a conditional or special use approval gets no max build score, because the outcome depends on a hearing.`,
        byRight: `Additions to the duplex within limits, rebuilding as a duplex, single-family home. Building permit only.`,
        cond: `Townhomes, triplex and fourplex. Needs Planning Board approval.`,
      },
      optIntro: `Three ways to use this duplex lot. Every option keeps Units A and B side by side with a shared wall, and stays inside the setbacks, the 35% lot coverage limit, and the 0.60 floor area ratio.`,
      altOpts: [
        {
          num: 1,
          name: `Add on`,
          total: `6,300`,
          delta: `+3,900\xA0ft²`,
          what: `2nd floor + rear addition, both homes`,
          rows: G([
            [`Footprint`, `2,400 + 750 = 3,150\xA0ft²`],
            [`Share of the 3,675\xA0ft² coverage`, `86%`],
            [`Stories`, `2`],
            [`Floor area per home`, `3,150\xA0ft²`],
            [`Approval`, `Building permit`],
          ]),
        },
        {
          num: 2,
          name: `Rebuild`,
          total: `6,300`,
          delta: `+3,900\xA0ft²`,
          what: `New 2.5-story duplex`,
          rows: G([
            [`Footprint`, `60 × 42 = 2,520\xA0ft²`],
            [`Share of the 3,675\xA0ft² coverage`, `69%`],
            [`Stories`, `2.5`],
            [`Floor area per home`, `3,150\xA0ft²`],
            [`Approval`, `Building permit`],
          ]),
        },
        {
          num: 3,
          name: `As is`,
          total: `2,400`,
          delta: `Today`,
          what: `Nothing, one-story duplex`,
          rows: G([
            [`Footprint`, `2,400\xA0ft²`],
            [`Share of the 3,675\xA0ft² coverage`, `65%`],
            [`Stories`, `1`],
            [`Floor area per home`, `1,200\xA0ft²`],
            [`Approval`, `None needed`],
          ]),
        },
      ],
      altOptNote: `The 6,300\xA0ft² floor area cap comes from the 10,500\xA0ft² lot × 0.60 FAR. Lot coverage (3,675\xA0ft²) would allow more footprint, so FAR is the binding rule.`,
      bLimits: [
        {
          q: `How much floor area can both homes have?`,
          k: `Floor area ratio`,
          a: `6,300\xA0ft²`,
          binding: !0,
          why: `Total floor area of both homes can be 0.60 of the lot: 6,300\xA0ft². Today the two homes have 2,400\xA0ft², so there is 3,900\xA0ft² of room to grow.`,
          proofs: [
            { m: `c`, t: `FAR 0.60, Ch. 245` },
            { m: `k`, t: `10,500 × 0.60 = 6,300` },
          ],
        },
        {
          q: `How much of the lot can the duplex cover?`,
          k: `Lot coverage`,
          a: `3,675\xA0ft²`,
          why: `Roofed structures can cover 35% of the lot, including garages and covered porches. Today the duplex covers 2,400\xA0ft² (22.9%), leaving 1,275\xA0ft². Coverage allows more footprint than the floor area cap uses, so it does not limit the build.`,
          proofs: [
            { m: `c`, t: `35% max lot coverage` },
            { m: `k`, t: `10,500 × 35% = 3,675` },
          ],
        },
        {
          q: `How close to the lot lines can I build?`,
          k: `Setbacks`,
          a: `61 × 90\xA0ft to build in`,
          why: `The setbacks leave a 61 × 90\xA0ft area to build in, 5,490\xA0ft², about half the lot. Open front porches may reach 6\xA0ft into the front setback.`,
          proofs: [{ m: `k`, t: `(75 − 14) × (140 − 50) = 5,490` }],
        },
        {
          q: `How tall can the duplex be?`,
          k: `Height and stories`,
          a: `35\xA0ft, 2.5 stories`,
          why: `Measured from average finished grade to the roof midpoint. Flat roofs are capped at 30\xA0ft. The half story can be up to 50% of the floor below. Chimneys and cupolas may rise 5\xA0ft above the limit.`,
          proofs: [{ m: `c`, t: `Max height 35\xA0ft, 2.5 stories` }],
        },
        {
          q: `How many homes can this lot hold?`,
          k: `Density, unit count and minimum lot size`,
          a: `2 homes`,
          why: `RM-8 allows 10 homes per acre, needs 5,000\xA0ft² of lot per home, and allows 2 homes per building. All three give 2, so no more homes are possible. A lot split is not possible either: each new lot would need 60\xA0ft of width.`,
          proofs: [
            { m: `k`, t: `10,500 ÷ 43,560 × 10 = 2.41, rounded down to 2` },
            { m: `c`, t: `5,000\xA0ft² per home, 2 homes per building` },
          ],
        },
        {
          q: `What does the shared wall need?`,
          k: `Fire separation`,
          a: `1-hour wall`,
          important: !0,
          why: `A fire-rated wall and floor separate the homes. A second-floor addition must carry the same separation up through the new floor. Sprinklers are not required for a two-family home.`,
          proofs: [{ m: `c`, t: `State building code with township amendments` }],
        },
      ],
      limits: [
        U(`Buildable area (inside setbacks)`, `5,490\xA0ft²`, `k`, { how: `(75 − 14) × (140 − 50)` }),
        U(`Setback loss`, `48%`, `k`, { note: `Share of the lot where buildings cannot go.`, how: `1 − (5,490 ÷ 10,500)` }),
        U(`Buildable width × depth`, `61 × 90\xA0ft`, `k`, { how: `75 − 14, 140 − 50` }),
        U(`Max floor area`, `6,300\xA0ft²`, `k`, { how: `10,500 × 0.60` }),
        U(`Max lot coverage`, `3,675\xA0ft²`, `k`, { how: `10,500 × 35%` }),
        U(`Remaining footprint`, `1,275\xA0ft²`, `k`, { how: `3,675 − 2,400` }),
      ],
      lot: {
        sub: `Setbacks and the buildable area laid over an aerial view of the lot.`,
        aerial: k[`assets/aerial-2215-maple.jpg`],
        aerialAlt: `Aerial view of the duplex lot with setbacks and the buildable area`,
        buildTitle: `What you could build`,
        buildSub: `An illustrative addition within this lot’s limits.`,
        renders: [
          { src: k[`assets/render-2215-maple-today.jpg`], cap: `Today: one-story duplex, Units A and B.` },
          { src: k[`assets/render-2215-maple-addon.jpg`], cap: `New addition: a second floor across both homes, about 2,400\xA0ft².` },
        ],
        note: `Rendering is illustrative and not a design. Confirm with the township before designing.`,
      },
      sections: [
        q(`zoning`, 5, `Zoning`, `What does the zoning say?`, `District, classification, and the rules that shape the building.`, [
          K(`Property and lot`, `From the county assessor and GIS parcel layer.`, [
            U(`Jurisdiction`, `Larchmere Township (township)`),
            U(`County`, `Ocean Bay County, NJ`),
            U(`APN`, `1207-0112-004`),
            U(`Lot area`, `10,500\xA0ft²`),
            U(`Lot area (acres)`, `0.24 ac`, `k`, { how: `10,500 ÷ 43,560` }),
            U(`Lot width × depth`, `75 × 140\xA0ft`),
            U(`Lot type`, `Interior`),
            U(`Frontage road`, `Maple Crest Drive, local street`),
          ]),
          K(`District and building rules`, `Larchmere Township Code Ch. 245`, [
            U(`Classification`, `Single-family attached (SFA), duplex`),
            U(`Max height`, `35\xA0ft`, `c`, { note: `Measured from average finished grade to the roof midpoint.` }),
            U(`Max stories`, `2.5`),
            U(`Max lot coverage`, `35%`, `c`, { note: `All roofed structures count, including garages and covered porches.` }),
            U(`Floor area ratio (FAR)`, `0.60`, `c`, { note: `Total floor area of both homes divided by lot area.` }),
            U(`Roof form`, `Pitched or flat; flat roofs max 30\xA0ft`),
            U(`Height exceptions`, `Chimneys and cupolas up to 5\xA0ft`),
            U(`Second-floor deck or balcony`, `Permitted, 10\xA0ft from side lot lines`),
            U(`Min lot area`, `5,000\xA0ft² per home (10,000\xA0ft² for a duplex)`),
            U(`Min lot width`, `60\xA0ft`),
            U(`Lot conforming`, `Yes`),
          ]),
        ]),
        q(
          `floors`,
          5,
          `Floors and accessory structures`,
          `What counts as floor area, and what can go in the yard?`,
          `What counts as floor area and stories, plus fences, sheds and pools.`,
          [
            K(`Half story, attic, and basement`, `Above and below the main floors.`, [
              U(`Half story (the .5 in 2.5 stories)`, `Up to 50% of the floor below, under the roof`),
              U(`Attic`, `Space with a ceiling under 7\xA0ft does not count as floor area`),
              U(`Finished attic`, `Allowed as living space`),
              U(`Basement`, `Allowed`, `c`),
              U(`Basement as floor area`, `Not counted when the floor above is 2\xA0ft or less above grade`),
              U(`Basement as a story`, `Counts as a story when the floor above is more than 6\xA0ft above grade`),
            ]),
            K(`Fences and accessory structures`, `How tall fences can be, and how far sheds and pools must sit from your property lines.`, [
              U(`Fence height, front yard`, `4\xA0ft maximum`),
              U(`Fence height, side and back yards`, `6\xA0ft maximum`),
              U(`Shed distance from side and back property lines`, `5\xA0ft minimum`),
              U(`Pool distance from side and back property lines`, `10\xA0ft minimum`),
              U(`Corner visibility area`, `Does not apply, this is not a corner lot`),
            ]),
          ],
        ),
        q(`density`, 6, `Density`, `How many homes can this lot hold?`, `How many homes this lot can hold, and which rule decides it.`, [
          K(`Density`, ``, [
            U(`Homes allowed`, `2`, `k`, { how: `lowest of density (2), lot area per home (2), and homes per building (2)` }),
            U(`Controlling rule`, `Lot area per home and homes per building (tie)`),
            U(`Existing vs allowed`, `2 of 2`, `c`, { note: `No additional homes are possible on this lot.` }),
            U(`Density method`, `Units per acre`),
            U(`Max density`, `10 homes per acre`),
            U(`Max units by density`, `2`, `k`, { how: `10,500 ÷ 43,560 × 10 = 2.41, rounded down` }),
            U(`Rounding rule`, `Round down`),
            U(`Area basis`, `Gross lot area`),
            U(`Net developable area`, `10,500\xA0ft²`, `k`, { how: `No wetlands, steep slopes, or right-of-way deductions` }),
            U(`Min lot area per home`, `5,000\xA0ft²`),
            U(`Max homes per building`, `2`),
            U(`Comp plan density cap`, `12 homes per acre (Medium Density Residential)`),
            U(`ADUs count toward density`, `Yes`),
            U(`Local density bonus`, `None`),
            U(`State law unit bonus`, `None in NJ`),
            U(`Lot split eligible`, `No`, `k`, { note: `Each new lot would need 60\xA0ft of width; this lot is 75\xA0ft wide.` }),
          ]),
          K(`Other attached-home options`, `Other attached-home options in this zone.`, [
            U(`Townhome`, `Conditional use in RM-8`, `c`, { note: `Townhomes need Planning Board approval here.` }),
          ]),
        ]),
        q(`setbacks`, 7, `Setbacks and garage`, `How close to the lot lines can I build?`, `Porches, projections, road rules, and garages.`, [
          K(`Additional setback information`, `Porches, projections, and road rules.`, [
            U(`Front porch`, `May extend 6\xA0ft into front setback`, `c`, { note: `Open porches only. Covered porches count toward lot coverage.` }),
            U(`Frontage road`, `Maple Crest Drive, local street`),
            U(`Highway setback`, `Not applicable (local street)`),
            U(`Prevailing front setback`, `Not used in RM-8`),
            U(`Other projections`, `Eaves 2\xA0ft; steps 4\xA0ft; bay windows 2\xA0ft`),
          ]),
          K(`Garage`, `Attached garages follow the house setbacks. Detached garages have their own.`, [
            U(`Attached garage, front`, `25\xA0ft`),
            U(`Detached garage, front`, `Behind the front of the house`),
            U(`Attached garage, side`, `7\xA0ft`),
            U(`Detached garage, side`, `5\xA0ft`),
            U(`Attached garage, rear`, `25\xA0ft`),
            U(`Detached garage, rear`, `5\xA0ft`),
            U(`Counts toward lot coverage`, `Yes, attached and detached`),
            U(`Detached garage, max height`, `16\xA0ft`),
            U(`Detached garage, max size`, `600\xA0ft²`),
          ]),
        ]),
        q(`adu`, 8, `Parking and accessory dwelling`, `Can I add a second home?`, `Spaces required for each home, and second-unit options on this lot.`, [
          K(`Parking`, `Spaces required for each home.`, [
            U(`Required per home`, `2 spaces`),
            U(`Garage spaces count`, `Yes`, `a`, {
              note: `Based on township zoning office practice. Confirm with the township when your plans rely on a garage.`,
            }),
            U(`Max driveway width`, `18\xA0ft per home, or one 24\xA0ft shared`),
          ]),
          K(`Accessory dwelling`, `Second-unit options on this lot.`, [
            U(`ADU with a duplex`, `Not allowed`, `c`, { note: `The duplex already uses both homes allowed by density.` }),
            U(`Junior ADU (JADU)`, `Not addressed in the township code`, `a`),
          ]),
        ]),
        q(`home`, 9, `Existing home and terrain`, `What is on the lot today?`, `The duplex from assessor records, plus slope and level ground.`, [
          K(`Existing home`, `From assessor records.`, [
            U(`Living area`, `2,400\xA0ft² (1,200 per home)`),
            U(`Total footprint`, `2,400\xA0ft²`),
            U(`Current coverage`, `22.9%`, `k`, { how: `2,400 ÷ 10,500` }),
            U(`Remaining footprint`, `1,275\xA0ft²`, `k`, { how: `3,675 − 2,400` }),
          ]),
          K(`Terrain`, `Slope and level ground on the lot.`, [
            U(`Average slope`, `2.1%`, `c`, { note: `Gentle grade.` }),
            U(`Level pad area`, `10,200\xA0ft²`, `c`, { note: `97% of the lot is level enough to build on without major grading.` }),
            U(`Hillside rules`, `Do not apply`),
            U(`Max slope`, `5.4%`),
          ]),
        ]),
        q(`site`, 10, `Utilities, safety, and site`, `What about the land?`, `Sewer, fire safety, and front-yard planting.`, [
          K(`Utilities and septic`, `Sewer and service lines.`, [
            U(`Sewer`, `Public sewer, Larchmere MUA`, `c`, { note: `Each home has its own sewer lateral.` }),
            U(`Septic`, `Not applicable, the homes are on public sewer`),
            U(`Utility easement`, `5\xA0ft along the rear lot line`),
          ]),
          K(`Fire and life safety`, `Rules for two homes that share a building.`, [
            U(`Wall between the two homes`, `Must hold back a fire for 1 hour`, `c`, {
              note: `A fire-rated wall and floor separate the homes. A second-floor addition must carry the same separation up through the new floor.`,
            }),
            U(`Sprinklers`, `Not required for a two-family home`),
            U(`Fire truck access`, `Meets`, `k`, { how: `farthest wall of a full build is about 115\xA0ft from the street (limit 150\xA0ft)` }),
            U(`Nearest fire hydrant`, `210\xA0ft (must be within 400\xA0ft)`),
          ]),
          K(`Site conditions and landscaping`, `Environmental layers and front-yard planting.`, [
            U(`Min landscaped front yard`, `40%`),
            U(`Deed restrictions`, `Check title for subdivision covenants`, `a`, { note: `Covenants can limit additions even where zoning allows them.` }),
          ]),
        ]),
      ],
      cannot: Et([
        [`Add a third home on this lot.`, `No third home`, `The duplex already uses both homes allowed by density.`],
        [
          `Cover more than 3,675\xA0ft² of the lot with roofed structures.`,
          `No more than 3,675\xA0ft² under roofs`,
          `House, garage, porches and sheds all count toward lot coverage.`,
        ],
        [
          `Exceed 6,300\xA0ft² of total floor area across both homes (0.60 FAR).`,
          `No more than 6,300\xA0ft² of floor area`,
          `Both homes together, all floors.`,
        ],
        [
          `Exceed 35\xA0ft to the roof midpoint or 2.5 stories.`,
          `No taller than 35\xA0ft or 2.5 stories`,
          `Measured to the roof midpoint. Flat roofs stop at 30\xA0ft.`,
        ],
        [`Add an ADU to the duplex.`, `No ADU`, `ADUs are allowed with single-family homes only.`],
        [`Put up a front-yard fence taller than 4\xA0ft.`, `No front fence over 4\xA0ft`, `Front-yard fences must stay 4\xA0ft or lower.`],
      ]),
      next: [
        `Order a survey to confirm lot lines and the building’s location.`,
        `Review your title report for covenants that limit additions.`,
        `Plan the second-floor fire separation with your architect before pricing.`,
        `Ask the township whether garage spaces count toward parking if your plans add a garage.`,
      ],
      verifyDate: `Oct 23, 2026`,
    },
  },
  It = (e) => e.map(([e, t]) => ({ t: e, d: t })),
  Lt = (e) => Ct.filter((t) => e.includes(t.t));
(Object.assign(X.harbor, {
  hasMax: !0,
  hoa: !0,
  banner: {
    tone: `caution`,
    title: `Two approvals needed`,
    tags: [`Caution: conditional`, `Caution: HOA`],
    text: `Conditional use: townhomes need Planning Board approval in RM-12. HOA: the Harbor View Townhome Association reviews exterior changes. The score shows what the rules allow; approval is not guaranteed.`,
  },
  ring: {
    pct: `70`,
    dash: `228.7 326.7`,
    aria: `70% underbuilt`,
    tip: `Share of the development’s allowed floor area that is not built yet: 1 − 7,280 ÷ 24,000.`,
  },
  hero: {
    title: `This property has room to grow: up to 24,000\xA0ft² of build potential.`,
    sub: `Today’s 4 homes use 30% of the space allowed. Floor area ratio sets the cap.`,
    noMaxWhy: ``,
    cols: [
      {
        num: `1,820`,
        unit: !0,
        numC: `#121212`,
        title: `This townhome`,
        body: `1408 Harbor View Court, Unit 2. The score is measured on the whole development.`,
        cta: !0,
      },
      { num: `7,280`, unit: !0, numC: `#121212`, title: `Development today`, body: `4 townhomes of 1,820\xA0ft² each on the 24,000\xA0ft² parcel.`, cta: !1 },
      {
        num: `16,720`,
        unit: !0,
        numC: `#121212`,
        title: `Room to grow`,
        body: `Across the development, and 2 more townhomes, with association and Planning Board approval.`,
        cta: !1,
      },
    ],
  },
  keyfacts: G([
    [`Homes on this lot`, `1 townhome, in a 4-unit row`],
    [`Room to grow (development)`, `16,720\xA0ft² and 2 more townhomes`],
    [`Shared walls`, `2-hour fire-rated walls`],
    [`Parking`, `2 spaces per home`],
    [`Site`, `Level lot`],
    [`Max height`, `40\xA0ft, 3 stories`],
  ]),
  verifiedText: `Our team has reviewed and verified this data`,
  scoreNote: `The score is measured on the whole development. Townhomes are conditional here, so it comes with a caution.`,
  scoreBox: {
    body: `The score shows what the rules allow on the whole development. Townhomes need Planning Board approval here, so the score is not a promise of approval.`,
    byRight: `Interior remodels and repairs to the existing townhome.`,
    cond: `New or expanded townhomes, day care center. Needs Planning Board approval.`,
  },
  limits: [
    U(`Development parcel`, `24,000\xA0ft² (240 × 100\xA0ft)`),
    U(`Buildable area (inside setbacks)`, `8,800\xA0ft²`, `k`, {
      note: `Front 30\xA0ft, rear 30\xA0ft, and 10\xA0ft at each end unit.`,
      how: `(240 − 20) × (100 − 60)`,
    }),
    U(`Max lot coverage`, `50% (12,000\xA0ft²)`),
    U(`Max footprint`, `8,800\xA0ft²`, `k`, {
      note: `The setbacks allow less footprint than lot coverage does.`,
      how: `lower of 8,800 buildable and 12,000 coverage`,
    }),
    U(`Floor area ratio (FAR)`, `1.0`),
    U(`Max floor area`, `24,000\xA0ft²`, `k`, { note: `FAR caps the build before footprint × 3 stories (26,400\xA0ft²) would.`, how: `24,000 × 1.0` }),
    U(`Floor area built today`, `7,280\xA0ft² (4 × 1,820)`),
  ],
  prepared: void 0,
  verifyDate: `Nov 6, 2026`,
}),
  (X.harbor.side = { ...X.harbor.side, prepared: `Prepared Nov 6, 2026 · UB-000232 v5` }),
  (X.harbor.bLimits = X.harbor.bLimits.map((e) =>
    e.k === `Floor area ratio`
      ? {
          ...e,
          binding: !0,
          a: `24,000\xA0ft²`,
          why: `Total floor area across the development can equal the parcel area (FAR 1.0): 24,000\xA0ft². That caps the build before footprint × 3 stories (26,400\xA0ft²) would. 7,280\xA0ft² is built today.`,
        }
      : { ...e, binding: !1 },
  )),
  (X.linden = {
    rt: { label: `Single family`, zonePill: `MU-1 + Historic` },
    hasMax: !0,
    banner: {
      tone: `caution`,
      title: `Two approvals needed`,
      tags: [`Caution: conditional`, `Caution: historic`],
      text: `Conditional use: single-family homes need Planning Board approval in MU-1. Historic district: exterior changes need a Certificate of Appropriateness from the Historic Preservation Commission. The score shows what zoning allows; approval is not guaranteed.`,
    },
    side: {
      city: `Larchmere Township`,
      addr: `41 Linden St, Larchmere Township, NJ 08799`,
      photo: k[`assets/home-41-linden.jpg`],
      photoAlt: `41 Linden Street, a 1912 Colonial Revival`,
      pill: `MU-1 + Historic`,
      stats: St([
        [`3`, `Bed`],
        [`2`, `Bath`],
        [`1,980`, `ft² Home`],
        [`0.17`, `/ac Lot`],
        [`1912`, `Built`],
      ]),
      record: G([
        [`APN`, `1204-0207-011`],
        [`Lot size`, `7,500\xA0ft²`],
        [`Dimensions`, `50 × 150\xA0ft`],
        [`Lot type`, `Interior`],
        [`County`, `Ocean Bay`],
        [`Subtype`, `Conditional + historic review`],
      ]),
      prepared: `Prepared Nov 6, 2026 · UB-000253 v5`,
    },
    keyfacts: G([
      [`Room to grow`, `1,770\xA0ft² more floor area`],
      [`What limits the build`, `Floor area ratio, 0.50`],
      [`Accessory dwelling`, `Detached, with historic review`],
      [`Homes allowed on this lot`, `1 single-family home + ADU`],
      [`Site`, `Level lot`],
      [`Max height`, `30\xA0ft, 2.5 stories`],
    ]),
    hero: {
      title: `This property has room to grow: up to 3,750\xA0ft² of build potential.`,
      sub: `Your current house uses 53% of that. Floor area ratio limits the build.`,
      noMaxWhy: ``,
      cols: [
        { num: `1,980`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `41 Linden Street is 47% Underbuilt.`, cta: !0 },
        {
          num: `3,750`,
          unit: !0,
          numC: `#121212`,
          title: `Addition & Remodel`,
          body: `+1,770\xA0ft² with a 2-story rear wing, set back the way historic guidelines prefer.`,
          cta: !0,
        },
        {
          num: `–`,
          unit: !1,
          numC: `#a98c84`,
          title: `Teardown & Rebuild`,
          body: `Not offered. Removing a contributing historic home needs Historic Commission approval for demolition.`,
          cta: !1,
        },
      ],
    },
    ring: { pct: `47`, dash: `153.5 326.7`, aria: `47% underbuilt`, tip: `Share of the lot’s allowed floor area that is not built yet: 1 − 1,980 ÷ 3,750.` },
    verifiedText: `Our team has reviewed and verified this data`,
    useZoneLine: `What the MU-1 district allows on this lot.`,
    uses: [
      [W(`Offices`, `MU-1`), W(`Retail under 2,000\xA0ft²`, `MU-1`), W(`Home occupation`, `MU-1`)],
      [],
      [],
      [W(`Single-family home`, `MU-1`, 1), W(`Detached ADU`, `MU-1`), W(`Bed and breakfast`, `MU-1`)],
      [W(`Industrial uses`, `MU-1`)],
    ],
    reviewRows: [
      {
        k: `Permit path for your plan`,
        v: `Not by right. Single-family homes need Planning Board approval in MU-1. Interior work that does not change the exterior needs only a building permit.`,
        s: `warn`,
      },
      { k: `Planning Board hearing`, v: `Yes, for the conditional use. About 3 to 4 months.`, s: `warn` },
      { k: `Historic or design review`, v: `Yes. Historic Preservation Commission, about 45 to 60 days.`, s: `warn` },
      { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, s: `warn` },
    ],
    scoreNote: `For this lot, the score shows what zoning allows. Both approvals are still needed.`,
    scoreBox: {
      body: `The 3,750\xA0ft² maximum is what zoning allows. Because the home is a conditional use in a historic district, the score comes with a caution: it is not a promise of approval.`,
      byRight: `Interior work that does not change the exterior. Building permit only.`,
      cond: `Any addition, ADU or exterior change. Needs Planning Board approval and a Certificate of Appropriateness.`,
    },
    optIntro: `Three ways to use this lot inside the setbacks, the 30% lot coverage limit, and the 0.50 floor area ratio. Every option needs Planning Board approval and a Certificate of Appropriateness.`,
    altOpts: [
      {
        num: 1,
        name: `Add on`,
        total: `3,750`,
        delta: `+1,770\xA0ft²`,
        what: `2-story rear addition`,
        rows: G([
          [`Footprint`, `1,050 + 885 = 1,935\xA0ft²`],
          [`Share of the 2,250\xA0ft² coverage`, `86%`],
          [`Stories`, `2`],
          [`Homes on the lot`, `1`],
          [`Approval`, `Planning Board + Certificate of Appropriateness`],
        ]),
      },
      {
        num: 2,
        name: `Add an ADU`,
        total: `2,580`,
        delta: `+600\xA0ft²`,
        what: `Detached ADU at the rear`,
        rows: G([
          [`Footprint`, `1,050 + 600 = 1,650\xA0ft²`],
          [`Share of the 2,250\xA0ft² coverage`, `73%`],
          [`Stories`, `2 + 1-story ADU`],
          [`Homes on the lot`, `1 + ADU`],
          [`Approval`, `Planning Board + Certificate of Appropriateness`],
        ]),
      },
      {
        num: 3,
        name: `As is`,
        total: `1,980`,
        delta: `Today`,
        what: `Nothing changes`,
        rows: G([
          [`Footprint`, `1,050\xA0ft²`],
          [`Share of the 2,250\xA0ft² coverage`, `47%`],
          [`Stories`, `2`],
          [`Homes on the lot`, `1`],
          [`Approval`, `None needed`],
        ]),
      },
    ],
    altOptNote: `Rebuild is not shown: removing a contributing historic home needs Historic Commission approval for demolition. The 3,750\xA0ft² cap comes from the 7,500\xA0ft² lot × 0.50 FAR; lot coverage and the setbacks would allow more, so FAR is the binding rule.`,
    bLimits: [
      {
        q: `How much floor area can the house have?`,
        k: `Floor area ratio`,
        a: `3,750\xA0ft²`,
        binding: !0,
        why: `Total floor area can be 0.50 of the lot: 3,750\xA0ft². The house has 1,980\xA0ft² today, leaving 1,770\xA0ft².`,
        proofs: [
          { m: `c`, t: `FAR 0.50, MU-1` },
          { m: `k`, t: `7,500 × 0.50 = 3,750` },
        ],
      },
      {
        q: `How much of the lot can the house cover?`,
        k: `Lot coverage`,
        a: `2,250\xA0ft²`,
        why: `Roofed buildings can cover 30% of the lot. The house covers 1,050\xA0ft² today. Coverage allows more than the floor area cap uses, so it does not limit the build.`,
        proofs: [
          { m: `c`, t: `30% max lot coverage` },
          { m: `k`, t: `7,500 × 30% = 2,250` },
        ],
      },
      {
        q: `How close to the lot lines can I build?`,
        k: `Setbacks`,
        a: `Front 18 · Sides 6 · Rear 25\xA0ft`,
        why: `The historic overlay replaces the 25\xA0ft base front setback with the block average, 18\xA0ft, so new work lines up with neighboring homes. That leaves a 38 × 107\xA0ft area to build in.`,
        proofs: [
          { m: `c`, t: `Historic overlay, prevailing front setback` },
          { m: `k`, t: `(50 − 12) × (150 − 18 − 25) = 4,066` },
        ],
      },
      {
        q: `How tall can the house be?`,
        k: `Height and stories`,
        a: `30\xA0ft, 2.5 stories`,
        why: `Measured from average finished grade to the roof midpoint. Roofs must be pitched toward the street, and historic guidelines ask additions to sit lower than the main roof.`,
        proofs: [{ m: `c`, t: `Max height 30\xA0ft, 2.5 stories` }],
      },
      {
        q: `How many homes can this lot hold?`,
        k: `Density, unit count and minimum lot size`,
        a: `1 home + ADU`,
        why: `The lot meets the 7,500\xA0ft² minimum lot area for one home. A detached ADU does not count toward density. A lot split is not possible: each new lot would need 7,500\xA0ft².`,
        proofs: [{ m: `k`, t: `Lot of record; min lot area 7,500\xA0ft²` }],
      },
    ],
    limits: [
      U(`Buildable area (inside setbacks)`, `4,066\xA0ft²`, `k`, { how: `(50 − 12) × (150 − 18 − 25)` }),
      U(`Setback loss`, `46%`, `k`, { note: `Share of the lot where buildings cannot go.`, how: `1 − (4,066 ÷ 7,500)` }),
      U(`Buildable width × depth`, `38 × 107\xA0ft`, `k`),
      U(`Max floor area`, `3,750\xA0ft²`, `k`, { how: `7,500 × 0.50` }),
    ],
    lot: {
      sub: `Setbacks and the buildable area laid over an aerial view of the lot.`,
      aerial: k[`assets/aerial-41-linden.jpg`],
      aerialAlt: `Aerial view of 41 Linden Street with setbacks and the buildable area`,
      buildTitle: `What you could build`,
      buildSub: `An illustrative rear addition, set back from the street the way historic guidelines prefer.`,
      renders: [
        { src: k[`assets/render-41-linden-today.jpg`], cap: `Today: 1912 Colonial Revival.` },
        { src: k[`assets/render-41-linden-addon.jpg`], cap: `New addition: a 2-story rear wing, about 1,770\xA0ft², lower than the main roof.` },
      ],
      note: `Rendering is illustrative and not a design. The Historic Preservation Commission approves the final design.`,
    },
    sections: [
      q(`zoning`, 4, `Zoning`, `What does the zoning say?`, `District, classification, and the rules that shape the building.`, [
        K(`District and building rules`, `Larchmere Township Code Ch. 245`, [
          U(`Base district`, `MU-1 Mixed Use`),
          U(`Classification`, `Mixed use; single-family homes are conditional`),
          U(`Max height`, `30\xA0ft`, `c`, { note: `Measured from average finished grade to the roof midpoint.` }),
          U(`Max stories`, `2.5`),
          U(`Max lot coverage`, `30% (2,250\xA0ft²)`),
          U(`Floor area ratio (FAR)`, `0.50`),
          U(`Roof form`, `Pitched roofs facing the street`),
          U(`Min lot area`, `7,500\xA0ft²`),
          U(`Min lot width`, `50\xA0ft`),
          U(`Lot conforming`, `Yes`),
        ]),
      ]),
      q(
        `floors`,
        6,
        `Floors, garage and fences`,
        `What counts as floor area, and what can go in the yard?`,
        `What counts as floor area and stories, plus garage and fence rules.`,
        [
          K(`Half story, attic, and basement`, `What counts as floor area and stories.`, [
            U(`Half story`, `Up to 50% of the floor below, under the roof`),
            U(`Attic`, `Space with a ceiling under 7\xA0ft does not count as floor area`),
            U(`Basement`, `Allowed; not counted when the floor above is 2\xA0ft or less above grade`),
          ]),
          K(`Garage and fences`, `Detail rules.`, [
            U(`Detached garage`, `Rear yard only, max 480\xA0ft², 15\xA0ft tall`),
            U(`Fence height, front yard`, `3.5\xA0ft, picket or iron style`),
            U(`Fence height, side and back yards`, `6\xA0ft`),
          ]),
        ],
      ),
      q(`density`, 7, `Density`, `How many homes can this lot hold?`, `How many homes this lot can hold.`, [
        K(`Density`, ``, [
          U(`Homes allowed`, `1 single-family home`, `k`, { how: `lot of record; min lot area 7,500\xA0ft²` }),
          U(`ADUs count toward density`, `No`),
          U(`Lot split eligible`, `No`, `k`, { note: `Each new lot would need 7,500\xA0ft².` }),
        ]),
      ]),
      q(`setbacks`, 7, `Setbacks`, `How close to the lot lines can I build?`, `Front setback rules in the historic district.`, [
        K(`Additional setback information`, `Front setback rules in the historic district.`, [
          U(`Front setback`, `Block average (prevailing), 18\xA0ft`, `c`, {
            note: `The historic overlay replaces the 25\xA0ft base setback so new work lines up with neighboring homes.`,
          }),
          U(`Side and rear`, `6\xA0ft sides; 25\xA0ft rear`),
          U(`Front porch`, `Keep the original porch; changes need Commission approval`),
          U(`Lot type`, `Interior`),
        ]),
      ]),
      q(`adu`, 7, `Parking and accessory dwelling`, `Can I add a second home?`, `Parking, and second-unit options on this lot.`, [
        K(`Parking`, `Spaces required.`, [U(`Parking`, `2 spaces; 1 for an ADU`)]),
        K(`Accessory dwelling`, `Second-unit options on this lot.`, [
          U(`Detached ADU`, `By right with historic review`),
          U(`Max ADU size`, `600\xA0ft²`),
          U(`ADU height`, `16\xA0ft`),
          U(`Owner occupancy`, `Required`),
        ]),
      ]),
      q(`home`, 8, `Existing home and terrain`, `What is on the lot today?`, `From assessor, GIS, and utility records.`, [
        K(`Existing home`, `From assessor records.`, [U(`Living area`, `1,980\xA0ft²`), U(`Footprint`, `1,050\xA0ft²`), U(`Stories`, `2`)]),
        K(`Terrain`, `Slope on the lot.`, [U(`Average slope`, `1.5%`)]),
      ]),
      q(`site`, 8, `Utilities, safety, and site`, `What about the land?`, `Utilities, fire safety and overlays.`, [
        K(`Utilities`, `Sewer and service lines.`, [U(`Sewer`, `Public sewer`), U(`Utility easement`, `None recorded`)]),
        K(`Fire and life safety`, `Fire truck access and hydrants.`, [
          U(`Fire truck access`, `Meets`, `k`, { how: `rear of a full build is about 120\xA0ft from Linden Street` }),
          U(`Nearest fire hydrant`, `140\xA0ft (must be within 400\xA0ft)`),
        ]),
        K(`Site conditions`, `Environmental layers.`, [U(`Deed restrictions`, `Check your title report`, `a`)]),
      ]),
    ],
    cannot: Et([
      [
        `Expand the home without Planning Board approval for the conditional use.`,
        `No expansion without the Planning Board`,
        `Single-family homes are a conditional use in MU-1.`,
      ],
      [
        `Change the exterior without a Certificate of Appropriateness.`,
        `No exterior change without a Certificate`,
        `The Historic Preservation Commission reviews every exterior change.`,
      ],
      [`Build forward of the 18\xA0ft block-average front setback.`, `Nothing forward of the 18\xA0ft setback`, `New work lines up with neighboring homes.`],
      [`Exceed 3,750\xA0ft² of floor area (0.50 FAR).`, `No more than 3,750\xA0ft² of floor area`, `All floors count toward the cap.`],
      [`Exceed 30\xA0ft or 2.5 stories.`, `No taller than 30\xA0ft or 2.5 stories`, `Measured to the roof midpoint.`],
      [`Demolish the home without Commission approval.`, `No demolition without approval`, `A delay period applies to contributing homes.`],
    ]),
    next: [
      `Talk to Larchmere Township Planning about the conditional use application.`,
      `Read the Larchmere Village Historic District Design Guidelines before you design.`,
      `Ask for an informal pre-application meeting with the Historic Preservation Commission.`,
      `Plan about 3 to 4 months for the Planning Board, plus 45 to 60 days for the Certificate of Appropriateness, then the building permit.`,
      `Order a survey to confirm lot lines.`,
    ],
    glossary: [lt]
      .map(([e, t]) => ({ t: e, d: t }))
      .concat(
        Lt([`Setback`, `Buildable area`, `Lot coverage`, `FAR (floor area ratio)`, `Conditional use`, `Underbuilt Score`]),
        It([
          [`Impervious surface`, `Roofs and paving that water cannot soak through.`],
          [`Historic overlay`, `A district layered over the base zone that adds design review.`],
          [`Contributing structure`, `A building that adds to a historic district’s character.`],
          [`Certificate of Appropriateness`, `Historic Commission approval for exterior changes.`],
          [`Prevailing setback`, `A front setback set by the average of neighboring homes.`],
          [`ADU (accessory dwelling unit)`, `A small second home on the same lot.`],
        ]),
      ),
    sources: [
      { d: `Zoning rules`, s: `Larchmere Township Code, Ch. 245 (amended Mar 2026)`, a: `Mar 2026` },
      { d: `Historic district`, s: `Larchmere Village Historic District Design Guidelines`, a: `2019` },
      { d: `Lot and home`, s: `Ocean Bay County Assessor`, a: `Jul 2026` },
      { d: `Parcel and roads`, s: `County GIS`, a: `Sep 2026` },
    ],
    verifyDate: `Nov 6, 2026`,
  }),
  (X.canyon = {
    rt: { label: `Single family`, zonePill: `R-1 Hillside` },
    hasMax: !0,
    banner: {
      tone: `caution`,
      title: `Hillside lot: special rules`,
      tags: [],
      text: `Floor area depends on the level pad and the slope. Building more than 1,000\xA0ft² off the pad, going above the height envelope, or exceeding 15,000\xA0ft² with basements needs a Hillside R-1 permit.`,
    },
    side: {
      city: `Beverly Hills`,
      addr: `1120 Larchmere Canyon Dr, Beverly Hills, CA 90210`,
      photo: k[`assets/home-1120-canyon.jpg`],
      photoAlt: `1120 Larchmere Canyon Drive`,
      pill: `R-1 Hillside`,
      stats: St([
        [`4`, `Bed`],
        [`3`, `Bath`],
        [`2,900`, `ft² Home`],
        [`0.34`, `/ac Lot`],
        [`1962`, `Built`],
      ]),
      record: G([
        [`APN`, `4350-021-019`],
        [`Lot size`, `15,000\xA0ft²`],
        [`Dimensions`, `100 × 150\xA0ft`],
        [`Level pad`, `10,500\xA0ft² (70%)`],
        [`County`, `Los Angeles`],
        [`Fire hazard`, `Very high`],
        [`Subtype`, `By right, hillside standards`],
      ]),
      prepared: `Prepared Nov 6, 2026 · UB-000261 v5`,
    },
    keyfacts: G([
      [`Room to grow`, `1,750\xA0ft² more floor area`],
      [`What limits the build`, `Level pad formula`],
      [`Level pad`, `10,500\xA0ft² (70% of the lot)`],
      [`Slope`, `Level pad, steep at the rear`],
      [`Max height`, `Sloped roof 33\xA0ft; flat roof 28\xA0ft`],
      [`Site`, `Very high fire hazard`],
    ]),
    hero: {
      title: `This property has room to grow: up to 4,650\xA0ft² of build potential.`,
      sub: `This lot’s level pad sets how much more you can build and today it’s using 62%.`,
      noMaxWhy: ``,
      cols: [
        { num: `2,900`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `1120 Larchmere Canyon Drive is 38% Underbuilt.`, cta: !0 },
        {
          num: `4,650`,
          unit: !0,
          numC: `#121212`,
          title: `Addition & Remodel`,
          body: `+1,750\xA0ft² with a 2-story flat-roof rear addition on the level pad.`,
          cta: !0,
        },
        { num: `4,650`, unit: !0, numC: `#121212`, title: `Teardown & Rebuild`, body: `+1,750\xA0ft² as a new 2-story home with a sloped roof.`, cta: !0 },
      ],
    },
    ring: { pct: `38`, dash: `124.1 326.7`, aria: `38% underbuilt`, tip: `Share of the lot’s allowed floor area that is not built yet: 1 − 2,900 ÷ 4,650.` },
    verifiedText: `Our team has reviewed and verified this data`,
    useZoneLine: `What the R-1 Hillside Area allows on this lot.`,
    uses: [
      [W(`Single-family home`, `R-1`, 1), W(`ADU and JADU`, `R-1`), W(`Home occupation`, `R-1`)],
      [],
      [],
      [W(`Hillside R-1 permit projects`, `R-1`)],
      [W(`Duplex (except under state law)`, `R-1`), W(`Commercial uses`, `R-1`)],
    ],
    reviewRows: [
      {
        k: `Permit path for your plan`,
        v: `By right. Additions on the level pad within the floor area and height envelope need only a building permit.`,
        s: `ok`,
      },
      {
        k: `Planning Commission hearing`,
        v: `Only for a Hillside R-1 permit: off-pad building over 1,000\xA0ft², taller than the envelope, or over 15,000\xA0ft².`,
        s: `info`,
      },
      { k: `Historic or design review`, v: `Design review for portions visible from the street.`, s: `info` },
      { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, s: `warn` },
    ],
    scoreNote: `For this lot, building on the level pad is allowed by right, so the 38% score applies.`,
    scoreBox: {
      body: `The score and the 4,650\xA0ft² maximum count only what you can build by right on the level pad. Projects that need a Hillside R-1 permit get no max build, because the outcome depends on the Planning Commission.`,
      byRight: `Additions on the level pad within the floor area and height envelope.`,
      cond: `Over 1,000\xA0ft² off the pad, above the height envelope, or over 15,000\xA0ft² with basements. Needs a Hillside R-1 permit.`,
    },
    optIntro: `Three ways to use this lot. Every option stays on the level pad, inside the setbacks and the height envelope, and within the 4,650\xA0ft² floor area cap.`,
    altOpts: [
      {
        num: 1,
        name: `Add on`,
        total: `4,650`,
        delta: `+1,750\xA0ft²`,
        what: `2-story rear addition, flat roof`,
        rows: G([
          [`Footprint`, `1,450 + 870 = 2,320\xA0ft²`],
          [`Stories`, `2`],
          [`Roof`, `Flat (addition)`],
          [`Floor area off the level pad`, `0\xA0ft²`],
          [`Approval`, `Building permit`],
        ]),
      },
      {
        num: 2,
        name: `Rebuild`,
        total: `4,650`,
        delta: `+1,750\xA0ft²`,
        what: `New 2-story home, sloped roof`,
        rows: G([
          [`Footprint`, `60 × 38.75 = 2,325\xA0ft²`],
          [`Stories`, `2`],
          [`Roof`, `Sloped`],
          [`Floor area off the level pad`, `0\xA0ft²`],
          [`Approval`, `Building permit`],
        ]),
      },
      {
        num: 3,
        name: `As is`,
        total: `2,900`,
        delta: `Today`,
        what: `Nothing changes`,
        rows: G([
          [`Footprint`, `1,450\xA0ft²`],
          [`Stories`, `2`],
          [`Roof`, `Sloped`],
          [`Floor area off the level pad`, `0\xA0ft²`],
          [`Approval`, `None needed`],
        ]),
      },
    ],
    altOptNote: `Floor area comes from the hillside formula: 40% of the level pad plus 10% of the slope (40% × 10,500 + 10% × 4,500 = 4,650\xA0ft²), for lots of 15,000\xA0ft² or less.`,
    bLimits: [
      {
        q: `How much floor area can the lot hold?`,
        k: `Hillside floor area formula`,
        a: `4,650\xA0ft²`,
        binding: !0,
        why: `40% of the 10,500\xA0ft² level pad plus 10% of the 4,500\xA0ft² slope gives 4,650\xA0ft², above the 4,500\xA0ft² every hillside lot is guaranteed. Lot coverage is not used in the Hillside Area.`,
        proofs: [
          { m: `c`, t: `BHMC Title 10, Ch. 3, Art. 25` },
          { m: `k`, t: `40% × 10,500 + 10% × 4,500 = 4,650` },
        ],
      },
      {
        q: `Can I build off the level pad?`,
        k: `Off-pad floor area`,
        a: `Up to 1,000\xA0ft²`,
        why: `Up to 1,000\xA0ft² can sit off the level pad without a Hillside R-1 permit. Any part built over the slope is limited to 22\xA0ft tall.`,
        proofs: [{ m: `c`, t: `Hillside Area standards` }],
      },
      {
        q: `How tall can the house be?`,
        k: `Height and roof form`,
        a: `Sloped 33\xA0ft · Flat 28\xA0ft`,
        why: `Sloped roofs (25% pitch or more) can reach 33\xA0ft; flat roofs (under 25%) stop at 28\xA0ft. The pad is level with the street, so the standard envelope applies.`,
        proofs: [{ m: `c`, t: `Hillside height envelope` }],
      },
      {
        q: `How close to the lot lines can I build?`,
        k: `Setbacks`,
        a: `Front 25 · Sides 12 · Rear 22.5\xA0ft`,
        why: `Sides are the greater of 10\xA0ft or 12% of the lot width; the rear is the greater of 20\xA0ft or 15% of the lot depth. That leaves a 76 × 103\xA0ft area on the level pad.`,
        proofs: [{ m: `k`, t: `(100 − 24) × (150 − 25 − 22.5) = 7,790` }],
      },
      {
        q: `What does the fire zone require?`,
        k: `Fire safety`,
        a: `Very high fire hazard`,
        important: !0,
        why: `The lot is in a Very High Fire Hazard Severity Zone. Brush clearance is required around the home, and new homes need sprinklers under the California Residential Code.`,
        proofs: [{ m: `c`, t: `CAL FIRE Fire Hazard Severity Zones, 2025` }],
      },
    ],
    limits: [
      U(`Buildable area (inside setbacks)`, `7,790\xA0ft²`, `k`, { how: `(100 − 24) × (150 − 25 − 22.5)` }),
      U(`Setback loss`, `48%`, `k`, { note: `Share of the lot where buildings cannot go.`, how: `1 − (7,790 ÷ 15,000)` }),
      U(`Max floor area`, `4,650\xA0ft²`, `k`, { note: `Above the 4,500\xA0ft² every hillside lot is guaranteed.`, how: `40% × 10,500 + 10% × 4,500` }),
    ],
    lot: {
      sub: `Setbacks and the buildable area on the level pad.`,
      aerial: k[`assets/aerial-1120-canyon.jpg`],
      aerialAlt: `Aerial view of the hillside lot with the level pad and setbacks`,
      buildTitle: `How the slope shapes the build`,
      buildSub: `The level pad, the slope at the rear, and the height envelope, in plan and in section.`,
      renders: [
        {
          src: k[`assets/section-1120-canyon.svg`],
          cap: `Site plan with the level pad and the slope contours, and section A–A through the lot. The flat-roof addition stays on the level pad.`,
        },
      ],
      note: `Diagram is illustrative and not to scale. Confirm the level pad and slope areas with a topographic survey.`,
    },
    sections: [
      q(`zoning`, 2, `Hillside rules and zoning`, `What does the zoning say?`, `Beverly Hills Hillside Area standards that apply to this lot.`, [
        K(`Hillside rules`, `Beverly Hills Hillside Area standards that apply to this lot.`, [
          U(`Floor area formula`, `40% of the level pad + 10% of the slope`, `c`, {
            note: `For lots of 15,000\xA0ft² or less. Larger lots use 37%, 34%, or 31% of the pad.`,
          }),
          U(`Guaranteed floor area`, `4,500\xA0ft²`, `c`, { note: `Every hillside lot can build at least this much, even if the formula gives less.` }),
          U(`Level pad rule`, `Must contain a 20 × 20\xA0ft level square`),
          U(`Floor area off the level pad`, `Up to 1,000\xA0ft² without a Hillside R-1 permit`),
          U(`Total with basements`, `Up to 15,000\xA0ft² without a Hillside R-1 permit`),
          U(`Max height / roof form`, `Sloped roof (25%+ pitch) 33\xA0ft; flat roof 28\xA0ft`),
          U(`Any part built over the slope`, `22\xA0ft max`),
          U(`Uphill lots (pad 10\xA0ft or more above the street)`, `Envelope starts at 14\xA0ft`, `c`, {
            note: `This lot’s pad is level with the street, so the standard envelope applies.`,
          }),
          U(`Minimum home size`, `1,600\xA0ft², at least 20\xA0ft wide`),
        ]),
        K(`District and building rules`, `Beverly Hills Municipal Code`, [
          U(
            `District intent`,
            `Single-family homes on hillside lots, with house size, grading and height scaled to the slope so new building follows the natural landform.`,
            `c`,
          ),
          U(`Classification`, `Single-family (SFR)`),
          U(`Lot conforming`, `Yes`),
        ]),
      ]),
      q(`setbacks`, 5, `Setbacks, garage and fences`, `How close to the lot lines can I build?`, `Hillside setbacks and fence rules.`, [
        K(`Additional setback information`, `Hillside setbacks.`, [
          U(`Front setback`, `25\xA0ft, from city records`, `c`, { note: `Where no setback is on record, the block average applies.` }),
          U(`Side setbacks`, `12\xA0ft each`, `k`, { how: `greater of 10\xA0ft or 12% of the 100\xA0ft lot width` }),
          U(`Rear setback`, `22.5\xA0ft`, `k`, { how: `greater of 20\xA0ft or 15% of the 150\xA0ft lot depth` }),
          U(`Lot type`, `Interior`),
        ]),
        K(`Fences`, `Detail rules.`, [
          U(`Fence or wall, within 3\xA0ft of the front lot line`, `Not allowed`),
          U(`Fence, 3 to 10\xA0ft from the front lot line`, `3\xA0ft max`),
          U(`Fence, more than 10\xA0ft back`, `6\xA0ft max, open above 3\xA0ft`),
        ]),
      ]),
      q(`adu`, 6, `Parking and accessory dwelling`, `Can I add a second home?`, `Parking, and second-unit options on this lot.`, [
        K(`Parking`, `Spaces required.`, [U(`Parking`, `4 spaces, 2 covered (3 if under 6,000\xA0ft²)`)]),
        K(`Accessory dwelling`, `Second-unit options on this lot.`, [
          U(`ADU`, `Allowed under California ADU law`),
          U(`JADU`, `Allowed inside the home`),
          U(`ADU setbacks`, `4\xA0ft from side and rear lot lines`),
          U(`Detached ADU height`, `16\xA0ft, plus up to 2\xA0ft to match the main roof pitch`),
        ]),
      ]),
      q(`home`, 6, `Existing home and terrain`, `What is on the lot today?`, `From assessor, GIS, and utility records.`, [
        K(`Existing home`, `From assessor records.`, [
          U(`Living area`, `2,900\xA0ft²`),
          U(`Footprint`, `1,450\xA0ft²`),
          U(`Stories`, `2`),
          U(`Existing roof`, `Sloped`),
        ]),
        K(`Terrain`, `Level pad and slope.`, [
          U(`Level pad`, `10,500\xA0ft² (70% of the lot)`),
          U(`Slope area`, `4,500\xA0ft²`),
          U(`Slope`, `Level pad, steep at the rear`, `c`, {
            note: `Shown as color bands from flat to very steep. Confirm the pad and slope areas with a topographic survey.`,
          }),
        ]),
      ]),
      q(`site`, 7, `Utilities, safety, and site`, `What about the land?`, `Utilities, fire safety and overlays.`, [
        K(`Utilities`, `Sewer.`, [U(`Sewer`, `Public sewer`)]),
        K(`Fire and life safety`, `Fire hazard, brush clearance and sprinklers.`, [
          U(`Fire hazard zone`, `Very High Fire Hazard Severity Zone`),
          U(`Brush clearance`, `Required around the home`),
          U(`Sprinklers`, `Required in new homes under the California Residential Code`),
          U(`Fire truck access`, `Meets`, `k`, { how: `home is about 60\xA0ft from Larchmere Canyon Drive` }),
        ]),
        K(`Site conditions`, `Environmental layers.`, [U(`Deed restrictions`, `Check your title report`, `a`)]),
      ]),
    ],
    cannot: Et([
      [`Build more than 4,650\xA0ft² without a Hillside R-1 permit.`, `No more than 4,650\xA0ft² by right`, `The level pad formula sets the cap.`],
      [
        `Build more than 1,000\xA0ft² off the level pad without a Hillside R-1 permit.`,
        `No more than 1,000\xA0ft² off the pad`,
        `Anything over the slope stops at 22\xA0ft tall.`,
      ],
      [
        `Go above 33\xA0ft with a sloped roof (25% pitch or more) or 28\xA0ft with a flat roof (under 25% pitch).`,
        `No taller than 33\xA0ft sloped or 28\xA0ft flat`,
        `The roof form sets the height limit.`,
      ],
      [
        `Build within 12\xA0ft of a side lot line or 22.5\xA0ft of the rear lot line.`,
        `Nothing inside the side or rear setbacks`,
        `Hillside setbacks grow with the lot size.`,
      ],
      [`Put a fence within 3\xA0ft of the front lot line.`, `No fence in the first 3\xA0ft`, `Front fences start 3\xA0ft back.`],
    ]),
    next: [
      `Order a topographic survey to confirm the level pad and slope areas.`,
      `Get a geology and soils report before designing.`,
      `Talk to Beverly Hills Planning about whether your design needs a Hillside R-1 permit.`,
    ],
    glossary: [lt]
      .map(([e, t]) => ({ t: e, d: t }))
      .concat(
        It([
          [`Level pad`, `The flat, buildable part of a hillside lot.`],
          [`Slope area`, `The part of the lot that is not level pad.`],
          [`Slope bands`, `Colors that show how steep each part of the lot is, from flat to very steep.`],
          [`Height envelope`, `An invisible outline the building must fit inside.`],
          [`Hillside R-1 permit`, `Planning Commission approval to exceed hillside limits.`],
        ]),
        Lt([`Setback`, `Buildable area`, `Floor area`, `By right`, `Underbuilt Score`]),
      ),
    sources: [
      { d: `Hillside rules`, s: `Beverly Hills Municipal Code Title 10, Ch. 3, Art. 25 (10-3-2502 to 10-3-2516)`, a: `2026` },
      { d: `Lot and home`, s: `Los Angeles County Assessor`, a: `Jul 2026` },
      { d: `Slope and pad`, s: `Slope bands from USGS 3DEP 1 m elevation`, a: `2025` },
      { d: `Fire hazard`, s: `CAL FIRE Fire Hazard Severity Zones`, a: `2025` },
    ],
    disclaimer: `Development potential is calculated from the zoning ordinance, assessor records, and GIS data listed above. This report is informational and is not legal, architectural, or engineering advice. Confirm with Beverly Hills Community Development before designing or financing.`,
    verifyDate: `Nov 6, 2026`,
  }));
var Z = {
  maxHome: {
    rule: `Up to 3,275 ft² of residential floor area (RFA) for zone RE9-1D-HCR.`,
    blocks: [
      [`Breakdown`, `Lot size 11,671 ft² · Existing home 3,282 ft² · Max home size 3,275 ft² · Remaining 0 ft².`],
      [
        `What it means for you`,
        `Your home already uses the max home size, so a remodel adds no floor area. A teardown and rebuild reaches 3,930 ft² with the 655 ft² hillside bonus.`,
      ],
      [
        `What counts / what doesn’t`,
        `Enclosed living space counts toward RFA. Up to 200 ft² per required parking space (400 ft² max) and a qualifying basement stay out.`,
      ],
      [`Watch out for`, `The garage and basement exemptions preserve floor area but never raise the max itself.`],
    ],
  },
  bonus: {
    rule: `A 655 ft² bonus from the slope-percentage basis, on top of the 3,275 ft² max home size.`,
    blocks: [
      [`What it means for you`, `A teardown and rebuild can reach 3,930 ft² in total, 648 ft² more than the home has today.`],
      [`What counts / what doesn’t`, `The bonus adds to the total capacity. It does not let a remodel go past 3,275 ft².`],
      [`Watch out for`, `The bonus depends on the slope. Confirm it with a topographic survey before you design.`],
    ],
  },
  height: {
    rule: `Sloped roof (25% pitch or more) up to 33 ft. Flat roof (under 25%) up to 28 ft.`,
    blocks: [
      [
        `What it means for you`,
        `The roof-slope category changes the ceiling, so the roof must be measured and classified under the code, not assumed to get the higher limit. Hillside rules also apply to your property.`,
      ],
      [
        `What counts / what doesn’t`,
        `Height is measured with the code’s method and grade reference. There is no separate garage height or per-story ceiling on record.`,
      ],
      [
        `Watch out for`,
        `Confirm the height planes and grade on the drawings for this hillside lot. Meeting the height limit does not waive setbacks, grading or other hillside limits.`,
      ],
    ],
  },
  stories: {
    rule: `No separate story limit. The 33 ft or 28 ft height limit governs (LAMC Sec. 12.21.1 and 12.21 C.10).`,
    blocks: [
      [
        `What to know`,
        `A story count that fits on paper is not permission to go above the height limit. A qualifying exempt basement is not a story, but an ordinary lower level should not be assumed exempt.`,
      ],
    ],
  },
  front: {
    rule: `Your front setback is 25 ft, under the hillside standards in LAMC Sec. 12.21 C.10.`,
    blocks: [
      [
        `What to know`,
        `The hillside standard sets the front yard from the lot depth and caps it. The setback is measured from the front lot line, not from the existing house. Confirm the recorded property line before using an existing wall or porch as the starting point.`,
      ],
    ],
  },
  side: {
    rule: `Your side setback is 7 ft on each side, under the RE9 hillside standards in LAMC Sec. 12.21 C.10.`,
    blocks: [
      [
        `What to know`,
        `The yard applies along each side of the main building, and taller buildings can need more. A covered projection or accessory structure stays out of the yard unless the code allows it.`,
      ],
    ],
  },
  rear: {
    rule: `Your rear setback is 25 ft, under the hillside standards in LAMC Sec. 12.21 C.10.`,
    blocks: [
      [
        `What to know`,
        `Measure from the rear lot line to the building, including projections. Verify the rear line on a survey, especially on sloping ground, and include accessory buildings in the review.`,
      ],
    ],
  },
  parking: {
    rule: `A one-family home in an RE zone needs 2 covered spaces in a private garage (LAMC Sec. 12.21 A.4).`,
    blocks: [
      [
        `What to know`,
        `The covered spaces are separate from the floor area allowance and must show as usable parking on the plans. No extra space for added bedrooms is on record. Keep the required spaces if you change or convert the garage.`,
      ],
    ],
  },
  garage: {
    rule: `Up to 200 ft² per required parking space, 400 ft² max, stays out of the floor area.`,
    blocks: [
      [`What qualifies`, `Only area that serves required parking. Storage or other uses labeled as garage do not qualify.`],
      [
        `What to know`,
        `Mark the parking area clearly on the plans. The exemption lowers the counted floor area; it does not let a garage sit in a setback or break other limits.`,
      ],
    ],
  },
  adu: {
    rule: `State law offers ADU paths, from 150 to 1,200 ft². Los Angeles restricts ADUs on lots that are both in a Very High Fire Hazard Severity Zone and a Hillside Area, unless an exception applies (LAMC Sec. 12.22 A.33(c)(4)).`,
    blocks: [
      [
        `Conditions`,
        `Allowed only if this lot is outside a Very High Fire Hazard Severity Zone, or an exception applies. The fire hazard zone is not confirmed yet.`,
      ],
      [
        `What it means for you`,
        `Your property is hillside, so the fire hazard designation decides the local restriction. State-law paths may still apply, with their own conditions.`,
      ],
      [
        `What counts / what doesn’t`,
        `The 150 to 1,200 ft² range does not set the allowed size for this lot. The path, unit type, location and site limits come from the actual proposal.`,
      ],
      [`Watch out for`, `Verify both map designations and any exception before treating an ADU as available.`],
    ],
  },
  basement: {
    rule: `A basement stays out of the floor area only if its upper floor is no more than 3 ft above the lower of finished or natural grade along at least 60% of its walls (LAMC Sec. 12.21.1).`,
    blocks: [
      [
        `What qualifies`,
        `Both the height test and the perimeter test must pass. A basement that fails either can count toward the floor area, even if it is mostly below ground.`,
      ],
      [
        `What to know`,
        `On a sloping lot, document the grade and the wall perimeter all around the basement. One favorable elevation does not prove the exemption.`,
      ],
    ],
  },
  hcr: {
    rule: `The Hillside Construction Regulation (HCR) overlay adds grading and hauling controls.`,
    blocks: [
      [`What it adds`, `Grading and hauling standards on top of the RE9 rules, for a lot where slope is present.`],
      [`Not confirmed yet`, `The fire hazard designation, and any specific plan, historic or community plan overlay or HOA.`],
    ],
  },
  fire: {
    rule: `The Very High Fire Hazard Severity Zone designation for this lot is not confirmed yet.`,
    blocks: [
      [`What it adds`, `On a hillside lot, a Very High Fire Hazard Severity Zone restricts ADUs unless an exception applies.`],
      [`Not confirmed yet`, `Check the parcel in ZIMAS before planning an ADU.`],
    ],
  },
};
((X.tuxedo = {
  rt: { label: `Single family`, zonePill: `RE9-1D-HCR` },
  hasMax: !0,
  hillside: !0,
  rType: `sfrRight`,
  hideLot: !0,
  hg: [16, `3,282`, `11,671`, `RE9-1D-HCR`, `3,930`, `slope`],
  banner: {
    tone: `caution`,
    title: `Hillside lot: special rules`,
    tags: [],
    text: `The Hillside Construction Regulation (HCR) overlay adds grading and hauling controls. Building more than the max home size needs the hillside bonus, and ADUs depend on the fire hazard zone.`,
  },
  side: {
    city: `Los Angeles`,
    addr: `5502 Tuxedo Ter, Los Angeles, CA 90068`,
    photo: k[`assets/home-5502-tuxedo.jpg`],
    photoAlt: `Living room with a hillside view at 5502 Tuxedo Terrace`,
    pill: `RE9-1D-HCR`,
    stats: St([
      [`4`, `Bed`],
      [`3.5`, `Bath`],
      [`3,282`, `ft² Home`],
      [`0.27`, `/ac Lot`],
    ]),
    record: G([
      [`APN`, `5587028037`],
      [`Lot size`, `11,671 ft²`],
      [`County`, `Los Angeles`],
      [`Owner`, `Brian Smith`],
      [`Subtype`, `By right, hillside standards`],
    ]),
    prepared: `UB-000265`,
  },
  keyfacts: G([
    [`Room to grow`, `648 ft² more as a rebuild`],
    [`What limits the build`, `Max home size (RFA)`],
    [`Slope`, `Present; HCR overlay`],
    [`Max height`, `Sloped roof 33 ft; flat roof 28 ft`],
    [`Lot size`, `11,671 ft² (0.27 ac)`],
  ]),
  hero: {
    title: `This property has room to grow: up to 3,930 ft² of build potential.`,
    sub: `The home already uses the max home size, so the extra room comes from a rebuild with the hillside bonus.`,
    noMaxWhy: ``,
    cols: [
      { num: `3,282`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `4 Bed, 3.5 Bath · 11,671 ft² Lot.`, cta: !0 },
      {
        num: `3,275`,
        unit: !0,
        numC: `#121212`,
        title: `Addition & Remodel`,
        body: `Addition and remodel capacity based on the available zoning envelope.`,
        cta: !0,
      },
      { num: `3,930`, unit: !0, numC: `#121212`, title: `Teardown & Rebuild`, body: `Maximum modeled capacity for a teardown and rebuild scenario.`, cta: !0 },
    ],
  },
  ring: { pct: `16`, dash: `52.3 326.7`, aria: `16% underbuilt`, tip: `Share of the lot’s modeled capacity that is not built yet: 1 − 3,282 ÷ 3,930.` },
  verifiedText: `Our team has reviewed and verified this data`,
  useZoneLine: `What the RE9 zone allows on this lot.`,
  uses: [
    [W(`Single-family home`, `RE9`, 1), W(`Home occupation`, `RE9`)],
    [],
    [],
    [W(`ADU (depends on the fire hazard zone)`, `RE9`)],
    [W(`Duplex (except under state law)`, `RE9`), W(`Commercial uses`, `RE9`)],
  ],
  reviewRows: [],
  scoreNote: ``,
  scoreBox: { body: ``, byRight: ``, cond: `` },
  optIntro: `Two ways to use this lot. A remodel keeps the home within the 3,275 ft² max home size, and a rebuild reaches 3,930 ft² with the hillside bonus.`,
  altOpts: [
    {
      num: 1,
      name: `Rebuild`,
      total: `3,930`,
      delta: `+648 ft²`,
      what: `New 2-story home with the hillside bonus`,
      rows: G([
        [`Floor area (RFA)`, `3,275 + 655 bonus = 3,930 ft²`],
        [`Stories`, `2`],
        [`Roof`, `Sloped`],
        [`Approval`, `Building permit and HCR review`],
      ]),
    },
    {
      num: 2,
      name: `As is`,
      total: `3,282`,
      delta: `Today`,
      what: `Nothing changes`,
      rows: G([
        [`Floor area (RFA)`, `3,282 ft²`],
        [`Approval`, `None needed`],
      ]),
    },
  ],
  altOptNote: `The max home size for RE9-1D-HCR is 3,275 ft². The modeled total of 3,930 ft² adds the 655 ft² bonus from the slope-percentage basis.`,
  bLimits: [
    {
      q: `How much floor area can the house have?`,
      k: `Max home size (RFA)`,
      a: `3,275 ft²`,
      binding: !0,
      why: `Up to 3,275 ft² of residential floor area (RFA) for RE9-1D-HCR. The home has 3,282 ft² today, so a remodel adds 0 ft². A rebuild reaches 3,930 ft² with the 655 ft² hillside bonus.`,
      proofs: [
        { m: `c`, t: `LAMC Sec. 12.21 C.10` },
        { m: `k`, t: `3,275 + 655 = 3,930` },
      ],
    },
    {
      q: `How tall can the house be?`,
      k: `Height and roof form`,
      a: `Sloped 33 ft · Flat 28 ft`,
      why: `Sloped roofs (25% pitch or more) can reach 33 ft; flat roofs (under 25%) stop at 28 ft. There is no separate story limit: the height limit governs. On a hillside lot, measure the height planes and grade on the drawings.`,
      proofs: [{ m: `c`, t: `LAMC Sec. 12.21.1 and 12.21 C.10` }],
    },
    {
      q: `How close to the lot lines can I build?`,
      k: `Setbacks`,
      a: `Front 25 · Interior sides 7 · Rear 25 ft`,
      why: `Hillside setbacks for RE9. The side yard applies along each side of the main building, and taller buildings can need more.`,
      proofs: [{ m: `c`, t: `LAMC Sec. 12.21 C.10` }],
    },
    {
      q: `How much parking do I need?`,
      k: `Parking`,
      a: `2 covered spaces`,
      why: `A one-family home in an RE zone needs 2 covered spaces in a private garage. Up to 200 ft² per required space (400 ft² max) is left out of the floor area.`,
      proofs: [{ m: `c`, t: `LAMC Sec. 12.21 A.4` }],
    },
  ],
  limits: [
    U(`Max home size (RFA)`, `3,275 ft²`, `c`),
    U(`Remaining by remodel`, `0 ft²`, `k`, { how: `3,275 − 3,282, floored at 0` }),
    U(`Modeled total with bonus`, `3,930 ft²`, `k`, { how: `3,275 + 655` }),
  ],
  lot: { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` },
  sections: [
    q(`zoning`, 2, `Hillside rules and zoning`, `What does the zoning say?`, `Los Angeles hillside standards that apply to this lot.`, [
      K(`Hillside rules`, `RE9 Residential Estate, Height District 1, Hillside Construction Regulation overlay.`, [
        U(`Max home size (RFA)`, `3,275 ft²`, `c`, { note: `Residential floor area for zone RE9-1D-HCR.`, x: Z.maxHome }),
        U(`Hillside bonus`, `655 ft²`, `c`, { note: `From the slope-percentage basis. Brings the modeled total to 3,930 ft².`, x: Z.bonus }),
        U(`Max height / roof form`, `Sloped roof (25%+ pitch) 33 ft; flat roof 28 ft`, `c`, { x: Z.height }),
        U(`Max stories`, `No separate cap; the height limit governs`, `c`, { x: Z.stories }),
        U(`HCR overlay`, `Grading and hauling controls`, `c`, { x: Z.hcr }),
      ]),
      K(`District and building rules`, `Los Angeles Municipal Code`, [
        U(
          `District intent`,
          `Low-density residential homes on large lots. A single-family home is allowed by right, subject to the development standards.`,
          `c`,
        ),
        U(`Base district`, `RE9 Residential Estate`),
        U(`Height district`, `1D`),
        U(`Classification`, `Single-family (SFR)`),
      ]),
    ]),
    q(`setbacks`, 5, `Setbacks and garage`, `How close to the lot lines can I build?`, `Hillside setbacks for RE9.`, [
      K(`Additional setback information`, `Hillside setbacks.`, [
        U(`Front setback`, `25 ft`, `c`, { note: `Measured from the front lot line, not the existing house.`, x: Z.front }),
        U(`Side setbacks`, `7 ft each side`, `c`, { note: `Taller buildings can need more side yard.`, x: Z.side }),
        U(`Rear setback`, `25 ft`, `c`, { x: Z.rear }),
        U(`Lot type`, `Interior`),
      ]),
      K(`Garage`, `Parking and garage floor area.`, [
        U(`Garage exemption`, `200 ft² per required space, 400 ft² max`, `c`, {
          note: `Left out of the floor area. Only for required parking, not storage.`,
          x: Z.garage,
        }),
      ]),
    ]),
    q(`adu`, 6, `Parking and accessory dwelling`, `Can I add a second home?`, `Parking, basements and second-unit options on this lot.`, [
      K(`Parking`, `Spaces required.`, [U(`Parking`, `2 covered spaces in a private garage`, `c`, { x: Z.parking })]),
      K(`Accessory dwelling`, `Second-unit options on this lot.`, [
        U(`ADU`, `Yes, with conditions`, `a`, {
          note: `Los Angeles restricts ADUs on lots that are both in a Very High Fire Hazard Severity Zone and a Hillside Area, unless an exception applies.`,
          x: Z.adu,
        }),
        U(`ADU size`, `150 to 1,200 ft²`),
        U(`State ADU law`, `Other paths may apply, with conditions`),
      ]),
      K(`Basement`, `When a basement stays out of the floor area.`, [
        U(`Basement exemption`, `Top of the basement no more than 3 ft above grade along at least 60% of its walls`, `c`, {
          note: `Both tests must pass, or the basement counts toward the floor area.`,
          x: Z.basement,
        }),
      ]),
    ]),
    q(`home`, 6, `Existing home and terrain`, `What is on the lot today?`, `From assessor and GIS records.`, [
      K(`Existing home`, `From assessor records.`, [U(`Living area`, `3,282 ft²`), U(`Bedrooms`, `4`), U(`Bathrooms`, `3.5`)]),
      K(`Terrain`, `Slope on the lot.`, [
        U(`Slope`, `Present`, `c`, { note: `Shown as color bands from flat to very steep. Confirm with a topographic survey.` }),
      ]),
    ]),
    q(`site`, 7, `Utilities, safety, and site`, `What about the land?`, `Fire safety and overlays.`, [
      K(`Fire and life safety`, `Fire hazard zone.`, [
        U(`Fire hazard zone`, `To confirm`, `a`, { note: `Affects whether an ADU is allowed on this hillside lot.`, x: Z.fire }),
      ]),
      K(`Site conditions`, `Overlays and records.`, [
        U(`Specific plan, historic or community plan overlay`, `None found in the records`, `a`),
        U(`HOA`, `None found in the records`, `a`),
      ]),
    ]),
  ],
  cannot: Et([
    [`Build more than 3,930 ft² of floor area.`, `No more than 3,930 ft²`, `The max home size plus the hillside bonus sets the cap.`],
    [
      `Go above 33 ft with a sloped roof (25% pitch or more) or 28 ft with a flat roof.`,
      `No taller than 33 ft sloped or 28 ft flat`,
      `The roof form sets the height limit. A story count is not permission to build higher.`,
    ],
    [
      `Build within 25 ft of the front or rear lot line, or 7 ft of a side lot line.`,
      `Nothing inside the setbacks`,
      `Hillside setbacks apply to the main building.`,
    ],
    [
      `Add an ADU before the fire hazard zone is confirmed.`,
      `No ADU until the fire zone is checked`,
      `Hillside lots in a Very High Fire Hazard Severity Zone are restricted.`,
    ],
  ]),
  next: [
    `Order a topographic survey to confirm the slope and the grade around the home.`,
    `Confirm the fire hazard zone in ZIMAS before planning an ADU.`,
    `Talk to Los Angeles City Planning about the HCR grading and hauling rules.`,
  ],
  glossary: [lt]
    .map(([e, t]) => ({ t: e, d: t }))
    .concat(
      It([
        [`RFA`, `Residential floor area: the floor area that counts toward the max home size.`],
        [`HCR`, `Hillside Construction Regulation: an overlay with grading and hauling controls.`],
        [`Slope bands`, `Colors that show how steep each part of the lot is, from flat to very steep.`],
      ]),
      Lt([`Setback`, `Floor area`, `By right`, `Underbuilt Score`]),
    ),
  sources: [
    { d: `Zoning and hillside rules`, s: `Los Angeles Municipal Code Sec. 12.21 C.10, 12.21.1, 12.21 A.4, 12.22 A.33`, a: `2026` },
    { d: `Lot and home`, s: `Los Angeles County Assessor`, a: `2026` },
    { d: `Zone and overlays`, s: `ZIMAS (Los Angeles City Planning)`, a: `2026` },
    { d: `Slope`, s: `Slope bands from USGS 3DEP 1 m elevation`, a: `2025` },
  ],
  disclaimer: `Development potential is calculated from the zoning ordinance, assessor records, and GIS data listed above. This report is informational and is not legal, architectural, or engineering advice. Confirm with Los Angeles City Planning before designing or financing.`,
  verifyDate: `Dec 10, 2026`,
}),
  (X.cypress = {
    rt: { label: `Single family`, zonePill: `No zoning` },
    hasMax: !1,
    noZoning: !0,
    verified: !1,
    tier3: !0,
    hideLot: !0,
    banner: {
      tone: `info`,
      title: `No zoning code found for this address`,
      tags: [],
      text: `This area has no city or county zoning on record. Check the private restrictions below, then contact the county planning department before you plan.`,
    },
    side: {
      city: `Unincorporated Marlow County`,
      addr: `5120 Cypress Hollow Rd, Unincorporated Marlow County, TX 75999`,
      photo: k[`assets/home-5120-cypress.jpg`],
      photoAlt: `5120 Cypress Hollow Road`,
      pill: `No zoning`,
      stats: St([
        [`3`, `Bed`],
        [`2`, `Bath`],
        [`1,640`, `ft² Home`],
        [`2.11`, `/ac Lot`],
        [`1998`, `Built`],
      ]),
      record: G([
        [`APN`, `R-48821-003`],
        [`Lot size`, `2.11 ac (91,900 ft²)`],
        [`Dimensions`, `200 × 460 ft`],
        [`County`, `Marlow, TX`],
      ]),
      prepared: `Prepared Nov 6, 2026 · UB-000241 v5`,
    },
    keyfacts: G([
      [`Who decides`, `Marlow County Development Services`],
      [`Building permit`, `Required by the county`],
      [`Private rules`, `Deed restrictions on record`],
    ]),
    hero: {
      title: `No zoning applies to this property`,
      sub: `Marlow County has no zoning, so there’s no max build to calculate. Contact the county planning department to confirm what you can build.`,
      noMaxWhy: `There is no zoning code to measure against.`,
      cols: [
        { num: `1,640`, unit: !0, numC: `#121212`, title: `Existing home`, body: `Not scored: there is no zoning code to compare against.`, cta: !1 },
        { num: `91,900`, unit: !0, numC: `#121212`, title: `Lot area`, body: `A 2.11-acre lot, 200 × 460 ft.`, cta: !1 },
        { num: `4`, unit: !1, numC: `#121212`, title: `Private rules to check`, body: `Deed, HOA, private and well restrictions.`, cta: !1 },
      ],
    },
    ring: {
      pct: ``,
      dash: `0 326.7`,
      aria: `Your planning path is mapped`,
      noTop: `✓`,
      noLabel: `Planning path mapped`,
      tip: `No zoning code found, so there is no score. The report points you to who decides.`,
    },
    verifiedText: ``,
    applies: {
      title: `Your approval path`,
      sub: `Start with the county, then check the private rules on the property.`,
      contacts: G([
        [`Planning department`, `Marlow County Development Services`],
        [`Website`, `www.marlowcountytx.gov/development-services`],
        [`Email`, `permits@marlowcountytx.gov`],
        [`Phone`, `(555) 014-2290`],
      ]),
      items: [
        { t: `Deed restrictions`, d: `Cypress Hollow Ranches covenants, recorded 1994, can limit home size and second homes.` },
        { t: `HOA rules`, d: `Check your title report for an HOA and its building rules.` },
        { t: `Private restrictions`, d: `Recorded easements and agreements on the property still apply.` },
        { t: `Well restrictions`, d: `Rules around the private well can limit where new buildings go.` },
      ],
    },
    useZoneLine: ``,
    uses: [[], [], [], [], []],
    reviewRows: [],
    scoreNote: ``,
    scoreBox: { body: ``, byRight: ``, cond: `` },
    optIntro: ``,
    bLimits: [],
    limits: [],
    lot: { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` },
    sections: [],
    cannot: [],
    next: [
      `Contact Marlow County Development Services to confirm what you can build and which permits you need.`,
      `Read your deed and title report for covenants, HOA rules and well restrictions.`,
    ],
    glossary: It([
      [`Zoning`, `City or county rules for how land can be used and how big buildings can be.`],
      [`Unincorporated area`, `Land outside any city, governed by the county.`],
      [`Deed restriction`, `A private rule recorded on the property, such as a limit on home size.`],
      [`HOA`, `Homeowners association with its own rules for the neighborhood.`],
    ]),
    sources: [
      { d: `Zoning status`, s: `Marlow County Development Services`, a: `Nov 2026` },
      { d: `Lot and home`, s: `Marlow County Appraisal District`, a: `Jul 2026` },
      { d: `Covenants`, s: `County deed records`, a: `1994` },
    ],
    disclaimer: `This report is informational and is not legal, architectural, or engineering advice. Confirm with Marlow County Development Services before designing or financing.`,
    verifyDate: `Nov 6, 2026`,
  }),
  (X.linden = JSON.parse(
    JSON.stringify(X.linden)
      .replace(/MU-1 Mixed Use/g, `MR-1 Mixed Residential`)
      .replace(/Mixed use; single-family homes are conditional/g, `Mixed residential; single-family homes are conditional`)
      .replace(/MU-1/g, `MR-1`),
  )),
  (X.linden27 = (() => {
    let e = JSON.parse(JSON.stringify(X.linden)),
      t = (e) => e.replace(/41 Linden/g, `27 Linden`);
    return (
      (e.rt = { label: `Single family`, zonePill: `R-7.5 + Historic` }),
      (e.historic = !0),
      (e.banner = {
        tone: `caution`,
        title: `Historic district: design review required`,
        tags: [`Caution: historic`],
        text: `Exterior changes, additions, and demolition need a Certificate of Appropriateness from the Historic Preservation Commission. The score shows what zoning allows; the Commission decides the design.`,
      }),
      (e.side = {
        ...e.side,
        addr: `27 Linden St, Larchmere Township, NJ 08799`,
        photo: k[`assets/home-27-linden.jpg`],
        photoAlt: `27 Linden Street, a 1912 American Foursquare`,
        pill: `R-7.5 + Historic`,
        record: e.side.record.map((e) => (e.k === `Subtype` ? { k: `Subtype`, v: `By right, historic review` } : e)),
        prepared: `Prepared Nov 6, 2026 · UB-000252 v5`,
      }),
      (e.keyfacts = e.keyfacts.map((e) => (e.k === `Accessory dwelling` ? { ...e, v: `Detached, by right with historic review` } : e))),
      (e.hero = { ...e.hero, cols: e.hero.cols.map((e) => ({ ...e, body: t(e.body) })) }),
      (e.useZoneLine = `What the R-7.5 district allows on this lot.`),
      (e.uses = [
        [W(`Single-family home`, `R-7.5`, 1), W(`Detached ADU`, `R-7.5`), W(`Home occupation`, `R-7.5`)],
        [],
        [],
        [W(`House of worship`, `R-7.5`), W(`Bed and breakfast`, `R-7.5`)],
        [W(`Duplex`, `R-7.5`), W(`Commercial uses`, `R-7.5`)],
      ]),
      (e.reviewRows = [
        { k: `Permit path for your plan`, v: `By right. A building permit, plus a Certificate of Appropriateness for exterior changes.`, s: `ok` },
        { k: `Planning Board hearing`, v: `No.`, s: `ok` },
        { k: `Historic or design review`, v: `Yes. Historic Preservation Commission, about 45 to 60 days.`, s: `warn` },
        { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, s: `warn` },
      ]),
      (e.scoreNote = `For this lot, the home is allowed by right; the Historic Commission still reviews the design.`),
      (e.optIntro = `Three ways to use this lot inside the setbacks, the 30% lot coverage limit, and the 0.50 floor area ratio. Every exterior change needs Historic Commission approval.`),
      (e.altOpts = e.altOpts.map((e) => ({
        ...e,
        rows: e.rows.map((e) => (e.k === `Approval` && e.v !== `None needed` ? { ...e, v: `Building permit + Certificate of Appropriateness` } : e)),
      }))),
      (e.bLimits = e.bLimits.map((e) => ({ ...e, proofs: e.proofs.map((e) => ({ ...e, t: e.t.replace(`MR-1`, `R-7.5`) })) }))),
      (e.sections = e.sections.map((e) => ({
        ...e,
        groups: e.groups.map((e) => ({
          ...e,
          rows: e.rows.map((e) =>
            e.n === `Base district` ? { ...e, v: `R-7.5 Single-Family Residential` } : e.n === `Classification` ? { ...e, v: `Single-family (SFR)` } : e,
          ),
        })),
      }))),
      (e.cannot = Et([
        [
          `Change the exterior without a Certificate of Appropriateness.`,
          `No exterior change without a Certificate`,
          `The Historic Preservation Commission reviews every exterior change.`,
        ],
        [`Build forward of the 18\xA0ft block-average front setback.`, `Nothing forward of the 18\xA0ft setback`, `New work lines up with neighboring homes.`],
        [`Exceed 3,750\xA0ft² of floor area (0.50 FAR).`, `No more than 3,750\xA0ft² of floor area`, `All floors count toward the cap.`],
        [`Exceed 30\xA0ft or 2.5 stories.`, `No taller than 30\xA0ft or 2.5 stories`, `Measured to the roof midpoint.`],
        [`Demolish the home without Commission approval.`, `No demolition without approval`, `A delay period applies to contributing homes.`],
      ])),
      (e.next = [
        `Read the Larchmere Village Historic District Design Guidelines before you design.`,
        `Ask for an informal pre-application meeting with the Historic Preservation Commission.`,
        `Plan 45 to 60 days for the Certificate of Appropriateness, then the building permit.`,
        `Order a survey to confirm lot lines.`,
      ]),
      (e.glossary = e.glossary.map((e) => (e.t === `Conditional use` ? { t: `By right`, d: `Allowed with a standard permit. No public hearing needed.` } : e))),
      e
    );
  })()));
var Rt = (e, t) => {
  let n = JSON.stringify(e);
  for (let [e, r] of t) n = n.split(e).join(r);
  return JSON.parse(n);
};
((X.twofam = (() => {
  let e = Rt(X.maple, [
    [`RM-8 Multifamily Residential`, `R-2 Two-Family Residential`],
    [`Single-family attached (SFA), duplex`, `Single-family attached (SFA), two-family`],
    [`RM-8`, `R-2`],
    [`2215 Maple Crest Drive`, `36 Birch Lane`],
    [`Maple Crest Drive`, `Birch Lane`],
    [`Duplex (two-family)`, `Two-family home (shared wall)`],
    [`one-story duplex`, `one-story two-family home`],
    [`2.5-story duplex`, `2.5-story two-family home`],
    [`2-story duplex`, `2-story two-family home`],
    [`(duplex)`, `(two-family)`],
    [`duplex lot`, `two-family lot`],
    [`as a duplex`, `as a two-family home`],
    [`the duplex`, `the two-family home`],
    [`The duplex`, `The two-family home`],
    [`a duplex`, `a two-family home`],
    [`ADU with a duplex`, `ADU with a two-family home`],
    [`to the duplex`, `to the two-family home`],
  ]);
  return (
    (e.rt = { label: `Two family`, zonePill: `Zone R-2` }),
    (e.side = {
      ...e.side,
      addr: `36 Birch Ln, Larchmere Township, NJ 08799`,
      photoAlt: `36 Birch Lane, two homes sharing a wall`,
      pill: `Zone R-2`,
      record: G([
        [`APN`, `1207-0140-011`],
        [`Lot size`, `10,500 ft²`],
        [`Dimensions`, `75 × 140 ft`],
        [`Homes`, `2, sharing a wall`],
        [`County`, `Ocean Bay`],
        [`Subtype`, `By right`],
      ]),
      prepared: `Prepared Nov 18, 2026 · UB-000270 v1`,
    }),
    (e.hero = {
      ...e.hero,
      sub: `Today’s 2 homes use 38% of the space allowed. Floor area ratio sets the cap.`,
      cols: e.hero.cols.map((e, t) => (t === 0 ? { ...e, body: `36 Birch Lane is 62% Underbuilt.` } : e)),
    }),
    (e.useZoneLine = `What the R-2 district allows on this lot.`),
    (e.uses = [
      [W(`Two-family home (shared wall)`, `R-2`, 1), W(`Single-family home`, `R-2`), W(`Family day care, up to 6`, `R-2`)],
      [W(`Home occupation`, `R-2`)],
      [],
      [W(`House of worship`, `R-2`)],
      [W(`Townhomes`, `R-2`), W(`Apartments, 3 or more homes`, `R-2`)],
    ]),
    (e.sections = e.sections.map((e) => ({
      ...e,
      groups: e.groups.map((e) => (e.title === `Other attached-home options` ? { ...e, rows: [U(`Townhome`, `Not allowed in R-2`)] } : e)),
    }))),
    (e.verifyDate = `Nov 18, 2026`),
    e
  );
})()),
  (X.mfr = (() => {
    let e = Rt(X.maple, [
      [`RM-8 Multifamily Residential`, `RM-16 Multifamily Residential`],
      [`RM-8`, `RM-16`],
      [`Maple Crest Drive`, `Laurel Court`],
    ]);
    return (
      (e.rt = { label: `Multifamily`, zonePill: `Zone RM-16` }),
      (e.side = {
        ...e.side,
        addr: `1650 Laurel Ct, Larchmere Township, NJ 08799`,
        photoAlt: `1650 Laurel Court, a 4-unit building`,
        pill: `Zone RM-16`,
        stats: St([
          [`4`, `Units`],
          [`2 / 1`, `Bed / bath`],
          [`4,800`, `ft² Total`],
          [`0.48`, `/ac Lot`],
          [`1978`, `Built`],
        ]),
        record: G([
          [`APN`, `1209-0071-002`],
          [`Lot size`, `21,000 ft²`],
          [`Dimensions`, `150 × 140 ft`],
          [`Units`, `4 in one building`],
          [`County`, `Ocean Bay`],
          [`Subtype`, `By right`],
        ]),
        prepared: `Prepared Nov 18, 2026 · UB-000271 v1`,
      }),
      (e.keyfacts = G([
        [`Units allowed`, `2 to 7`],
        [`Units today`, `4 of 7`],
        [`Room to grow`, `7,800 ft² more floor area`],
        [`What limits the build`, `Floor area ratio, 0.60`],
        [`Parking`, `1.5 spaces per unit`],
        [`Max height`, `40 ft, 3 stories`],
      ])),
      (e.hero = {
        title: `This property has room to grow: up to 12,600 ft² of build potential.`,
        sub: `Today’s 4 units use 38% of the space allowed. Floor area ratio sets the cap.`,
        noMaxWhy: ``,
        cols: [
          { num: `4,800`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `1650 Laurel Court is 62% Underbuilt.`, cta: !0 },
          { num: `12,600`, unit: !0, numC: `#121212`, title: `Addition & Remodel`, body: `+7,800 ft² with a 3-story rear wing and 3 more units.`, cta: !0 },
          { num: `12,600`, unit: !0, numC: `#121212`, title: `Teardown & Rebuild`, body: `+7,800 ft² as a new 3-story building with 7 units.`, cta: !0 },
        ],
      }),
      (e.ring = {
        pct: `62`,
        dash: `202.6 326.7`,
        aria: `62% underbuilt`,
        tip: `Share of the lot’s allowed floor area that is not built yet: 1 − 4,800 ÷ 12,600.`,
      }),
      (e.useZoneLine = `What the RM-16 district allows on this lot.`),
      (e.uses = [
        [W(`Apartments, 3 or more units`, `RM-16`, 1), W(`Townhomes`, `RM-16`), W(`Duplex`, `RM-16`)],
        [W(`Home occupation`, `RM-16`)],
        [],
        [W(`Assisted living`, `RM-16`), W(`House of worship`, `RM-16`)],
        [W(`Commercial uses`, `RM-16`)],
      ]),
      (e.scoreNote = `Apartments are allowed by right here, so the 62% score applies.`),
      (e.reviewRows = []),
      (e.scoreBox = { body: ``, byRight: ``, cond: `` }),
      (e.lot = { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` }),
      (e.optIntro = `Three ways to use this lot inside the setbacks, the 35% lot coverage limit, the 0.60 floor area ratio and the 7-unit density cap.`),
      (e.altOpts = [
        {
          num: 1,
          name: `Add on`,
          total: `12,600`,
          delta: `+7,800 ft²`,
          what: `3-story rear wing, 3 more units`,
          rows: G([
            [`Footprint`, `2,400 + 2,600 = 5,000 ft²`],
            [`Share of the 7,350 ft² coverage`, `68%`],
            [`Stories`, `2 + 3-story wing`],
            [`Units on the lot`, `7`],
          ]),
        },
        {
          num: 2,
          name: `Rebuild`,
          total: `12,600`,
          delta: `+7,800 ft²`,
          what: `New 3-story building, 7 units`,
          rows: G([
            [`Footprint`, `4,200 ft²`],
            [`Share of the 7,350 ft² coverage`, `57%`],
            [`Stories`, `3`],
            [`Units on the lot`, `7`],
          ]),
        },
        {
          num: 3,
          name: `As is`,
          total: `4,800`,
          delta: `Today`,
          what: `Nothing, 4 units`,
          rows: G([
            [`Footprint`, `2,400 ft²`],
            [`Share of the 7,350 ft² coverage`, `33%`],
            [`Stories`, `2`],
            [`Units on the lot`, `4`],
          ]),
        },
      ]),
      (e.altOptNote = `The 12,600 ft² cap comes from the 21,000 ft² lot × 0.60 FAR. Density caps the lot at 7 units.`),
      (e.bLimits = [
        {
          q: `How much floor area can the building have?`,
          k: `Floor area ratio`,
          a: `12,600 ft²`,
          binding: !0,
          why: `Total floor area of all units can be 0.60 of the lot: 12,600 ft². Today the 4 units have 4,800 ft², so there is 7,800 ft² of room to grow.`,
          proofs: [
            { m: `c`, t: `FAR 0.60, Ch. 245` },
            { m: `k`, t: `21,000 × 0.60 = 12,600` },
          ],
        },
        {
          q: `How much of the lot can buildings cover?`,
          k: `Lot coverage`,
          a: `7,350 ft²`,
          why: `Roofed structures can cover 35% of the lot. Today the building covers 2,400 ft², leaving 4,950 ft². Coverage allows more footprint than the floor area cap uses.`,
          proofs: [
            { m: `c`, t: `35% max lot coverage` },
            { m: `k`, t: `21,000 × 35% = 7,350` },
          ],
        },
        {
          q: `How tall can the building be?`,
          k: `Height and stories`,
          a: `40 ft, 3 stories`,
          why: `Measured from average finished grade to the roof midpoint. Flat roofs are capped at 36 ft.`,
          proofs: [{ m: `c`, t: `Max height 40 ft, 3 stories` }],
        },
        {
          q: `How many units can this lot hold?`,
          k: `Units allowed`,
          a: `2 to 7`,
          why: `RM-16 allows 16 units per acre and needs 2,500 ft² of lot per unit. Density gives 7 and lot area gives 8; the lower one sets the max. The building has 4 today, so 3 more are possible.`,
          proofs: [
            { m: `k`, t: `21,000 ÷ 43,560 × 16 = 7.71, rounded down to 7` },
            { m: `k`, t: `21,000 ÷ 2,500 = 8.4, rounded down to 8` },
          ],
        },
        {
          q: `How much parking is needed?`,
          k: `Off-street parking`,
          a: `1.5 per unit`,
          why: `Each unit needs 1.5 spaces, rounded up for the building. At 7 units that is 11 spaces; today’s 4 units need 6.`,
          proofs: [
            { m: `c`, t: `1.5 spaces per unit, Ch. 245` },
            { m: `k`, t: `7 × 1.5 = 10.5, rounded up to 11` },
          ],
        },
      ]),
      (e.limits = [
        U(`Buildable area (inside setbacks)`, `12,240 ft²`, `k`, { how: `(150 − 14) × (140 − 50)` }),
        U(`Max floor area`, `12,600 ft²`, `k`, { how: `21,000 × 0.60` }),
        U(`Max lot coverage`, `7,350 ft²`, `k`, { how: `21,000 × 35%` }),
        U(`Remaining footprint`, `4,950 ft²`, `k`, { how: `7,350 − 2,400` }),
      ]),
      (e.hideLot = !0),
      (e.sections = e.sections.map((e) =>
        e.id === `zoning`
          ? {
              ...e,
              groups: [
                K(`Property and lot`, `From the county assessor and GIS parcel layer.`, [
                  U(`Jurisdiction`, `Larchmere Township (township)`),
                  U(`County`, `Ocean Bay County, NJ`),
                  U(`APN`, `1209-0071-002`),
                  U(`Lot area`, `21,000 ft²`),
                  U(`Lot area (acres)`, `0.48 ac`, `k`, { how: `21,000 ÷ 43,560` }),
                  U(`Lot width × depth`, `150 × 140 ft`),
                  U(`Lot type`, `Interior`),
                ]),
                K(`District and building rules`, `Larchmere Township Code Ch. 245`, [
                  U(`Classification`, `Multifamily (MFR)`),
                  U(`Max height`, `40 ft`, `c`, { note: `Measured from average finished grade to the roof midpoint.` }),
                  U(`Max stories`, `3`),
                  U(`Max lot coverage`, `35%`),
                  U(`Floor area ratio (FAR)`, `0.60`),
                  U(`Min lot area`, `2,500 ft² per unit`),
                  U(`Min lot width`, `75 ft`),
                  U(`Lot conforming`, `Yes`),
                ]),
              ],
            }
          : e.id === `density`
            ? {
                ...e,
                q: `How many units can this lot hold?`,
                sub: `Units allowed, shown as a range from 2 to the max.`,
                groups: [
                  K(`Density`, ``, [
                    U(`Units allowed`, `2 to 7`, `k`, { how: `lower of density (7) and lot area per unit (8)` }),
                    U(`Units today`, `4 of 7`),
                    U(`Max density`, `16 units per acre`),
                    U(`Max units by density`, `7`, `k`, { how: `21,000 ÷ 43,560 × 16 = 7.71, rounded down` }),
                    U(`Max units by lot area`, `8`, `k`, { how: `21,000 ÷ 2,500 = 8.4, rounded down` }),
                    U(`Rounding rule`, `Round down`),
                    U(`Lot split eligible`, `No`),
                  ]),
                ],
              }
            : e.id === `adu`
              ? {
                  ...e,
                  title: `Parking`,
                  q: `How much parking is needed?`,
                  sub: `Spaces required per unit.`,
                  groups: [
                    K(`Parking`, `From the township code.`, [
                      U(`Required per unit`, `1.5 spaces`),
                      U(`At 7 units`, `11 spaces`, `k`, { how: `7 × 1.5 = 10.5, rounded up` }),
                      U(`Today, 4 units`, `6 spaces`),
                      U(`Guest parking`, `Included in the per-unit count`),
                    ]),
                  ],
                }
              : e.id === `home`
                ? {
                    ...e,
                    sub: `The building from assessor records.`,
                    groups: [
                      K(`Existing building`, `From assessor records.`, [
                        U(`Living area`, `4,800 ft² (1,200 per unit)`),
                        U(`Units`, `4`),
                        U(`Total footprint`, `2,400 ft²`),
                        U(`Stories`, `2`),
                        U(`Current coverage`, `11.4%`, `k`, { how: `2,400 ÷ 21,000` }),
                      ]),
                    ],
                  }
                : e,
      )),
      (e.cannot = Et([
        [`Add more than 3 units (7 total).`, `No more than 7 units`, `Density caps this lot at 7.`],
        [`Exceed 12,600 ft² of total floor area (0.60 FAR).`, `No more than 12,600 ft² of floor area`, `All units and floors together.`],
        [`Cover more than 7,350 ft² of the lot with roofed structures.`, `No more than 7,350 ft² under roofs`, `Buildings, garages and covered porches count.`],
        [`Exceed 40 ft or 3 stories.`, `No taller than 40 ft or 3 stories`, `Flat roofs stop at 36 ft.`],
      ])),
      (e.next = [
        `Order a survey to confirm lot lines and the building’s location.`,
        `Ask an architect to test a 7-unit layout against the parking requirement.`,
        `Check sprinkler and fire separation needs for added units with the township fire official.`,
      ]),
      (e.verifyDate = `Nov 18, 2026`),
      e
    );
  })()),
  (X.notallowed = (() => {
    let e = Rt(X.maple, [
      [`RM-8 Multifamily Residential`, `R-15 Single-Family Residential`],
      [`RM-8`, `R-15`],
    ]);
    return (
      Object.assign(e, {
        rt: { label: `Duplex`, zonePill: `Zone R-15` },
        hasMax: !1,
        notAllowed: !0,
        hideLot: !0,
        banner: {
          tone: `error`,
          title: `This property type isn’t allowed in this zone`,
          tags: [],
          text: `R-15 allows single-family homes only, so a duplex has no max build score here. Contact the Larchmere Township zoning department before you plan changes.`,
        },
        hero: {
          title: `This property type is not allowed in its zone.`,
          sub: `R-15 allows single-family homes only. Talk to Larchmere Township Planning before you plan changes to the duplex.`,
          noMaxWhy: `A duplex is not an allowed use in R-15.`,
          cols: [
            { num: `2,400`, unit: !0, numC: `#121212`, title: `Existing duplex`, body: `Two units, built 1962. Not scored.`, cta: !1 },
            { num: `1`, unit: !1, numC: `#121212`, title: `Home allowed in R-15`, body: `A single-family home. Two units are not allowed.`, cta: !1 },
            { num: `10,500`, unit: !0, numC: `#121212`, title: `Lot area`, body: `A 75 × 140 ft interior lot.`, cta: !1 },
          ],
        },
        ring: {
          pct: ``,
          dash: `0 326.7`,
          aria: `Not scored`,
          noTop: `×`,
          noLabel: `Not scored`,
          tip: `The duplex is not an allowed use in R-15, so there is no max build score.`,
        },
        applies: {
          title: `What you can do`,
          sub: `A nonconforming duplex can usually stay as it is. Changes need the township first.`,
          contacts: G([
            [`Contact`, `Larchmere Township Planning`],
            [`Email`, `planning@larchmeretwp.gov`],
            [`Phone`, `(555) 014-3100`],
          ]),
          items: [
            { t: `Keep it as it is`, d: `A duplex built legally before the zone changed may stay as a nonconforming use.` },
            { t: `Repairs and maintenance`, d: `Ordinary repairs usually need only a building permit.` },
            { t: `Expansion`, d: `Enlarging a nonconforming use needs a variance from the Zoning Board.` },
            { t: `Convert to one home`, d: `Converting to a single-family home brings the property into line with R-15.` },
          ],
        },
        useZoneLine: `What the R-15 district allows on this lot.`,
        uses: [
          [W(`Single-family home`, `R-15`), W(`Home occupation`, `R-15`)],
          [W(`Attached ADU`, `R-15`)],
          [],
          [W(`House of worship`, `R-15`)],
          [W(`Duplex (two-family)`, `R-15`, 1), W(`Townhomes`, `R-15`), W(`Apartments`, `R-15`)],
        ],
        scoreNote: ``,
        optIntro: ``,
        altOpts: [],
        altOptNote: ``,
        bLimits: [],
        limits: [],
        reviewRows: [],
        scoreBox: { body: ``, byRight: ``, cond: `` },
        lot: { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` },
      }),
      (e.side = {
        ...e.side,
        addr: `2231 Maple Crest Dr, Larchmere Township, NJ 08799`,
        photoAlt: `2231 Maple Crest Drive, a duplex`,
        pill: `Zone R-15`,
        record: G([
          [`APN`, `1207-0112-009`],
          [`Lot size`, `10,500 ft²`],
          [`Dimensions`, `75 × 140 ft`],
          [`Homes`, `Units A and B`],
          [`County`, `Ocean Bay`],
          [`Subtype`, `Not allowed`],
        ]),
        prepared: `Prepared Nov 18, 2026 · UB-000272 v1`,
      }),
      (e.keyfacts = G([
        [`Zone`, `R-15 Single-Family Residential`],
        [`Your property`, `Duplex, not an allowed use`],
        [`Status`, `Legal nonconforming (assumed)`],
        [`Score`, `Not scored`],
      ])),
      (e.sections = e.sections
        .filter((e) => [`zoning`, `home`].includes(e.id))
        .map((e) =>
          e.id === `zoning`
            ? {
                ...e,
                groups: e.groups.map((e) =>
                  e.title === `District and building rules`
                    ? K(e.title, e.sub, [
                        U(`Classification`, `Single-family (SFR)`),
                        U(`Your property type`, `Duplex: not allowed in R-15`, `c`, {
                          note: `May continue as a legal nonconforming use if it was built before the zone changed.`,
                        }),
                        U(`Max height`, `35 ft`),
                        U(`Min lot area`, `15,000 ft²`),
                        U(`Lot conforming`, `No, 10,500 ft² is under the 15,000 ft² minimum`),
                      ])
                    : e,
                ),
              }
            : e,
        )),
      (e.cannot = Et([
        [`Add a unit or enlarge the duplex without a variance.`, `No expansion without a variance`, `Nonconforming uses cannot grow by right.`],
        [`Rebuild as a duplex after it is torn down.`, `No rebuild as a duplex`, `A new building has to meet R-15: one home.`],
      ])),
      (e.next = [
        `Call Larchmere Township Planning to confirm the duplex’s nonconforming status.`,
        `Ask for the certificate of occupancy that shows two units.`,
        `If you want to expand, ask about a variance before you hire a designer.`,
      ]),
      (e.verifyDate = `Nov 18, 2026`),
      e
    );
  })()));
var zt = (e) => ({
  rt: { label: `Single family`, zonePill: e.pill },
  hasMax: !1,
  verified: !1,
  errorState: !0,
  hideLot: !0,
  banner: { tone: `info`, title: e.bannerTitle, tags: [], text: e.bannerText },
  side: {
    city: `Larchmere Township`,
    addr: e.addr,
    photo: e.photo,
    photoAlt: e.addr,
    pill: e.pill,
    stats: St(e.stats),
    record: G(e.record),
    prepared: e.prepared,
  },
  keyfacts: G(e.keyfacts),
  hero: { title: e.title, sub: e.sub, noMaxWhy: e.bannerTitle, cols: e.cols },
  ring: { pct: ``, dash: `0 326.7`, aria: `Not scored yet`, noTop: `…`, noLabel: e.ringLabel, tip: e.bannerText },
  verifiedText: ``,
  applies: {
    title: `What happens next`,
    sub: e.nextSub,
    contacts: G([
      [`Contact`, `Underbuilt support`],
      [`Email`, `support@underbuilt.example`],
      [`Report`, e.reportId],
    ]),
    items: e.items,
  },
  useZoneLine: ``,
  uses: [[], [], [], [], []],
  reviewRows: [],
  scoreNote: ``,
  scoreBox: { body: ``, byRight: ``, cond: `` },
  optIntro: ``,
  altOpts: [],
  bLimits: [],
  limits: [],
  lot: { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` },
  sections: [q(`home`, 1, `Lot and home`, `What we know so far`, `From county records.`, [K(`From county records`, ``, e.homeRows)])],
  cannot: [],
  next: e.next,
  verifyDate: `Nov 18, 2026`,
  sources: [{ d: `Lot and home`, s: `Ocean Bay County Assessor`, a: `Jul 2026` }],
  disclaimer: `This report is informational and is not legal, architectural, or engineering advice.`,
});
((X.errzone = zt({
  addr: `77 Orchard Way, Larchmere Township, NJ 08799`,
  pill: `Zone under review`,
  photo: k[`assets/home-418-wren.jpg`],
  reportId: `UB-000273`,
  prepared: `Prepared Nov 18, 2026 · UB-000273 v1`,
  stats: [
    [`3`, `Bed`],
    [`2`, `Bath`],
    [`2,180`, `ft² Home`],
    [`0.41`, `/ac Lot`],
    [`1974`, `Built`],
  ],
  record: [
    [`APN`, `1204-0088-015`],
    [`Lot size`, `18,000 ft²`],
    [`Dimensions`, `100 × 180 ft`],
    [`County`, `Ocean Bay`],
    [`Zone`, `Under review`],
  ],
  keyfacts: [
    [`Zone`, `Under review`],
    [`Lot size`, `18,000 ft²`],
    [`Existing home`, `2,180 ft²`],
    [`Score`, `After the review`],
  ],
  bannerTitle: `Zone under review`,
  bannerText: `Our team is checking the zoning for this address. The score and build limits appear when the review is done. You do not need to order the report again.`,
  title: `We are still checking the zoning for this address.`,
  sub: `The property facts are ready. The score and the build limits follow once our team confirms the zone.`,
  ringLabel: `In review`,
  nextSub: `The review is on our side. We email you when the full report is ready.`,
  cols: [
    { num: `2,180`, unit: !0, numC: `#121212`, title: `Existing home`, body: `From county records. Not scored yet.`, cta: !1 },
    { num: `18,000`, unit: !0, numC: `#121212`, title: `Lot area`, body: `A 100 × 180 ft lot.`, cta: !1 },
  ],
  items: [
    { t: `We confirm the zone`, d: `The zoning map and the code disagree for this parcel, so our team checks it by hand.` },
    { t: `We finish the report`, d: `The score, build options and limits are added to this same report.` },
    { t: `You get an email`, d: `We let you know as soon as the update is ready.` },
  ],
  homeRows: [U(`Lot area`, `18,000 ft²`), U(`Lot width × depth`, `100 × 180 ft`), U(`Living area`, `2,180 ft²`), U(`Stories`, `1`), U(`Year built`, `1974`)],
  next: [`Watch your email for the finished report.`, `Reply to the email if you know the zone or have a recent survey.`],
})),
  (X.errlot = zt({
    addr: `12 Pine Ridge Rd, Larchmere Township, NJ 08799`,
    pill: `Zone R-40`,
    photo: k[`assets/home-5120-cypress.jpg`],
    reportId: `UB-000274`,
    prepared: `Prepared Nov 18, 2026 · UB-000274 v1`,
    stats: [
      [`3`, `Bed`],
      [`2`, `Bath`],
      [`1,760`, `ft² Home`],
      [`–`, `/ac Lot`],
      [`1981`, `Built`],
    ],
    record: [
      [`APN`, `1204-0102-003`],
      [`Zone`, `R-40 Low Density Residential`],
      [`County`, `Ocean Bay`],
    ],
    keyfacts: [
      [`Zone`, `R-40 Low Density Residential`],
      [`Existing home`, `1,760 ft²`],
      [`Lot size`, `Needed`],
      [`Score`, `After the lot size`],
    ],
    bannerTitle: `Lot size missing`,
    bannerText: `County records for this parcel have no lot size, and the score needs it. Send a survey or plat, or confirm the lot size, and we finish the report.`,
    title: `We need the lot size to finish this report.`,
    sub: `Every build limit on this lot starts from its area. Once we have it, the score and options follow.`,
    ringLabel: `Needs lot size`,
    nextSub: `One detail from you, then we complete the report.`,
    cols: [
      { num: `1,760`, unit: !0, numC: `#121212`, title: `Existing home`, body: `From county records. Not scored yet.`, cta: !1 },
      { num: `R-40`, unit: !1, numC: `#121212`, title: `Zone`, body: `Low Density Residential. Confirmed.`, cta: !1 },
    ],
    items: [
      { t: `Send the lot size`, d: `A survey, a plat, or the deed description all work.` },
      { t: `We finish the report`, d: `The score, build options and limits are added to this same report.` },
      { t: `You get an email`, d: `We let you know as soon as the update is ready.` },
    ],
    homeRows: [U(`Zone`, `R-40 Low Density Residential`), U(`Living area`, `1,760 ft²`), U(`Stories`, `2`), U(`Year built`, `1981`)],
    next: [`Find your survey, plat or deed and reply with the lot size.`, `Ask the county assessor to add the lot size to the parcel record.`],
  })));
var Bt = {},
  Q = (e) => Math.round(e).toLocaleString(`en-US`),
  Vt = `Attached homes share one or more walls with neighboring units. Some zoning standards (setbacks, lot coverage, height and number of units in a row) can apply to the whole development, not just your lot. Party wall agreements, HOA covenants and building code fire separation rules may also limit additions or rebuilds. Confirm with your local zoning department before planning any project.`;
((X.maple.sfaNote = Vt), (X.twofam.sfaNote = Vt));
var $ = (e) => {
  let t = JSON.parse(JSON.stringify(X.linden27)),
    n = e.lotFt2 || e.W * e.D,
    r = (n / 43560).toFixed(2),
    i = Math.round(n * e.cov),
    a = e.maxFt2 || (e.far ? Math.round(n * e.far) : Math.round(i * e.maxSt)),
    o = e.bonus ? Math.round(a * (1 + e.bonus)) : a,
    s = Math.max(0, o - e.ex.living),
    c = Math.round((1 - e.ex.living / o) * 100),
    l = e.W - e.s - (e.ss == null ? e.s : e.ss),
    u = e.D - e.f - e.r;
  e.far;
  let d = e.zoneCode,
    f = e.zoneName,
    p = e.town || `Larchmere Township`,
    m = e.unitsWord || `homes`,
    h = e.rType === `sfrCond` || e.rType === `mfrCond`,
    g = e.addr.split(`,`)[0],
    _ = e.opts,
    v = i - e.ex.foot;
  ((t.historic = !1),
    (t.rType = e.rType),
    (t.hideLot = !0),
    (t.sfaNote = e.sfa ? Vt : ``),
    (t.rt = { label: e.rtLabel, zonePill: `Zone ` + d }),
    (t.banner = e.banner || null),
    (t.side = {
      city: p,
      addr: e.addr + (e.addrTail || `, Larchmere Township, NJ 08799`),
      photo: e.photo,
      photoAlt: g + `, ` + e.photoAlt,
      pill: `Zone ` + d,
      stats: St(
        e.stats || [
          [String(e.ex.bed), `Bed`],
          [String(e.ex.bath), `Bath`],
          [Q(e.ex.living), `ft² Home`],
          [r, `/ac Lot`],
          [String(e.ex.built), `Built`],
        ],
      ),
      record: G([
        [`APN`, e.apn],
        [`Lot size`, Q(n) + ` ft²` + (n > 43560 ? ` (` + (n / 43560).toFixed(1) + ` ac)` : ``)],
        [`Dimensions`, e.noDims ? `Not on record` : e.W + ` × ` + e.D + ` ft`],
        [e.recK || `Lot type`, e.recV || `Interior`],
        [`County`, e.county || `Ocean Bay`],
        [`Subtype`, e.subtype],
      ]),
      prepared: `Prepared Nov 26, 2026 · ` + e.ub + ` v1`,
    }),
    (t.keyfacts = G([
      [`Room to grow`, s ? Q(s) + ` ft² more floor area` : `None: the max is reached`],
      [
        `What limits the build`,
        e.far ? `Floor area ratio, ` + e.far.toFixed(2) + (e.bonus ? ` + ` + e.bonus * 100 + `% bonus` : ``) : `Lot coverage, ` + e.cov * 100 + `%`,
      ],
      [e.unitsK || `Homes allowed on this lot`, e.unitsAllowed],
      [`Site`, e.site || `Level lot`],
      [`Max height`, e.maxH + ` ft, ` + e.maxSt + ` stories`],
    ])));
  let y = _.add ? `+` + Q(_.add.floor) + ` ft² with ` + _.add.what + `.` : `Not offered. ` + (e.noAddWhy || `The lot is at its max.`),
    b = _.reb
      ? `+` + Q(_.reb.floor - e.ex.living) + ` ft² as ` + _.reb.what + `.`
      : `Not offered. ` + (e.noRebWhy || `Shared walls tie the home to its neighbors.`);
  ((t.hero = {
    title: s ? `This property has room to grow: up to ` + Q(o) + ` ft² of build potential.` : `This property is at its max build.`,
    sub: ``,
    noMaxWhy: ``,
    cols: [
      { num: Q(e.ex.living), unit: !0, numC: `#121212`, title: `Existing Property`, body: g + ` is ` + c + `% Underbuilt.`, cta: !0 },
      _.add
        ? { num: Q(e.ex.living + _.add.floor), unit: !0, numC: `#121212`, title: `Addition & Remodel`, body: y, cta: !0 }
        : { num: `–`, unit: !1, numC: `#a98c84`, title: `Addition & Remodel`, body: y, cta: !1 },
      _.reb
        ? { num: Q(_.reb.floor), unit: !0, numC: `#121212`, title: `Teardown & Rebuild`, body: b, cta: !0 }
        : { num: `–`, unit: !1, numC: `#a98c84`, title: `Teardown & Rebuild`, body: b, cta: !1 },
    ],
  }),
    (t.hg = [c, Q(e.ex.living), Q(n), d, Q(o), h ? `cond` : ``, e.bonus ? `(` + Q(a) + `\xA0ft² base + ` + Q(o - a) + `\xA0ft² bonus)` : ``]),
    (t.ring = {
      pct: String(c),
      dash: ((c / 100) * 326.7).toFixed(1) + ` 326.7`,
      aria: c + `% underbuilt`,
      tip: `Share of the lot’s allowed floor area that is not built yet: 1 − ` + Q(e.ex.living) + ` ÷ ` + Q(o) + `.`,
    }),
    (t.useZoneLine = `What the ` + d + ` district allows on this lot.`),
    (t.zoneFull = d + ` ` + f),
    (t.uses = e.uses),
    (t.reviewRows = [
      { k: `Permit path for your plan`, v: h ? e.condText : `By right. A building permit is all you need.`, s: h ? `warn` : `ok` },
      {
        k: `Planning Board hearing`,
        v: h ? `No hearing, but the Zoning Administrator issues a use permit. About 30 to 45 days.` : `No.`,
        s: h ? `warn` : `ok`,
      },
      { k: `Historic or design review`, v: `No.`, s: `ok` },
      {
        k: `HOA or private review`,
        v: e.sfa ? `Likely. Attached homes often share an HOA or a party wall agreement.` : `No HOA on record. Confirm with your title report.`,
        s: `warn`,
      },
    ]),
    (t.scoreNote = e.scoreNote),
    (t.scoreBox = { body: ``, byRight: ``, cond: `` }),
    (t.optIntro =
      `Ways to use this lot inside the setbacks, the ` +
      e.cov * 100 +
      `% lot coverage limit` +
      (e.far
        ? ` and the ` + e.far.toFixed(2) + ` floor area ratio` + (e.bonus ? ` with its ` + e.bonus * 100 + `% bonus` : ``)
        : ` and the ` + e.maxSt + `-story limit`) +
      `.`));
  let x = (t, n, r, a, o, s, c) => ({
      name: t,
      total: Q(n),
      delta: r,
      what: a,
      rows: G([
        [`Footprint`, o],
        [
          `Share of the ` + Q(i) + ` ft² coverage`,
          Math.round(
            (parseInt(
              o
                .split(`=`)
                .pop()
                .replace(/[^0-9]/g, ``),
              10,
            ) /
              i) *
              100,
          ) + `%`,
        ],
        [`Stories`, s],
        [e.unitsOnLot || `Homes on the lot`, c],
      ]),
    }),
    S = [];
  return (
    _.adu &&
      S.push(
        x(
          `Add an ADU`,
          e.ex.living + _.adu.floor,
          `+` + Q(_.adu.floor) + ` ft²`,
          `Detached ADU at the rear`,
          Q(e.ex.foot) + ` + ` + Q(_.adu.foot) + ` = ` + Q(e.ex.foot + _.adu.foot) + ` ft²`,
          e.ex.st + ` + 1-story ADU`,
          e.ex.units + ` + ADU`,
        ),
      ),
    _.add &&
      S.push(
        x(
          `Add on`,
          e.ex.living + _.add.floor,
          `+` + Q(_.add.floor) + ` ft²`,
          _.add.whatShort,
          Q(e.ex.foot) + ` + ` + Q(_.add.foot) + ` = ` + Q(e.ex.foot + _.add.foot) + ` ft²`,
          String(_.add.st),
          _.add.units || e.ex.units,
        ),
      ),
    _.reb &&
      S.push(
        x(
          `Rebuild`,
          _.reb.floor,
          `+` + Q(_.reb.floor - e.ex.living) + ` ft²`,
          _.reb.whatShort,
          Q(_.reb.foot) + ` ft²`,
          String(_.reb.st),
          _.reb.units || e.ex.units,
        ),
      ),
    S.push(x(`As is`, e.ex.living, `Today`, `Nothing changes`, Q(e.ex.foot) + ` ft²`, String(e.ex.st), e.ex.units)),
    (t.altOpts = S.map((e, t) => ({ ...e, num: t + 1 }))),
    (t.altOptNote =
      e.optNote ||
      `The ` +
        Q(o) +
        ` ft² cap comes from ` +
        (e.far
          ? `the ` + Q(n) + ` ft² lot × ` + e.far.toFixed(2) + ` FAR` + (e.bonus ? ` plus the ` + e.bonus * 100 + `% bonus` : ``)
          : Q(i) + ` ft² of lot coverage × ` + e.maxSt + ` stories`) +
        `.`),
    (t.bLimits = [
      e.far
        ? {
            q: `How much floor area can the house have?`,
            k: `Floor area ratio`,
            a: Q(o) + ` ft²`,
            binding: !0,
            why:
              `Total floor area can be ` +
              e.far.toFixed(2) +
              ` of the lot: ` +
              Q(a) +
              ` ft²` +
              (e.bonus ? `, plus a ` + e.bonus * 100 + `% bonus for a total of ` + Q(o) + ` ft²` : ``) +
              `. The home has ` +
              Q(e.ex.living) +
              ` ft² today, ` +
              (s ? `leaving ` + Q(s) + ` ft².` : `so the max is reached.`),
            proofs: [
              { m: `c`, t: `FAR ` + e.far.toFixed(2) + `, ` + d },
              { m: `k`, t: Q(n) + ` × ` + e.far.toFixed(2) + ` = ` + Q(a) },
            ].concat(e.bonus ? [{ m: `k`, t: Q(a) + ` × ` + (1 + e.bonus).toFixed(2) + ` = ` + Q(o) }] : []),
          }
        : null,
      {
        q: `How much of the lot can the house cover?`,
        k: `Lot coverage`,
        a: Q(i) + ` ft²`,
        binding: !e.far,
        why:
          `Roofed buildings can cover ` +
          e.cov * 100 +
          `% of the lot. The home covers ` +
          Q(e.ex.foot) +
          ` ft² today, leaving ` +
          Q(v) +
          ` ft².` +
          (e.far ? ` Coverage allows more than the floor area cap uses.` : ` At ` + e.maxSt + ` stories that sets the ` + Q(o) + ` ft² max.`),
        proofs: [
          { m: `c`, t: e.cov * 100 + `% max lot coverage` },
          { m: `k`, t: Q(n) + ` × ` + e.cov * 100 + `% = ` + Q(i) },
        ],
      },
      {
        q: `How close to the lot lines can I build?`,
        k: `Setbacks`,
        a: e.setA || `Front ` + e.f + ` · Sides ` + e.s + ` · Rear ` + e.r + ` ft`,
        why: (e.setWhy ? e.setWhy + ` ` : ``) + (e.noDims ? `` : `That leaves a ` + l + ` × ` + u + ` ft area to build in.`),
        proofs: [
          { m: `c`, t: `Setbacks, ` + d },
          { m: `k`, t: l + ` × ` + u + ` = ` + Q(l * u) + ` ft²` },
        ],
      },
      {
        q: `How tall can the house be?`,
        k: `Height and stories`,
        a: e.maxH + ` ft, ` + e.maxSt + ` stories`,
        why: e.hWhy || `Measured from average finished grade to the roof midpoint.`,
        proofs: [
          { m: e.stEst ? `a` : `c`, t: `Max height ` + e.maxH + ` ft` + (e.stEst ? `; ` + e.maxSt + ` stories estimated` : `, ` + e.maxSt + ` stories`) },
        ],
      },
      {
        q: e.unitsQ || `How many homes can this lot hold?`,
        k: `Density, unit count and minimum lot size`,
        a: e.unitsAllowed,
        why: e.unitsWhy,
        proofs: [{ m: `c`, t: e.unitsProof }],
      },
    ]
      .concat(e.extraLimits || [])
      .filter(Boolean)),
    (t.limits = [
      e.noDims
        ? U(`Buildable area (inside setbacks)`, `Needs the lot shape`, `a`)
        : U(`Buildable area (inside setbacks)`, Q(l * u) + ` ft²`, `k`, {
            how: `(` + e.W + ` − ` + (e.s + (e.ss == null ? e.s : e.ss)) + `) × (` + e.D + ` − ` + e.f + ` − ` + e.r + `)`,
          }),
      U(`Max floor area`, Q(o) + ` ft²`, `k`, {
        how: e.far ? (e.bonus ? Q(a) + ` base + ` + Q(o - a) + ` bonus` : Q(n) + ` × ` + e.far.toFixed(2)) : Q(i) + ` × ` + e.maxSt,
      }),
      U(`Max lot coverage`, Q(i) + ` ft²`, `k`, { how: Q(n) + ` × ` + e.cov * 100 + `%` }),
      U(`Remaining footprint`, Q(v) + ` ft²`, `k`, { how: Q(i) + ` − ` + Q(e.ex.foot) }),
    ]),
    (t.lot = { sub: ``, aerial: ``, aerialAlt: ``, buildTitle: ``, buildSub: ``, renders: [], note: `` }),
    (t.sections = [
      q(`zoning`, 4, `Zoning`, `What does the zoning say?`, `District, classification, and the rules that shape the building.`, [
        K(
          `Property and lot`,
          `From the county assessor and GIS parcel layer.`,
          [
            U(`Jurisdiction`, e.juris || `Larchmere Township (township)`),
            U(`County`, e.countyLong || `Ocean Bay County, NJ`),
            U(`APN`, e.apn),
            U(`Lot area`, Q(n) + ` ft²`),
            U(`Lot area (acres)`, r + ` ac`, `k`, { how: Q(n) + ` ÷ 43,560` }),
            U(`Lot width × depth`, e.noDims ? `Not on record` : e.W + ` × ` + e.D + ` ft`),
          ].concat(e.lotType ? [U(`Lot type`, e.recV)] : [], e.lotRows || []),
        ),
        K(
          `District and building rules`,
          e.codeName || `Larchmere Township Code Ch. 245`,
          [
            U(`Base district`, d + ` ` + f),
            U(`Classification`, e.cls),
            U(`Max height`, e.maxH + ` ft`, `c`, { note: `Measured from average finished grade to the roof midpoint.` }),
            U(
              `Max stories`,
              String(e.maxSt),
              e.stEst ? `a` : `c`,
              e.stEst ? { note: `The code sets height in feet only. Stories are estimated from the height limit.` } : void 0,
            ),
            U(`Max lot coverage`, e.cov * 100 + `% (` + Q(i) + ` ft²)`),
          ].concat(
            e.far ? [U(`Floor area ratio (FAR)`, e.far.toFixed(2))] : [],
            e.bonus
              ? [
                  U(`Base floor area`, Q(a) + `\xA0ft²`, `k`, { how: Q(n) + ` × ` + e.far.toFixed(2) }),
                  U(`Floor area bonus`, `+` + e.bonus * 100 + `% (` + Q(o - a) + `\xA0ft²)`, `c`, { note: e.bonusNote }),
                  U(`Total floor area`, Q(o) + `\xA0ft²`, `k`, { how: Q(a) + ` base + ` + Q(o - a) + ` bonus` }),
                ]
              : [],
            [U(`Min lot area`, e.minLot), U(`Lot conforming`, `Yes`)],
          ),
        ),
      ]),
      q(`density`, 7, `Density`, e.unitsQ || `How many homes can this lot hold?`, `How many ` + m + ` this lot can hold.`, [K(`Density`, ``, e.densityRows)]),
      q(`setbacks`, 7, `Setbacks`, `How close to the lot lines can I build?`, `Front, side and rear setbacks.`, [
        K(
          `Additional setback information`,
          `Setbacks in ` + d + `.`,
          (
            e.setbackRows || [
              U(`Front setback`, e.f + ` ft`),
              U(`Side setbacks`, e.s ? e.s + ` ft each side` : `0 ft on shared-wall sides`),
              U(`Rear setback`, e.r + ` ft`),
            ]
          ).concat(e.setRows || []),
        ),
      ]),
      q(`home`, 8, `Existing home and terrain`, `What is on the lot today?`, `From assessor, GIS, and utility records.`, [
        K(`Existing building`, `From assessor records.`, [
          U(`Living area`, Q(e.ex.living) + ` ft²` + (e.ex.unitsN > 1 ? ` (` + e.ex.unitsN + ` units)` : ``)),
          U(`Footprint`, Q(e.ex.foot) + ` ft²`),
          U(`Stories`, String(e.ex.st)),
          U(`Current coverage`, ((e.ex.foot / n) * 100).toFixed(1) + `%`, `k`, { how: Q(e.ex.foot) + ` ÷ ` + Q(n) }),
        ]),
      ]),
    ].concat(e.extraSections || [])),
    (t.cannot = Et(e.cannot)),
    (t.next = e.next),
    (t.verifyDate = `Nov 26, 2026`),
    e.draft && (t.draft = e.draft),
    (Bt[e.key] = {
      W: e.W,
      D: e.D,
      f: e.f,
      s: e.s,
      r: e.r,
      street: e.street,
      lotType: e.lotType,
      ss: e.ss,
      street2: e.street2,
      pole: e.pole,
      poleW: e.poleW,
      zone: d + ` ` + f,
      maxH: e.maxH,
      maxHFlat: e.maxHFlat || e.maxH - 5,
      hLabel: e.maxH + `′ to roof midpoint`,
      ex: { wid: e.ex.wid, dep: e.ex.dep, foot: e.ex.foot, living: e.ex.living, st: e.ex.st },
      caps: [
        { k: `Lot coverage`, max: i, how: Q(n) + ` × ` + e.cov * 100 + `% = ` + Q(i), of: `foot` },
        {
          k: `Floor area`,
          max: o,
          how: e.far ? Q(n) + ` × ` + e.far.toFixed(2) + ` FAR` + (e.bonus ? ` + ` + e.bonus * 100 + `% bonus` : ``) : Q(i) + ` × ` + e.maxSt + ` stories`,
          of: `floor`,
        },
      ],
      opts: Object.assign(
        { asis: {} },
        _.adu ? { adu: { foot: _.adu.foot, floor: _.adu.floor, st: 1 } } : {},
        _.add ? { add: { foot: _.add.foot, floor: _.add.floor, st: _.add.st, dep: _.add.dep } } : {},
        _.reb ? { reb: { foot: _.reb.foot, floor: _.reb.floor, st: _.reb.st } } : {},
      ),
      combined: e.combined || ``,
    }),
    t
  );
};
X.bonus = $({
  key: `bonus`,
  rtLabel: `Single family`,
  rType: `sfrRight`,
  addr: `77 Aspen Way`,
  street: `ASPEN WAY`,
  photo: k[`assets/home-418-wren.jpg`],
  photoAlt: `a 1964 two-story colonial`,
  apn: `1211-0033-004`,
  ub: `UB-000281`,
  subtype: `By right + floor area bonus`,
  zoneCode: `R-20`,
  zoneName: `Single-Family Residential`,
  cls: `Single-family (SFR)`,
  W: 100,
  D: 150,
  f: 30,
  s: 10,
  r: 30,
  far: 0.3,
  bonus: 0.2,
  cov: 0.25,
  maxH: 30,
  maxSt: 2.5,
  minLot: `15,000 ft²`,
  bonusNote: `A 20% floor area bonus by right when the second floor steps back at least 5 ft from the first-floor walls facing the street and sides.`,
  ex: { living: 2200, foot: 1400, st: 2, bed: 4, bath: 2.5, built: 1964, units: `1`, wid: 40, dep: 35 },
  unitsAllowed: `1 single-family home + ADU`,
  unitsWhy: `The lot meets the 15,000 ft² minimum for one home. A detached ADU does not count toward density.`,
  unitsProof: `Min lot area 15,000 ft², R-20`,
  densityRows: [
    U(`Homes allowed`, `1 single-family home`),
    U(`ADUs count toward density`, `No`),
    U(`Lot split eligible`, `No`, `k`, { note: `Each new lot would need 15,000 ft².` }),
  ],
  extraLimits: [
    {
      q: `Is there a floor area bonus?`,
      k: `Floor area bonus`,
      a: `+20% (900 ft²)`,
      why: `R-20 adds 20% to the floor area cap by right when the second floor steps back at least 5 ft from the walls facing the street and sides. The 5,400 ft² max assumes you use it; without the step-back the cap is 4,500 ft².`,
      proofs: [
        { m: `c`, t: `Floor area bonus, R-20` },
        { m: `k`, t: `4,500 × 1.20 = 5,400` },
      ],
    },
  ],
  scoreNote: `The score includes the 20% floor area bonus, allowed by right when the second floor steps back.`,
  opts: {
    adu: { foot: 600, floor: 600 },
    add: {
      foot: 1600,
      floor: 3200,
      st: 2,
      what: `a 2-story rear addition that builds to the 5,400\xA0ft² total with the second-floor step-back design option`,
      whatShort: `2-story rear addition, step-back design option`,
    },
    reb: {
      foot: 2160,
      floor: 5400,
      st: 2.5,
      what: `a new 2.5-story home that builds to the 5,400\xA0ft² total with the second-floor step-back design option`,
      whatShort: `New 2.5-story home, step-back design option`,
    },
  },
  combined: `Yes. An ADU and an addition can share the 3,750 ft² footprint as long as all floors stay under 5,400 ft².`,
  uses: [
    [W(`Single-family home`, `R-20`, 1), W(`Detached ADU`, `R-20`), W(`Home occupation`, `R-20`)],
    [],
    [],
    [W(`House of worship`, `R-20`)],
    [W(`Duplex`, `R-20`)],
  ],
  cannot: [
    [
      `Exceed 5,400 ft² of floor area, or 4,500 ft² without the step-back.`,
      `No more than 5,400 ft² of floor area`,
      `The bonus applies only with the second-floor step-back.`,
    ],
    [`Cover more than 3,750 ft² of the lot.`, `No more than 3,750 ft² under roofs`, `Buildings, garages and covered porches count.`],
    [`Exceed 30 ft or 2.5 stories.`, `No taller than 30 ft or 2.5 stories`, `Measured to the roof midpoint.`],
    [`Use more than one floor area bonus on this property.`, `One floor area bonus per property`, `The 20% step-back bonus is the only bonus this lot uses.`],
  ],
  next: [
    `Ask your architect to design the second floor with the 5 ft step-back so the bonus applies.`,
    `Order a survey to confirm lot lines.`,
    `Apply for a building permit with Larchmere Township.`,
  ],
});
var Ht = {
  rtLabel: `Single family`,
  rType: `sfrRight`,
  photo: k[`assets/home-418-wren.jpg`],
  zoneCode: `R-10`,
  zoneName: `Single-Family Residential`,
  cls: `Single-family (SFR)`,
  far: 0.4,
  cov: 0.3,
  maxH: 30,
  maxSt: 2.5,
  minLot: `10,000 ft²`,
  unitsAllowed: `1 single-family home + ADU`,
  unitsWhy: `The lot meets the 10,000 ft² minimum for one home. A detached ADU does not count toward density.`,
  unitsProof: `Min lot area 10,000 ft², R-10`,
  densityRows: [U(`Homes allowed`, `1 single-family home`), U(`ADUs count toward density`, `No`)],
  uses: [
    [W(`Single-family home`, `R-10`, 1), W(`Detached ADU`, `R-10`), W(`Home occupation`, `R-10`)],
    [],
    [],
    [W(`House of worship`, `R-10`)],
    [W(`Duplex`, `R-10`)],
  ],
};
((X.lotCorner = $(
  Object.assign({}, Ht, {
    key: `lotCorner`,
    addr: `90 Hazel St`,
    street: `HAZEL STREET`,
    street2: `BIRCHWOOD AVENUE`,
    photoAlt: `a two-story home on a corner lot`,
    apn: `1211-0058-012`,
    ub: `UB-000412`,
    subtype: `By right · corner lot`,
    recV: `Corner (Hazel St and Birchwood Ave)`,
    lotType: `corner`,
    W: 90,
    D: 130,
    f: 25,
    s: 8,
    ss: 20,
    r: 25,
    setA: `Front 25 · Corner side 20 · Interior side 8 · Rear 25 ft`,
    setWhy: `On a corner lot the side that faces Birchwood Ave is the corner side (street side), with a 20 ft setback instead of the 8 ft interior side.`,
    setbackRows: [
      U(`Front setback`, `25 ft`, `c`, { note: `Measured from Hazel St, the street the address faces.` }),
      U(`Corner side setback`, `20 ft`, `c`, { note: `The street side on Birchwood Ave, the second street.` }),
      U(`Side setback, interior`, `8 ft`),
      U(`Rear setback`, `25 ft`, `a`, { note: `Some codes treat the line opposite the street side as a side, not a rear. Confirm with the township.` }),
    ],
    ex: { living: 1900, foot: 1250, st: 2, bed: 3, bath: 2, built: 1978, units: `1`, wid: 38, dep: 33 },
    opts: {
      adu: { foot: 600, floor: 600 },
      add: { foot: 1390, floor: 2780, st: 2, what: `a 2-story rear addition that builds to the 4,680 ft² total`, whatShort: `2-story rear addition` },
      reb: { foot: 2e3, floor: 4680, st: 2.5, what: `a new 2.5-story home that builds to the 4,680 ft² total`, whatShort: `New 2.5-story home` },
    },
    combined: `Yes. An ADU and an addition can share the 3,510 ft² footprint as long as all floors stay under 4,680 ft².`,
    cannot: [
      [`Build within 20 ft of Birchwood Ave.`, `No closer than 20 ft to the corner side`, `The corner side setback applies to the whole Birchwood Ave line.`],
    ],
    next: [
      `Order a survey to confirm which line is the front and which is the corner side.`,
      `Ask the township which line it treats as the rear.`,
      `Apply for a building permit with Larchmere Township.`,
    ],
    draft: {
      title: `Mock: corner lot. Needs parcel outline and road network data`,
      items: [
        `Two lot lines face a street: Hazel St is the front, Birchwood Ave is the corner side.`,
        `The corner side setback (20 ft) replaces the interior side setback on that line, so the buildable area is narrower.`,
        `Rear is marked to confirm: some codes call the line opposite the corner side a side.`,
        `Every view shows the second street with a rounded corner. Satellite is a mock image: we have aerial photos, but placing the lot on them needs the parcel outline.`,
      ],
    },
  }),
)),
  (X.lotThrough = $(
    Object.assign({}, Ht, {
      key: `lotThrough`,
      addr: `44 Fenwick Rd`,
      street: `FENWICK ROAD`,
      street2: `LARCH LANE`,
      photoAlt: `a two-story home between two streets`,
      apn: `1211-0061-007`,
      ub: `UB-000413`,
      subtype: `By right · through lot`,
      recV: `Through (Fenwick Rd and Larch Ln)`,
      lotType: `through`,
      W: 75,
      D: 160,
      f: 25,
      s: 8,
      r: 25,
      setA: `Front 25 · Sides 8 · Second front 25 ft`,
      setWhy: `Both Fenwick Rd and Larch Ln are fronts, so the lot has no rear setback: each street line takes the 25 ft front setback.`,
      setbackRows: [
        U(`Front setback`, `25 ft`, `c`, { note: `Measured from Fenwick Rd, the street the address faces.` }),
        U(`Second front setback`, `25 ft`, `c`, { note: `Through lots: the line on Larch Ln is also a front.` }),
        U(`Side setbacks`, `8 ft each side`),
        U(`Rear setback`, `None: both street lines are fronts`),
      ],
      ex: { living: 2100, foot: 1300, st: 2, bed: 4, bath: 2.5, built: 1985, units: `1`, wid: 40, dep: 32 },
      opts: {
        adu: { foot: 600, floor: 600 },
        add: { foot: 1350, floor: 2700, st: 2, what: `a 2-story rear addition that builds to the 4,800 ft² total`, whatShort: `2-story rear addition` },
        reb: { foot: 2050, floor: 4800, st: 2.5, what: `a new 2.5-story home that builds to the 4,800 ft² total`, whatShort: `New 2.5-story home` },
      },
      combined: `Yes. An ADU and an addition can share the 3,600 ft² footprint as long as all floors stay under 4,800 ft².`,
      cannot: [
        [`Build within 25 ft of Larch Ln.`, `No closer than 25 ft to either street`, `The Larch Ln line is a second front, not a rear.`],
        [
          `Put a garage door or driveway on Larch Ln without township approval.`,
          `One driveway, on Fenwick Rd`,
          `Many codes limit through lots to one access street.`,
        ],
      ],
      next: [
        `Ask the township which street counts as the front for the address and the driveway.`,
        `Order a survey to confirm both street lines.`,
        `Apply for a building permit with Larchmere Township.`,
      ],
      draft: {
        title: `Mock: through lot. Needs parcel outline and road network data`,
        items: [
          `Two opposite lot lines face a street, so both are fronts.`,
          `There is no rear setback: the line on Larch Ln takes the 25 ft front setback.`,
          `A rear addition or ADU has to stay 25 ft from Larch Ln.`,
          `Every view shows the second street. Satellite is a mock image: placing the lot on the real photo needs the parcel outline.`,
        ],
      },
    }),
  )),
  (X.lotFlag = $(
    Object.assign({}, Ht, {
      key: `lotFlag`,
      addr: `12R Quarry Ln`,
      street: `QUARRY LANE`,
      photoAlt: `a two-story home on a rear lot`,
      pole: 110,
      poleW: 20,
      apn: `1211-0064-021`,
      ub: `UB-000414`,
      subtype: `By right · flag lot`,
      recV: `Flag (rear lot with a 20 ft access strip)`,
      lotType: `flag`,
      W: 100,
      D: 120,
      f: 25,
      s: 10,
      r: 25,
      setA: `Front 25 · Sides 10 · Rear 25 ft, from the flag line`,
      setWhy: `On a flag lot the front setback is measured from the flag line, where the access strip meets the lot, not from Quarry Ln.`,
      setbackRows: [
        U(`Front setback`, `25 ft from the flag line`, `a`, {
          note: `Codes differ: some measure from the street, some from the flag line. Confirm with the township.`,
        }),
        U(`Side setbacks`, `10 ft each side`),
        U(`Rear setback`, `25 ft`),
      ],
      lotRows: [
        U(`Access strip`, `20 × 110 ft, no building`, `c`),
        U(`Lot area for zoning`, `12,000 ft², without the access strip`, `a`, {
          note: `Most codes leave the access strip out of lot area and coverage. Confirm with the township.`,
        }),
      ],
      ex: { living: 2400, foot: 1600, st: 2, bed: 4, bath: 3, built: 1992, units: `1`, wid: 44, dep: 36 },
      opts: {
        adu: { foot: 600, floor: 600 },
        add: { foot: 1200, floor: 2400, st: 2, what: `a 2-story rear addition that builds to the 4,800 ft² total`, whatShort: `2-story rear addition` },
        reb: { foot: 2050, floor: 4800, st: 2.5, what: `a new 2.5-story home that builds to the 4,800 ft² total`, whatShort: `New 2.5-story home` },
      },
      combined: `Yes. An ADU and an addition can share the 3,600 ft² footprint as long as all floors stay under 4,800 ft².`,
      cannot: [[`Build on the access strip.`, `Nothing built on the access strip`, `The strip stays open for the driveway and utilities.`]],
      next: [
        `Ask the township where it measures the front setback on a flag lot.`,
        `Confirm whether the access strip counts toward lot area.`,
        `Apply for a building permit with Larchmere Township.`,
      ],
      draft: {
        title: `Mock: flag lot. Needs parcel outline and road network data`,
        items: [
          `The lot sits behind another lot and reaches Quarry Ln through a 20 ft access strip.`,
          `The front setback is measured from the flag line, not from the street.`,
          `The access strip is left out of lot area, coverage and the buildable area.`,
          `Every view shows the access strip and the lot in front. Satellite is a mock image: placing the lot on the real photo needs the parcel outline.`,
        ],
      },
    }),
  )),
  (X.lotNoShape = $(
    Object.assign({}, Ht, {
      key: `lotNoShape`,
      addr: `7 Linwood Ct`,
      street: `LINWOOD COURT`,
      photoAlt: `a two-story home`,
      noDims: !0,
      apn: `1211-0070-003`,
      ub: `UB-000415`,
      subtype: `By right · lot shape not on record`,
      recV: `Not on record`,
      lotType: `none`,
      W: 80,
      D: 140,
      f: 25,
      s: 8,
      r: 25,
      setA: `Front 25 · Sides 8 · Rear 25 ft`,
      setWhy: `These are the setbacks for the district. Without the lot shape we show the rules, not where they fall on this lot.`,
      ex: { living: 1800, foot: 1200, st: 2, bed: 3, bath: 2, built: 1971, units: `1`, wid: 36, dep: 33 },
      opts: {
        adu: { foot: 600, floor: 600 },
        add: { foot: 1140, floor: 2680, st: 2, what: `a 2-story addition that builds to the 4,480 ft² total`, whatShort: `2-story addition` },
        reb: { foot: 1900, floor: 4480, st: 2.5, what: `a new 2.5-story home that builds to the 4,480 ft² total`, whatShort: `New 2.5-story home` },
      },
      combined: `Yes. An ADU and an addition can share the 3,360 ft² footprint as long as all floors stay under 4,480 ft².`,
      cannot: [[`Cover more than 3,360 ft² of the lot.`, `No more than 3,360 ft² under roofs`, `Buildings, garages and covered porches count.`]],
      next: [`Order a survey to get the lot lines and see where the setbacks fall.`, `Apply for a building permit with Larchmere Township.`],
      draft: {
        title: `Mock: lot shape not on record (fallback proposed by Justin)`,
        items: [
          `We have the lot area and the zoning rules, but no parcel outline, building footprint or road lines.`,
          `The drawing is replaced by the coverage and floor area bars for each option, which only need numbers.`,
          `Setbacks are listed as rules. Buildable area and lot width × depth show as not on record.`,
          `The max build still comes from FAR and lot coverage, the methods that need only the lot area.`,
        ],
      },
    }),
  )),
  (X.sfdUnk = $(
    Object.assign({}, Ht, {
      key: `sfdUnk`,
      rType: `sfrRight`,
      addr: `58 Cedar Knoll Rd`,
      street: `CEDAR KNOLL ROAD`,
      photoAlt: `a single-family home`,
      apn: `1211-0072-058`,
      ub: `UB-000416`,
      subtype: `Detached, type not recorded`,
      cls: `Single-family detached (SFR), type not recorded`,
      recV: `Interior`,
      banner: {
        tone: `caution`,
        title: `Home type to confirm`,
        tags: [`Caution: subtype unknown`],
        text: `Records show a detached home but not which kind. The report uses the R-10 rules for a single-family home. Confirm the home type with the township before you plan.`,
      },
      W: 80,
      D: 140,
      f: 25,
      s: 8,
      r: 25,
      ex: { living: 1900, foot: 1250, st: 2, bed: 3, bath: 2, built: 1968, units: `1`, wid: 38, dep: 33 },
      scoreNote: `The score uses the R-10 single-family rules. The home type on record is not confirmed.`,
      opts: {
        adu: { foot: 600, floor: 600 },
        add: { foot: 1110, floor: 2580, st: 2, what: `a 2-story rear addition that builds to the 4,480 ft² total`, whatShort: `2-story rear addition` },
        reb: { foot: 1900, floor: 4480, st: 2.5, what: `a new 2.5-story home that builds to the 4,480 ft² total`, whatShort: `New 2.5-story home` },
      },
      combined: `Yes. An ADU and an addition can share the 3,360 ft² footprint as long as all floors stay under 4,480 ft².`,
      cannot: [
        [`Exceed 4,480 ft² of floor area (0.40 FAR).`, `No more than 4,480 ft² of floor area`, `All floors count.`],
        [`Cover more than 3,360 ft² of the lot.`, `No more than 3,360 ft² under roofs`, `Buildings, garages and covered porches count.`],
      ],
      next: [
        `Confirm the home type on record with Larchmere Township.`,
        `Order a survey to confirm lot lines.`,
        `Apply for a building permit with Larchmere Township.`,
      ],
    }),
  )),
  (X.ag = $({
    key: `ag`,
    rtLabel: `Single family`,
    rType: `sfrRight`,
    addr: `980 Orchard Rd`,
    street: `ORCHARD ROAD`,
    photo: k[`assets/home-5120-cypress.jpg`],
    photoAlt: `a 1978 ranch house on 2.4 acres`,
    apn: `1302-0008-001`,
    ub: `UB-000282`,
    subtype: `By right`,
    zoneCode: `A`,
    zoneName: `Agricultural`,
    cls: `Agricultural; one single-family home allowed`,
    recK: `Lot type`,
    recV: `Agricultural, 2.4 ac`,
    W: 240,
    D: 436,
    f: 50,
    s: 25,
    r: 50,
    cov: 0.1,
    maxH: 35,
    maxSt: 2,
    minLot: `1 acre`,
    site: `Level, open pasture`,
    ex: { living: 2100, foot: 2100, st: 1, bed: 3, bath: 2, built: 1978, units: `1`, wid: 35, dep: 60 },
    unitsAllowed: `1 single-family home + ADU`,
    unitsWhy: `Lots of 3 acres or less in the A district allow one home. A second home needs more than 3 acres.`,
    unitsProof: `One home on lots up to 3 acres, A district`,
    densityRows: [
      U(`Homes allowed`, `1 single-family home`, `k`, { how: `2.4 ac is under the 3-acre threshold for a second home` }),
      U(`ADUs count toward density`, `No`),
      U(`Second home`, `Only on lots over 3 acres`),
    ],
    extraSections: [
      q(`site`, 8, `Farm buildings`, `What else can go on the land?`, `Barns, stables and other farm structures.`, [
        K(`Agricultural buildings`, `From the township code.`, [
          U(`Barns and stables`, `Allowed; 100 ft from any lot line for animals`),
          U(`Farm stand`, `Allowed, up to 400 ft²`),
          U(`Farm buildings count toward coverage`, `Yes`),
        ]),
      ]),
    ],
    scoreNote: `The score covers the home. Barns and farm buildings share the same 10% coverage limit.`,
    opts: {
      adu: { foot: 800, floor: 800 },
      add: { foot: 2400, floor: 4800, st: 2, what: `a 2-story wing behind the house`, whatShort: `2-story rear wing` },
      reb: { foot: 5200, floor: 10400, st: 2, what: `a new 2-story farmhouse`, whatShort: `New 2-story farmhouse` },
    },
    optNote: `The full 20,928 ft² cap (10,464 ft² of coverage × 2 stories) is far larger than most homes. The options show realistic sizes well inside it.`,
    combined: `Yes. An ADU, an addition and farm buildings can all share the 10,464 ft² coverage limit.`,
    uses: [
      [W(`Single-family home`, `A`, 1), W(`Farming and orchards`, `A`), W(`Barns and stables`, `A`)],
      [W(`Detached ADU`, `A`)],
      [],
      [W(`Farm stand over 400 ft²`, `A`)],
      [W(`Subdivision under 1 acre`, `A`), W(`Commercial uses`, `A`)],
    ],
    cannot: [
      [`Add a second home on a lot of 3 acres or less.`, `No second home`, `A second home needs more than 3 acres.`],
      [`Cover more than 10,464 ft² with buildings, including barns.`, `No more than 10,464 ft² under roofs`, `Farm buildings count.`],
      [`Exceed 35 ft or 2 stories.`, `No taller than 35 ft or 2 stories`, `Barns and silos follow their own height rules.`],
    ],
    next: [
      `Confirm well and septic capacity with the Ocean Bay County Health Department before you add bedrooms.`,
      `Order a survey to confirm lot lines.`,
      `Apply for a building permit with Larchmere Township.`,
    ],
  })),
  (X.agBig = $({
    key: `agBig`,
    rtLabel: `Single family`,
    rType: `sfrRight`,
    addr: `13702 NW 112th Ave`,
    street: `NW 112TH AVENUE`,
    photo: k[`assets/home-5120-cypress.jpg`],
    photoAlt: `a 1995 one-story home on 4.62 acres of agricultural land`,
    town: `Alachua`,
    addrTail: `, Alachua, FL 32615`,
    county: `Alachua`,
    countyLong: `Alachua County, FL`,
    juris: `City of Alachua (city)`,
    codeName: `City of Alachua Land Development Regulations, Table 5.1-1`,
    apn: `03054-001-000`,
    ub: `UB-000277`,
    subtype: `By right`,
    zoneCode: `A`,
    zoneName: `Agricultural`,
    cls: `Agricultural; one single-family home allowed (two if homesteaded)`,
    recK: `Lot type`,
    recV: `Agricultural, 4.62 ac`,
    W: 331,
    D: 608,
    f: 30,
    s: 25,
    r: 25,
    cov: 0.2,
    maxH: 65,
    maxSt: 2,
    minLot: `5 acres (this lot is a legal lot of record)`,
    site: `Open agricultural land`,
    stats: [
      [`3,183`, `ft² Home`],
      [`1`, `Story`],
      [`4.62`, `/ac Lot`],
      [`1995`, `Built`],
    ],
    ex: { living: 3183, foot: 3183, st: 1, bed: 3, bath: 2, built: 1995, units: `1`, wid: 50, dep: 64 },
    unitsAllowed: `1 (2 if homesteaded)`,
    unitsWhy: `The district allows 0.20 units per acre. The existing home stands as a legal lot of record. Homesteaded, the density is 0.50 units per acre: 4.62 × 0.50 = 2.31, so 2 homes.`,
    unitsProof: `0.20 units per acre (0.50 if homesteaded), Table 5.1-1`,
    densityRows: [
      U(`Max density`, `0.20 units per acre (0.50 if homesteaded)`),
      U(`Units allowed`, `1 (legal lot of record); 2 if homesteaded`, `k`, { how: `4.62 × 0.50 = 2.31, rounded down` }),
      U(`Lot coverage counts`, `Buildings, accessory structures and paving`),
    ],
    scoreNote: `Lot coverage here counts buildings, accessory structures and paving, all inside the same 20%.`,
    opts: { add: { foot: 37067, floor: 77317, st: 2, dep: 200, what: `additions up to the coverage limit`, whatShort: `Additions up to the coverage limit` } },
    noRebWhy: `This report shows the home and additions only.`,
    maxHFlat: 65,
    optNote: `The 80,499 ft² cap (40,249 ft² of coverage × 2 stories) is far larger than most homes; paving and accessory buildings come out of the same coverage.`,
    uses: [[W(`Single-family home`, `A`, 1), W(`Agriculture`, `A`)], [], [], [], [W(`Second home, unless homesteaded`, `A`)]],
    cannot: [
      [`Add a second home unless the property is homesteaded.`, `No second home unless homesteaded`, `Homestead density is 0.50 units per acre.`],
      [`Cover more than 20% of the lot with buildings, accessory structures and paving.`, `No more than 40,249 ft² of coverage`, `Paving counts.`],
      [`Exceed 65 ft in height.`, `No taller than 65 ft`, `Measured from grade.`],
      [`Build into the 30 ft front or 25 ft side and rear setbacks.`, `Stay inside the setbacks`, `Front 30 ft; sides and rear 25 ft.`],
    ],
    next: [
      `Confirm homestead status with the Alachua County Property Appraiser if you want a second home.`,
      `Order a survey to confirm the lot lines and setbacks.`,
      `Apply for a building permit with the City of Alachua.`,
    ],
  })),
  Object.assign(X.agBig, {
    verified: !1,
    tier2: !0,
    disclaimer: `Zoning rules come from the City of Alachua Land Development Regulations. This report is informational and is not legal, architectural, or engineering advice. Lot shape in the site plan is illustrative.`,
    sources: [
      { d: `Zoning rules`, s: `City of Alachua Land Development Regulations, Table 5.1-1 (Agricultural district)`, a: `2026` },
      { d: `Lot and property`, s: `Alachua County Property Appraiser`, a: `2026` },
    ],
  }));
var Ut = (e, t) => [
  [W(`Townhome on its own lot`, e, t === 0), W(`Twin home`, e, t === 1), W(`Single-family home`, e)],
  [W(`Home occupation`, e)],
  [],
  [W(`Attached home, other types`, e, t === 2)],
  [W(`Apartments`, e)],
];
((X.sfaTown = $({
  key: `sfaTown`,
  rtLabel: `Townhome`,
  rType: `sfrRight`,
  sfa: !0,
  addr: `14 Juniper Row`,
  street: `JUNIPER ROW`,
  photo: k[`assets/home-1408-harbor.jpg`],
  photoAlt: `a middle unit in a row of townhomes`,
  apn: `1215-0204-014`,
  ub: `UB-000283`,
  subtype: `Attached, 1 unit, by right`,
  zoneCode: `RA-5`,
  zoneName: `Attached Residential`,
  cls: `Single-family attached (SFA)`,
  recK: `Lot type`,
  recV: `Unit lot, shared walls both sides`,
  W: 20,
  D: 100,
  f: 10,
  s: 0,
  r: 15,
  far: 1,
  cov: 0.5,
  maxH: 35,
  maxSt: 3,
  minLot: `1,600 ft² per unit lot`,
  setWhy: `Side setbacks are 0 ft where the home shares a wall.`,
  ex: { living: 1450, foot: 725, st: 2, bed: 3, bath: 2.5, built: 2004, units: `1`, wid: 20, dep: 36.25 },
  unitsAllowed: `1 home per unit lot`,
  unitsWhy: `Each townhome sits on its own unit lot. One home per lot; ADUs are not allowed on unit lots.`,
  unitsProof: `One home per unit lot, RA-5`,
  densityRows: [U(`Homes allowed`, `1 per unit lot`), U(`ADUs`, `Not allowed on unit lots`), U(`Lot split eligible`, `No`)],
  setRows: [U(`Shared walls`, `Both sides`)],
  scoreNote: `For this unit lot, the home is allowed by right.`,
  opts: { add: { foot: 275, floor: 550, st: 2, what: `a 2-story rear bump-out`, whatShort: `2-story rear bump-out` } },
  noRebWhy: `Shared walls tie the home to its neighbors, so a rebuild is not shown.`,
  optNote: `Rebuild and ADU are not shown: the home shares walls on both sides and unit lots do not allow ADUs.`,
  uses: Ut(`RA-5`, 0),
  cannot: [
    [`Build into the side yards: the walls are shared.`, `No side additions`, `Side setbacks are 0 ft only for the shared walls.`],
    [`Exceed 2,000 ft² of floor area (1.00 FAR).`, `No more than 2,000 ft² of floor area`, `All floors count.`],
    [`Add an ADU on a unit lot.`, `No ADU`, `Unit lots allow one home.`],
  ],
  next: [
    `Check your HOA documents or party wall agreement before you design.`,
    `Talk to your neighbors early: work at the shared walls affects them.`,
    `Apply for a building permit with Larchmere Township.`,
  ],
})),
  (X.sfaTwin = $({
    key: `sfaTwin`,
    rtLabel: `Twin home`,
    rType: `sfrRight`,
    sfa: !0,
    addr: `62 Alder Ct, Unit B`,
    street: `ALDER COURT`,
    photo: k[`assets/home-1408-harbor.jpg`],
    photoAlt: `one half of a twin home`,
    apn: `1215-0311-062`,
    ub: `UB-000284`,
    subtype: `Attached, 2 unit, by right`,
    zoneCode: `RA-5`,
    zoneName: `Attached Residential`,
    cls: `Single-family attached (SFA)`,
    recK: `Lot type`,
    recV: `Unit lot, shared wall one side`,
    W: 25,
    D: 100,
    f: 15,
    s: 5,
    r: 20,
    far: 0.7,
    cov: 0.45,
    maxH: 35,
    maxSt: 2.5,
    minLot: `2,500 ft² per unit lot`,
    setWhy: `The shared-wall side has no setback; the open side needs 5 ft. The drawing shows 5 ft on both sides for simplicity.`,
    ex: { living: 1750, foot: 875, st: 2, bed: 3, bath: 2, built: 1998, units: `1`, wid: 15, dep: 58.3 },
    unitsAllowed: `1 home per unit lot`,
    unitsWhy: `Each half of the twin home sits on its own unit lot with one home.`,
    unitsProof: `One home per unit lot, RA-5`,
    densityRows: [U(`Homes allowed`, `1 per unit lot`), U(`ADUs`, `Not allowed on unit lots`)],
    setRows: [U(`Shared walls`, `One side`)],
    scoreNote: `The home already uses all the floor area the 0.70 FAR allows, so the score is 0%.`,
    opts: {},
    noAddWhy: `The home already uses the full 1,750 ft² the 0.70 FAR allows.`,
    noRebWhy: `A rebuild would add no floor area and needs the other half’s consent.`,
    optNote: `Only As is is shown: the home is at the 1,750 ft² floor area cap.`,
    uses: Ut(`RA-5`, 1),
    cannot: [
      [`Add floor area: the home is at the 1,750 ft² cap.`, `No more floor area`, `Interior remodels that add no floor area are fine.`],
      [`Build into the shared-wall side.`, `No side additions`, `The wall is shared with Unit A.`],
    ],
    next: [`Remodel inside the existing floor area with a building permit.`, `Check your party wall agreement before any exterior work.`],
  })),
  (X.sfaUnk = $({
    key: `sfaUnk`,
    rtLabel: `Attached home`,
    rType: `sfrCond`,
    sfa: !0,
    addr: `88 Sumac Ct, Unit 4`,
    street: `SUMAC COURT`,
    photo: k[`assets/home-1408-harbor.jpg`],
    photoAlt: `an attached home`,
    apn: `1216-0090-088`,
    ub: `UB-000285`,
    subtype: `Attached, type unknown, use permit`,
    zoneCode: `R-3`,
    zoneName: `Multiple-Family Residential`,
    cls: `Single-family attached (SFA), type not recorded`,
    recK: `Lot type`,
    recV: `Unit lot`,
    banner: {
      tone: `caution`,
      title: `Attached home: type and approval to confirm`,
      tags: [`Caution: subtype unknown`, `Caution: conditional`],
      text: `Records show an attached home but not which kind. In R-3, attached homes need a use permit from the Zoning Administrator. The score shows what zoning allows; confirm the home type and permit path with the township.`,
    },
    condText: `Not by right. Attached homes in R-3 need a use permit from the Zoning Administrator.`,
    W: 30,
    D: 90,
    f: 15,
    s: 5,
    r: 15,
    far: 0.8,
    cov: 0.5,
    maxH: 30,
    maxSt: 2,
    minLot: `2,700 ft² per unit lot`,
    ex: { living: 1300, foot: 650, st: 2, bed: 2, bath: 2, built: 1986, units: `1`, wid: 20, dep: 32.5 },
    unitsAllowed: `1 home per unit lot`,
    unitsWhy: `The R-3 attached-home option allows one home per unit lot with a use permit.`,
    unitsProof: `Development option, R-3`,
    densityRows: [
      U(`Homes allowed`, `1 per unit lot`),
      U(`Home type`, `Not recorded`, `a`, { note: `Confirm whether this is a townhome, twin home or other attached type.` }),
    ],
    scoreNote: `For this lot, the score shows what zoning allows. A use permit is still needed.`,
    opts: { add: { foot: 430, floor: 860, st: 2, what: `a 2-story rear addition`, whatShort: `2-story rear addition` } },
    noRebWhy: `The home type is not confirmed and shared walls tie it to its neighbors.`,
    uses: Ut(`R-3`, 2),
    cannot: [
      [`Expand without a use permit.`, `No expansion without a use permit`, `Attached homes are conditional in R-3.`],
      [`Exceed 2,160 ft² of floor area (0.80 FAR).`, `No more than 2,160 ft² of floor area`, `All floors count.`],
    ],
    next: [
      `Confirm the home type with Larchmere Township Planning.`,
      `Ask the Zoning Administrator about the use permit before you design.`,
      `Check HOA documents for shared walls and roofs.`,
    ],
  })));
var Wt = (e, t) => [
  [W(`Two-family home`, e, t === 0), W(`Triplex`, e, t === 1), W(`Fourplex`, e, t === 2)],
  [W(`Townhomes`, e), W(`Home occupation`, e)],
  [],
  [W(`Apartments, 5 or more units`, e), W(`House of worship`, e)],
  [W(`Commercial uses`, e)],
];
((X.mfr2fam = $({
  key: `mfr2fam`,
  rtLabel: `Two family`,
  rType: `mfrRight`,
  sfa: !0,
  addr: `319 Dune Rd`,
  street: `DUNE ROAD`,
  photo: k[`assets/home-2215-maple.jpg`],
  photoAlt: `a two-family home`,
  apn: `1220-0045-319`,
  ub: `UB-000286`,
  subtype: `By right`,
  zoneCode: `RM-20`,
  zoneName: `Multifamily Residential`,
  cls: `Single-family attached (SFA), two-family`,
  W: 60,
  D: 120,
  f: 20,
  s: 6,
  r: 20,
  cov: 0.4,
  maxH: 30,
  maxSt: 2,
  stEst: !0,
  minLot: `3,600 ft² per unit`,
  hWhy: `The code sets height in feet only. 30 ft fits 2 stories with a pitched roof, so the max assumes 2.`,
  ex: { living: 2e3, foot: 1e3, st: 2, bed: 4, bath: 2, built: 1971, units: `2`, unitsN: 2, wid: 40, dep: 25 },
  unitsWord: `units`,
  unitsK: `Units allowed`,
  unitsOnLot: `Units on the lot`,
  stats: [
    [`2`, `Units`],
    [`2 / 1`, `Bed / bath`],
    [`2,000`, `ft² Total`],
    [`0.17`, `/ac Lot`],
    [`1971`, `Built`],
  ],
  unitsAllowed: `2`,
  unitsQ: `How many units can this lot hold?`,
  unitsWhy: `RM-20 needs 3,600 ft² of lot per unit. 7,200 ÷ 3,600 = 2, so this lot holds 2 units, the number it has today.`,
  unitsProof: `7,200 ÷ 3,600 = 2 units`,
  densityRows: [U(`Units allowed`, `2`, `k`, { how: `7,200 ÷ 3,600` }), U(`Units today`, `2 of 2`), U(`Rounding rule`, `Round down`)],
  scoreNote: `Two-family homes are allowed by right here. Stories are estimated from the 30 ft height limit.`,
  opts: {
    add: { foot: 1880, floor: 3760, st: 2, what: `a 2-story rear wing that enlarges both units`, whatShort: `2-story rear wing`, units: `2` },
    reb: { foot: 2880, floor: 5760, st: 2, what: `a new 2-story two-family building`, whatShort: `New 2-story two-family`, units: `2` },
  },
  uses: Wt(`RM-20`, 0),
  cannot: [
    [`Add a third unit: the lot holds 2.`, `No more than 2 units`, `3,600 ft² of lot per unit.`],
    [`Cover more than 2,880 ft² of the lot.`, `No more than 2,880 ft² under roofs`, `Lot coverage limits the build.`],
    [`Exceed 30 ft.`, `No taller than 30 ft`, `Measured to the roof midpoint.`],
  ],
  next: [
    `Confirm the number of stories with your architect: the code limits height in feet only.`,
    `Check fire separation between the two units with the township fire official.`,
    `Order a survey to confirm lot lines.`,
  ],
})),
  (X.triplex = $({
    key: `triplex`,
    rtLabel: `Triplex`,
    rType: `mfrRight`,
    addr: `3716 Hawthorne Ave`,
    street: `HAWTHORNE AVENUE`,
    photo: k[`assets/home-2215-maple.jpg`],
    photoAlt: `a 3-unit building`,
    apn: `1222-0170-716`,
    ub: `UB-000287`,
    subtype: `By right`,
    zoneCode: `RM-12`,
    zoneName: `Multifamily Residential`,
    cls: `Multifamily (MFR), triplex`,
    W: 50,
    D: 100,
    f: 10,
    s: 5,
    r: 10,
    far: 0.9,
    cov: 0.5,
    maxH: 35,
    maxSt: 3,
    minLot: `1,600 ft² per unit`,
    ex: { living: 3e3, foot: 1500, st: 2, units: `3`, unitsN: 3, wid: 30, dep: 50 },
    unitsWord: `units`,
    unitsK: `Units allowed`,
    unitsOnLot: `Units on the lot`,
    stats: [
      [`3`, `Units`],
      [`2 / 1`, `Bed / bath`],
      [`3,000`, `ft² Total`],
      [`0.11`, `/ac Lot`],
      [`1926`, `Built`],
    ],
    unitsAllowed: `3`,
    unitsQ: `How many units can this lot hold?`,
    unitsWhy: `RM-12 allows triplexes by right on lots of 5,000 ft² or more. 5,000 ÷ 1,600 = 3.1, rounded down to 3.`,
    unitsProof: `5,000 ÷ 1,600 = 3.1, rounded down to 3`,
    densityRows: [U(`Units allowed`, `3`, `k`, { how: `5,000 ÷ 1,600 = 3.1, rounded down` }), U(`Units today`, `3 of 3`), U(`Rounding rule`, `Round down`)],
    scoreNote: `Triplexes are allowed by right here, so the score applies.`,
    opts: {
      add: { foot: 750, floor: 1500, st: 2, what: `a 2-story rear addition that enlarges the units`, whatShort: `2-story rear addition`, units: `3` },
      reb: { foot: 1500, floor: 4500, st: 3, what: `a new 3-story triplex`, whatShort: `New 3-story triplex`, units: `3` },
    },
    uses: Wt(`RM-12`, 1),
    cannot: [
      [`Add a fourth unit: the lot holds 3.`, `No more than 3 units`, `1,600 ft² of lot per unit.`],
      [`Exceed 4,500 ft² of floor area (0.90 FAR).`, `No more than 4,500 ft² of floor area`, `All units and floors together.`],
      [`Exceed 35 ft or 3 stories.`, `No taller than 35 ft or 3 stories`, `Measured to the roof midpoint.`],
    ],
    next: [
      `Ask an architect to test a larger layout for each unit.`,
      `Check fire separation and sprinkler needs with the township fire official.`,
      `Order a survey to confirm lot lines.`,
    ],
  })),
  (X.fourplex = $({
    key: `fourplex`,
    rtLabel: `Fourplex`,
    rType: `mfrRight`,
    addr: `3733 Hawthorne Ave`,
    street: `HAWTHORNE AVENUE`,
    photo: k[`assets/home-2215-maple.jpg`],
    photoAlt: `a 4-unit building`,
    apn: `1222-0171-733`,
    ub: `UB-000288`,
    subtype: `By right`,
    zoneCode: `RM-12`,
    zoneName: `Multifamily Residential`,
    cls: `Multifamily (MFR), fourplex`,
    W: 50,
    D: 100,
    f: 10,
    s: 5,
    r: 10,
    far: 1,
    cov: 0.5,
    maxH: 35,
    maxSt: 3,
    minLot: `1,250 ft² per unit (fourplex)`,
    ex: { living: 3400, foot: 1700, st: 2, units: `4`, unitsN: 4, wid: 34, dep: 50 },
    unitsWord: `units`,
    unitsK: `Units allowed`,
    unitsOnLot: `Units on the lot`,
    stats: [
      [`4`, `Units`],
      [`2 / 1`, `Bed / bath`],
      [`3,400`, `ft² Total`],
      [`0.11`, `/ac Lot`],
      [`1931`, `Built`],
    ],
    unitsAllowed: `4`,
    unitsQ: `How many units can this lot hold?`,
    unitsWhy: `Fourplexes in RM-12 get a 1.00 FAR and need 1,250 ft² of lot per unit. 5,000 ÷ 1,250 = 4.`,
    unitsProof: `5,000 ÷ 1,250 = 4 units`,
    densityRows: [U(`Units allowed`, `4`, `k`, { how: `5,000 ÷ 1,250` }), U(`Units today`, `4 of 4`), U(`Rounding rule`, `Round down`)],
    scoreNote: `Fourplexes are allowed by right here, so the score applies.`,
    opts: {
      add: { foot: 800, floor: 1600, st: 2, what: `a 2-story rear addition that enlarges the units`, whatShort: `2-story rear addition`, units: `4` },
      reb: { foot: 1667, floor: 5e3, st: 3, what: `a new 3-story fourplex`, whatShort: `New 3-story fourplex`, units: `4` },
    },
    uses: Wt(`RM-12`, 2),
    cannot: [
      [`Add a fifth unit: the lot holds 4.`, `No more than 4 units`, `1,250 ft² of lot per unit.`],
      [`Exceed 5,000 ft² of floor area (1.00 FAR).`, `No more than 5,000 ft² of floor area`, `All units and floors together.`],
      [`Exceed 35 ft or 3 stories.`, `No taller than 35 ft or 3 stories`, `Measured to the roof midpoint.`],
    ],
    next: [
      `Ask an architect to test a larger layout for each unit.`,
      `Check fire separation and sprinkler needs with the township fire official.`,
      `Order a survey to confirm lot lines.`,
    ],
  })));
var Gt = `Multifamily buildings share walls and floors between units. Building code fire separation and sprinkler rules, and any condominium or HOA documents, may limit additions or a rebuild. Confirm the building type and unit count with your local zoning department before planning any project.`;
((X.mfrCatch = $({
  key: `mfrCatch`,
  rtLabel: `Multifamily`,
  rType: `mfrRight`,
  addr: `1650 Laurel Ct`,
  street: `LAUREL COURT`,
  photo: k[`assets/home-2215-maple.jpg`],
  photoAlt: `a multifamily building`,
  apn: `1209-0071-002`,
  ub: `UB-000289`,
  subtype: `Unknown, by right`,
  zoneCode: `RM-16`,
  zoneName: `Multifamily Residential`,
  cls: `Multifamily (MFR), subtype unknown`,
  recK: `Units`,
  recV: `Unknown`,
  banner: {
    tone: `caution`,
    title: `Multifamily building: type and units to confirm`,
    tags: [`Caution: subtype unknown`, `Caution: units unknown`],
    text: `Records show a multifamily building but not which kind or how many units it has. RM-16 allows multifamily by right, so the score uses the broad multifamily rules. Confirm the building type and unit count with the township before you plan.`,
  },
  W: 150,
  D: 140,
  f: 25,
  s: 7,
  r: 25,
  far: 0.6,
  cov: 0.35,
  maxH: 40,
  maxHFlat: 36,
  maxSt: 3,
  minLot: `2,500 ft² per unit`,
  hWhy: `Measured from average finished grade to the roof midpoint. Flat roofs are capped at 36 ft.`,
  ex: { living: 4800, foot: 2400, st: 2, built: 1978, units: `Unknown`, wid: 40, dep: 60 },
  unitsWord: `units`,
  unitsK: `Units allowed`,
  unitsOnLot: `Units on the lot`,
  stats: [
    [`–`, `Units`],
    [`–`, `Bed / bath`],
    [`4,800`, `ft² Total`],
    [`0.48`, `/ac Lot`],
    [`1978`, `Built`],
  ],
  unitsAllowed: `2 to 7`,
  unitsQ: `How many units can this lot hold?`,
  unitsWhy: `RM-16 allows 16 units per acre and needs 2,500 ft² of lot per unit. Density gives 7 and lot area gives 8; the lower one sets the max. Records do not show how many units the building has today.`,
  unitsProof: `21,000 ÷ 43,560 × 16 = 7.71, rounded down to 7`,
  densityRows: [
    U(`Units allowed`, `2 to 7`, `k`, { how: `lower of density (7) and lot area per unit (8)` }),
    U(`Units today`, `Unknown`, `a`, { note: `County records do not list the number of units. Confirm it with the assessor or the certificate of occupancy.` }),
    U(`Building type`, `Unknown`, `a`, { note: `Confirm whether this is a two-family home, triplex, fourplex or apartment building.` }),
    U(`Max density`, `16 units per acre`),
    U(`Max units by density`, `7`, `k`, { how: `21,000 ÷ 43,560 × 16 = 7.71, rounded down` }),
    U(`Max units by lot area`, `8`, `k`, { how: `21,000 ÷ 2,500 = 8.4, rounded down` }),
    U(`Rounding rule`, `Round down`),
  ],
  extraLimits: [
    {
      q: `How much parking is needed?`,
      k: `Off-street parking`,
      a: `1.5 per unit`,
      why: `Each unit needs 1.5 spaces, rounded up for the building. At 7 units that is 11 spaces.`,
      proofs: [
        { m: `c`, t: `1.5 spaces per unit, Ch. 245` },
        { m: `k`, t: `7 × 1.5 = 10.5, rounded up to 11` },
      ],
    },
  ],
  extraSections: [
    q(`adu`, 7, `Parking`, `How much parking is needed?`, `Spaces required per unit.`, [
      K(`Parking`, `From the township code.`, [
        U(`Required per unit`, `1.5 spaces`),
        U(`At 7 units`, `11 spaces`, `k`, { how: `7 × 1.5 = 10.5, rounded up` }),
        U(`Today`, `Depends on the unit count`, `a`, { note: `Units today are not recorded.` }),
        U(`Guest parking`, `Included in the per-unit count`),
      ]),
    ]),
  ],
  scoreNote: `Multifamily is allowed by right in RM-16, so the score applies to any building type. The type and unit count still need to be confirmed.`,
  opts: {
    add: { foot: 2600, floor: 7800, st: 3, what: `a 3-story rear wing`, whatShort: `3-story rear wing`, units: `Up to 7` },
    reb: { foot: 4200, floor: 12600, st: 3, what: `a new 3-story building with up to 7 units`, whatShort: `New 3-story building`, units: `Up to 7` },
  },
  uses: [
    [
      W(`Multifamily, type to confirm`, `RM-16`, 1),
      W(`Two-family home`, `RM-16`),
      W(`Triplex`, `RM-16`),
      W(`Fourplex`, `RM-16`),
      W(`Apartments, 5 or more units`, `RM-16`),
    ],
    [W(`Townhomes`, `RM-16`), W(`Home occupation`, `RM-16`)],
    [],
    [W(`Assisted living`, `RM-16`), W(`House of worship`, `RM-16`)],
    [W(`Commercial uses`, `RM-16`)],
  ],
  cannot: [
    [`Have more than 7 units on this lot.`, `No more than 7 units`, `Density caps this lot at 7.`],
    [`Exceed 12,600 ft² of total floor area (0.60 FAR).`, `No more than 12,600 ft² of floor area`, `All units and floors together.`],
    [`Cover more than 7,350 ft² of the lot with roofed structures.`, `No more than 7,350 ft² under roofs`, `Buildings, garages and covered porches count.`],
    [`Exceed 40 ft or 3 stories.`, `No taller than 40 ft or 3 stories`, `Flat roofs stop at 36 ft.`],
  ],
  next: [
    `Confirm the building type and unit count with the Ocean Bay County Assessor.`,
    `Check fire separation and sprinkler needs with the township fire official before adding units.`,
    `Ask an architect to test a layout against the parking requirement.`,
  ],
})),
  (X.mfrCatch.sfaNote = Gt),
  (X.mfrCatch.verifyDate = `Nov 30, 2026`),
  (X.mfrCatch.side.prepared = `Prepared Nov 30, 2026 · UB-000289 v2`));
var Kt = {
    town: `Fairview Township`,
    addrTail: `, Fairview Township, OH 45899`,
    county: `Hamilton Ridge`,
    countyLong: `Hamilton Ridge County, OH`,
    juris: `Fairview Township (township)`,
    codeName: `Fairview Township Zoning Code`,
  },
  qt = `This report is built from the Fairview Township Zoning Code and has not been reviewed by our team yet. It is informational and is not legal, architectural, or engineering advice. This sample uses fictional data.`,
  Jt = [
    { d: `Zoning rules`, s: `Fairview Township Zoning Code`, a: `2026` },
    { d: `Lot and home`, s: `Hamilton Ridge County Assessor`, a: `2026` },
    { d: `Parcel`, s: `County GIS`, a: `2026` },
  ],
  Yt = [
    `Not checked against the V1 Tier 2 report yet (Sync 4, item 19, Shannon). Layout and copy may change once it is uploaded.`,
    `The customer-facing line that says the zone is not reviewed yet is a placeholder. The blue banner from the sample is gone (tracker: no blue banner), and the V1 wording should replace it.`,
    `Sample property is fictional (from Shannon’s 4A/4B samples). A real Tier 2 parcel also waits on item 19.`,
  ],
  Xt = (e) =>
    e.map((e) =>
      e.id === `zoning`
        ? {
            ...e,
            groups: e.groups.map((e) =>
              e.title === `District and building rules`
                ? {
                    ...e,
                    sub: `From the Fairview Township Zoning Code. Not yet reviewed by our team.`,
                    rows: e.rows.filter((e) => !/^Max (height|stories|lot coverage)$/.test(e.n)).map((e) => (e.m === `c` ? { ...e, m: `a` } : e)),
                  }
                : e,
            ),
          }
        : e,
    );
((X.t2b = $({
  key: `t2b`,
  rtLabel: `Single family`,
  rType: `sfrRight`,
  addr: `816 Calloway St`,
  street: `CALLOWAY STREET`,
  photo: k[`assets/home-5120-cypress.jpg`],
  photoAlt: `a 1966 one-story home`,
  ...Kt,
  apn: `0418-0816-004`,
  ub: `UB-000265`,
  subtype: `By right`,
  zoneCode: `R-2`,
  zoneName: `Residential`,
  cls: `Single-family residential detached`,
  W: 70,
  D: 130,
  f: 25,
  s: 7,
  r: 25,
  cov: 0.35,
  maxH: 30,
  maxHFlat: 30,
  maxSt: 2,
  stEst: !0,
  minLot: `Not stated`,
  site: `Level lot`,
  hWhy: `The code sets height in feet and no max stories, so the estimate uses the single-family default of 2 stories.`,
  ex: { living: 1680, foot: 1680, st: 1, bed: 3, bath: 2, built: 1966, units: `1`, wid: 40, dep: 42 },
  unitsAllowed: `1 single-family home`,
  unitsWhy: `R-2 allows a single-family home by right on this lot.`,
  unitsProof: `Single-family unit allowed by right, R-2`,
  densityRows: [U(`Homes allowed`, `1 single-family home`, `a`)],
  scoreNote: `This score is built from the Fairview Township Zoning Code. Our team has not reviewed this zone yet.`,
  opts: {
    add: { foot: 1505, floor: 4690, st: 2, what: `a second story and a rear addition`, whatShort: `2nd story + rear addition` },
    reb: { foot: 3185, floor: 6370, st: 2, what: `a new 2-story home`, whatShort: `New 2-story home` },
  },
  optNote: `The 6,370 ft² cap comes from 3,185 ft² of lot coverage (9,100 ft² × 35%) × 2 stories. The code sets no max stories, so 2 is the single-family default.`,
  uses: [[W(`Single-family home`, `R-2`, 1)], [], [], [], []],
  cannot: [
    [`Cover more than 3,185 ft² of the lot with roofed structures.`, `No more than 3,185 ft² under roofs`, `35% lot coverage.`],
    [`Exceed 30 ft in height.`, `No taller than 30 ft`, `Measured to the roof midpoint.`],
  ],
  next: [
    `Confirm the lot coverage and height limits with Fairview Township before you design.`,
    `Ask the township whether a max number of stories applies.`,
    `Order a survey to confirm lot lines and setbacks.`,
  ],
})),
  Object.assign(X.t2b, {
    verified: !1,
    tier2: !0,
    disclaimer: qt,
    sources: Jt,
    sections: Xt(X.t2b.sections),
    bLimits: X.t2b.bLimits.map((e) => ({ ...e, proofs: e.proofs.map((e) => (e.m === `c` ? { ...e, m: `a` } : e)) })),
    verifyDate: `Nov 30, 2026`,
    keyfacts: X.t2b.keyfacts.concat(G([[`Review status`, `Built from the zoning code, not yet reviewed by our team`]])),
    draft: {
      title: `Draft: what’s missing for 4B (Tier 2, Path B)`,
      items: Yt.concat([
        `Score label: the confidence label for Path B has no name yet (tracker: “name to be decided”). The ring still reads “Underbuilt Radar”.`,
        `Path B is sold by subscription (“subscription to come”). Paywall, pricing and the upgrade from Path A are not designed.`,
        `Stories: the code sets none, so the max uses the single-family default of 2 (Rule 5). Multifamily Tier 2 has no story fallback yet (Rule 6).`,
      ]),
    },
  }),
  (X.t2b.side.prepared = `Prepared Nov 30, 2026 · UB-000265 v1`),
  (X.t2a = $({
    key: `t2a`,
    rtLabel: `Single family`,
    rType: `sfrRight`,
    addr: `11705 SW Bruce Dr`,
    street: `SW BRUCE DRIVE`,
    photo: k[`assets/home-5120-cypress.jpg`],
    photoAlt: `a one-story ranch home`,
    town: `City of Beaverton`,
    addrTail: `, Beaverton, OR 97008`,
    county: `Washington`,
    countyLong: `Washington County, OR`,
    juris: `City of Beaverton (city)`,
    codeName: `Beaverton Development Code`,
    apn: `Washington County tax lot`,
    ub: `UB-000264`,
    subtype: `By right`,
    zoneCode: `R7`,
    zoneName: `Residential Urban Standard Density`,
    cls: `Single-family residential detached`,
    W: 70,
    D: 130,
    f: 25,
    s: 5,
    r: 25,
    far: 0.5,
    cov: 0.35,
    maxH: 35,
    maxSt: 2,
    minLot: `Not stated`,
    ex: { living: 1680, foot: 1680, st: 1, bed: 3, bath: 2, built: 1961, units: `1`, wid: 40, dep: 42 },
    unitsAllowed: `1 single-family home`,
    unitsWhy: ``,
    unitsProof: ``,
    densityRows: [U(`Homes allowed`, `1 single-family home`, `a`)],
    scoreNote: ``,
    opts: {},
    uses: [[W(`Single-family home`, `R7`, 1)], [], [], [], []],
    cannot: [],
    next: [],
  })),
  delete Bt.t2a,
  Object.assign(X.t2a, {
    rType: `tier2A`,
    hasMax: !1,
    verified: !1,
    tier2: !0,
    verifyDate: ``,
    hg: null,
    disclaimer: `This report shows build guideline information we found for this property in the Beaverton Development Code. Our team has not reviewed it yet. It is informational and is not legal, architectural, or engineering advice.`,
    sources: [
      { d: `Zoning rules`, s: `Beaverton Development Code`, a: `` },
      { d: `Lot and home`, s: `Washington County Assessor`, a: `` },
    ],
    hero: {
      title: `Max build isn’t available yet`,
      sub: `We found some build guideline information for this property. Our team hasn’t reviewed it yet, so there’s no max build score.`,
      noMaxWhy: `Our team hasn’t reviewed this zone yet.`,
      cols: [
        { num: `1,680`, unit: !0, numC: `#121212`, title: `Existing home`, body: `From county records.`, cta: !1 },
        { num: `R7`, unit: !1, numC: `#121212`, title: `Zone`, body: `Residential Urban Standard Density, City of Beaverton.`, cta: !1 },
        { num: `By right`, unit: !1, numC: `#121212`, title: `Single-family home`, body: `Allowed in this zone.`, cta: !1 },
      ],
    },
    ring: {
      pct: ``,
      dash: `0 326.7`,
      aria: `No score`,
      noTop: `–`,
      noLabel: `No score`,
      tip: `Our team hasn’t reviewed this zone yet, so there is no max build score.`,
    },
    keyfacts: G([
      [`Zone`, `R7 Residential Urban Standard Density`],
      [`Single-family home`, `Allowed by right`],
      [`Score`, `Not available`],
      [`Review status`, `Build guideline information found, not yet reviewed by our team`],
    ]),
    altOpts: [],
    altOptNote: ``,
    optIntro: ``,
    bLimits: [],
    limits: [],
    reviewRows: [],
    sections: [
      q(`setbacks`, 3, `Setbacks`, `How close to the lot lines can I build?`, `From the Beaverton Development Code. Not yet reviewed by our team.`, [
        K(`Setbacks`, `How far the house must stay from each lot line.`, [
          U(`Front setback`, `25 ft`, `a`),
          U(`Interior side setback`, `5 ft each side`, `a`),
          U(`Street side setback`, `Does not apply: no side faces a street`, `a`),
          U(`Corner side setback`, `Does not apply: not a corner lot`, `a`),
          U(`Rear setback`, `25 ft`, `a`),
        ]),
      ]),
      q(`zoning`, 4, `Zoning`, `What build guidelines did we find?`, `Build guideline information for R7. Not yet reviewed by our team.`, [
        K(`Property and lot`, `From the county assessor.`, [U(`Jurisdiction`, `City of Beaverton (city)`), U(`County`, `Washington County, OR`)]),
        K(`District and building rules`, `From the Beaverton Development Code. Not yet reviewed by our team.`, [
          U(`Base district`, `R7 Residential Urban Standard Density`, `a`),
          U(`Single-family home`, `Allowed by right`, `a`),
        ]),
      ]),
      q(`home`, 8, `Existing home`, `What is on the lot today?`, `From assessor records.`, [
        K(`Existing building`, `From assessor records.`, [U(`Living area`, `1,680 ft²`), U(`Stories`, `1`), U(`Year built`, `1961`)]),
      ]),
    ],
    next: [
      `Confirm the build guidelines for R7 with the City of Beaverton Planning Division.`,
      `Order a survey to confirm the lot lines and setbacks.`,
      `Talk to an architect before you plan an addition.`,
    ],
    draft: null,
  }),
  (X.t2a.side.prepared = `UB-000264`));
var Zt = {
  wren: {
    W: 120,
    D: 200,
    f: 35,
    s: 15,
    r: 30,
    street: `WREN HOLLOW LANE`,
    zone: `R-40 Low Density Residential`,
    maxH: 35,
    maxHFlat: 30,
    hLabel: `35′ to roof midpoint`,
    ex: { wid: 36, dep: 55, foot: 1980, living: 2640, st: 2 },
    caps: [
      { k: `Lot coverage`, max: 4800, how: `24,000 × 20% = 4,800`, of: `foot` },
      { k: `Floor area`, max: 12e3, maxFlat: 9600, how: `4,800 × 2.5 stories`, howFlat: `4,800 × 2 stories (flat roof)`, of: `floor` },
    ],
    opts: {
      asis: {},
      adu: { foot: 792, floor: 792, st: 1 },
      add: { foot: 2820, floor: 9360, floorFlat: 6960, st: 2.5 },
      reb: { foot: 4800, floor: 12e3, floorFlat: 9600, st: 2.5 },
    },
    combined: `Yes. An addition and an attached ADU can share the 4,800\xA0ft² footprint. The ADU can grow to 800\xA0ft² once the house reaches 2,667\xA0ft².`,
  },
  linden: {
    W: 50,
    D: 150,
    f: 18,
    s: 6,
    r: 25,
    street: `LINDEN STREET`,
    zone: `MR-1 Mixed Residential + Historic`,
    maxH: 30,
    maxHFlat: 30,
    hLabel: `30′ to roof midpoint`,
    ex: { wid: 30, dep: 35, foot: 1050, living: 1980, st: 2 },
    caps: [
      { k: `Lot coverage`, max: 2250, how: `7,500 × 30% = 2,250`, of: `foot` },
      { k: `Floor area`, max: 3750, how: `7,500 × 0.50 FAR`, of: `floor` },
    ],
    opts: { asis: {}, adu: { foot: 600, floor: 600, st: 1 }, add: { foot: 885, floor: 1770, st: 2 } },
  },
  tuxedo: {
    W: 89,
    D: 131,
    f: 25,
    s: 7,
    r: 25,
    pad: 95,
    street: `TUXEDO TERRACE`,
    zone: `RE9-1D-HCR`,
    maxH: 33,
    maxHFlat: 28,
    hLabel: `Sloped 33′ · flat 28′`,
    ex: { wid: 46, dep: 35.7, foot: 1641, living: 3282, st: 2 },
    caps: [{ k: `Floor area (RFA)`, max: 3930, how: `Max home size plus the 655 ft² hillside bonus`, of: `floor` }],
    opts: { asis: {}, reb: { foot: 1965, floor: 3930, st: 2 } },
  },
  canyon: {
    W: 100,
    D: 150,
    f: 25,
    s: 12,
    r: 22.5,
    pad: 105,
    street: `LARCHMERE CANYON DRIVE`,
    zone: `R-1 Hillside`,
    maxH: 33,
    maxHFlat: 28,
    hLabel: `Sloped 33′ · flat 28′`,
    ex: { wid: 40, dep: 36.25, foot: 1450, living: 2900, st: 2 },
    caps: [{ k: `Floor area`, max: 4650, how: `40% × 10,500 pad + 10% × 4,500 slope`, of: `floor` }],
    opts: { asis: {}, add: { foot: 870, floor: 1750, st: 2, flat: !0 }, reb: { foot: 2325, floor: 4650, st: 2 } },
  },
  maple: {
    W: 75,
    D: 140,
    f: 25,
    s: 7,
    r: 25,
    street: `MAPLE CREST DRIVE`,
    zone: `RM-8 Multifamily Residential`,
    maxH: 35,
    maxHFlat: 30,
    hLabel: `35′ to roof midpoint`,
    ex: { wid: 40, dep: 60, foot: 2400, living: 2400, st: 1 },
    caps: [
      { k: `Lot coverage`, max: 3675, how: `10,500 × 35% = 3,675`, of: `foot` },
      { k: `Floor area`, max: 6300, how: `10,500 × 0.60 FAR`, of: `floor` },
    ],
    opts: { asis: {}, add: { foot: 750, floor: 3900, st: 2 }, reb: { foot: 2520, floor: 6300, st: 2.5 } },
  },
  mfr: {
    W: 150,
    D: 140,
    f: 25,
    s: 7,
    r: 25,
    street: `LAUREL COURT`,
    zone: `RM-16 Multifamily Residential`,
    maxH: 40,
    maxHFlat: 36,
    hLabel: `40′ to roof midpoint`,
    ex: { wid: 40, dep: 60, foot: 2400, living: 4800, st: 2 },
    caps: [
      { k: `Lot coverage`, max: 7350, how: `21,000 × 35% = 7,350`, of: `foot` },
      { k: `Floor area`, max: 12600, how: `21,000 × 0.60 FAR`, of: `floor` },
    ],
    opts: { asis: {}, add: { foot: 2600, floor: 7800, st: 3 }, reb: { foot: 4200, floor: 12600, st: 3 } },
  },
};
((Zt.linden27 = { ...Zt.linden, zone: `R-7.5 Single-Family Residential + Historic` }),
  (Zt.twofam = { ...Zt.maple, street: `BIRCH LANE`, zone: `R-2 Two-Family Residential` }),
  Object.assign(Zt, Bt));
var Qt = {};
for (let e in Zt) Qt[e] = { envelope: M(Zt[e]), rules: N(Zt[e]) };
var $t = (e) => (Qt[e] ? P(Qt[e].envelope, Qt[e].rules) : void 0),
  en = { asis: `As is`, adu: `Add an ADU`, add: `Add on`, reb: `Rebuild` },
  tn = {
    "Single family": {
      label: `Single family`,
      zonePill: `Zone R-40`,
      units: `1 home`,
      homes: `1 single-family home`,
      perUnit: ``,
      title: `This property has room to grow: up to 12,000\xA0ft² of build potential.`,
      addBody: `9,360\xA0ft² of additional floor area to extend the home that exists.`,
      rebuildBody: `9,360\xA0ft² of additional floor area to rebuild from the ground up.`,
      byRight: `Single-family home, additions within limits, attached ADU`,
      densityA: `1 home`,
      densityWhy: null,
    },
    "Two family": {
      label: `Two family`,
      zonePill: `Zone R-2`,
      units: `2 homes, shared wall`,
      homes: `2 attached homes sharing a wall`,
      perUnit: ` About 6,000\xA0ft² per home.`,
      title: `This lot allows up to 12,000\xA0ft² across 2 attached homes.`,
      addBody: `9,360\xA0ft² to extend the home and add a second home on a shared wall.`,
      rebuildBody: `Rebuild as 2 single-family homes sharing a wall, or a townhome pair, about 6,000\xA0ft² each.`,
      byRight: `Two single-family homes on a shared wall, additions within limits`,
      densityA: `2 homes`,
      densityWhy: `R-2 allows two single-family homes that share a wall, or a two-home townhome pair, on lots of 20,000\xA0ft² or more. At 24,000\xA0ft² this lot qualifies. Each home needs its own entrance and utility meters.`,
    },
    Duplex: {
      label: `Duplex`,
      zonePill: `Zone R-2`,
      units: `2 units`,
      homes: `2 units in one building`,
      perUnit: ` About 6,000\xA0ft² per unit.`,
      title: `This lot allows up to 12,000\xA0ft² across 2 units.`,
      addBody: `9,360\xA0ft² to convert and extend the house into a 2-unit duplex.`,
      rebuildBody: `Rebuild as a duplex: one building, 2 units of about 6,000\xA0ft² each.`,
      byRight: `Duplex (2 units in one building), additions within limits`,
      densityA: `2 units`,
      densityWhy: `R-2 allows a duplex, two units in one building, on lots of 20,000\xA0ft² or more. At 24,000\xA0ft² this lot qualifies. Both units share one footprint under the 4,800\xA0ft² coverage limit.`,
    },
    Townhome: {
      label: `Townhome`,
      zonePill: `Zone RM-8`,
      units: `2 to 8 units`,
      homes: `2 to 8 townhomes`,
      perUnit: ` Up to 8 units at about 1,500\xA0ft² each.`,
      title: `This lot allows up to 12,000\xA0ft² across 2 to 8 townhomes.`,
      addBody: `Townhomes need a new building. The existing house would be replaced.`,
      rebuildBody: `Rebuild as a row of 2 to 8 townhomes, about 1,500\xA0ft² each at 8 units.`,
      byRight: `Townhome rows of 2 to 8 units, with site plan review`,
      densityA: `8 units`,
      densityWhy: `RM-8 allows up to 14.5 units per acre in townhome rows of 2 to 8 units. 0.55 ac × 14.5 = 7.99, rounded to 8. Each unit needs 2 parking spaces.`,
    },
  };
function nn(e, t, n, r) {
  return { x: t + r[0] * e, y: n + r[1] * e, w: r[2] * e, h: r[3] * e };
}
var rn = { x: 0, y: 0, w: 0, h: 0 };
function an(e, t, n, r) {
  return { hasEx: e.exist, hasNu: !!e.neu, ex: nn(t, n, r, Ge), nu: e.neu ? nn(t, n, r, e.neu) : rn };
}
var on = (e, t) => Math.min(100, (e / t) * 100) + `%`;
function sn(e, t) {
  let n = String(e || ``)
      .toLowerCase()
      .trim(),
    r = String(t || ``).trim(),
    i = /^does not apply/i.test(r),
    a = cn(e, t),
    o = (e, t) => ({ rule: e, blocks: t.filter((e) => e && e[1]) }),
    s = `Measure from the lot line on a survey, not from a fence or the existing house. Eaves, gutters and chimneys can usually reach a short way into the setback; walls, decks over 30 in and covered porches stay behind the line.`;
  if (/^front( yard)?( setback)?$/.test(n))
    return o(`The home must sit at least ` + r + ` back from the front lot line.`, [
      [`What to know`, `This line sets where the front of the house can begin. ` + s],
    ]);
  if (/^(interior side|side|each side|interior sides?)( yards?)?( setbacks?)?$|^side setback/.test(n))
    return o(`Walls must stay at least ` + r + ` from each interior side lot line, the sides shared with a neighbor.`, [
      [`What to know`, `Some zones ask for more side yard on taller walls. ` + s],
    ]);
  if (/^street side( setback)?$/.test(n))
    return i
      ? o(`Does not apply: no side of this lot faces a street.`, [
          [`What to know`, `A street side setback applies only when a side lot line runs along a street, as on a corner lot.`],
        ])
      : o(`On the side that faces a street, walls must stay at least ` + r.replace(/^Same line as the corner side, /, ``) + ` from the lot line.`, [
          [`What to know`, `A street side is usually deeper than an interior side, to keep sight lines open along the street. ` + s],
        ]);
  if (/^corner side( setback)?$/.test(n))
    return i
      ? o(`Does not apply: this is not a corner lot.`, [[`What to know`, `A corner side setback applies only on a corner lot, along the second street.`]])
      : o(`Along the second street of this corner lot, walls must stay at least ` + r + ` from the lot line.`, [
          [`What to know`, `Corner lots have two street faces. The address street is the front; the other is the corner side. ` + s],
        ]);
  if (/^rear( yard)?( setback)?$/.test(n))
    return o(
      /^none/i.test(r) ? `This lot has no rear lot line, so no rear setback applies.` : `The home must stay at least ` + r + ` from the rear lot line.`,
      [[`What to know`, `Detached accessory buildings, such as a shed or an ADU, often follow a smaller rear setback than the house. ` + s]],
    );
  if (/^second front/.test(n))
    return o(`The second street line is treated as a front: at least ` + r + `.`, [
      [`What to know`, `Through lots face a street on both ends, so both lines get a front setback. ` + s],
    ]);
  if (/^end units$/.test(n))
    return o(`The end walls of the row must stay at least ` + r + ` from the side lot lines.`, [
      [`What to know`, `Shared walls between units sit on the lot line; only the two ends of the row need a side yard.`],
    ]);
  if (/(attached|detached) garage, (front|side|rear)$|distance from|^pool distance|^shed distance/.test(n))
    return o(e + `: ` + r + `.`, [
      [`What to know`, `Measure from the lot line to the nearest wall of the structure. Accessory buildings often get smaller setbacks than the house.`],
    ]);
  if (/^fence/.test(n))
    return o(e + `: ` + r + `.`, [
      [`What to know`, `Fence height is measured from the ground on the higher side. Corner lots can have a lower limit near the intersection.`],
    ]);
  if (/\badu\b|^jadu$|junior adu|accessory dwelling|^lot split|^second home$/.test(n) && !/(size|height|setback|parking|distance|count)/.test(n)) {
    let t = /^yes|allowed|permitted|by right/i.test(r),
      n = /^no\b|not allowed/i.test(r);
    return o(e + `: ` + r + `.`, [
      [`The answer`, t ? `Yes, if the conditions below are met.` : n ? `No, under the current zoning.` : `It depends on the conditions below.`],
      [`Conditions`, `Size, height, setbacks, parking and owner occupancy can all apply. State law may open other paths with their own conditions.`],
      [`Watch out for`, `Confirm the path and the conditions with the city before you design or apply.`],
    ]);
  }
  return /exempt|as floor area|counts toward|garage spaces count|^half story|^basement$|^finished basement$|^attic$|^finished attic$|^basement as a story$/.test(
    n,
  )
    ? o(e + `: ` + r + `.`, [
        [
          `What qualifies`,
          `Only space that meets the code’s test qualifies: for basements usually how far the floor above sits over grade, for garages the area that serves required parking.`,
        ],
        [`What to know`, `An exemption lowers the counted area; it does not raise the max or let the space break setbacks or height limits.`],
      ])
    : /historic|fire|hillside|wetland|deed restriction|easement|overlay|hoa\b|specific plan/.test(n)
      ? o(e + `: ` + r + `.`, [
          [`What it adds`, `Rules on top of the base zone, such as design review, construction standards or limits on where you can build.`],
          [
            `Not confirmed yet`,
            /confirm|unknown|none found/i.test(r) ? `This item is not confirmed in the records. Check it with the city before you rely on it.` : ``,
          ],
        ])
      : /count(s)? toward density/.test(n)
        ? o(e + `: ` + r + `.`, [
            [
              `What to know`,
              /^no/i.test(r)
                ? `An ADU does not use up any of the homes allowed on this lot.`
                : `Each ADU counts as one of the homes allowed on this lot, so it can use up the density.`,
            ],
          ])
        : /^(required (per|for)|guest parking|each added bedroom|adu parking|parking$|off-street parking|attached garage$|detached garage$)/.test(n)
          ? o(e + `: ` + r + `.`, [
              [
                `What to know`,
                `Required spaces are separate from the floor area allowance and must show as usable parking on the plans. Converting a garage can remove required spaces.`,
              ],
            ])
          : /highway setback|prevailing front|other projections|front porch|adu setbacks|access strip|second-floor deck|sheds and pools|corner visibility|shared walls|rules measured on|area basis|rounding rule/.test(
                n,
              )
            ? o(e + `: ` + r + `.`, [
                [
                  `What to know`,
                  `This rule sets how a distance or an area is measured. Measure on a survey from the lot line, and check which parts of the building it covers.`,
                ],
              ])
            : /kitchen allowed|owner occupancy|subdivision required|^adus$|^single-family home$|^townhome$|^lot conforming$/.test(n)
              ? o(e + `: ` + r + `.`, [
                  [
                    `The answer`,
                    /^(yes|allowed|permitted|by right|conforming)/i.test(r)
                      ? `Yes, if the conditions below are met.`
                      : /^no\b|not allowed|nonconforming/i.test(r)
                        ? `No, under the current zoning.`
                        : `It depends on the conditions below.`,
                  ],
                  [`Conditions`, `Setbacks, size, height and permit steps still apply to any project.`],
                  [`Watch out for`, `Confirm with the city before you design or apply.`],
                ])
              : /slope|level pad|built over the slope|uphill lots|septic|sewer|landscape plan|required trees|frontage road|height district/.test(n)
                ? o(e + `: ` + r + `.`, [
                    [`What it adds`, `A site condition or extra rule on top of the base zone. It can change where and how you build.`],
                    [
                      `Not confirmed yet`,
                      /confirm|unknown|none found|estimate/i.test(r) ? `This item is not confirmed in the records. Check it before you rely on it.` : ``,
                    ],
                  ])
                : /floor area|^far\b|roof form|height exceptions|adu height|adu size|detached adu height|garage, max|accessory building height|total accessory building area|density|max units|homes on this lot|homes per building|min lot area per home|net developable|min open space|min landscaped|max driveway width|coverage counts|count toward coverage|minimum home size|^max height/.test(
                      n,
                    )
                  ? o(e + `: ` + r + `.`, [
                      [`What it means for you`, `This limit caps how big the project can get. The lowest of the limits that apply sets the max.`],
                      [
                        `What counts / what doesn’t`,
                        `The code defines what counts toward the limit. Enclosed space usually counts; open porches, unfinished attics and qualifying basements often do not.`,
                      ],
                      [`Watch out for`, `Meeting this limit does not waive the others. Check it against setbacks, height and coverage together.`],
                    ])
                  : a
                    ? o(a.means.split(`. `)[0].replace(/\.$/, ``) + `.`, [
                        [`What it means for you`, a.means],
                        [`What counts / what doesn’t`, a.counts],
                        [`Watch out for`, a.watch],
                      ])
                    : null;
}
function cn(e, t) {
  let n = String(e || ``).toLowerCase(),
    r = String(t || ``),
    i = (e, t, n) => ({ means: e, counts: t, watch: n });
  return /^front( yard)?( setback)?$/.test(n)
    ? i(
        `The main face of the home, including most walls and enclosed rooms, must sit at least ` +
          r +
          ` back from the front lot line. This line sets where the front façade can begin.`,
        `Enclosed parts of the home, attached garages and covered porches stay behind the line. Minor elements like steps or low stoops may project a few feet into the front yard.`,
        `On some blocks the prevailing setback of the neighbors is deeper than the minimum, and it applies instead.`,
      )
    : /^(each )?sides?( yards?)?( setbacks?)?$|^side setback/.test(n)
      ? i(
          `Walls must stay at least ` + r + ` from each side lot line. The gap keeps light, air and access between neighbors.`,
          `Walls, bay windows that reach the ground and attached garages count. Eaves, gutters and chimneys may project a short distance.`,
          `Some zones ask for more on the street side of a corner lot or for taller walls.`,
        )
      : /^rear( yard)?( setback)?$/.test(n)
        ? i(
            `The home must stay at least ` + r + ` from the rear lot line, which sets how deep the back of the house can reach.`,
            `The main house counts. Detached accessory buildings, such as a shed or an ADU, often follow smaller rear setbacks.`,
            `Raised decks and covered porches may count as part of the house.`,
          )
        : /^(min(imum)? )?setbacks?$/.test(n)
          ? i(
              `Buildings must stay at least ` + r + ` from the lot lines this rule names.`,
              `Walls and roofed parts of the home count. Minor projections such as eaves may reach a little into the setback.`,
              `Setbacks can change with the height of the wall or with a corner lot.`,
            )
          : /^max(imum)? lot coverage$|^lot coverage$/.test(n)
            ? i(
                `Roofed buildings can cover at most ` + r + ` of the lot. It caps the footprint of everything with a roof.`,
                `The house, garage, ADU, sheds and covered porches count. Patios, pools, uncovered decks and driveways usually do not.`,
                `Some codes also count paving or pools. Check before you plan a large patio or a second driveway.`,
              )
            : /^max(imum)? height$|^height$/.test(n)
              ? i(
                  `The home can rise up to ` + r + `, measured from the ground around it.`,
                  `Height is usually measured to the midpoint of a pitched roof, or to the top of a flat roof. Chimneys and antennas may go higher.`,
                  `On a sloped lot the measuring point changes, and a flat roof can lower the limit.`,
                )
              : /^max(imum)? stories$/.test(n)
                ? i(
                    `The home can have up to ` + r + `.`,
                    `A half story is a top floor tucked under a sloped roof. A basement that sits mostly below ground usually does not count as a story.`,
                    `The story limit and the height limit both apply. The lower one wins.`,
                  )
                : /^(max(imum)? )?(far|floor area ratio)( \(code\))?$/.test(n) && /\d/.test(r)
                  ? i(
                      `Total floor area can reach ` + r + ` times the lot area.`,
                      `Every enclosed floor counts, usually garages too. Open porches and unfinished attics often do not.`,
                      `Cities count basements and garages differently, so confirm what yours includes.`,
                    )
                  : /^max(imum)? floor area$/.test(n)
                    ? i(
                        `The home can reach ` + r + ` of floor area across all its stories.`,
                        `Every enclosed floor counts, usually garages too. Open porches and unfinished attics often do not.`,
                        `Cities count basements and garages differently, so confirm what yours includes.`,
                      )
                    : /^min(imum)? lot (area|size|width)$/.test(n)
                      ? i(
                          `The zone expects lots of at least ` + r + `.`,
                          `It applies to new lots and lot splits. A lot that is already smaller can usually keep its home.`,
                          `Splitting a lot or adding homes may need each new lot to meet the minimum.`,
                        )
                      : /^(attached adu|detached adu|max adu size|adus allowed per lot)$/.test(n)
                        ? i(
                            `This rule shapes an accessory dwelling unit on the lot: ` + r + `.`,
                            `An ADU is a second, smaller home on the same lot, attached or detached. Its floor area usually counts toward lot coverage.`,
                            `ADUs often have their own size, height and setback rules, and some need the owner to live on site.`,
                          )
                        : /^parking$|^required parking$/.test(n)
                          ? i(
                              `The lot needs ` + r + `.`,
                              `Garage and driveway spaces usually count when they meet the size rule. Street parking does not.`,
                              `Adding bedrooms or an ADU can raise the number of spaces you need.`,
                            )
                          : /^flood zone$/.test(n)
                            ? i(
                                `The lot sits in flood zone ` + r + `.`,
                                `Zone X is outside the 100-year floodplain. Zones A and V are inside it.`,
                                `In zones A and V, new floors must sit above the flood level and lenders require flood insurance.`,
                              )
                            : /^(homes allowed|units allowed|max density)$/.test(n)
                              ? i(
                                  `The lot can hold ` + r + `.`,
                                  `Each separate home counts as a unit. Some codes leave an ADU out of the count.`,
                                  `Rounding usually goes down, so a lot just short of the next unit gets the smaller count.`,
                                )
                              : null;
}
var ln = {},
  un = {};
function dn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) ((t ^= e.charCodeAt(n)), (t = Math.imul(t, 16777619)));
  return t >>> 0;
}
function fn(e) {
  let t = e || 1;
  return () => {
    ((t |= 0), (t = (t + 1831565813) | 0));
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  };
}
var pn = (e) => (e >= 1e6 ? `$` + (e / 1e6).toFixed(2).replace(/0$/, ``) + `m` : `$` + Math.round(e / 1e3) + `k`),
  mn = (e) => `$` + Math.round(e).toLocaleString(`en-US`),
  hn = { Ln: `Lane`, St: `Street`, Rd: `Road`, Dr: `Drive`, Ave: `Avenue`, Ct: `Court`, Ter: `Terrace`, Blvd: `Boulevard`, Pl: `Place` },
  gn = [`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`];
function _n(e, t) {
  if (ln[e]) return ln[e];
  let n = fn(dn(t.side.addr)),
    r = (e) => e[Math.floor(n() * e.length)],
    i = t.side.addr,
    a = i.split(`,`)[0].trim(),
    o = (i.match(/,\s*([A-Z]{2})\s+\d{5}/) || [])[1] || `NJ`,
    s = (e) => {
      let n = t.side.stats.find((t) => t.l === e);
      return n ? n.v : null;
    },
    c = (e) => +String(e || ``).replace(/[^0-9.]/g, ``) || 0,
    l = c(s(`ft² Home`) || s(`ft² Total`)) || 1800,
    u = parseFloat(s(`/ac Lot`)) || null,
    d = c(s(`Homes`) || s(`Units`)),
    f = c(s(`Built`)) || 1980,
    p = { NJ: [285, 350], CA: [1150, 1350], TX: [170, 215] }[o] || [300, 380],
    m = p[0] + n() * (p[1] - p[0]),
    h = Math.round((l * m) / 1e4) * 1e4,
    g = Math.round((h * 0.93) / 1e4) * 1e4,
    _ = Math.round((h * 1.07) / 1e4) * 1e4,
    v = n() < 0.72,
    y = Math.round((h * (1 + n() * 0.05)) / 5e3) * 5e3,
    b = new Date(2026, 5 + Math.floor(n() * 5), 1 + Math.floor(n() * 27)),
    x = Math.round((new Date(2026, 10, 27) - b) / 864e5),
    S = Math.min(2023, Math.max(f + 2, 1988 + Math.floor(n() * 30))),
    C = Math.round((h * (0.42 + n() * 0.25)) / 5e3) * 5e3,
    w = Math.max(f + 1, S - 6 - Math.floor(n() * 10)),
    T = (kt !== void 0 && kt[e]) || null,
    E = (T && T[2]) || ``,
    D = /Townhome/.test(E)
      ? `townhome`
      : /2 unit/.test(E)
        ? `twin home`
        : /Duplex/.test(E)
          ? `duplex`
          : /Triplex/.test(E)
            ? `triplex`
            : /Fourplex/.test(E)
              ? `fourplex`
              : /Two-family/.test(E)
                ? `two-family home`
                : T && T[1] === `Multifamily residential`
                  ? `multifamily building`
                  : `home`,
    O = a.replace(/^\d+\s*/, ``).replace(/\b(Ln|St|Rd|Dr|Ave|Ct|Ter|Blvd|Pl)\b/, (e) => hn[e]),
    k = [
      `mature trees and a deep backyard`,
      `an updated kitchen and a two-car garage`,
      `original details and a wide front porch`,
      `a finished basement and a fenced yard`,
      `a sunny lot and room to expand`,
    ],
    A = u ? `a ` + u.toFixed(2) + `-acre lot` : `its own lot`,
    j;
  if (d > 1) {
    let e = (s(`Bed / bath`) || `2 / 1`).split(`/`).map((e) => e.trim());
    j = `This ${d}-unit ${D} on ${O} has ${e[0]} bedrooms and ${e[1]} bath in each unit and sits on ${A} with ${r(k)}.`;
  } else j = `Tucked away on ${O}, this ${s(`Bed`) || `3`}-bedroom, ${s(`Bath`) || `2`}-bathroom ${D} sits on ${A} with ${r(k)}.`;
  j += ` Built in ${f}, it is close to schools, parks and the ${t.side.city.replace(/^Unincorporated /, ``)} town center.`;
  let M = {
      NJ: [`Shore Line Realty`, `Ocean Bay Homes`, `Pine Barrens Realty Group`],
      CA: [`Canyon Crest Realty`, `Westside Estates`],
      TX: [`Lone Star Land & Home`, `Marlow Country Realty`],
    }[o] || [`Breezy Realty`],
    N = { NJ: `GSMLS`, CA: `CRMLS`, TX: `HAR` }[o] || `MLS`,
    P =
      { tuxedo: `Brian Smith` }[e] ||
      r([
        `Dana Whitfield`,
        `Robert Chen`,
        `Maria Alvarez`,
        `Kevin Patel`,
        `Laura Bennett`,
        `James O’Neill`,
        `Sofia Rossi`,
        `Michael Grant`,
        `Hannah Kim`,
        `Victor Okoye`,
      ]),
    ee = d > 1 && n() < 0.6 ? `Investor-owned` : `Owner-occupant`,
    te = { sfaTown: 1, sfaTwin: 1, sfaUnk: 1, harbor: 1 }[e] ? 95 + Math.round(n() * 46) * 5 : 0,
    ne = t.side.stats.map((e) => (e.l === `Built` && te ? { v: `$` + te, l: `/mo HOA` } : e)),
    re = f < 1930 ? `Victorian` : f < 1950 ? `Colonial` : f < 1975 ? `Ranch` : f < 1995 ? `Split level` : `Contemporary`,
    ie = D === `home` ? `Single family` : D.charAt(0).toUpperCase() + D.slice(1),
    ae = r([`Garage`, `Basement`, `Fireplace`, `Pool`, `Deck`]),
    F = (e) => gn[e.getMonth()] + ` ` + e.getDate(),
    I = (t.hero && t.hero.band) || ``,
    oe = /high/.test(I) ? `High` : /moderate/.test(I) ? `Medium` : /low/.test(I) ? `Low` : /maximum/.test(I) ? `None` : `Not scored`,
    se = /maximum/.test(I) ? `Max reached` : t.ring && t.ring.pct !== `` && t.ring.pct != null && I ? t.ring.pct + `%` : `Not scored`,
    L = v ? y / l : C / l,
    ce = v ? y : C,
    le = (t.side.record || []).find((e) => e.k === `Lot size`),
    R = le && String(le.v).match(/([\d,]+)\s*ft²/),
    z = R ? +R[1].replace(/,/g, ``) : u ? Math.round(u * 43560) : 0,
    B =
      d > 1
        ? [
            { bed: !0, v: String(d), u: d > 1 ? ` units` : ` unit` },
            { v: l.toLocaleString(`en-US`), u: ` ft²` },
          ]
        : [
            { bed: !0, v: s(`Bed`) || ``, u: `` },
            { bath: !0, v: s(`Bath`) || ``, u: `` },
            { v: l.toLocaleString(`en-US`), u: ` ft²` },
          ];
  return (
    z && B.push({ v: z.toLocaleString(`en-US`), u: ` ft² lot` }),
    (ln[e] = {
      street: a,
      addr2: a + `, ` + t.side.city,
      stats: ne,
      photos: 3 + Math.floor(n() * 6),
      status: v ? `Active` : `Off market`,
      statusCls: v ? `` : ` off`,
      est: `~` + pn(h),
      range: pn(g) + ` – ` + pn(_) + ` ·`,
      sales: String(4 + Math.floor(n() * 6)),
      max: se,
      maxC: se === `Not scored` ? `#8a817d` : `#93594B`,
      profit: oe,
      profitC: oe === `Not scored` ? `#8a817d` : `#2f6b4f`,
      owner: P,
      initials: P.split(` `)
        .map((e) => e[0])
        .join(``)
        .slice(0, 2),
      ownerSub: ee + ` · since ` + S,
      phone: `(555) 0` + (10 + Math.floor(n() * 89)) + `-` + (1e3 + Math.floor(n() * 8999)),
      email: P.toLowerCase().replace(/[^a-z]+/g, `.`) + `@mail.com`,
      mailing: a + `, ` + t.side.city,
      descTitle: v ? `Listing description` : `Last listing`,
      desc: j,
      agentLine: `Listed by: ` + r([`Alana Brooks`, `Marcus Reyes`, `Priya Shah`, `Tom Okafor`, `Jenna Wu`, `Daniel Ortiz`]),
      brokerage: r(M),
      source: N,
      histTitle: v ? `Listing history` : `Last sale`,
      h1k: v ? `Listed for` : `Sold for`,
      h1v: mn(ce),
      ppsfTxt: mn(L),
      hasAc: !!u,
      ppac: u ? pn(ce / u) : ``,
      h2k: v ? `Listed on` : `Sold in`,
      h2v: v ? F(b) : String(S),
      h3k: v ? `DOM` : `Owned`,
      h3v: v ? String(x) : 2026 - S + ` yrs`,
      features: [ie, re, ae],
      events: (v ? [{ d: F(b) + `, 2026`, t: `Listed`, p: mn(y) }] : []).concat([
        { d: String(S), t: `Sold`, p: mn(C) },
        { d: String(w), t: `Sold`, p: mn(Math.round((C * (0.55 + n() * 0.2)) / 5e3) * 5e3) },
      ]),
      mini: B,
    })
  );
}
function vn(e, t) {
  if (un[e]) return un[e];
  let n = fn(dn(`map|` + t)),
    r = t.split(`,`)[0].trim(),
    i = parseInt(r, 10) || 101,
    a = r.replace(/^\d+\s*/, ``).toUpperCase(),
    o = [`N BENTON WAY`, `OAK KNOLL DR`, `MILL POND RD`, `CEDAR RUN`, `HILLCREST AVE`, `BAYVIEW TER`][Math.floor(n() * 6)],
    s = 2400,
    c = 1500,
    l = [`#f0dcd6`, `#e9cbc4`, `#d9e2e8`, `#cbd7df`, `#f4efe9`, `#ede3dd`, `#e4d3d6`],
    u = `font-family="Helvetica Neue,Arial,sans-serif"`,
    d = ``,
    f = ``,
    p = ``,
    m = ``,
    h = (e, t, n, r) => `<text x="${e.toFixed(0)}" y="${t.toFixed(0)}" ${u} ${r}>${n}</text>`,
    g = [-760, 640, 1900, -2e3];
  for (let e = -3; e <= 3; e++)
    m += `<rect x="-3000" y="${e * 372 - 36}" width="6000" height="72" fill="#f8f4f1"/><line x1="-3000" x2="3000" y1="${e * 372 - 36}" y2="${e * 372 - 36}" stroke="#e4d9d4" stroke-width="2"/><line x1="-3000" x2="3000" y1="${e * 372 + 36}" y2="${e * 372 + 36}" stroke="#e4d9d4" stroke-width="2"/>`;
  g.forEach((e) => {
    m += `<rect x="${e - 36}" y="-3000" width="72" height="6000" fill="#f8f4f1"/><line x1="${e - 36}" x2="${e - 36}" y1="-3000" y2="3000" stroke="#e4d9d4" stroke-width="2"/><line x1="${e + 36}" x2="${e + 36}" y1="-3000" y2="3000" stroke="#e4d9d4" stroke-width="2"/>`;
  });
  let _ = [
      [-2e3, -760],
      [-760, 640],
      [640, 1900],
    ],
    v = ``;
  for (let e = -3; e <= 2; e++)
    for (let t of [0, 1]) {
      let r = e * 372 + 36 + t * 150,
        a = r + 150,
        o = t === 0 ? r : a;
      for (let [s, c] of _) {
        let m = s + 36 + 4,
          h = (e === -1 && t === 1) || (e === 0 && t === 0);
        for (; m < c - 36 - 40;) {
          let g = 70 + n() * 48;
          m + g > c - 36 - 4 && (g = c - 36 - 4 - m);
          let _ = e === -1 && t === 1 && s === -760 && m <= 0 && m + g > 0,
            y = _ ? `#e2b2a7` : l[Math.floor(n() * l.length)];
          ((d += `<rect x="${m.toFixed(1)}" y="${r}" width="${g.toFixed(1)}" height="150" fill="${y}" stroke="#d2c4bf" stroke-width="1.2"/>`),
            _ && (v = `<rect x="${m.toFixed(1)}" y="${r}" width="${g.toFixed(1)}" height="150" fill="none" stroke="#5c4741" stroke-width="4"/>`));
          let b = 18 + n() * 14,
            x = 7 + n() * 6,
            S = 26 + n() * 34,
            C = g - 2 * x,
            w = 150 - b - S,
            T = o === a ? a - b - w : r + b,
            E = m + x;
          if (
            ((f += `<rect x="${E.toFixed(1)}" y="${T.toFixed(1)}" width="${C.toFixed(1)}" height="${w.toFixed(1)}" fill="${_ ? `#fdfcfc` : `#d8ccce`}" stroke="${_ ? `#5c4741` : `#bfb1b3`}" stroke-width="${_ ? 2 : 1}"/>`),
            n() < 0.4)
          ) {
            let e = C * (0.3 + n() * 0.25),
              t = w * (0.25 + n() * 0.2);
            f += `<rect x="${(E + (n() < 0.5 ? -4 : C - e + 4)).toFixed(1)}" y="${(o === a ? T - t + 6 : T + w - 6).toFixed(1)}" width="${e.toFixed(1)}" height="${t.toFixed(1)}" fill="${_ ? `#fdfcfc` : `#d8ccce`}" stroke="${_ ? `#5c4741` : `#bfb1b3`}" stroke-width="1"/>`;
          }
          if (n() < 0.14 && !_) {
            let e = o === a ? r + 8 : a - 34;
            f += `<rect x="${(m + g * 0.3).toFixed(1)}" y="${e}" width="${(g * 0.4).toFixed(1)}" height="24" rx="10" fill="#b8d0d9"/>`;
          }
          let D = E + C / 2,
            O = T + w / 2 + 6,
            k;
          if (h) {
            let e = Math.round((m + g / 2) / 95) * 4;
            ((k = t === 1 ? i + e : i + e + 1), k < 1 && (k = Math.abs(k) + 3));
          } else k = 1e3 + Math.floor(n() * 1400);
          (_ && (k = i),
            (p += `<text x="${D.toFixed(0)}" y="${O.toFixed(0)}" ${u} font-size="${_ ? 22 : 18}" font-weight="${_ ? 700 : 400}" fill="${_ ? `#3a2b27` : `#8d8381`}" text-anchor="middle" transform="rotate(24 ${D.toFixed(0)} ${O.toFixed(0)})">${k}</text>`),
            (m += g));
        }
      }
    }
  let y =
    h(-420, 9, a, `font-size="24" letter-spacing="5" fill="#9a8f8b" text-anchor="middle"`) +
    h(1260, 9, a, `font-size="24" letter-spacing="5" fill="#9a8f8b" text-anchor="middle"`);
  ((y += `<text ${u} font-size="24" letter-spacing="5" fill="#9a8f8b" text-anchor="middle" transform="translate(-751 300) rotate(-90)">${o}</text>`),
    (y += h(-200, -363, [`LINDEN AVE`, `PARK PL`, `GROVE ST`][Math.floor(n() * 3)], `font-size="24" letter-spacing="5" fill="#9a8f8b" text-anchor="middle"`)));
  let b = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${c}" preserveAspectRatio="xMidYMid slice"><rect width="${s}" height="${c}" fill="#efe8e3"/><g transform="translate(1488 690) rotate(-24)">${m}${d}${f}${v}${y}${p}</g></svg>`;
  return (un[e] = `data:image/svg+xml;charset=utf-8,` + encodeURIComponent(b));
}
var yn = class extends j {
  state = {
    scn: 0,
    scnOpen: !1,
    v: `G`,
    gOpt: null,
    gView: `plan`,
    gRoof: `pitched`,
    bOpt: 0,
    bOpen: { 0: !0 },
    bActive: `b-answer`,
    cOpt: 0,
    cView: `plan`,
    cRoof: `pitched`,
    cHl: null,
  };
  componentDidMount() {
    ((this._esc = (e) => {
      if (e.key === `Escape` && this.state.dtOpen) {
        this.setState({ dtOpen: !1 });
        return;
      }
      if (e.key === `Escape` && this.state.srcOpen) {
        this._closeSrc();
        return;
      }
      if (e.key === `Escape` && this.state.gloss) {
        this.setState({ gloss: !1 });
        return;
      }
      if (e.key === `Escape` && this.state.code) {
        this._closeCode();
        return;
      }
      e.key === `Escape` && this.state.mInfo && this.setState({ mInfo: null });
    }),
      window.addEventListener(`keydown`, this._esc));
    try {
      let e = localStorage.getItem(`ubr-v2-mob`);
      (e === `1` || e === `0`) && this.setState({ mob: e === `1` });
    } catch {}
    try {
      let e = JSON.parse(localStorage.getItem(`ubr-v2-data`) || `null`);
      e && this.setState({ dt: Le(e) });
    } catch {}
    try {
      let e = JSON.parse(localStorage.getItem(`ubr-v2-shell`) || `null`);
      e && this.setState({ side: !!e.side && window.innerWidth >= 900, pState: e.pState || `open`, rState: e.rState || `open`, scnHide: !!e.scnHide });
    } catch {}
    ((this._key = (e) => {
      let t = e.target && e.target.tagName;
      if (e.key === `Escape` && this.state.dOutline) {
        this.setState({ dOutline: !1 });
        return;
      }
      if (!(t && /input|textarea|select/i.test(t)) && e.key === `Escape` && this.state.scnOpen) {
        this.setState({ scnOpen: !1 });
        return;
      }
    }),
      (this._scroll = () => {
        if (this.state.v !== `B` && this.state.v !== `D` && this.state.v !== `E` && this.state.v !== `F` && this.state.v !== `G`) return;
        let e = ht[0][0];
        for (let [t] of ht) {
          let n = document.getElementById(t);
          n && n.getBoundingClientRect().top < window.innerHeight * 0.35 && (e = t);
        }
        e !== this.state.bActive && this.setState({ bActive: e });
      }),
      (this._resize = () => {
        let e = window.innerWidth >= 900,
          t = document.getElementById(`b-options`),
          n = !t || t.clientWidth >= 700,
          r = window.innerWidth < 640;
        (e !== this.state.wide || n !== this.state.optWide || r !== this.state.narrow) && this.setState({ wide: e, optWide: n, narrow: r });
      }),
      (this._ro = typeof ResizeObserver < `u` ? new ResizeObserver(() => this._resize()) : null),
      (this._observe = () => {
        let e = document.getElementById(`b-options`);
        this._ro && e && e !== this._obsEl && (this._obsEl && this._ro.unobserve(this._obsEl), this._ro.observe(e), (this._obsEl = e), this._resize());
      }),
      this._resize(),
      window.addEventListener(`resize`, this._resize),
      window.addEventListener(`keydown`, this._key),
      window.addEventListener(`scroll`, this._scroll, { passive: !0 }));
  }
  componentDidUpdate(e) {
    if ((this._observe && this._observe(), this.state.dtOpen)) {
      let e = {};
      ke.forEach((t) => {
        e[t] = !!Pe(t);
      });
      let t = JSON.stringify(e);
      t !== this._dtHereJ && ((this._dtHereJ = t), this.setState({ dtHere: e }));
    } else this._dtHereJ = null;
    this._dObserve();
    {
      let e = document.querySelector(`.mob-root`);
      e && e.style.setProperty(`--mob-headh`, this._mobBase() + `px`);
    }
    if (this.state.mTab !== this._mTabSeen) {
      this._mTabSeen = this.state.mTab;
      let e = document.querySelector(`.mob-tab.on`),
        t = e && e.parentElement;
      if (t) {
        let n = e.offsetLeft - 12,
          r = e.offsetLeft + e.offsetWidth - t.clientWidth + 12;
        t.scrollLeft > n ? t.scrollTo({ left: n, behavior: `smooth` }) : t.scrollLeft < r && t.scrollTo({ left: r, behavior: `smooth` });
      }
    }
  }
  _dObserve() {
    let e = document.querySelector(`.dopt-card`);
    if (e === this._dCardEl || (this._dro && this._dro.disconnect(), (this._dCardEl = e), !e || typeof ResizeObserver > `u`)) return;
    let t = () => {
      let t = e.querySelector(`.dopt-side`),
        n = e.getBoundingClientRect(),
        r = t ? t.getBoundingClientRect() : null,
        i = !!r && r.left > n.left + 40,
        a = { w: Math.round(n.width), h: Math.round(n.height), row: i, side: r ? Math.round(n.right - r.left) : 0 },
        o = this.state.dBox || {};
      (o.w !== a.w || o.h !== a.h || o.row !== a.row || o.side !== a.side) && this.setState({ dBox: a });
    };
    ((this._dro = new ResizeObserver(t)), this._dro.observe(e), t());
  }
  componentWillUnmount() {
    (this._dro && this._dro.disconnect(),
      this._ro && this._ro.disconnect(),
      window.removeEventListener(`resize`, this._resize),
      window.removeEventListener(`keydown`, this._key),
      window.removeEventListener(`keydown`, this._esc),
      window.removeEventListener(`scroll`, this._scroll));
  }
  setV(e) {
    this.setState({ v: e });
    try {
      localStorage.setItem(`ubr-version`, e);
    } catch {}
    window.scrollTo(0, 0);
  }
  _mobBase() {
    let e = document.querySelector(`.mob-head`);
    if (!e) return 0;
    let t = e.querySelector(`.mob-tabs-in`);
    return e.offsetHeight - (t ? t.offsetHeight : 0);
  }
  _mobOff() {
    let e = document.querySelector(`.mob-tabs-flow`);
    return this._mobBase() + (e ? e.offsetHeight - 6 : 0);
  }
  mobVals(e) {
    let t = this.state,
      n = typeof window < `u` && window.innerWidth < 640,
      r = t.mob == null ? n : !!t.mob;
    try {
      (document.body.classList.toggle(`mob-on`, r), document.body.classList.toggle(`mob-full`, r && n));
    } catch {}
    let i = () => {
      let e = !r;
      this.setState({ mob: e });
      try {
        localStorage.setItem(`ubr-v2-mob`, e ? `1` : `0`);
      } catch {}
    };
    if (!r) return { on: !1, toggle: i };
    let a = t.mOpen || {},
      o = (e, t) => {
        let n = a[e] == null ? !!t : !!a[e];
        return {
          open: n,
          exp: n ? `true` : `false`,
          rot: n ? `rotate(180deg)` : `none`,
          cls: n ? ` open` : ``,
          toggle: () => this.setState({ mOpen: { ...(this.state.mOpen || {}), [e]: !n } }),
        };
      },
      s = e.side || {},
      c = e.hero || {},
      l = e.ring || {},
      u = e.dopt || {},
      d = l.pct !== `` && l.pct != null,
      f = !!e.gShow && !!(u.views && u.views.length),
      p = (e) => (e || []).map((e) => ({ ...e, mcls: String(e.v || ``).length > 22 ? ` stk` : `` })),
      m =
        e.showLimits === !1
          ? []
          : (e.bLimits || []).map((e, t) => ({
              ...e,
              ...o(`l` + t, !1),
              why: e.why || ``,
              rows: p(e.rows),
              hasRows: !!(e.rows && e.rows.length),
              proofs: e.proofs || [],
            })),
      h = e.showUses === !1 ? [] : (e.useCards || []).map((e, t) => ({ ...e, ...o(`u` + t, !1) })),
      g = (e.sections || [])
        .map((e) => ({
          title: e.title,
          sub: e.sub || ``,
          groups: (e.groups || []).map((t, n) => ({
            title: t.title,
            sub: t.sub || ``,
            icon: t.icon || e.icon || ``,
            rows: p(t.rows),
            count: (t.rows || []).length + ((t.rows || []).length === 1 ? ` item` : ` items`),
            ...o(`g` + e.id + n, !1),
          })),
        }))
        .filter((e) => e.groups.length),
      _ = e.nbhd || {},
      v = !!t.mSum,
      y = _.show
        ? { has: !0, lead: _.lead, more: _.more || [], hasMore: !!(_.more && _.more.length), open: v }
        : { has: !!e.optIntro, lead: e.optIntro || ``, more: [], hasMore: !1, open: !1 };
    Object.assign(y, {
      exp: v ? `true` : `false`,
      btn: v ? `See less` : `See more`,
      rot: v ? `rotate(180deg)` : `none`,
      toggle: () => this.setState({ mSum: !v }),
    });
    let b = e.showCannot === !1 ? [] : e.cannot || [],
      x = [
        [`score`, `Overview`, !0],
        [`uses`, `Uses`, h.length > 0],
        [`options`, `Options`, f],
        [`summary`, `Summary`, !0],
        [`rules`, `Guidelines`, m.length > 0],
        [`zoning`, `Zoning`, g.length > 0],
        [`next`, `Next steps`, !0],
      ].filter((e) => e[2]),
      S = x.some((e) => e[0] === t.mTab) ? t.mTab : `score`,
      C = (e) => () => {
        let t = document.getElementById(`m-` + e),
          n = document.getElementById(`mob-scroll`);
        if (t && n) {
          let e = this._mobOff();
          n.scrollTo({ top: Math.max(0, t.offsetTop - e + 1), behavior: `smooth` });
        }
        this.setState({ mTab: e });
      },
      w = (e) => {
        this.state.mTip && this.setState({ mTip: !1 });
        let t = e.currentTarget,
          n = this._mobOff(),
          r = document.querySelector(`.mob-tabs-flow`),
          i = !!r && r.offsetTop + 6 - t.scrollTop <= this._mobBase();
        i !== !!this.state.mStuck && this.setState({ mStuck: i });
        let a = x[0][0];
        for (let [e] of x) {
          let r = document.getElementById(`m-` + e);
          r && r.offsetTop - n - 8 <= t.scrollTop && (a = e);
        }
        (t.scrollTop + t.clientHeight >= t.scrollHeight - 4 && (a = x[x.length - 1][0]), a !== this.state.mTab && this.setState({ mTab: a }));
      },
      T = !!t.mTip;
    return {
      on: !0,
      toggle: i,
      tip: { open: T, exp: T ? `true` : `false`, toggle: () => this.setState({ mTip: !T }), close: () => this.setState({ mTip: !1 }) },
      rootCls: n ? ` full` : ``,
      onScroll: w,
      stuck: !!t.mStuck,
      headCls: t.mStuck ? ` stuck` : ``,
      flowVis: t.mStuck ? `hidden` : `visible`,
      tabs: x.map(([e, t]) => ({ name: t, cls: e === S ? ` on` : ``, cur: e === S ? `true` : `false`, go: C(e) })),
      street: (e.lc && e.lc.street) || s.addr || ``,
      city: s.city || ``,
      addr: (e.lc && e.lc.street) || s.addr || ``,
      addr2: (s.addr || ``).replace(/^[^,]*,\s*/, ``),
      addrFull: s.addr || ``,
      photos: (e.lc && e.lc.photos) || 1,
      facts: (s.stats || []).slice(0, 4).map((e) => ({ v: e.v, l: String(e.l).replace(/^ft² /, `ft² `) })),
      headLine: (d ? l.pct + `% Underbuilt` : l.noLabel || `No score`) + (s.pill ? ` · ` + s.pill : ``),
      photo: s.photo || ``,
      photoAlt: s.photoAlt || ``,
      pill: s.pill || ``,
      prepared: s.prepared || ``,
      banner: e.banner && e.banner.show ? e.banner : { show: !1 },
      ring: {
        has: d,
        none: !d,
        op: d ? `1` : `0`,
        pct: l.pct,
        dash70: l.dash70 || `0 439.8`,
        tipTxt: l.tipTxt || l.tip || ``,
        dash: d ? l.dash : `0 326.7`,
        aria: l.aria || ``,
        tip: l.tipTxt || l.tip || ``,
        noTop: l.noTop || `–`,
        noLabel: l.noLabel || `No score`,
      },
      hero: { hasBand: !!c.hasBand, noBand: !c.hasBand, pre: c.pre, band: c.band, post: c.post, title: c.title, sub: c.sub },
      stats: (c.cols || []).map((e) => ({ num: e.num, unit: !!e.unit, title: e.title, body: e.body })),
      verified: !!e.showVerified,
      verifiedText: e.verifiedText || ``,
      terrain: e.terrain && e.terrain.show ? e.terrain : { show: !1 },
      hasDraw: f,
      d: f
        ? {
            isBars: !!u.isBars,
            isDraw: !u.isBars,
            nb: u.nb || [],
            isSat: !!u.isSat,
            satSrc: u.satSrc,
            satAlt: u.satAlt,
            satFit: u.satFit || `cover`,
            uri: u.draw ? u.draw.uri : ``,
            alt: u.drawAlt,
            labels: u.draw ? u.draw.labels : [],
            views: u.views || [],
            total: u.shownTotal,
            line: u.line,
            roofs: u.roofs || [],
            roofDiff: !!u.roofDiff,
            full: !!t.mFull,
            notFull: !t.mFull,
            fullCls: t.mFull ? ` full` : ``,
            fullLabel: t.mFull ? `Exit full screen` : `Full screen`,
            toggleFull: () => this.setState({ mFull: !this.state.mFull }),
            rows: u.rows || [],
            showBars: !!u.showBars && !u.isBars && !!(u.bars && u.bars.length),
            bars: u.bars || [],
          }
        : {},
      sum: y,
      keyfacts: e.keyfacts || [],
      hasLimits: m.length > 0,
      limits: m,
      hasUses: h.length > 0,
      uses: h,
      hasSecs: g.length > 0,
      secs: g,
      hasCannot: b.length > 0,
      cannot: b,
      next: (e.nextSteps || []).map((e, t) => ({ n: t + 1, t: typeof e == `string` ? e : e.t || `` })),
      sources: e.sources || [],
      disclaimer: e.disclaimer || ``,
    };
  }
  renderVals() {
    let e = this._vals0(),
      t = (Y[this.state.scn || 0] || [0, `wren`])[1];
    if (((e.lc = _n(t, e)), e.ring)) {
      let t = parseFloat(e.ring.pct);
      e.ring = { ...e.ring, dash70: (isFinite(t) ? ((t / 100) * 439.823).toFixed(2) : `0`) + ` 439.823` };
    }
    e.shell = this.shellVals(e, t);
    let n = this.dtVals(e);
    if (n.terrain && n.terrain.show && n.banner && n.banner.show) {
      let e = [
        { b: ``, t: n.banner.text || `` },
        {
          b: `Terrain analysis required.`,
          t: `The slope of the lot determines the maximum home size. Breezy has used highly accurate terrain data for the estimate shown.`,
        },
      ];
      ((n.banner = { ...n.banner, paras: e, hasParas: !0, noParas: !1 }), (n.terrain = { ...n.terrain, show: !1 }));
    }
    return (
      n.banner && n.banner.show && n.banner.paras && !n.banner.hasParas && (n.banner = { ...n.banner, hasParas: !0, noParas: !1 }),
      n.banner && !n.banner.hasParas && (n.banner = { ...n.banner, hasParas: !1, noParas: !0 }),
      t === `all` && Sn(n, (e) => this._donor(e)),
      (n.mob = this.mobVals(n)),
      n
    );
  }
  _donor(e) {
    let t = this.state;
    this.state = { ...t, scn: Y.findIndex((t) => t[1] === e) };
    try {
      return this.renderVals();
    } finally {
      this.state = t;
    }
  }
  dtVals(e) {
    let t = this.state,
      n = Le(t.dt),
      r = ze(e, n);
    (n.verified || ((r.showVerified = !1), (r.showVerify = !1)),
      (r.dtCount = !!n.ruleCount),
      n.overlays || (r.hasHillNote = !1),
      !n.generated && r.nbhd && r.nbhd.show && ((r.nbhd = { ...r.nbhd, show: !1 }), (r.showIntro = !!r.hasMax)));
    let i = ke.filter((e) => n[e]).length,
      a = Me.find(([, , e]) => ke.every((t) => e[t] === n[t])),
      o = (e) => {
        this.setState({ dt: e });
        try {
          localStorage.setItem(`ubr-v2-data`, JSON.stringify(e));
        } catch {}
      },
      s = !!t.dtOpen;
    return (
      (r.dataM = {
        open: s,
        hidden: s ? `false` : `true`,
        vis: s ? `visible` : `hidden`,
        op: +!!s,
        tf: s ? `translateX(0)` : `translateX(calc(100% + 24px))`,
        openIt: () => this.setState((e) => ({ dtOpen: !e.dtOpen, srcOpen: !1, gloss: !1, mInfo: null, code: null })),
        close: () => this.setState({ dtOpen: !1 }),
        btnCls: s ? ` dev-on` : ``,
        count: i + ` of ` + ke.length + ` on`,
        preLbl: a ? a[1] : `Custom`,
        presets: Me.map(([e, t, n]) => ({ l: t, sel: a && a[0] === e ? `true` : `false`, go: () => o({ ...n }) })).concat([
          { l: `Custom`, sel: a ? `false` : `true`, go: null, custom: !0 },
        ]),
        groups: Oe.map((e) => ({
          g: e.g,
          n: e.items.filter((e) => n[e[0]]).length + ` of ` + e.items.length,
          items: e.items.map(([e, r, i]) => {
            let a = !!(t.dtHere && t.dtHere[e]);
            return {
              l: r,
              d: i,
              on: n[e] ? `true` : `false`,
              cls: n[e] ? ` on` : ``,
              toggle: () => o({ ...n, [e]: !n[e] }),
              here: a,
              miss: a ? `` : n[e] ? `Not in this report` : `Hidden in this report`,
              go: () => {
                (this.setState({ dtOpen: !1 }), setTimeout(() => Fe(e), 320));
              },
            };
          }),
        })),
      }),
      r
    );
  }
  _closeSrc() {
    this.state.srcOpen && this.setState({ srcOpen: !1 });
  }
  _closeCode() {
    if (this.state.code && !this.state.codeClosing) {
      if (window.matchMedia && window.matchMedia(`(prefers-reduced-motion: reduce)`).matches) {
        this.setState({ code: null });
        return;
      }
      (this.setState({ codeClosing: !0 }), clearTimeout(this._codeT), (this._codeT = setTimeout(() => this.setState({ code: null, codeClosing: !1 }), 220)));
    }
  }
  dPick(e) {
    let t = this._dSel,
      n = window.matchMedia && window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
    if (!t || e === t || n) {
      ((this._dA = null), this.setState({ gOpt: e, dP: 1 }));
      return;
    }
    let r = this._dTotals || {},
      i = this._dShown == null ? r[t] || 0 : this._dShown,
      a = $t(bn((Y[this.state.scn || 0] || [0, `wren`])[1])),
      o = !1;
    if (a) {
      let n = Object.keys(R(a, t)),
        r = Object.keys(R(a, e));
      o = n.some((e) => r.indexOf(e) < 0) && r.some((e) => n.indexOf(e) < 0);
    }
    ((this._dA = { t0: performance.now(), dur: o ? 1100 : 700, from: t, to: e, fromTotal: i, toTotal: r[e] || 0 }),
      this._dRaf && cancelAnimationFrame(this._dRaf),
      this.setState({ gOpt: e, dP: 0 }));
    let s = () => {
      if (!this._dA) return;
      let e = Math.min(1, (performance.now() - this._dA.t0) / this._dA.dur);
      (this.setState({ dP: e }), e < 1 ? (this._dRaf = requestAnimationFrame(s)) : (this._dA = null));
    };
    this._dRaf = requestAnimationFrame(s);
  }
  _scrollToId(e) {
    let t = document.getElementById(e);
    if (!t) return;
    let n = document.getElementById(`r-body`);
    n && n.scrollHeight > n.clientHeight + 1
      ? n.scrollTo({ top: n.scrollTop + t.getBoundingClientRect().top - n.getBoundingClientRect().top - 24, behavior: `smooth` })
      : window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 24, behavior: `smooth` });
  }
  shellVals(e, t) {
    let n = this.state,
      r = n.side === !0,
      i = n.pState || `open`,
      a = n.rState || `open`,
      o = n.pTab || `summary`,
      s = (e) => {
        let t = { side: r, pState: i, rState: a, scnHide: !!n.scnHide, ...e };
        this.setState(e);
        try {
          localStorage.setItem(`ubr-v2-shell`, JSON.stringify(t));
        } catch {}
      };
    return {
      cls: (r ? ` side-open` : ``) + ` p-` + i + ` r-` + a + (n.scnHide ? ` scn-off` : ``),
      devCls: n.scnHide ? `` : ` dev-on`,
      devOn: n.scnHide ? `false` : `true`,
      devLbl: n.scnHide ? `Show the scenario picker` : `Hide the scenario picker`,
      devToggle: () => {
        s({ scnHide: !n.scnHide, scnOpen: !1 });
      },
      sideLbl: r ? `Collapse the sidebar` : `Open the sidebar`,
      sideExp: r ? `true` : `false`,
      toggleSide: () => s({ side: !r }),
      noop: (e) => e.preventDefault(),
      pOpen: i === `open`,
      pMin: i === `min`,
      rOpen: a === `open`,
      rMin: a === `min`,
      ctrl: a !== `open`,
      rCls: a === `open` ? `` : ` hide`,
      pillCls: a === `min` ? ` show` : ``,
      pillHidden: a === `min` ? `false` : `true`,
      pillInert: a === `min` ? void 0 : ``,
      rHidden: a === `open` ? `false` : `true`,
      rInert: a === `open` ? void 0 : ``,
      pMinimize: () => s({ pState: `min` }),
      pExpand: () => s({ pState: `open` }),
      pClose: () => s({ pState: `closed` }),
      rMinimize: () => s({ rState: `min` }),
      rExpand: () => s({ rState: `open` }),
      rClose: () => s({ rState: `closed` }),
      mapClickable: i === `closed` || a === `closed`,
      mapClick: () => s({ pState: i === `closed` ? `open` : i, rState: a === `closed` ? `min` : a }),
      map: vn(t, e.side.addr),
      pCompactCls: n.pCompact ? ` on` : ``,
      pCompactHidden: n.pCompact ? `false` : `true`,
      pTabTop: n.pCompact ? `64px` : `0px`,
      onPScroll: (e) => {
        let t = e.currentTarget,
          n = t.scrollTop,
          r = t.parentNode && t.parentNode.querySelector(`.pc-float`);
        if (r) {
          let e = Math.max(0, n - 222);
          ((r.style.transform = e ? `translateY(` + -e + `px)` : ``), (r.style.visibility = e > 70 ? `hidden` : ``));
        }
        let i = t.parentNode && t.parentNode.querySelector(`.pc-fade`);
        i && (i.style.opacity = n + t.clientHeight >= t.scrollHeight - 4 ? `0` : ``);
        let a = n > 250;
        a !== !!this.state.pCompact && this.setState({ pCompact: a });
      },
      onRScroll: () => {
        this._scroll && this._scroll();
      },
      pTabs: [
        [`summary`, `Summary`],
        [`specs`, `Specs`],
        [`records`, `Records`],
        [`owners`, `Owners`],
      ].map(([e, t]) => ({ l: t, on: o === e ? ` on` : ``, sel: o === e ? `true` : `false`, go: () => this.setState({ pTab: e }) })),
      tSummary: o === `summary`,
      tSpecs: o === `specs`,
      tRecords: o === `records`,
      tOwner: o === `summary` || o === `owners`,
      goRecords: () => this.setState({ pTab: `records` }),
      descCls: n.lcMore ? ` open` : ``,
      descExp: n.lcMore ? `true` : `false`,
      descLbl: n.lcMore ? `Show less` : `Show more`,
      toggleDesc: () => this.setState({ lcMore: !n.lcMore }),
    };
  }
  _vals0() {
    let e = this.state,
      t = this.props.markStyle ?? `dot`,
      n = (n) =>
        Object.assign({}, n, {
          mc: H[n.m].color,
          ml: H[n.m].label,
          sym: (e.v === `E` || e.v === `F` || e.v === `G` ? et : De)[n.m],
          eSub: n.note || (n.how ? `How we calculated it: ` + n.how : ``) || (n.src ? `Source: ` + n.src : ``),
          openMark: (e) => {
            (e && e.stopPropagation && e.stopPropagation(), this.setState({ mInfo: n, code: null }));
          },
          icon: yt(n.n),
          dot: t !== `label`,
          lbl: t === `label`,
          note: n.note || ``,
          how: n.how || ``,
          src: n.src || ``,
          binding: !!n.binding,
          howT: n.how ? `How we calculated it: ` + n.how : ``,
          sc: n.m === `k` ? `#3f4e63` : `#605b57`,
        }),
      r = Be.find((t) => t.k === e.v) || Be[0],
      i = e.mInfo,
      a = i ? H[i.m] : H.c,
      o = {
        open: !!i,
        label: a.label,
        color: a.color,
        sym: De[i ? i.m : `c`],
        meaning: a.meaning,
        n: i ? i.n : ``,
        v: i ? i.v : ``,
        calcTitle: i && i.m === `k` ? `How we calculated it` : i && i.m === `a` ? `Why it is advisory` : `Where it comes from`,
        note: (i && i.note) || ``,
        src: (i && i.src) || ``,
        calc: i
          ? i.m === `k`
            ? i.how || `Derived from the confirmed rules above.`
            : i.m === `a`
              ? `The code is silent or unclear on this point.`
              : `Read directly from the code. No calculation needed.`
          : ``,
        showCalc: !!i && (i.m === `k` || !(i.note || i.src)),
        close: () => this.setState({ mInfo: null }),
        stop: (e) => e.stopPropagation(),
      };
    i && (this._lastMi = i);
    {
      let e = i || this._lastMi,
        t = e ? e.x || sn(e.n, e.v) : null,
        n = e ? H[e.m] : H.c;
      Object.assign(o, {
        tf: i ? `translateX(0)` : `translateX(calc(100% + 24px))`,
        vis: i ? `visible` : `hidden`,
        op: +!!i,
        hidden: i ? `false` : `true`,
        n: e ? e.n : ``,
        v: e ? e.v : ``,
        label: n.label,
        color: n.color,
        sym: De[e ? e.m : `c`],
        meaning: n.meaning,
        note: (e && e.note) || ``,
        src: (e && e.src) || ``,
        calcTitle: e && e.m === `k` ? `How we calculated it` : e && e.m === `a` ? `Why it is advisory` : `Where it comes from`,
        calc: e
          ? e.m === `k`
            ? e.how || `Derived from the confirmed rules above.`
            : e.m === `a`
              ? `The code is silent or unclear on this point.`
              : `Read directly from the code. No calculation needed.`
          : ``,
        showCalc: !!e && (e.m === `k` || !(e.note || e.src)),
        hasEx: !1,
        means: ``,
        counts: ``,
        watch: ``,
        hasX: !!t,
        xRule: (t && t.rule) || ``,
        xBlocks: t ? (t.blocks || []).map(([e, t]) => ({ h: e, t })) : [],
      });
    }
    let s = e.v === `D` || e.v === `E` || e.v === `F` || e.v === `G`,
      c = Math.min(Math.max(e.scn || 0, 0), Y.length - 1),
      l = Y[c][1],
      u = bn(s ? l : l === `wrenCond` ? `wrenCond` : `wren`),
      d = X[u] || null,
      f = d ? { ...tn[`Single family`], ...d.rt } : tn[`Single family`],
      p = d ? d.hasMax : u !== `wrenCond`,
      m =
        f.label === `Single family`
          ? `New construction on this lot needs a conditional use approval, so the outcome depends on a Planning Board hearing.`
          : `A ` + f.label.toLowerCase() + ` here needs a conditional use approval, so the outcome depends on a Planning Board hearing.`,
      h = p
        ? {
            title: f.title,
            sub: `Your current house uses 22% of that.` + f.perUnit + ` Lot coverage is the rule that limits the build.`,
            noMaxWhy: m,
            cols: [
              { num: `2,640`, unit: !0, numC: `#121212`, title: `Existing Property`, body: `418 Wren Hollow Lane is 78% Underbuilt.`, cta: !0 },
              { num: `12,000`, unit: !0, numC: `#121212`, title: `Addition & Remodel`, body: f.addBody, cta: !0 },
              { num: `12,000`, unit: !0, numC: `#121212`, title: `Teardown & Rebuild`, body: f.rebuildBody, cta: !0 },
            ],
          }
        : {
            title: `The max build for this lot depends on a Planning Board decision.`,
            sub: m + ` Your current house is 2,640\xA0ft², and the zoning rules below still apply.`,
            noMaxWhy: m,
            cols: [
              {
                num: `2,640`,
                unit: !0,
                numC: `#121212`,
                title: `Existing Property`,
                body: `418 Wren Hollow Lane is not scored. The score needs a by-right max build.`,
                cta: !0,
              },
              {
                num: `–`,
                unit: !1,
                numC: `#a98c84`,
                title: `Addition & Remodel`,
                body: `Not calculated. Depends on what the Planning Board approves.`,
                cta: !1,
              },
              {
                num: `–`,
                unit: !1,
                numC: `#a98c84`,
                title: `Teardown & Rebuild`,
                body: `Not calculated. Depends on what the Planning Board approves.`,
                cta: !1,
              },
            ],
          },
      g = Be.map((t) => ({
        ...t,
        sel: t.k === e.v,
        go: () => this.setV(t.k),
        bg: t.k === e.v ? `#faf6f5` : `transparent`,
        fg: t.k === e.v ? `#111010` : `#cdc7c4`,
      })),
      _ = Ke.map((e) => ({ ...e, dc: e.num === 4 ? `#605b57` : `#38514a`, m: an(e, 1, 14, 8) })),
      v = qe.map(([e, t, n]) => ({
        label: e,
        cells: Ke.map((r) => ({ v: t(r), how: n(r), bg: e.startsWith(`Share`) && r.share === `100%` ? `#faf6f5` : `transparent` })),
      })),
      y = Je.map((e) => ({
        ...e,
        icon: _t(bt[e.id]),
        num: String(e.page).padStart(2, `0`),
        aLabel: `A p` + e.page + ` ` + e.title,
        bId: `b-` + e.id,
        isSite: e.id === `site`,
        groups: e.groups.map((e) => ({
          ...e,
          icon: yt(e.title === `District and building rules` ? `zoning` : e.title),
          rows: e.rows.map((e, t) => ({ ...n(e), eSep: t ? `1px dashed #E3D2CC` : `none` })),
        })),
      })),
      b = Ke[e.bOpt],
      x = Ke.map((t, n) => ({
        num: t.num,
        name: t.name,
        sel: n === e.bOpt,
        go: () => this.setState({ bOpt: n }),
        bg: n === e.bOpt ? `#392925` : `transparent`,
        fg: n === e.bOpt ? `#faf6f5` : `#392925`,
      })),
      S = [
        [`Footprint`, b.foot],
        [`Floor area`, b.far],
        [`Share of the 4,800\xA0ft² coverage limit`, b.share],
        [`Stories`, b.stories],
        [`Change from today`, b.change],
        [`Homes on the lot`, b.homes],
      ].map(([e, t]) => ({ k: e, v: t })),
      C = pt.map((t, n) => {
        let r = t,
          i = !!e.bOpen[n];
        return (
          r.k === `Density, unit count and minimum lot size` && f.densityWhy && (r = { ...r, a: f.densityA, why: f.densityWhy }),
          {
            ...r,
            open: i,
            important: !!r.important,
            icon: yt(r.k === `Density, unit count and minimum lot size` ? `density` : r.k),
            rot: i ? `rotate(180deg)` : `none`,
            ring: r.binding ? `inset 0 0 0 2px #8e5f3e` : `var(--breezy-shadow-xs)`,
            toggle: () => this.setState((e) => ({ bOpen: { ...e.bOpen, [n]: !e.bOpen[n] } })),
            proofs: r.proofs.map((e) => ({ ...e, mc: H[e.m].color, ml: H[e.m].label })),
          }
        );
      }),
      w = e.v === `E` || e.v === `F` || e.v === `G`,
      T = w
        ? {
            options: `Your build options`,
            limits: `The limits behind every option`,
            limitsSub: `Lot measurements and rules that apply to every option.`,
            lot: `Your lot from above`,
            cannotEyebrow: ``,
            cannot: `What you cannot do`,
            cannotSub: `The firm limits on this lot.`,
            nextEyebrow: ``,
            next: `Next steps`,
            words: `Glossary and sources`,
            sources: `Sources`,
          }
        : {
            options: `What are my options?`,
            limits: `What limits the house?`,
            limitsSub: `Each rule has one answer. Open a rule to see why it applies and where the number comes from.`,
            lot: `What does the lot look like?`,
            cannotEyebrow: `Not allowed on this lot`,
            cannot: `What is not allowed?`,
            cannotSub: `These are hard limits from the zoning code. A design that breaks one needs a variance from the ` + (l === `live` ? `city` : `township`) + `.`,
            nextEyebrow: `Before you design`,
            next: `What do I do next?`,
            words: `What do these words mean?`,
            sources: `Where every number comes from`,
          },
      E = w
        ? Object.assign(
            {
              "b-answer": `Overview`,
              "b-options": `Your build options`,
              "b-limits": `The limits`,
              "b-lot": `Your lot from above`,
              "b-cannot": `What you cannot do`,
              "b-next": `Next steps`,
              "b-words": `Glossary and sources`,
            },
            Object.fromEntries((d ? d.sections : Je).map((e) => [`b-` + e.id, e.title])),
          )
        : null,
      D = ht.map(([t, n]) => {
        let r = (E && E[t]) || n,
          i = e.bActive === t;
        return {
          id: t,
          label: r,
          num: String(ht.findIndex((e) => e[0] === t) + 1).padStart(2, `0`),
          sep: t === ht[0][0] ? `none` : `1px solid #F1E7E4`,
          dRowBg: i ? `#efe5e2` : `transparent`,
          dW: i ? `700` : `400`,
          dotS: i ? `22px` : `12px`,
          dotC: i ? `#121212` : `#bdb3af`,
          cur: i ? `true` : `false`,
          goD: (e) => {
            (e.preventDefault(), this.setState({ dOutline: !1, bActive: t }), this._scrollToId(t));
          },
          dBg: i ? `#111010` : `transparent`,
          dFg: i ? `#faf6f5` : `#494341`,
          dBd: i ? `#111010` : `#cdc7c4`,
          bg: i ? `#392925` : `transparent`,
          fg: i ? `#faf6f5` : `#392925`,
          pill: i ? `#faf6f5` : `#dfcbc5`,
          pillH: i ? `18px` : `7px`,
          go: (e) => {
            (e.preventDefault(), this._scrollToId(t), this.setState({ bActive: t }));
          },
        };
      }),
      O = Ke[e.cOpt],
      A = e.cRoof === `flat`,
      j = A ? 9600 : 12e3,
      M = Math.min(O.farN, j),
      N = (e) => ({ bg: e ? `#efe5e2` : `transparent`, fg: e ? `#291b17` : `#dfcbc5` }),
      P = Ke.map((t, n) => ({ name: t.name, sel: n === e.cOpt, go: () => this.setState({ cOpt: n }), ...N(n === e.cOpt) })),
      te = [
        [`plan`, `Plan`],
        [`section`, `Section`],
      ].map(([t, n]) => ({ name: n, sel: e.cView === t, go: () => this.setState({ cView: t }), ...N(e.cView === t) })),
      ie = [
        [`pitched`, `Pitched`],
        [`flat`, `Flat`],
      ].map(([t, n]) => ({ name: n, sel: e.cRoof === t, go: () => this.setState({ cRoof: t }), ...N(e.cRoof === t) })),
      ae = (e, t, n, r, i, a) => ({
        label: e,
        val: xt(t) + ` / ` + xt(n) + `\xA0ft²`,
        fill: on(t, n),
        exist: on(r, n),
        atLimit: t >= n,
        fc: t >= n ? `#8e5f3e` : `#392925`,
        how: i,
        hc: a || `#3f4e63`,
      }),
      oe = [
        ae(`Lot coverage`, O.footN, 4800, O.exF, `24,000 × 20% = 4,800`),
        ae(`Floor area`, M, j, Math.min(O.exA, j), A ? `4,800 + 4,800, no half story` : `4,800 × 2.5 stories`),
        ae(`Impervious, roof only`, O.footN, 8400, O.exF, `Driveway and patio not measured yet. A survey will add them.`, `#8e5f3e`),
      ],
      se = (t) => (e.cHl && e.cHl !== t ? 0.22 : 1),
      L = { setbacks: se(`setbacks`), buildable: se(`buildable`), coverage: se(`coverage`), easement: se(`easement`), height: se(`height`), half: se(`half`) },
      le = mt.map((t, r) => ({
        title: t.title,
        icon: _t([`icons-1`, `icons-3`, `height`][r]),
        rows: t.rows.map((t) => {
          let r = n(t);
          return {
            ...r,
            line: r.how || r.src,
            bg: e.cHl && e.cHl === t.hl ? `#faf6f5` : `transparent`,
            enter: () => this.setState((e) => ({ cHl: t.hl || null, cView: t.view || e.cView, cRoof: t.roof || e.cRoof })),
            leave: () => this.setState({ cHl: null }),
          };
        }),
      })),
      R = [];
    y.forEach((e) => e.groups.forEach((e) => R.push(e)));
    let z = {
        scnBar: (() => {
          let t = (e, t) => {
            let n = (e + Y.length) % Y.length;
            try {
              localStorage.setItem(`ubr-g-scn`, String(n));
            } catch {}
            ((this._dA = null),
              this.setState({
                pTab: `summary`,
                pCompact: !1,
                lcMore: !1,
                dFull: !1,
                dP: 1,
                scn: n,
                scnOpen: !1,
                scnRep: null,
                gOpt: null,
                gView: `plan`,
                gRoof: `pitched`,
                mInfo: null,
              }));
            try {
              window.scrollTo(0, 0);
              let e = document.getElementById(`r-body`);
              e && (e.scrollTop = 0);
              let t = document.getElementById(`p-scroll`);
              t && (t.scrollTop = 0);
            } catch {}
          };
          return {
            idx: c + 1,
            total: Y.length,
            label: ((Ft[Y[c][1]] || {}).code ? Ft[Y[c][1]].code + ` · ` : ``) + Y[c][0],
            group: Y[c][2],
            open: !!e.scnOpen,
            caret: e.scnOpen ? `rotate(180deg)` : `none`,
            toggle: () => this.setState((e) => ({ scnOpen: !e.scnOpen })),
            close: () => this.setState({ scnOpen: !1 }),
            prev: () => t(c - 1),
            next: () => t(c + 1),
            ...(() => {
              Ft[Y[c][1]];
              let n = Y.map(([e, t], n) => ({ label: e, key: t, i: n, m: Ft[t] || {} })),
                r = (e) => (e.tier === `Tier 2` ? `t2` : e.tier === `Tier 3` ? `t3` : e.tier === `All tiers` ? `edge` : `t1`),
                i = `__all`,
                a = Nt.filter(([e]) => n.some((t) => r(t.m) === e)),
                o = e.fTier && a.some(([t]) => t === e.fTier) ? e.fTier : null,
                s = o ? n.filter((e) => r(e.m) === o) : n,
                l = Mt.filter(([e]) => s.some((t) => t.m.t === e)),
                u = e.fType && l.some(([t]) => t === e.fType) ? e.fType : null,
                d = u ? s.filter((e) => e.m.t === u) : s,
                f = [...new Set(d.map((e) => e.m.sub).filter(Boolean))],
                p = e.fSub && f.includes(e.fSub) ? e.fSub : null,
                m = p ? d.filter((e) => e.m.sub === p) : d,
                h = [...new Set(m.map((e) => e.m.perm).filter(Boolean))],
                g = e.fPerm && h.includes(e.fPerm) ? e.fPerm : null,
                _ = g ? m.filter((e) => e.m.perm === g) : m,
                v = (e, t, n) => ({ v: e, label: n == null ? t : t + ` (` + n + `)` }),
                y = (e, t, n, r, a, o, s) => ({
                  title: e,
                  val: r || i,
                  on: r ? ` on` : ``,
                  off: n.length === 0,
                  opts: [v(i, t, a.length)].concat(n.map(([e, t]) => v(e, t, s(e)))),
                  pick: (e) => {
                    let t = e && e.target ? e.target.value : i;
                    this.setState({ [o]: t === i ? null : t });
                  },
                });
              return {
                facets: [
                  y(
                    `Tier`,
                    `All tiers`,
                    a.map(([e, t]) => [e, t]),
                    o,
                    n,
                    `fTier`,
                    (e) => n.filter((t) => r(t.m) === e).length,
                  ),
                  y(
                    `Property type`,
                    `All property types`,
                    l.map(([e, , t]) => [e, t]),
                    u,
                    s,
                    `fType`,
                    (e) => s.filter((t) => t.m.t === e).length,
                  ),
                  y(
                    `Subtype`,
                    `All subtypes`,
                    f.map((e) => [e, e]),
                    p,
                    d,
                    `fSub`,
                    (e) => d.filter((t) => t.m.sub === e).length,
                  ),
                  y(
                    `Permission`,
                    `All permissions`,
                    h.map((e) => [e, e]),
                    g,
                    m,
                    `fPerm`,
                    (e) => m.filter((t) => t.m.perm === e).length,
                  ),
                ],
                matches: _.map((e) => ({
                  label: e.label,
                  code: e.m.code || ``,
                  ad: e.m.ad || ``,
                  on: e.i === c ? ` on` : ``,
                  cur: e.i === c ? `true` : `false`,
                  go: () => t(e.i, !0),
                  tags: [
                    { k: `Units`, v: e.m.units, cls: `` },
                    { k: `Score`, v: e.m.score, cls: `` },
                    { k: `Caution`, v: (e.m.cau || [`None`])[0], cls: (e.m.cau || [])[1] ? ` ` + e.m.cau[1] : `` },
                  ].concat(r(e.m) === `edge` ? [{ k: ``, v: `All tiers`, cls: `` }] : []),
                  hasSmp: !!e.m.smp,
                  noSmp: !e.m.smp,
                  smp: e.m.smp ? Pt + e.m.smp : ``,
                  smpAria: `Open the sample report for ` + e.label + ` in a new tab`,
                })),
                anyF: !!(o || u || p || g),
                clearF: () => this.setState({ fTier: null, fType: null, fSub: null, fPerm: null }),
                matchTitle: _.length === 1 ? `1 matching report` : _.length + ` matching reports`,
              };
            })(),
          };
        })(),
        mInfo: o,
        versions: g,
        cur: r,
        isA: e.v === `A`,
        isB: e.v === `B`,
        isC: e.v === `C`,
        isD: s,
        notD: !s,
        tt: T,
        isE: w,
        notE: !w,
        isBD: e.v === `B` || s,
        bdLabel: e.v === `G` ? `G Headline` : e.v === `F` ? `F Limits` : e.v === `E` ? `E Cards` : e.v === `D` ? `D Property` : `B Answers`,
        rt: f,
        hasMax: p,
        noMax: !p,
        hero: h,
        scoreNote: p
          ? `For this lot, the ` + f.label.toLowerCase() + ` is allowed by right, so the 78% score applies.`
          : `For this lot, the ` + f.label.toLowerCase() + ` needs a conditional use approval, so no max build score is shown.`,
        verifiedText: p ? `Our team has reviewed and verified this data` : `Our team has verified the zoning rules. The max build waits on township approval.`,
        dSheet: (() => {
          let t = e.dRect || { l: 32, w: 360, t: 24 },
            n = !!e.dOutline;
          return { l: t.l + `px`, w: t.w + `px`, t: t.t + `px`, st: t.t + 56 + `px`, op: +!!n, tf: n ? `translateY(0)` : `translateY(calc(100% + 40px))` };
        })(),
        dDots: s && e.wide !== !1,
        dOutlineOpen: !!e.dOutline,
        dOutlineHidden: !e.dOutline,
        dOutlineX: e.dOutline ? `translateX(0)` : `translateX(100%)`,
        dOutlineVis: e.dOutline ? `visible` : `hidden`,
        dOpenOutline: () => {
          let e = document.querySelector(`aside[aria-label="Property"]`),
            t = e && e.firstElementChild,
            n = t ? t.getBoundingClientRect() : { left: 16, width: Math.min(400, window.innerWidth - 32), top: 24 };
          this.setState({ dOutline: !0, dRect: { l: n.left, w: n.width, t: Math.max(24, n.top) } });
        },
        dCloseOutline: () => this.setState({ dOutline: !1 }),
        dActiveLabel: (ht.find((t) => t[0] === e.bActive) || ht[0])[1],
        optCols: e.optWide ? `minmax(0,1.55fr) minmax(260px,1fr)` : `minmax(0,1fr)`,
        bdCols: e.wide === !1 ? `minmax(0,1fr)` : s ? `420px minmax(0,1fr)` : `230px minmax(0,1fr)`,
        bdShell: s
          ? { max: `none`, padX: `0`, gap: `0`, mainMax: `1080px`, mainPad: `var(--wrap-pad)` }
          : { max: `1320px`, padX: `32px`, gap: `48px`, mainMax: `none`, mainPad: `0` },
        dSide: e.wide === !1 ? { pos: `static`, mh: `none`, ov: `visible` } : { pos: `sticky`, mh: `calc(100vh - 40px)`, ov: `auto` },
        approval: [
          p
            ? { k: `By right (building permit only)`, v: f.byRight, tone: `success` }
            : {
                k: `By right (building permit only)`,
                v: `Not by right. The ` + f.label.toLowerCase() + ` needs a conditional use approval first.`,
                tone: `accent`,
              },
          p
            ? { k: `Public hearing`, v: `Detached ADU only (Planning Board, about 3 to 4 months)`, tone: `info` }
            : { k: `Public hearing`, v: `Yes, for the ` + f.label.toLowerCase() + ` (Planning Board, about 3 to 4 months)`, tone: `accent` },
          { k: `Historic or design review`, v: `No`, tone: `success` },
          { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, tone: `accent` },
        ].map((e, t) => ({
          ...e,
          ok: e.tone !== `accent`,
          warn: e.tone === `accent`,
          sep: t ? `1px solid #e9dcd9` : `none`,
          bg: {
            success: `var(--breezy-color-primitives-feedback-success-lightest)`,
            info: `var(--breezy-color-primitives-feedback-info-lightest)`,
            accent: `var(--breezy-color-primitives-accent-01-lightest)`,
          }[e.tone],
          fg: {
            success: `var(--breezy-color-primitives-feedback-success-bold)`,
            info: `var(--breezy-color-primitives-feedback-info-dark)`,
            accent: `var(--breezy-color-primitives-accent-01-bold)`,
          }[e.tone],
        })),
        facts: Ve,
        keyfacts: He.map((e) => {
          let t = { ...e };
          return (t.k === `Homes allowed on this lot` && (t.v = f.homes), t.k === `Room to grow` && !p && (t.v = `Not calculated`), t);
        }).map((e) => ({
          ...e,
          icon: yt(e.k === `What limits the build` ? `coverage` : e.k === `Accessory dwelling` ? `adu` : e.k === `Max height` ? `height` : e.k),
        })),
        math: Ue.map(n),
        limits: We.map(n),
        optsA: _,
        table: v,
        sections: y,
        uses: Ye,
        useCards: Qe(f.label, p),
        useZoneLine: `What ` + f.zonePill.replace(`Zone `, `the `) + ` district allows on this lot.`,
        reviewRows: [
          p
            ? { k: `Permit path for your plan`, v: `By right. A building permit is enough for the ` + f.label.toLowerCase() + `.`, sym: ot.ok }
            : { k: `Permit path for your plan`, v: `Not by right. The ` + f.label.toLowerCase() + ` needs a conditional use approval first.`, sym: ot.warn },
          p
            ? {
                k: `Planning Board hearing`,
                v: (f.label === `Single family` ? `Detached ADU only.` : `Not needed for your plan.`) + ` About 3 to 4 months when required.`,
                sym: ot.info,
              }
            : { k: `Planning Board hearing`, v: `Yes, for the ` + f.label.toLowerCase() + `. About 3 to 4 months.`, sym: ot.warn },
          { k: `Historic or design review`, v: `None. The lot is outside any historic district.`, sym: ot.ok },
          { k: `HOA or private review`, v: `No HOA on record. Confirm with your title report.`, sym: ot.warn },
        ],
        cannot: st,
        nextSteps: ct,
        glossary: ut,
        sources: dt,
        disclaimer: ft,
        glossaryItems: ut.map((e) => ({ question: e.t, answer: e.d })),
        bToc: D,
        bTabs: x,
        bOptSel: { ...b, dc: b.num === 4 ? `#605b57` : `#38514a` },
        bOptRows: S,
        bGeo: an(b, 2, 36, 20),
        bLimits: C,
        cTabs: P,
        cViews: te,
        cRoofs: ie,
        cIsPlan: e.cView === `plan`,
        cIsSection: e.cView === `section`,
        cPitched: !A,
        cFlat: A,
        cGeo: an(O, 2.6, 70, 44),
        cOp: L,
        cEnv: le,
        cGroups: R,
        cGauges: oe,
        cOptSel: { ...O, dc: O.num === 4 ? `#605b57` : `#38514a` },
        cDelta: A && O.farN > 9600 ? `9,600\xA0ft² with a flat roof, +6,960\xA0ft²` : O.total + `\xA0ft², ` + O.delta,
        cOptRows: [
          [`Footprint`, O.foot],
          [`Stories`, A && O.num < 3 ? `2 (flat roof)` : O.stories],
          [`Homes on the lot`, O.homes],
        ].map(([e, t]) => ({ k: e, v: t })),
        cCovLabel: `Footprint ` + xt(O.footN) + `\xA0ft² of 4,800 allowed`,
        cHy: A ? 232 : 214,
        cHyL: A ? 226 : 208,
        cHLabel: A ? `30\xA0ft to top of flat roof` : `35\xA0ft to roof midpoint`,
      },
      B = (e) => {
        let t = 0,
          n = 0;
        return (
          e.forEach((e) =>
            e.groups.forEach((e) =>
              e.rows.forEach((e) => {
                e.m === `a` ? n++ : t++;
              }),
            ),
          ),
          { ok: t, adv: n }
        );
      },
      ue = (e) =>
        e.map((e) => ({
          ...e,
          icon: _t(bt[e.id]),
          num: String(e.page).padStart(2, `0`),
          aLabel: `A p` + e.page + ` ` + e.title,
          bId: `b-` + e.id,
          isSite: e.id === `site`,
          groups: e.groups.map((e) => ({
            ...e,
            icon: yt(e.title === `District and building rules` ? `zoning` : e.title),
            rows: e.rows.map((e, t) => ({ ...n(e), eSep: t ? `1px dashed #E3D2CC` : `none` })),
          })),
        })),
      de = (e) =>
        yt(
          e.k === `What limits the build`
            ? `coverage`
            : e.k === `Accessory dwelling`
              ? `adu`
              : e.k === `Max height`
                ? `height`
                : e.k === `Shared walls`
                  ? `fire`
                  : e.k,
        ),
      pe = (t) =>
        t.map((t, n) => {
          let r = !!e.bOpen[n];
          return {
            ...t,
            open: r,
            binding: !!t.binding,
            important: !!t.important,
            icon: yt(t.k === `Density, unit count and minimum lot size` ? `density` : t.k),
            rot: r ? `rotate(180deg)` : `none`,
            ring: t.binding ? `inset 0 0 0 2px #8e5f3e` : `var(--breezy-shadow-xs)`,
            toggle: () => this.setState((e) => ({ bOpen: { ...e.bOpen, [n]: !e.bOpen[n] } })),
            proofs: t.proofs.map((e) => ({ ...e, mc: H[e.m].color, ml: H[e.m].label })),
          };
        }),
      me = { [ot.ok]: et.c, [ot.info]: et.k, [ot.warn]: et.a },
      he = (t) => (
        (e.v === `E` || e.v === `F` || e.v === `G`) && t.reviewRows && (t.reviewRows = t.reviewRows.map((e) => ({ ...e, sym: me[e.sym] || e.sym }))),
        t
      ),
      V =
        (d && d.rType) ||
        {
          wren: `sfrRight`,
          canyon: `sfrRight`,
          wrenCond: `sfrCond`,
          linden: `sfrCond`,
          linden27: `sfrRight`,
          maple: `mfrRight`,
          harbor: `mfrCond`,
          cypress: `none`,
          twofam: `twoFam`,
          mfr: `mfrRight`,
          notallowed: `notAllowed`,
          errzone: `error`,
          errlot: `error`,
        }[u] ||
        `sfrRight`,
      ge = V === `sfrRight` || V === `sfrCond`,
      Ce = V === `none`,
      Ee = Ce || V === `notAllowed` || V === `error` || V === `tier2A`,
      Oe =
        /homes per building|townhome|unit lot|shared wall|fire-rated|wall between|per row|^min lot area per home|^max units by|^rounding rule|^area basis|^min density/i,
      ke = (e) => !(ge && Oe.test(e.n)),
      Ae = Je.map((e) => `b-` + e.id),
      je = (t) => {
        if (
          ((t.gShow = !1),
          (t.gc = { hasCombined: !1, combined: `` }),
          (t.dopt = {
            draw: { uri: ``, labels: [] },
            bleed: { on: !1, uri: ``, labels: [], img: {} },
            noBleed: !0,
            views: [],
            rows: [],
            bars: [],
            roofs: [],
            roofNote: ``,
            full: !1,
            notFull: !0,
            fullCls: ``,
            lblOp: `1`,
          }),
          e.v === `G` && Zt[u])
        ) {
          let n = Le(e.dt),
            r = $t(u),
            i = n.streetNames ? r : { ...r, street: `Street` },
            a = e.gRoof || `pitched`,
            o = a === `flat`,
            s = n.sat && (u === `wren` || n.satSetbacks),
            c = [`asis`, `adu`, `add`, `reb`].filter((e) => i.opts[e] && (e === `asis` || ne(i, e)[e])),
            l = c.includes(e.gOpt) ? e.gOpt : c.includes(`add`) ? `add` : c[0],
            d = (e) => {
              let t = i.opts[e] || {};
              return o && t.floorFlat ? t.floorFlat : t.floor || 0;
            },
            f = (e) => (e === `asis` ? i.ex.living : e === `reb` ? d(`reb`) : i.ex.living + d(e)),
            p = {};
          (c.forEach((e) => {
            p[e] = f(e);
          }),
            (this._dTotals = p),
            (this._dSel = l));
          let m = u === `wren` ? k[`assets/aerial-418-wren.jpg`] : (t.lot && t.lot.aerial) || ``,
            h = [
              [`plan`, `Plan`, `linear-gradient(135deg,#f5f2ed 0 45%,#cee7db 45% 70%,#f5f2ed 70%)`],
              [`section`, `Section`, `linear-gradient(180deg,#e9f4fa 0 55%,#d9cdc1 55% 80%,#ece6e2 80%)`],
              [`3d`, `3D`, `linear-gradient(150deg,#dcefe6 0 50%,#b0d3c2 50% 75%,#e6f4ed 75%)`],
              [`streets`, `Streets`, `linear-gradient(135deg,#f0dcd6 0 40%,#f8f4f1 40% 55%,#d9e2e8 55%)`],
            ].concat(
              i.pad && n.slope ? [[`slope`, `Slope`, `linear-gradient(135deg,#3a8f99 0 35%,#c3d33c 35% 60%,#d8473c 60%)`]] : [],
              m && s ? [[`sat`, `Satellite`, `radial-gradient(circle at 40% 40%,#6c7a5a,#2c3427 70%)`]] : [],
            );
          (i.lotType === `none`
            ? h.splice(0, h.length, [`bars`, `Numbers`, ``])
            : i.lotType && n.sat && h.push([`sat`, `Satellite`, `radial-gradient(circle at 40% 40%,#6c7a5a,#2c3427 70%)`]),
            i.lotType === `flag` && h.unshift([`bars`, `Numbers`, ``]));
          let g =
              h.some((t) => t[0] === e.dView) && (i.lotType !== `flag` || e.dViewKey === u)
                ? e.dView
                : i.lotType === `flag`
                  ? `bars`
                  : h.some((e) => e[0] === `3d`)
                    ? `3d`
                    : h[0][0],
            _ =
              this._dA && this._dA.to === l && this._dA.from !== l && i.opts[this._dA.from] && (e.dP == null ? 1 : e.dP) < 1
                ? fe(i, this._dA.from, l, e.dP || 0, o)
                : null,
            v = { W: 718, H: 498, flat: o };
          _ && ((v.vols = _.vols), (v.ghost = _.ghost), (v.dust = _.dust));
          let y =
              g === `bars`
                ? { uri: ``, labels: [] }
                : g === `plan`
                  ? ve(i, l, v)
                  : g === `section`
                    ? ye(i, l, v)
                    : g === `streets`
                      ? xe(i, l, v)
                      : g === `sat`
                        ? i.lotType
                          ? Se(i, l, Object.assign({}, v, { setbacks: n.satSetbacks }), !0)
                          : n.satSetbacks
                            ? Te(i, u === `wren`, v)
                            : { uri: ce(v.W, v.H, ``), labels: [] }
                        : g === `slope`
                          ? { uri: re(F(i, l)), labels: [] }
                          : _e(i, l, v),
            b = e.dP == null ? 1 : e.dP,
            x = this._dA && this._dA.to === l && b < 1 ? Math.round(this._dA.fromTotal + (this._dA.toTotal - this._dA.fromTotal) * (1 - (1 - b) ** 3)) : p[l];
          this._dShown = x;
          let S = l === `asis` ? `ex` : l,
            C = i.caps.map((e) => {
              let t = o && e.maxFlat ? e.maxFlat : e.max,
                n = i.opts[l] || {},
                r = l === `reb` ? 0 : e.of === `foot` ? i.ex.foot : i.ex.living,
                a = l === `asis` ? 0 : e.of === `foot` ? n.foot || 0 : d(l),
                s = r + a,
                c = s >= t - 1,
                u = (e) => ((100 * Math.min(e, t)) / t).toFixed(2) + `%`;
              return {
                k: e.k,
                val: ee(s) + ` / ` + ee(t) + ` ft²`,
                how: o && e.howFlat ? e.howFlat : e.how,
                ex: u(r),
                nw: u(a),
                nc: I[S].bar,
                note: c ? `Limit reached` : ee(Math.max(0, t - s)) + ` ft² left`,
                noteC: c ? `#7a5410` : `#605b57`,
                noteW: c ? `700` : `400`,
              };
            }),
            w = i.opts[l] || {},
            T =
              l === `asis`
                ? i.ex.st + ` stories, as built`
                : l === `adu`
                  ? i.ex.st + ` stories plus a 1-story ADU`
                  : (o && !w.flat ? Math.min(w.st, 2) : w.st) + ` stories` + (o ? `, flat roof` : ``),
            E = !!e.dFull,
            D = e.dBox,
            O = (g === `streets` || g === `sat`) && D && D.row && D.w > 0,
            A = { on: !1, uri: ``, labels: [], hasImg: !1, img: {}, fit: `cover`, pos: `50% 50%` };
          if (O) {
            let e = D.w - D.side - 12,
              t = 12 + e / 2,
              r = { W: D.w, H: D.h, flat: o, cx: t, visW: e };
            if ((_ && ((r.vols = _.vols), (r.ghost = _.ghost)), g === `streets`)) {
              let e = xe(i, l, r);
              A = { on: !0, uri: e.uri, labels: e.labels, hasImg: !1, img: {}, fit: `cover`, pos: `50% 50%` };
            } else if (i.lotType) {
              let e = Se(i, l, Object.assign({}, r, { setbacks: n.satSetbacks }), !0);
              A = { on: !0, uri: e.uri, labels: e.labels, hasImg: !1, img: {}, fit: `cover`, pos: `50% 50%` };
            } else if (u === `wren`) {
              let e = we(i, r);
              A = { on: !0, uri: n.satSetbacks ? e.uri : ce(1, 1, ``), labels: n.satSetbacks ? e.labels : [], hasImg: !0, img: e.img, fit: `fill`, pos: `0 0` };
            } else
              A = {
                on: !0,
                uri: ce(1, 1, ``),
                labels: [],
                hasImg: !0,
                img: { l: `0px`, t: `0px`, w: Math.round(e + 12) + `px`, h: `100%` },
                fit: `cover`,
                pos: `50% 50%`,
              };
          }
          ((t.gShow = !0),
            (t.wrenMax = !1),
            (t.altMax = !1),
            (t.dopt = {
              approx: !n.outline && g !== `sat` && g !== `bars`,
              showBars: g !== `bars`,
              draw: y,
              drawAlt: (h.find((e) => e[0] === g) || h[2])[1] + ` view: ` + en[l],
              lblOp: _ ? `0` : `1`,
              isSat: g === `sat` && !i.lotType,
              isBars: g === `bars`,
              nb: g === `bars` ? be(i, l, p, o) : [],
              satSrc: m,
              satFit: u === `wren` ? `cover` : `contain`,
              satAlt: (t.lot && t.lot.aerialAlt) || `Aerial view of the lot`,
              views: h.map(([e, t]) => ({
                name: t,
                is_plan: e === `plan`,
                is_section: e === `section`,
                is_td: e === `3d`,
                is_streets: e === `streets`,
                is_slope: e === `slope`,
                is_sat: e === `sat`,
                is_bars: e === `bars`,
                sel: e === g ? `true` : `false`,
                bg: e === g ? `#efe9e6` : ``,
                ic: e === g ? `#121212` : `#81756f`,
                cb: `transparent`,
                cr: `none`,
                fw: e === g ? `700` : `400`,
                pick: () => this.setState({ dView: e, dViewKey: u }),
              })),
              rows: c.map((e) => {
                let t = p[e] - i.ex.living,
                  n = e === l;
                return {
                  name: en[e],
                  total: ee(p[e]),
                  delta: e === `asis` ? `Today` : (t >= 0 ? `+` : `−`) + ee(Math.abs(t)) + ` ft²`,
                  dc: e === `asis` ? `#605b57` : `#2f6b4f`,
                  sw: I[e === `asis` ? `ex` : e].bar,
                  sel: n ? `true` : `false`,
                  bs: n ? `inset 0 0 0 1.5px #38514a` : `none`,
                  fw: n ? `700` : `400`,
                  pick: () => this.dPick(e),
                };
              }),
              shownTotal: ee(x),
              line: en[l] + ` · ` + T,
              bars: C,
              full: E,
              notFull: !E,
              fullCls: (E ? ` full` : ``) + (O ? ` bleed` : ``) + (g === `bars` ? ` nbars` : ``),
              bleed: A,
              noBleed: !O && g !== `bars`,
              fullLabel: E ? `Exit full screen` : `Full screen`,
              toggleFull: () => this.setState({ dFull: !E }),
              roofDiff: c.some((e) => (i.opts[e] || {}).floorFlat && i.opts[e].floorFlat !== i.opts[e].floor),
              roofs: [
                [`pitched`, `Pitched roof`, `Pitched`],
                [`flat`, `Flat roof`, `Flat`],
              ].map(([e, t, n]) => ({
                aria: t,
                name: n,
                isFlat: e === `flat`,
                isPitched: e === `pitched`,
                sel: e === a ? `true` : `false`,
                bg: e === a ? `#efe9e6` : ``,
                fw: e === a ? `700` : `400`,
                fg: e === a ? `#121212` : `#81756f`,
                cb: `transparent`,
                cr: `none`,
                go: () => this.setState({ gRoof: e }),
              })),
              roofNote: o && i.maxHFlat ? `Flat roofs top out at ` + i.maxHFlat + ` ft` : ``,
              opt: l,
              roof: a,
            }),
            (t.gc = { hasCombined: !!i.combined, combined: i.combined || `` }));
        }
        if (((t.hero = { ...t.hero, hasBand: !1, noBand: !0, pre: ``, band: ``, post: `` }), e.v === `G`)) {
          let e =
            (d && d.hg) ||
            {
              wren: [78, `2,640`, `24,000`, `R-40`, `12,000`],
              linden27: [47, `1,980`, `7,500`, `R-7.5`, `3,750`],
              linden: [47, `1,980`, `7,500`, `MR-1`, `3,750`, `cond`],
              canyon: [38, `2,900`, `15,000`, `R-1 Hillside`, `4,650`, `slope`],
              twofam: [62, `2,400`, `10,500`, `R-2`, `6,300`],
              maple: [62, `2,400`, `10,500`, `RM-8`, `6,300`],
              harbor: [70, `7,280`, `24,000`, `RM-12`, `24,000`, `cond`],
              mfr: [62, `4,800`, `21,000`, `RM-16`, `12,600`],
              wrenCond: null,
            }[u];
          if (e) {
            let [n, r, i, a, o, s, c] = e,
              l = n > 50 ? `high` : n > 25 ? `moderate` : n > 0 ? `low` : null,
              f =
                s === `slope`
                  ? `There’s ${r} ft² standing on a ${i} ft² lot zoned ${a}. The slope of the lot limits the home to ${o} ft².`
                  : `There’s ${r} ft² standing on a ${i} ft² lot zoned ${a}, and the city allows ${o} ft² ${c ? c + ` ` : ``}${s === `cond` ? `with approval` : `by right`}.`,
              p = (d && d.devRules) || u === `harbor` ? `This development` : `This property`;
            t.hero = l
              ? { ...t.hero, hasBand: !0, noBand: !1, pre: p + ` has `, band: l + ` build potential`, post: ``, sub: f }
              : {
                  ...t.hero,
                  hasBand: !0,
                  noBand: !1,
                  pre: p + ` has reached its `,
                  band: `maximum build potential`,
                  post: ``,
                  sub: `There’s ${r} ft² standing on a ${i} ft² lot zoned ${a}, which is already as much as the city allows.`,
                };
          } else
            u === `cypress`
              ? (t.hero = {
                  ...t.hero,
                  title: `No zoning applies to this property`,
                  sub: `Marlow County has no zoning, so there’s no max build to calculate. Deed restrictions, HOA rules, septic, easements, floodplain, and permits still apply.`,
                })
              : u === `notallowed`
                ? (t.hero = {
                    ...t.hero,
                    title: `This duplex isn’t an allowed use in R-15`,
                    sub: `R-15 allows single-family homes only, so there’s no max build score. See what you can do below, and contact the local zoning department for next steps.`,
                  })
                : u === `errlot`
                  ? (t.hero = {
                      ...t.hero,
                      title: `Max build isn’t available yet`,
                      sub: `This property is missing a lot size, so we’re unable to calculate the max build.`,
                    })
                  : u === `errzone` &&
                    (t.hero = {
                      ...t.hero,
                      title: `Max build isn’t available yet`,
                      sub: `This zone is currently under review. Email support@breezy.com or chat with our team.`,
                    });
        }
        ((t.sections = t.sections.map((e) => ({
          ...e,
          groups: e.groups
            .filter((e) => !(ge && /townhome/i.test(e.title)) && !/^fire and life safety$/i.test(e.title))
            .map((e) => ({
              ...e,
              title: /^half story, attic, and basement$/i.test(e.title) ? `Basement and attic` : e.title,
              rows: e.rows
                .filter(ke)
                .sort((t, n) => {
                  let r = (t) =>
                    /^half story, attic, and basement$/i.test(e.title)
                      ? /basement/i.test(t.n)
                        ? 0
                        : /attic/i.test(t.n)
                          ? 1
                          : /^half story/i.test(t.n)
                            ? 3
                            : 2
                      : 0;
                  return r(t) - r(n);
                })
                .map((e, t) => ({ ...e, eSep: t ? `1px dashed #E3D2CC` : `none` })),
            }))
            .filter((e) => e.rows.length),
        }))),
          (t.limits = (t.limits || []).filter(ke)),
          (t.sfaNote = (d && d.sfaNote) || ``),
          (t.hasSfaNote = !!t.sfaNote),
          (t.isMFR = V === `mfrRight` || V === `mfrCond` || V === `twoFam`),
          (t.fireNote = `Fire safety rules for shared walls vary by state. Confirm them with your local building department.`),
          (t.terrain = {
            show: u === `canyon` || !!(d && d.hillside),
            title: `Terrain analysis required`,
            text: (d && d.bzTerrain) || `The slope of the lot determines the maximum home size. Breezy has used highly accurate terrain data for the estimate shown.`,
          }),
          (t.hillNote =
            u === `canyon` || (d && d.hillside)
              ? `Fire safety: hillside lots in Los Angeles are often inside a Very High Fire Hazard Severity Zone on the state fire hazard map. These zones add brush clearance, fire-resistant construction and fire access rules that may shape an addition or a rebuild. Check the fire hazard map for this address and confirm the requirements with the Los Angeles Fire Department before you plan.`
              : ``),
          (t.hasHillNote = !!t.hillNote),
          (t.devNote =
            (d && d.devRules) || u === `harbor`
              ? `Townhome rules in this zone apply to the whole development, which can span several lots, not just this unit’s lot.`
              : ``),
          (t.hasDevNote = !!t.devNote));
        let r = kt[u];
        if (r && t.side && t.side.record) {
          let [e, n, i, a, o] = r,
            s = [[`Main zone`, e], [`Property type`, n], i ? [`Subtype`, i] : null, [`Permission`, a], [`Overlay`, o]]
              .filter(Boolean)
              .map(([e, t]) => ({ k: e, v: t }));
          t.side = { ...t.side, record: t.side.record.filter((e) => !/^(Subtype|Report type|Zone)$/.test(e.k)).concat(s) };
        }
        let i = t.sections.find((e) => e.id === `setbacks`);
        if (e.v === `F` || e.v === `G`) {
          let n = t.sections.find((e) => e.id === `setbacks`);
          if (n) {
            let r = n.groups.flatMap((e) => e.rows.map((t, n) => ({ ...t, grp: n === 0 ? e.title : `` }))),
              i = (t.bLimits || []).findIndex((e) => e.k === `Setbacks`);
            if (i < 0) {
              let r = !!e.bOpen.set;
              ((t.bLimits = (t.bLimits || []).concat([
                {
                  q: `How close to the lot lines can I build?`,
                  k: `Setbacks`,
                  a: ``,
                  why: n.sub,
                  proofs: [],
                  binding: !1,
                  important: !1,
                  open: r,
                  icon: yt(`setbacks`),
                  rot: r ? `rotate(180deg)` : `none`,
                  ring: `var(--breezy-shadow-xs)`,
                  toggle: () => this.setState((e) => ({ bOpen: { ...e.bOpen, set: !e.bOpen.set } })),
                },
              ])),
                (i = t.bLimits.length - 1));
            }
            ((t.bLimits[i] = { ...t.bLimits[i], hasRows: r.length > 0, rows: r }), (t.sections = t.sections.filter((e) => e.id !== `setbacks`)));
          }
        } else t.bLimits = (t.bLimits || []).filter((e) => e.q !== `How close to the lot lines can I build?`);
        t.bLimits = (t.bLimits || []).map((e) => ({ hasRows: !1, rows: [], ...e }));
        {
          let e = Bt[u] || Zt[u] || null;
          t.bLimits = t.bLimits.map((t) => {
            if (!/lot lines|row sit/.test(t.q || ``)) return t;
            let n = (t.rows || []).slice(),
              r = new Set(),
              i = (e) => {
                let t = n.findIndex((t, n) => !r.has(n) && e.test(t.n || ``));
                return t < 0 ? null : (r.add(t), n[t]);
              },
              a = n[0] || { m: `a`, dot: !1, eSep: `none`, grp: `` },
              o = (e) => e + `\xA0ft`,
              s = (e, t, n) => ({ ...a, n: e, v: t, note: ``, how: ``, howT: ``, src: ``, eSub: ``, binding: !1, x: null, dot: !n && a.dot }),
              c = i(/^Front( setback)?$/i),
              l = i(/^Second front/i),
              u = i(/^Interior sides?( setbacks?)?$|^Interior side setbacks?$|^Side setbacks?$|^Side setback, interior$|^Each side$/i),
              d = i(/^Street side/i),
              f = i(/^Corner side/i),
              p = i(/^Rear( setback)?$/i),
              m = i(/^End units$/i);
            e && i(/^Side and rear$/i);
            let h = e && e.lotType === `corner`,
              g = [];
            (g.push(c ? { ...c, n: `Front setback` } : s(`Front setback`, e ? o(e.f) : `Not on record`, !e)),
              l && g.push(l),
              g.push(
                u
                  ? { ...u, n: `Interior side setback` }
                  : s(
                      `Interior side setback`,
                      m ? `0\xA0ft on shared walls` : e ? (e.s ? o(e.s) + ` each side` : `0\xA0ft on shared-wall sides`) : `Not on record`,
                      !e,
                    ),
              ),
              m && g.push(m),
              g.push(
                d
                  ? { ...d, n: `Street side setback` }
                  : s(`Street side setback`, h ? `Same line as the corner side, ` + o(e.ss) : `Does not apply: no side faces a street`, !h),
              ),
              g.push(f ? { ...f, n: `Corner side setback` } : s(`Corner side setback`, h ? o(e.ss) : `Does not apply: not a corner lot`, !h)),
              g.push(p ? { ...p, n: `Rear setback` } : s(`Rear setback`, e ? o(e.r) : `Not on record`, !e)));
            let _ = (n.length && n[0].grp) || ``;
            g.forEach((e, t) => {
              ((e.grp = t === 0 ? `Setbacks` : ``), (e.eSep = t ? `1px dashed #E3D2CC` : `none`));
            });
            let v = n.filter((e, t) => !r.has(t));
            return (
              v.length && !v[0].grp && _ && _ !== `Setbacks`
                ? (v[0] = { ...v[0], grp: _ })
                : v.length && !v[0].grp && _ && (v[0] = { ...v[0], eSep: `1px dashed #E3D2CC` }),
              { ...t, rows: g.concat(v), hasRows: !0 }
            );
          });
        }
        {
          let e = (t.bLimits || []).find((e) => /lot lines|row sit/.test(e.q || ``));
          if (e && e.rows && e.rows.length) {
            let r = [];
            (e.rows.forEach((e, t) => {
              if (t === 0 || e.grp) {
                let t = e.grp || `Setbacks`,
                  n = i && i.groups.find((e) => e.title === t),
                  a = (n && n.sub) || ``,
                  o = /^§/.test(a) ? `` : a;
                r.push({
                  title: t,
                  sub: o || (t === `Setbacks` ? `How far the house must stay from each lot line.` : ``),
                  icon: yt(/garage/i.test(t) ? t : `setbacks`),
                  rows: [],
                });
              }
              let a = r[r.length - 1],
                o = d && d.tier2 && e.m === `c` ? n({ ...e, m: `a` }) : e;
              a.rows.push({ ...o, grp: ``, eSep: a.rows.length ? `1px dashed #E3D2CC` : `none` });
            }),
              (t.sections = [
                {
                  ...(i || t.sections.find((e) => e.id === `zoning`) || t.sections[0] || {}),
                  id: `setbacks`,
                  bId: `b-setbacks`,
                  icon: _t(bt.setbacks),
                  isSite: !1,
                  title: i ? i.title : `Setbacks`,
                  q: `How close to the lot lines can I build?`,
                  sub: i ? i.sub : `How far the house must stay from each lot line.`,
                  groups: r,
                },
              ].concat(t.sections.filter((e) => e.id !== `setbacks`))));
          }
          let r = t.sections.flatMap((e) => e.groups.flatMap((e) => e.rows)),
            a = (t.bLimits || [])
              .filter((t) => t !== e && !/^Density|^Units allowed|parking/i.test(t.k || ``))
              .flatMap((e) => {
                let t = e.proofs || [],
                  i = t
                    .filter((e) => e.m !== `k`)
                    .map((e) => e.t)
                    .join(`; `),
                  a = t
                    .filter((e) => e.m === `k`)
                    .map((e) => e.t)
                    .join(`; `),
                  o = String(e.k).toLowerCase(),
                  s = r.find((e) => {
                    let t = String(e.n).toLowerCase();
                    return t === o || (t.includes(` `) && o.endsWith(` ` + t));
                  });
                return s
                  ? (Object.assign(s, n({ ...s, src: s.src || i, note: s.note || e.why || ``, how: s.how || a })), [])
                  : [
                      {
                        ...n({
                          n: e.k,
                          v: e.a || ``,
                          m: (t.find((e) => e.m !== `k`) || { m: `c` }).m,
                          src: i,
                          note: e.why || ``,
                          how: a,
                          binding: !!e.binding,
                        }),
                        icon: yt(e.k),
                      },
                    ];
              }),
            o = t.sections.findIndex((e) => e.id === `zoning`);
          (a.length &&
            o >= 0 &&
            (a.forEach((e, t) => {
              e.eSep = t ? `1px dashed #E3D2CC` : `none`;
            }),
            (t.sections[o] = {
              ...t.sections[o],
              groups: [
                {
                  title: `What limits the house`,
                  sub: `The rules that set the size of the house, and the code they come from.`,
                  icon: yt(`coverage`),
                  rows: a,
                },
              ].concat(t.sections[o].groups),
            })),
            (t.bLimits = []));
        }
        let a = !d || !!(d.altOpts && d.altOpts.length);
        ((t.showOptions = !Ee && a && (d ? !0 : p)),
          (t.showLimits = !1),
          (t.showLot = !1),
          (t.showUses = !(d && d.tier3)),
          (t.showVerify = !(d && (d.tier3 || d.tier2))),
          (t.showCannot = !!(t.cannot && t.cannot.length)));
        {
          let e = t.ring || {},
            n = parseInt(e.pct, 10);
          /1 [−-] ([\d,]+) ÷ ([\d,]+)/.exec(e.tip || ``);
          let r = /development/.test(e.tip || ``),
            i = !!t.isMFR && !r,
            a = r ? `this development` : `this lot`,
            o = r ? `the buildings` : i ? `the building` : `the home`,
            s = `The share of what the city allows ` + (r ? `for ` : `on `) + a + ` that isn’t built yet.`,
            c = s + ` 0% means ` + o + ` is already as big as the zoning allows.`;
          if (!isNaN(n)) {
            let e = r ? `have` : `has`;
            c =
              n <= 0
                ? s + ` At 0%, ` + o + ` is already as big as the zoning allows.`
                : n > 50
                  ? s + ` At ` + n + `%, most of what the zoning allows is still unbuilt, so ` + o + ` ` + e + ` plenty of room to grow.`
                  : n > 25
                    ? s + ` At ` + n + `%, a good part of what the zoning allows is still unbuilt, so ` + o + ` ` + e + ` some room to grow.`
                    : s +
                      ` At ` +
                      n +
                      `%, ` +
                      o +
                      ` already ` +
                      (r ? `use` : `uses`) +
                      ` most of what the zoning allows, so there’s a little room left to grow.`;
          }
          t.ring = { ...e, tipTxt: c };
        }
        {
          let e = (t.sources || []).find((e) => /zoning|hillside rules/i.test(e.d || ``)) || {
              s: (d && d.codeName) || (d && d.town && !/Larchmere/.test(d.town) ? d.town + ` zoning code` : `Larchmere Township Code, Ch. 245`),
            },
            n =
              String(e.s || `the local zoning code`)
                .replace(/\s*\((?:amended|as of|updated)?\s*[A-Z][a-z]{2,8}\.? (?:19|20)\d{2}\)/g, ``)
                .replace(/,\s*(?:19|20)\d{2}$/, ``)
                .replace(/\s*\([^)]*\d[^)]*\)/g, ``)
                .trim() || `local zoning code`,
            r = /township/i.test(n) ? `the township` : /county/i.test(n) ? `the county` : `the city`;
          t.verify = {
            ...(t.verify || {}),
            codeLine:
              `Every rule was checked against the ` +
              n.replace(/^the /i, ``) +
              `. Rules that depend on how ` +
              r +
              ` applies the code are marked Advisory, with the question to ask.`,
          };
        }
        ((t.heroIllus = t.noMax ? { show: !0, no: !1, src: jt } : { show: !1, no: !0, src: `` }),
          (t.draft = d && d.draft ? { show: !0, title: d.draft.title, items: d.draft.items.map((e) => ({ t: e })) } : { show: !1, title: ``, items: [] }),
          (t.isCond = V === `sfrCond` || V === `mfrCond`),
          (t.condMath = !!t.hasOptMath));
        let o = new Set(t.sections.map((e) => `b-` + e.id));
        {
          let e = V === `notAllowed` || V === `error`;
          ((t.showGS = !e),
            (t.showSrc = !e && !Ce),
            V === `notAllowed` && (t.sections = (t.sections || []).filter((e) => e.id !== `zoning`)),
            e &&
              ((t.sections = (t.sections || []).filter((e) => e.id !== `home`)),
              (t.showUses = !1),
              (t.showVerify = !1),
              (t.showCannot = !1),
              (t.showVerified = !1)));
        }
        {
          let n = {
              wren: {
                lead: `418 Wren Hollow Lane sits in Larchmere Township’s R-40 Low Density Residential zone, meant for single-family homes on large lots with open, landscaped yards. A single-family home is allowed by right, and no historic district, HOA or special overlay applies to this lot.`,
                more: [
                  `What shapes a project here: R-40 lets roofed buildings cover 20% of the lot, up to 35\xA0ft (30\xA0ft with a flat roof) and 2.5\xA0stories, with 35\xA0ft front, 15\xA0ft side and 30\xA0ft rear setbacks.`,
                  `An attached ADU is allowed by right; a detached ADU needs Planning Board approval.`,
                ],
              },
              linden27: {
                lead: `27 Linden Street sits in Larchmere Township’s R-7.5 Single-Family Residential zone, inside a local historic district. A single-family home is allowed by right, and exterior changes, additions and demolition need a Certificate of Appropriateness from the Historic Preservation Commission.`,
                more: [
                  `What shapes a project here: R-7.5 lets the house cover 30% of the lot with a 0.50 floor area ratio, up to 30\xA0ft and 2.5\xA0stories, with 18\xA0ft front, 6\xA0ft side and 25\xA0ft rear setbacks. Roofs facing the street are pitched.`,
                  `A detached ADU is allowed by right with historic review, and ADUs do not count toward density.`,
                ],
              },
              linden: {
                lead: `41 Linden Street sits in Larchmere Township’s MR-1 Mixed Residential zone, inside a local historic district. Single-family homes need Planning Board approval here, and exterior changes need a Certificate of Appropriateness from the Historic Preservation Commission.`,
                more: [
                  `What shapes a project here: MR-1 lets the house cover 30% of the lot with a 0.50 floor area ratio, up to 30\xA0ft and 2.5\xA0stories, with 18\xA0ft front, 6\xA0ft side and 25\xA0ft rear setbacks. Roofs facing the street are pitched.`,
                  `The zone also allows offices, retail under 2,000 ft² and home occupations by right. A detached ADU is allowed by right with historic review.`,
                ],
              },
              bonus: {
                lead: `77 Aspen Way sits in Larchmere Township’s R-20 Single-Family Residential zone. A single-family home is allowed by right, and the zone adds a 20% floor area bonus on top of the base floor area ratio.`,
                more: [
                  `What shapes a project here: R-20 lets the house cover 25% of the lot with a 0.30 floor area ratio plus the bonus, up to 30\xA0ft and 2.5\xA0stories, with 30\xA0ft front, 10\xA0ft side and 30\xA0ft rear setbacks.`,
                  `A detached ADU and a home occupation are allowed by right, and ADUs do not count toward density. A house of worship needs a Planning Board hearing.`,
                ],
              },
              tuxedo: {
                lead: `5502 Tuxedo Terrace sits in the City of Los Angeles’ RE9-1D-HCR zone: RE9 Residential Estate, Height District 1, with the Hillside Construction Regulation overlay. A single-family home is allowed by right.`,
                more: [
                  `What shapes a project here: the max home size is 3,275 ft² and the home already has 3,282 ft², so a remodel adds no floor area. A rebuild reaches 3,930 ft² with the 655 ft² hillside bonus.`,
                  `Before you plan: the HCR overlay adds grading and hauling rules, and an ADU depends on whether the lot is in a Very High Fire Hazard Severity Zone.`,
                ],
              },
              canyon: {
                lead: `1120 Larchmere Canyon Drive sits in Beverly Hills’ R-1 zone, inside the Hillside Area, where house size, grading and height follow the slope so new building fits the natural landform. A single-family home is allowed by right.`,
                more: [
                  `What shapes a project here: floor area depends on the level pad and the slope, which caps this home at 4,650 ft². Height is 33\xA0ft with a sloped roof (25% pitch or more) or 28\xA0ft with a flat roof, with 25\xA0ft front, 12\xA0ft side and 22.5\xA0ft rear setbacks.`,
                  `Building more than 1,000 ft² off the pad, going above the height envelope or passing 15,000 ft² with basements needs a Hillside R-1 permit. An ADU is allowed under California ADU law, 4\xA0ft from the side and rear lot lines.`,
                ],
              },
              ag: {
                lead: `980 Orchard Road sits in Larchmere Township’s A Agricultural zone, which allows one single-family home per lot. The home is allowed by right, along with farming, orchards, barns and stables.`,
                more: [
                  `What shapes a project here: the A zone lets the house cover 10% of the lot, up to 35\xA0ft and 2\xA0stories, with 50\xA0ft front, 25\xA0ft side and 50\xA0ft rear setbacks. Lots need at least 1\xA0acre.`,
                  `A detached ADU is allowed by right, and ADUs do not count toward density. A farm stand over 400 ft² needs a Planning Board hearing.`,
                ],
              },
              agBig: {
                lead: `13702 NW 112th Avenue sits in the City of Alachua’s A Agricultural zone, which allows one single-family home per lot, or two if the property is homesteaded. The home and agriculture are allowed by right.`,
                more: [
                  `What shapes a project here: the A zone lets buildings cover 20% of the lot, up to 65\xA0ft and 2\xA0stories, with a 30\xA0ft front setback and 25\xA0ft side and rear setbacks.`,
                  `The zone’s minimum lot is 5\xA0acres. This lot is a legal lot of record, so it qualifies for a home.`,
                ],
              },
              twofam: {
                lead: `36 Birch Lane sits in Larchmere Township’s R-2 Two-Family Residential zone. A two-family home is single-family attached: Units A and B sit side by side on one lot with a shared wall, and it is allowed by right.`,
                more: [
                  `What shapes a project here: R-2 lets the house cover 35% of the lot with a 0.60 floor area ratio, up to 35\xA0ft and 2.5\xA0stories, with 25\xA0ft front, 7\xA0ft side and 25\xA0ft rear setbacks. Each home needs 5,000 ft² of lot, so this lot holds 2\xA0homes.`,
                  `ADUs are allowed with single-family homes only, so not with a two-family home. The shared wall needs a 1-hour fire separation.`,
                ],
              },
              sfaTown: {
                lead: `14 Juniper Row sits in Larchmere Township’s RA-5 Attached Residential zone, for single-family attached homes on their own unit lots. A townhome on its own lot is allowed by right.`,
                more: [
                  `What shapes a project here: RA-5 lets the home cover 50% of its unit lot with a 1.00 floor area ratio, up to 35\xA0ft and 3\xA0stories, with a 10\xA0ft front setback, no side setback at the shared walls and a 15\xA0ft rear setback.`,
                  `Each unit lot holds 1\xA0home, and ADUs are not allowed on unit lots. Check your HOA documents or party wall agreement before you design.`,
                ],
              },
              sfaTwin: {
                lead: `62 Alder Court, Unit B sits in Larchmere Township’s RA-5 Attached Residential zone, for single-family attached homes on their own unit lots. Townhomes and twin homes are allowed by right, and this home already uses all the floor area the zone allows.`,
                more: [
                  `What shapes a project here: RA-5 lets the home cover 45% of its unit lot with a 0.70 floor area ratio, up to 35\xA0ft and 2.5\xA0stories, with 15\xA0ft front, 5\xA0ft side and 20\xA0ft rear setbacks.`,
                  `Each unit lot holds 1\xA0home, and ADUs are not allowed on unit lots.`,
                ],
              },
              sfaUnk: {
                lead: `88 Sumac Court, Unit 4 sits in Larchmere Township’s R-3 Multiple-Family Residential zone. Records show an attached home but not which kind, and attached homes here need a use permit from the Zoning Administrator.`,
                more: [
                  `What shapes a project here: R-3 lets the home cover 50% of its unit lot with a 0.80 floor area ratio, up to 30\xA0ft and 2\xA0stories, with 15\xA0ft front, 5\xA0ft side and 15\xA0ft rear setbacks.`,
                  `Each unit lot holds 1\xA0home. Confirm the home type and permit path with the township, and check HOA documents for shared walls and roofs.`,
                ],
              },
              mfr2fam: {
                lead: `319 Dune Road sits in Larchmere Township’s RM-20 Multifamily Residential zone. A two-family home is single-family attached, with 2\xA0units on a shared wall. It is allowed by right, and this lot already holds the 2\xA0units the zone allows.`,
                more: [
                  `What shapes a project here: RM-20 lets the building cover 40% of the lot, up to 30\xA0ft and 2\xA0stories, with 20\xA0ft front, 6\xA0ft side and 20\xA0ft rear setbacks. Each unit needs 3,600 ft² of lot.`,
                  `Fire safety rules for shared walls vary by state. Confirm them with your local building department.`,
                ],
              },
              maple: {
                lead: `2215 Maple Crest Drive, Unit A sits in Larchmere Township’s RM-8 Multifamily Residential zone. A duplex is single-family attached, with Units A and B side by side on a shared wall, and it is allowed by right.`,
                more: [
                  `What shapes a project here: RM-8 lets the building cover 35% of the lot with a 0.60 floor area ratio, up to 35\xA0ft and 2.5\xA0stories, with 25\xA0ft front, 7\xA0ft side and 25\xA0ft rear setbacks. Each home needs 5,000 ft² of lot, so this lot holds 2\xA0homes.`,
                  `ADUs are allowed with single-family homes only, so not with a duplex. The shared wall needs a 1-hour fire separation.`,
                ],
              },
              triplex: {
                lead: `3716 Hawthorne Avenue sits in Larchmere Township’s RM-12 Multifamily Residential zone. Two-family homes and triplexes are allowed by right, and this lot already holds the 3\xA0units the zone allows.`,
                more: [
                  `What shapes a project here: RM-12 lets the building cover 50% of the lot with a 0.90 floor area ratio, up to 35\xA0ft and 3\xA0stories, with 10\xA0ft front, 5\xA0ft side and 10\xA0ft rear setbacks. Each unit needs 1,600 ft² of lot.`,
                  `Fire safety rules for shared walls vary by state. Confirm them with your local building department.`,
                ],
              },
              fourplex: {
                lead: `3733 Hawthorne Avenue sits in Larchmere Township’s RM-12 Multifamily Residential zone. Two-family homes, triplexes and fourplexes are allowed by right, and this lot already holds the 4\xA0units the zone allows.`,
                more: [
                  `What shapes a project here: RM-12 lets the building cover 50% of the lot with a 1.00 floor area ratio, up to 35\xA0ft and 3\xA0stories, with 10\xA0ft front, 5\xA0ft side and 10\xA0ft rear setbacks. A fourplex needs 1,250 ft² of lot per unit.`,
                  `Fire safety rules for shared walls vary by state. Confirm them with your local building department.`,
                ],
              },
              mfr: {
                lead: `1650 Laurel Court sits in Larchmere Township’s RM-16 Multifamily Residential zone, where apartments and buildings with 3 or more units are allowed by right.`,
                more: [
                  `What shapes a project here: RM-16 lets buildings cover 35% of the lot with a 0.60 floor area ratio, up to 40\xA0ft and 3\xA0stories, with 25\xA0ft front, 7\xA0ft side and 25\xA0ft rear setbacks.`,
                  `Each unit needs 2,500 ft² of lot, so this lot holds up to 7\xA0units. It has 4 today.`,
                ],
              },
              mfrCatch: {
                lead: `1650 Laurel Court sits in Larchmere Township’s RM-16 Multifamily Residential zone. Records show a multifamily building but not which kind or how many units it has. RM-16 allows multifamily by right, so this report uses the broad multifamily rules.`,
                more: [
                  `What shapes a project here: RM-16 lets buildings cover 35% of the lot with a 0.60 floor area ratio, up to 40\xA0ft and 3\xA0stories, with 25\xA0ft front, 7\xA0ft side and 25\xA0ft rear setbacks.`,
                  `Each unit needs 2,500 ft² of lot, so this lot holds up to 7\xA0units. Confirm the building type and unit count with the township before you plan.`,
                ],
              },
              t2b: {
                lead: `816 Calloway Street sits in Fairview Township’s R-2 Residential zone, where a single-family detached home is allowed by right.`,
                more: [
                  `What shapes a project here: R-2 lets the house cover 35% of the lot, up to 30\xA0ft and 2\xA0stories, with 25\xA0ft front, 7\xA0ft side and 25\xA0ft rear setbacks.`,
                  `These rules come from the Fairview Township Zoning Code and have not yet been reviewed by our team.`,
                ],
              },
            }[u] || (d && d.bzNbhd),
            r = !!e.nbOpen;
          t.nbhd = n
            ? {
                show: !0,
                lead: n.lead,
                more: n.more.map((e) => ({ t: e })),
                cls: r ? ` open` : ``,
                hidden: r ? `false` : `true`,
                exp: r ? `true` : `false`,
                btn: r ? `See less` : `See more`,
                rot: r ? `rotate(180deg)` : `none`,
                toggle: () => this.setState({ nbOpen: !r }),
              }
            : { show: !1, lead: ``, more: [], cls: ``, hidden: `true`, exp: `false`, btn: ``, rot: `none`, toggle: null };
        }
        ((t.showIntro = !!t.hasMax && !t.nbhd.show),
          (t.bToc = t.bToc.filter(
            (e) =>
              !(e.id === `b-words` && !t.showGS) &&
              !(e.id === `b-options` && !t.showOptions) &&
              !(e.id === `b-limits` && !t.showLimits) &&
              !(e.id === `b-lot` && !t.showLot) &&
              !(e.id === `b-cannot` && !t.showCannot) &&
              !(Ae.includes(e.id) && !o.has(e.id)),
          )));
        let c = (e) => (t) => {
            (t && t.stopPropagation && t.stopPropagation(), clearTimeout(this._codeT), this.setState({ code: e, codeClosing: !1 }));
          },
          l = (e) => {
            let t = rt(e);
            return { hasCode: t.has, noCode: !t.has, codeRef: t.ref, openCode: t.has ? c(t.ref) : null };
          };
        ((t.sections = t.sections.map((e) => ({
          ...e,
          groups: e.groups.map((t) => ({
            ...t,
            rows: t.rows.map((n) => {
              let r = rt((n.src || ``) + ` ` + n.v),
                i = r.has ? r.ref : nt(u, e.id, t.title, n.n),
                a = l(i),
                o = { ...n, cite: i, ...a, src: n.src || (a.hasCode ? `` : i) };
              return {
                ...o,
                openMark: (e) => {
                  (e && e.stopPropagation && e.stopPropagation(), this.setState({ mInfo: o, code: null }));
                },
              };
            }),
          })),
        }))),
          (t.useCards = (t.useCards || []).map((e) => ({
            ...e,
            groups: e.groups.map((e) => ({
              ...e,
              items: e.items.map((e) => {
                let t = l(e.ref);
                return { ...e, isCode: t.hasCode, notCode: !1, openCode: t.openCode };
              }),
            })),
          }))));
        {
          let n = e.ucOpen || { 0: !0 };
          t.useCards = t.useCards.map((e, t) => {
            let r = e.groups.reduce((e, t) => e + t.items.length, 0),
              i = !!n[t];
            return {
              ...e,
              count: r + (r === 1 ? ` use` : ` uses`),
              exp: i ? `true` : `false`,
              shut: i ? `` : ` shut`,
              toggle: () => this.setState({ ucOpen: { ...n, [t]: !i } }),
            };
          });
        }
        t.bLimits = (t.bLimits || []).map((e) => ({ ...e, proofs: e.proofs.map((e) => ({ ...e, ...l(e.t) })) }));
        let f = e.mInfo || this._lastMi,
          m = f ? rt((f.cite || ``) + ` ` + (f.src || ``) + ` ` + (f.v || ``)) : { has: !1 };
        t.mInfo = {
          ...t.mInfo,
          src: m.has && m.ref && String(t.mInfo.src || ``).trim() === m.ref ? `` : t.mInfo.src,
          hasCode: m.has,
          codeRef: m.ref || ``,
          codeTitle: m.title || ``,
          codeText: m.text || ``,
          openCode: m.has ? c(m.ref) : null,
        };
        let h = e.code ? rt(e.code) : null;
        ((t.codeModal = {
          open: !!h,
          ref: h ? h.ref : ``,
          title: h ? h.title : ``,
          text: h ? h.text : ``,
          sym: et.c,
          status: `Confirmed by the Underbuilt Data Team on ` + (d ? d.verifyDate : `Oct 8, 2026`) + `, against the code as amended Mar 2026`,
          cls: e.codeClosing ? ` closing` : ``,
          close: () => this._closeCode(),
          stop: (e) => {
            e && (e.stopPropagation(), e.currentTarget && e.currentTarget.tagName === `A` && e.preventDefault());
          },
          toGlossary: () => g(lt[0]),
        }),
          (t.srcModal = {
            open: !!e.srcOpen,
            hidden: e.srcOpen ? `false` : `true`,
            vis: e.srcOpen ? `visible` : `hidden`,
            op: +!!e.srcOpen,
            tf: e.srcOpen ? `translateX(0)` : `translateX(calc(100% + 24px))`,
            count: String((t.sources || []).length),
            items: (t.sources || []).map((e) => ({
              d: e.d,
              s: String(e.s || ``)
                .replace(/\s*\((?:amended|as of|updated)?\s*[A-Z][a-z]{2,8}\.? (?:19|20)\d{2}\)/g, ``)
                .replace(/,\s*(?:19|20)\d{2}$/, ``),
            })),
            openIt: () => this.setState({ srcOpen: !0, code: null, mInfo: null, gloss: !1 }),
            close: () => this._closeSrc(),
          }));
        {
          let e = /^(What the )(.+? district)( allows.*)$/.exec(t.useZoneLine || ``);
          if (e) {
            let n = e[2],
              r = (t.sections || [])
                .flatMap((e) => (e.groups || []).flatMap((e) => e.rows || []))
                .find((e) => /^district intent$/i.test(String(e.n || e.k || ``))),
              i =
                (r && r.v ? String(r.v).replace(/\.?$/, `. `) : ``) +
                `The zoning district sets what can be built on this lot: the uses, height, setbacks and how much of the lot a home may cover.`;
            (t.glossary || []).some((e) => e.t === n) || (t.glossary = [{ t: n, d: i }].concat(t.glossary || []));
            let a = n.replace(/ district$/, ``),
              o = {
                n: `District`,
                v:
                  (d && d.zoneFull) ||
                  {
                    "R-40": `R-40 Low Density Residential`,
                    "R-1": `R-1 Single-Family, Hillside Area`,
                    "R-15": `R-15 Single-Family Residential`,
                    "RM-8": `RM-8 Multifamily Residential`,
                    "RM-12": `RM-12 Multifamily Residential`,
                    "RM-16": `RM-16 Multifamily Residential`,
                  }[a] ||
                  a,
                m: d && d.tier2 ? `a` : `c`,
                cite: nt(u, `zoning`, `District and building rules`, `District`),
                src: ``,
              };
            t.zoneLink = {
              has: !0,
              no: !1,
              pre: e[1],
              t: n,
              post: e[3],
              go: (e) => {
                (e && e.stopPropagation && e.stopPropagation(), this.setState({ mInfo: o, code: null, gloss: !1, srcOpen: !1 }));
              },
            };
          } else t.zoneLink = { has: !1, no: !0, pre: ``, t: ``, post: ``, go: null };
        }
        let g = (e) => {
            (this.setState({ code: null, mInfo: null, srcOpen: !1, gloss: !0, glossFocus: e || null }),
              e &&
                setTimeout(() => {
                  let n = (t.glossary || []).findIndex((t) => t.t === e),
                    r = document.getElementById(`g-` + n);
                  r && r.scrollIntoView && r.scrollIntoView({ block: `center`, behavior: `smooth` });
                }, 120));
          },
          _ = !!e.gloss;
        return (
          (t.gloss = {
            open: _,
            hidden: _ ? `false` : `true`,
            vis: _ ? `visible` : `hidden`,
            op: +!!_,
            tf: _ ? `translateX(0)` : `translateX(calc(100% + 24px))`,
            fab: (e.v === `B` || s) && !_,
            count: String((t.glossary || []).length),
            openIt: () => g(null),
            close: () => this.setState({ gloss: !1, glossFocus: null }),
            items: (t.glossary || []).map((t, n) => ({ ...t, id: `g-` + n, bg: e.glossFocus === t.t ? `#FAF1ED` : `transparent` })),
          }),
          t
        );
      };
    if (((z.isWren = !d), (z.notWren = !!d), (z.wrenMax = !d && p), (z.altMax = !!d && p), !d))
      return (
        B(Je),
        Object.assign(z, {
          side: {
            city: `Larchmere Township`,
            addr: `418 Wren Hollow Ln, Larchmere Township, NJ 08799`,
            photo: k[`assets/home-418-wren.jpg`],
            photoAlt: `418 Wren Hollow Lane`,
            pill: f.zonePill,
            stats: St([
              [`4`, `Bed`],
              [`2.5`, `Bath`],
              [`2,640`, `ft² Home`],
              [`0.55`, `/ac Lot`],
              [`1987`, `Built`],
            ]),
            record: G([
              [`APN`, `1204-0031-007`],
              [`Lot size`, `24,000\xA0ft²`],
              [`Dimensions`, `120 × 200\xA0ft`],
              [`Lot type`, `Interior`],
              [`County`, `Ocean Bay`],
              [`Report type`, f.label],
              [`Units allowed`, f.units],
            ]),
            prepared: `Prepared Oct 8, 2026 · UB-000184 v3`,
          },
          ring: {
            noTop: `–`,
            noLabel: `Not scored`,
            pct: `78`,
            dash: `254.8 326.7`,
            aria: `78% underbuilt`,
            tip: `Share of the lot’s allowed floor area that is not built yet: 1 − 2,640 ÷ 12,000.`,
          },
          optIntro: `Lot coverage is what limits your build. The house can cover no more than 20% of the lot, and the setbacks leave much more room than that, so coverage sets the maximum footprint (the drawing shows both). We confirmed 37 of 41 rules against the township code (Ch. 245). Confirm the remaining 4 with the township before you finalize plans.`,
          scoreBox: {
            body: `The score and the 12,000\xA0ft² maximum count only what you can build by right. Anything that needs a conditional or special use approval gets no max build score, because the outcome depends on a hearing.`,
            byRight: `Single-family home, additions within limits, attached ADU. Building permit only.`,
            cond: `Detached ADU, bed and breakfast. Needs zoning officer or Planning Board approval.`,
          },
          lot: {
            sub: `Setbacks and the buildable area laid over an aerial view of the lot.`,
            aerial: ``,
            aerialAlt: ``,
            buildTitle: ``,
            buildSub: ``,
            renders: [],
            note: ``,
          },
          altOpts: [],
          altOptNote: ``,
          hasOptMath: !1,
          optMath: { title: ``, sub: ``, rows: [] },
          verify: { date: `Oct 8, 2026`, ok: `37`, adv: `4`, src: String(dt.length) },
          banner: at(null),
          showVerified: !0,
          hasApplies: !1,
          applies: { title: ``, sub: ``, contacts: [], items: [] },
        }),
        je(he(z))
      );
    let Me = ue(d.sections),
      Ne = B(d.sections),
      Pe = d.glossary || Ct,
      Fe = d.sources || wt,
      Ie = {
        noTop: `–`,
        noLabel: `Not scored`,
        ...(d.ring || { pct: ``, dash: `0 326.7`, aria: `Not scored`, tip: `Not scored: the max build needs a by-right approval path.` }),
      };
    return je(
      he(
        Object.assign(z, {
          side: d.side,
          ring: Ie,
          hero: d.hero,
          rt: f,
          banner: at(d.banner || it(d)),
          showVerified: d.verified !== !1,
          hasApplies: !!d.applies,
          applies: {
            title: `What still applies without zoning`,
            sub: `No zoning removes one layer of rules, not all of them.`,
            contacts: [],
            items: [],
            ...(d.applies || {}),
          },
          lot: { ...d.lot, hasBuild: !!(d.lot.renders && d.lot.renders.length) },
          keyfacts: d.keyfacts.map((e) => ({ ...e, icon: de(e) })),
          verifiedText: d.verifiedText,
          useZoneLine: d.useZoneLine,
          useCards: Xe.map((e) => ({
            ...e,
            groups: e.groups
              .map((e) => ({ label: e.label, items: (d.uses[e.src] || []).map((e) => ({ ...e, fw: e.mine ? 700 : 400 })) }))
              .filter((e) => e.items.length),
          })).filter((e) => e.groups.length),
          reviewRows: d.reviewRows.map((e) => ({ k: e.k, v: e.v, sym: ot[e.s] })),
          scoreNote: d.scoreNote,
          scoreBox: d.scoreBox,
          optIntro: d.optIntro,
          altOpts: (d.altOpts || []).map((e) => ({ ...e, rows: e.rows.filter((e) => e.k !== `Approval`), dc: e.delta === `Today` ? `#605b57` : `#38514a` })),
          altOptNote: d.altOptNote || ``,
          hasOptMath: !!d.optMath,
          optMath: d.optMath ? { ...d.optMath, rows: d.optMath.rows.map(n) } : { title: ``, sub: ``, rows: [] },
          bLimits: pe(d.bLimits),
          limits: d.limits.map(n),
          sections: Me,
          cannot: d.cannot,
          nextSteps: d.next,
          glossary: Pe,
          glossaryItems: Pe.map((e) => ({ question: e.t, answer: e.d })),
          sources: Fe,
          disclaimer: d.disclaimer || Tt,
          verify: { date: d.verifyDate, ok: String(Ne.ok), adv: String(Ne.adv), src: String(Fe.length) },
        }),
      ),
    );
  }
};
{
  let e = (e) =>
    (e || []).forEach((e) => {
      ((e.groups = (e.groups || []).filter((e) => e.title !== `Terrain`)),
        e.id === `home` && ((e.title = `Existing home`), (e.sub &&= e.sub.replace(/,? plus slope and level ground/, ``))));
    });
  (e(Je),
    Object.keys(X).forEach((t) => {
      t !== `canyon` && X[t] && !X[t].hillside && e(X[t].sections);
    }));
}
function bn(e) {
  return e === `all` ? `wren` : e;
}
var xn = [
  [`canyon`, `zoning`, `Hillside rules`],
  [`canyon`, `home`, `Terrain`],
  [`ag`, `site`, `Agricultural buildings`],
  [`twofam`, `density`, `Other attached-home options`],
  [`harbor`, `density`, `Townhome rules in this zone`],
];
function Sn(e, t) {
  let n = t(`canyon`),
    r = t(`harbor`),
    i = t(`cypress`),
    a = t(`sfaTown`),
    o = t(`twofam`);
  ((e.banner = n.banner),
    (e.showIntro = !!e.optIntro),
    (e.altOptNote ||= o.altOptNote),
    (e.condMath = !0),
    (e.optMath = r.optMath),
    (e.hasApplies = !0),
    (e.applies = i.applies),
    (e.sfaNote = a.sfaNote),
    (e.hasSfaNote = !!e.sfaNote),
    (e.devNote = r.devNote),
    (e.hasDevNote = !!e.devNote),
    (e.hillNote = n.hillNote),
    (e.hasHillNote = !!e.hillNote),
    (e.isMFR = !0),
    (e.sections = e.sections.map((e) => {
      let n = xn
        .filter(([, t, n]) => t === e.id && !e.groups.some((e) => e.title === n))
        .map(([n, , r]) => (t(n).sections.find((t) => t.id === e.id) || { groups: [] }).groups.find((e) => e.title === r))
        .filter(Boolean);
      return n.length ? { ...e, groups: [...e.groups, ...n] } : e;
    })));
}
var Cn = 364e3;
function wn(e) {
  let [t, n] = e[0],
    r = Math.cos((n * Math.PI) / 180),
    i = ([e, i]) => [(e - t) * r * Cn, (i - n) * Cn],
    a = ([e, i]) => [t + e / (r * Cn), n + i / Cn],
    o = 1,
    s = 0,
    c = 0;
  for (let t = 0; t < e.length - 1; t++) {
    let [n, r] = i(e[t]),
      [a, l] = i(e[t + 1]),
      u = Math.hypot(a - n, l - r);
    u > c && ((c = u), (o = (a - n) / u), (s = (l - r) / u));
  }
  let l = (e) => {
      let [t, n] = i(e);
      return [t * o + n * s, -t * s + n * o];
    },
    u = ([e, t]) => a([e * o - t * s, e * s + t * o]),
    d = e.map(l);
  return {
    local: l,
    world: u,
    pts: d,
    box: { a0: Math.min(...d.map((e) => e[0])), a1: Math.max(...d.map((e) => e[0])), b0: Math.min(...d.map((e) => e[1])), b1: Math.max(...d.map((e) => e[1])) },
  };
}
function Tn(e) {
  let { pts: t } = wn(e),
    n = 0,
    r = 1 / 0;
  for (let e = 0; e < t.length - 1; e++) {
    let i = (t[e][0] + t[e + 1][0]) / 2;
    i < r && ((r = i), (n = e));
  }
  return n;
}
function En([e, t], n) {
  let r = !1;
  for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
    let [o, s] = n[i],
      [c, l] = n[a];
    s > t != l > t && e < ((c - o) * (t - s)) / (l - s) + o && (r = !r);
  }
  return r;
}
var Dn = (e, t = {}) => ({ type: `Feature`, properties: t, geometry: { type: `Polygon`, coordinates: [e] } }),
  On = (e) => ({ type: `FeatureCollection`, features: e });
function kn(e) {
  let t = 0,
    n = 0,
    r = 0;
  for (let i = 0; i < e.length - 1; i++) {
    let [a, o] = e[i],
      [s, c] = e[i + 1],
      l = a * c - s * o;
    ((t += l), (n += (a + s) * l), (r += (o + c) * l));
  }
  return t ? [n / (3 * t), r / (3 * t)] : e[0];
}
function An(e, t = 1.2) {
  let n = document.createElement(`canvas`);
  n.width = n.height = 32;
  let r = n.getContext(`2d`);
  ((r.strokeStyle = e), (r.lineWidth = t * 2), r.beginPath());
  for (let e = -16; e <= 80; e += 16) (r.moveTo(e + 2, -2), r.lineTo(e - 32 - 2, 34));
  return (r.stroke(), r.getImageData(0, 0, 32, 32));
}
var jn = {
    wren: {
      id: `4344-020-014`,
      addr: `601 N Canon Drive`,
      lotFt2: 22983,
      footFt2: 2463,
      ring: [
        [-118.405495, 34.075371],
        [-118.405693, 34.075248],
        [-118.405891, 34.075122],
        [-118.406033, 34.075028],
        [-118.406175, 34.074932],
        [-118.406368, 34.075102],
        [-118.405889, 34.075422],
        [-118.405655, 34.075578],
        [-118.405495, 34.075371],
      ],
      bldg: [
        [-118.405712, 34.075396],
        [-118.405651, 34.07533],
        [-118.405749, 34.075267],
        [-118.405763, 34.075281],
        [-118.405826, 34.07524],
        [-118.405931, 34.075351],
        [-118.405862, 34.075396],
        [-118.405821, 34.075351],
        [-118.405812, 34.075357],
        [-118.405797, 34.075341],
        [-118.405712, 34.075396],
      ],
    },
    linden27: {
      id: `144A203   143`,
      addr: `3374 Berkeley Avenue`,
      lotFt2: 7459,
      footFt2: 1133,
      ring: [
        [-118.274371, 34.089687],
        [-118.274447, 34.089566],
        [-118.274008, 34.089375],
        [-118.273931, 34.089497],
        [-118.274371, 34.089687],
      ],
      bldg: [
        [-118.274211, 34.08961],
        [-118.274258, 34.089543],
        [-118.274279, 34.089552],
        [-118.274276, 34.089556],
        [-118.274375, 34.089593],
        [-118.274336, 34.089664],
        [-118.274211, 34.08961],
      ],
    },
    linden: {
      id: `141A207   260`,
      addr: `2260 Reservoir Street`,
      lotFt2: 7486,
      footFt2: 1157,
      ring: [
        [-118.265698, 34.079795],
        [-118.265551, 34.079731],
        [-118.265328, 34.080099],
        [-118.265474, 34.080163],
        [-118.265698, 34.079795],
      ],
      bldg: [
        [-118.265496, 34.080107],
        [-118.265454, 34.080089],
        [-118.265448, 34.080099],
        [-118.2654, 34.080079],
        [-118.265422, 34.080045],
        [-118.265417, 34.080043],
        [-118.26546, 34.07998],
        [-118.265502, 34.079998],
        [-118.265497, 34.080005],
        [-118.26551, 34.080011],
        [-118.265515, 34.080003],
        [-118.265539, 34.080013],
        [-118.265533, 34.080023],
        [-118.265545, 34.080027],
        [-118.265496, 34.080107],
      ],
    },
    bonus: {
      id: `4344-008-029`,
      addr: `603 N Crescent Drive`,
      lotFt2: 15636,
      footFt2: 1471,
      ring: [
        [-118.404429, 34.076255],
        [-118.404931, 34.07603],
        [-118.405082, 34.076243],
        [-118.40457, 34.076473],
        [-118.404429, 34.076255],
      ],
      bldg: [
        [-118.404845, 34.076141],
        [-118.404809, 34.076086],
        [-118.404934, 34.076031],
        [-118.404979, 34.076102],
        [-118.404974, 34.076104],
        [-118.404985, 34.07612],
        [-118.404996, 34.076116],
        [-118.405014, 34.076144],
        [-118.404959, 34.076168],
        [-118.404946, 34.076149],
        [-118.404941, 34.076151],
        [-118.404925, 34.076126],
        [-118.404906, 34.076134],
        [-118.404897, 34.076119],
        [-118.404845, 34.076141],
      ],
    },
    lotCorner: {
      id: `4341-015-002`,
      addr: `502 N Maple Drive`,
      lotFt2: 11365,
      footFt2: 1436,
      ring: [
        [-118.396409, 34.077121],
        [-118.396796, 34.076855],
        [-118.396954, 34.077014],
        [-118.396567, 34.07728],
        [-118.396409, 34.077121],
      ],
      bldg: [
        [-118.396627, 34.077035],
        [-118.396683, 34.076996],
        [-118.396686, 34.076999],
        [-118.396721, 34.076975],
        [-118.396745, 34.076999],
        [-118.396755, 34.076992],
        [-118.396788, 34.077025],
        [-118.396773, 34.077036],
        [-118.396796, 34.077059],
        [-118.39671, 34.077119],
        [-118.396627, 34.077035],
      ],
    },
    lotThrough: {
      id: `4344-007-019`,
      addr: `511 N Crescent Drive`,
      lotFt2: 12224,
      footFt2: 904,
      ring: [
        [-118.403068, 34.074374],
        [-118.403467, 34.07413],
        [-118.403549, 34.074222],
        [-118.403629, 34.074314],
        [-118.403223, 34.074553],
        [-118.40322, 34.074549],
        [-118.403068, 34.074374],
      ],
      bldg: [
        [-118.403487, 34.074258],
        [-118.403412, 34.074175],
        [-118.403475, 34.074135],
        [-118.40355, 34.074217],
        [-118.403487, 34.074258],
      ],
    },
    lotFlag: {
      id: `142-5A205  17`,
      addr: `1538 Elevado Street`,
      lotFt2: 12496,
      footFt2: 1718,
      ring: [
        [-118.271855, 34.086424],
        [-118.271567, 34.086877],
        [-118.272346, 34.086508],
        [-118.27225, 34.08653],
        [-118.271855, 34.086424],
      ],
      bldg: [
        [-118.271837, 34.086667],
        [-118.271899, 34.086564],
        [-118.272019, 34.086614],
        [-118.272001, 34.086644],
        [-118.272005, 34.086646],
        [-118.271957, 34.086717],
        [-118.271837, 34.086667],
      ],
    },
    lotNoShape: {
      id: `144A203   284`,
      addr: `1452 Micheltorena Street`,
      lotFt2: 10440,
      footFt2: 1226,
      ring: [
        [-118.2754, 34.088054],
        [-118.275508, 34.087884],
        [-118.275068, 34.087694],
        [-118.274961, 34.087864],
        [-118.2754, 34.088054],
      ],
      bldg: [
        [-118.275296, 34.087873],
        [-118.275185, 34.087828],
        [-118.275187, 34.087824],
        [-118.275171, 34.087818],
        [-118.27518, 34.087805],
        [-118.275134, 34.087785],
        [-118.275159, 34.087746],
        [-118.275331, 34.087817],
        [-118.275296, 34.087873],
      ],
    },
    canyon: {
      id: `4342-029-001`,
      addr: `144 N Rexford Drive`,
      lotFt2: 15698,
      footFt2: 1507,
      ring: [
        [-118.394901, 34.068687],
        [-118.3949, 34.068286],
        [-118.394901, 34.068275],
        [-118.394904, 34.068264],
        [-118.39491, 34.068254],
        [-118.394917, 34.068244],
        [-118.394926, 34.068236],
        [-118.394937, 34.068229],
        [-118.394948, 34.068223],
        [-118.394961, 34.06822],
        [-118.394974, 34.068218],
        [-118.394988, 34.068217],
        [-118.395001, 34.068219],
        [-118.395014, 34.068222],
        [-118.395026, 34.068228],
        [-118.395037, 34.068234],
        [-118.395046, 34.068242],
        [-118.395357, 34.068556],
        [-118.395159, 34.068686],
        [-118.394901, 34.068687],
      ],
      bldg: [
        [-118.395146, 34.068488],
        [-118.395167, 34.068481],
        [-118.395183, 34.068514],
        [-118.395122, 34.068534],
        [-118.39514, 34.068573],
        [-118.395089, 34.068589],
        [-118.395071, 34.06855],
        [-118.39503, 34.068563],
        [-118.395004, 34.068507],
        [-118.395046, 34.068494],
        [-118.395043, 34.068488],
        [-118.395086, 34.068475],
        [-118.395072, 34.068445],
        [-118.39512, 34.06843],
        [-118.395146, 34.068488],
      ],
    },
    tuxedo: {
      id: `5587-028-037`,
      addr: `5502 Tuxedo Ter`,
      lotFt2: 11656,
      footFt2: 2328,
      frontEdge: 10,
      heightFt: 29.01,
      ring: [
        [-118.314592, 34.111672],
        [-118.314608, 34.111681],
        [-118.314623, 34.111692],
        [-118.314635, 34.111706],
        [-118.314646, 34.111722],
        [-118.314653, 34.111739],
        [-118.314964, 34.111699],
        [-118.315333, 34.111697],
        [-118.315332, 34.111563],
        [-118.315331, 34.111556],
        [-118.314671, 34.111558],
        [-118.314592, 34.111672],
      ],
      bldg: [
        [-118.31467, 34.111726],
        [-118.314668, 34.111708],
        [-118.314662, 34.111709],
        [-118.31466, 34.111691],
        [-118.314652, 34.111691],
        [-118.31465, 34.111672],
        [-118.314702, 34.111668],
        [-118.314701, 34.111653],
        [-118.31469, 34.111654],
        [-118.314687, 34.111628],
        [-118.31471, 34.111627],
        [-118.314705, 34.111582],
        [-118.314829, 34.111572],
        [-118.314844, 34.111707],
        [-118.31479, 34.111711],
        [-118.31479, 34.111717],
        [-118.31467, 34.111726],
      ],
    },
    ag: {
      id: `4344-019-012`,
      addr: `624 N Beverly Drive`,
      lotFt2: 40287,
      footFt2: 1691,
      ring: [
        [-118.408674, 34.077057],
        [-118.40952, 34.076411],
        [-118.409623, 34.076519],
        [-118.409724, 34.076627],
        [-118.409414, 34.076926],
        [-118.409197, 34.077127],
        [-118.408976, 34.077324],
        [-118.408674, 34.077057],
      ],
      bldg: [
        [-118.408868, 34.077104],
        [-118.409002, 34.077221],
        [-118.408933, 34.077276],
        [-118.408799, 34.077158],
        [-118.408868, 34.077104],
      ],
    },
    agBig: {
      id: `4344-020-001`,
      addr: `627 N Canon Drive`,
      lotFt2: 35139,
      footFt2: 2325,
      ring: [
        [-118.408008, 34.077933],
        [-118.407903, 34.077862],
        [-118.408678, 34.077141],
        [-118.408931, 34.077364],
        [-118.408608, 34.077639],
        [-118.408374, 34.07783],
        [-118.408137, 34.078017],
        [-118.408008, 34.077933],
      ],
      bldg: [
        [-118.408718, 34.077186],
        [-118.408903, 34.077336],
        [-118.408834, 34.077394],
        [-118.408648, 34.077244],
        [-118.408718, 34.077186],
      ],
    },
    sfdUnk: {
      id: `4345-025-004`,
      addr: `509 N Rodeo Drive`,
      lotFt2: 11265,
      footFt2: 1611,
      ring: [
        [-118.405794, 34.071848],
        [-118.405739, 34.071792],
        [-118.405682, 34.071735],
        [-118.405886, 34.071594],
        [-118.40605, 34.071482],
        [-118.406107, 34.071539],
        [-118.406159, 34.071591],
        [-118.406212, 34.071643],
        [-118.405886, 34.071878],
        [-118.405851, 34.071903],
        [-118.405794, 34.071848],
      ],
      bldg: [
        [-118.405987, 34.071715],
        [-118.405893, 34.071781],
        [-118.405871, 34.07176],
        [-118.40589, 34.071747],
        [-118.405856, 34.071713],
        [-118.405837, 34.071726],
        [-118.405802, 34.071692],
        [-118.405821, 34.071679],
        [-118.405811, 34.071668],
        [-118.405845, 34.071644],
        [-118.405856, 34.071655],
        [-118.405912, 34.071616],
        [-118.405944, 34.071648],
        [-118.405929, 34.071658],
        [-118.405987, 34.071715],
      ],
    },
    twofam: {
      id: `141A205   141`,
      addr: `957 La Fayette Park Place`,
      lotFt2: 10381,
      footFt2: 2476,
      ring: [
        [-118.272233, 34.081423],
        [-118.272349, 34.081355],
        [-118.272441, 34.081288],
        [-118.272075, 34.080971],
        [-118.271944, 34.081054],
        [-118.272233, 34.081423],
      ],
      bldg: [
        [-118.272256, 34.081143],
        [-118.27224, 34.081154],
        [-118.272234, 34.081147],
        [-118.272199, 34.08117],
        [-118.272155, 34.081135],
        [-118.272155, 34.081125],
        [-118.272136, 34.081105],
        [-118.272105, 34.081126],
        [-118.272124, 34.081144],
        [-118.272136, 34.081146],
        [-118.272168, 34.081191],
        [-118.272132, 34.081214],
        [-118.272139, 34.081222],
        [-118.272124, 34.081232],
        [-118.272043, 34.081145],
        [-118.272055, 34.081137],
        [-118.272008, 34.08109],
        [-118.272044, 34.081066],
        [-118.272052, 34.081073],
        [-118.272087, 34.08105],
        [-118.27208, 34.081043],
        [-118.272118, 34.081018],
        [-118.272153, 34.081051],
        [-118.272149, 34.081054],
        [-118.272162, 34.081067],
        [-118.272174, 34.081058],
        [-118.272256, 34.081143],
      ],
    },
    sfaTown: {
      id: `142-5A207 426`,
      addr: `1421 Waterloo Street`,
      lotFt2: 1981,
      footFt2: 754,
      ring: [
        [-118.264445, 34.083069],
        [-118.264562, 34.08312],
        [-118.264636, 34.082998],
        [-118.264519, 34.082947],
        [-118.264445, 34.083069],
      ],
      bldg: [
        [-118.264468, 34.08305],
        [-118.264526, 34.082964],
        [-118.264615, 34.083002],
        [-118.264608, 34.083013],
        [-118.264599, 34.083009],
        [-118.264588, 34.083027],
        [-118.264557, 34.083014],
        [-118.264521, 34.083072],
        [-118.264468, 34.08305],
      ],
    },
    sfaTwin: {
      id: `144A205   130`,
      addr: `3353 Berkeley Avenue`,
      lotFt2: 2486,
      footFt2: 871,
      ring: [
        [-118.273539, 34.090117],
        [-118.273616, 34.089996],
        [-118.273469, 34.089932],
        [-118.273393, 34.090054],
        [-118.273539, 34.090117],
      ],
      bldg: [
        [-118.273549, 34.090075],
        [-118.273444, 34.090029],
        [-118.273465, 34.089997],
        [-118.273504, 34.090014],
        [-118.273531, 34.089971],
        [-118.273597, 34.089999],
        [-118.273549, 34.090075],
      ],
    },
    sfaUnk: {
      id: `142-5A207 250`,
      addr: `2473 Mayberry Street`,
      lotFt2: 2679,
      footFt2: 674,
      ring: [
        [-118.264621, 34.084676],
        [-118.264702, 34.084544],
        [-118.264555, 34.084481],
        [-118.264475, 34.084613],
        [-118.264621, 34.084676],
      ],
      bldg: [
        [-118.264518, 34.084553],
        [-118.264546, 34.08451],
        [-118.264585, 34.084528],
        [-118.264584, 34.084534],
        [-118.264588, 34.084528],
        [-118.264623, 34.084544],
        [-118.26462, 34.084549],
        [-118.264628, 34.084553],
        [-118.264631, 34.084548],
        [-118.264651, 34.084557],
        [-118.264648, 34.084561],
        [-118.264656, 34.084565],
        [-118.26463, 34.084603],
        [-118.264518, 34.084553],
      ],
    },
    mfr2fam: {
      id: `142-5A207 235`,
      addr: `2558 Mayberry Street`,
      lotFt2: 7313,
      footFt2: 1004,
      ring: [
        [-118.265978, 34.084456],
        [-118.265832, 34.084392],
        [-118.265612, 34.084752],
        [-118.265758, 34.084816],
        [-118.265978, 34.084456],
      ],
      bldg: [
        [-118.265727, 34.084729],
        [-118.26571, 34.084722],
        [-118.265701, 34.084736],
        [-118.265665, 34.084721],
        [-118.265675, 34.084706],
        [-118.265655, 34.084698],
        [-118.265719, 34.084602],
        [-118.265785, 34.084637],
        [-118.265727, 34.084729],
      ],
    },
    maple: {
      id: `144A207   127`,
      addr: `1735 Benton Way`,
      lotFt2: 10592,
      footFt2: 2674,
      ring: [
        [-118.265588, 34.089249],
        [-118.265249, 34.088953],
        [-118.265186, 34.088997],
        [-118.26511, 34.089034],
        [-118.265249, 34.089359],
        [-118.265588, 34.089249],
      ],
      bldg: [
        [-118.265403, 34.089132],
        [-118.265274, 34.089208],
        [-118.265167, 34.089084],
        [-118.265195, 34.089067],
        [-118.265191, 34.089063],
        [-118.265216, 34.089048],
        [-118.26522, 34.089054],
        [-118.265294, 34.089006],
        [-118.265403, 34.089132],
      ],
    },
    triplex: {
      id: `142-5A207 381`,
      addr: `1444 Coronado Terrace`,
      lotFt2: 5e3,
      footFt2: 1494,
      ring: [
        [-118.264753, 34.083234],
        [-118.264692, 34.083332],
        [-118.265058, 34.083491],
        [-118.265119, 34.083393],
        [-118.264753, 34.083234],
      ],
      bldg: [
        [-118.264867, 34.083358],
        [-118.264859, 34.083355],
        [-118.264894, 34.083314],
        [-118.265024, 34.08337],
        [-118.265015, 34.083385],
        [-118.265028, 34.08339],
        [-118.264998, 34.083439],
        [-118.264983, 34.083432],
        [-118.264976, 34.083445],
        [-118.264846, 34.083392],
        [-118.264867, 34.083358],
      ],
    },
    fourplex: {
      id: `144A207   211`,
      addr: `1659 Angelus Avenue`,
      lotFt2: 4997,
      footFt2: 1715,
      ring: [
        [-118.267225, 34.088177],
        [-118.2673, 34.088054],
        [-118.267006, 34.087929],
        [-118.266931, 34.088052],
        [-118.267225, 34.088177],
      ],
      bldg: [
        [-118.267007, 34.088073],
        [-118.267005, 34.088077],
        [-118.266987, 34.08807],
        [-118.267037, 34.087988],
        [-118.267136, 34.08803],
        [-118.267126, 34.088046],
        [-118.267186, 34.088072],
        [-118.26717, 34.088098],
        [-118.267198, 34.08811],
        [-118.267177, 34.088145],
        [-118.267007, 34.088073],
      ],
    },
    mfr: {
      id: `144A207   228`,
      addr: `2499 Effie Street`,
      lotFt2: 19811,
      footFt2: 2191,
      ring: [
        [-118.263569, 34.087946],
        [-118.263459, 34.087834],
        [-118.263438, 34.087282],
        [-118.263384, 34.08737],
        [-118.263202, 34.087291],
        [-118.263107, 34.087821],
        [-118.263527, 34.087989],
        [-118.263569, 34.087946],
      ],
      bldg: [
        [-118.263373, 34.087829],
        [-118.263293, 34.087832],
        [-118.263288, 34.087728],
        [-118.263378, 34.087729],
        [-118.263382, 34.087721],
        [-118.263406, 34.08772],
        [-118.263412, 34.087728],
        [-118.263447, 34.087726],
        [-118.263453, 34.087874],
        [-118.263374, 34.087876],
        [-118.263373, 34.087829],
      ],
    },
    mfrCatch: {
      id: `4344-022-003`,
      addr: `1405 Park Way`,
      lotFt2: 22081,
      footFt2: 2815,
      ring: [
        [-118.405282, 34.072316],
        [-118.405345, 34.072273],
        [-118.405009, 34.071933],
        [-118.405251, 34.071767],
        [-118.405255, 34.071765],
        [-118.40526, 34.071763],
        [-118.405265, 34.071762],
        [-118.40527, 34.071761],
        [-118.405275, 34.071761],
        [-118.40528, 34.071762],
        [-118.405285, 34.071763],
        [-118.40529, 34.071765],
        [-118.405294, 34.071768],
        [-118.405297, 34.071771],
        [-118.405576, 34.072046],
        [-118.405702, 34.07217],
        [-118.405366, 34.072401],
        [-118.405282, 34.072316],
      ],
      bldg: [
        [-118.405356, 34.072045],
        [-118.40534, 34.072029],
        [-118.405277, 34.072072],
        [-118.405251, 34.072044],
        [-118.405234, 34.072056],
        [-118.405269, 34.072092],
        [-118.405212, 34.072131],
        [-118.40513, 34.072047],
        [-118.405204, 34.071997],
        [-118.405198, 34.071991],
        [-118.4052, 34.071982],
        [-118.405214, 34.071973],
        [-118.405224, 34.071974],
        [-118.405234, 34.071983],
        [-118.405242, 34.071978],
        [-118.405239, 34.071967],
        [-118.405257, 34.071958],
        [-118.405266, 34.071961],
        [-118.405269, 34.071961],
        [-118.405335, 34.071918],
        [-118.405372, 34.071957],
        [-118.405374, 34.071975],
        [-118.405408, 34.072011],
        [-118.405356, 34.072045],
      ],
    },
    t2b: {
      id: `4328-008-009`,
      addr: `153 S Spalding Drive`,
      lotFt2: 8957,
      footFt2: 1619,
      ring: [
        [-118.409018, 34.065291],
        [-118.409018, 34.065089],
        [-118.409422, 34.065089],
        [-118.409422, 34.065291],
        [-118.409018, 34.065291],
      ],
      bldg: [
        [-118.409343, 34.065287],
        [-118.409341, 34.065128],
        [-118.409338, 34.065128],
        [-118.409337, 34.065101],
        [-118.409424, 34.065101],
        [-118.409425, 34.065127],
        [-118.409419, 34.065127],
        [-118.409421, 34.065287],
        [-118.409343, 34.065287],
      ],
    },
  },
  Mn = { all: `wren` },
  Nn = Y.map(([e, t, n], r) => {
    let i = Qt[Mn[t] ?? t],
      a = jn[Mn[t] ?? t] ?? null,
      o =
        i && a
          ? {
              ...i.envelope,
              site: { ring: a.ring, frontEdge: a.frontEdge ?? Tn(a.ring), footprint: a.bldg, ...(a.heightFt == null ? {} : { heightFt: a.heightFt }) },
            }
          : (i?.envelope ?? null);
    return { key: t, index: r, label: e, group: n, data: X[t] ?? `inline`, envelope: o, rules: i?.rules ?? null, lot: a };
  }),
  Pn = Nn[0].key,
  Fn = (e) => Nn.find((t) => t.key === e);
// Breezy: the open property as one more scenario ("live"). `spec` is the generator's own
// input; `fix` adjusts the record it returns; `site` is the real outline and footprint.
function bzLive(spec, fix, site) {
  X.live = $({ ...spec, key: `live` });
  let t = Bt.live;
  fix(X.live, t);
  Zt.live = t;
  Qt.live = { envelope: M(t), rules: N(t) };
  let n = {
    key: `live`,
    index: Y.length,
    label: `This property`,
    group: `Live`,
    data: X.live,
    envelope: site ? { ...Qt.live.envelope, site } : Qt.live.envelope,
    rules: Qt.live.rules,
    lot: null,
  };
  let r = Y.findIndex((e) => e[1] === `live`);
  r < 0 ? (Y.push([`This property`, `live`, `Live`]), Nn.push(n)) : ((n.index = r), (Nn[r] = n));
  return Nn[n.index];
}
export { bzLive, U as bzRow, W as bzUse, X as bzRecords };
export {
  P as _,
  On as a,
  h as b,
  wn as c,
  Ft as d,
  Y as f,
  ne as g,
  R as h,
  kn as i,
  Dn as l,
  fe as m,
  Nn as n,
  An as o,
  I as p,
  Fn as r,
  En as s,
  Pn as t,
  yn as u,
  r as v,
  u as x,
  i as y,
};

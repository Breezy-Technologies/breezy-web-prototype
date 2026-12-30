// @ts-nocheck
/* eslint-disable */
// Pedro's Underbuilt v2 report (pd-bittencourt/underbuilt-roi, branch underbuilt-report),
// recovered from his deployed preview on 30 Dec because the repo isn't readable from here:
// the logic is his, the short names are the bundler's. Replace with his source once it is.
// The lot maps (Streets, 3D, Satellite, Terrain) and the build options card.
import * as S from "react";
import * as k from "react/jsx-runtime";
import mapboxgl from "mapbox-gl";
import { config } from "@/lib/config";
import { _ as o, a as s, b as c, c as l, g as u, h as d, i as f, l as p, m, o as h, p as g, s as _, u as v, v as y, x as b } from "./model";

const r = config.mapboxToken;
const n = config.mapboxBreezyStyle;
// Mapbox Standard only serves Akkurat Regular.
const a = (e, t) => (t === `Glyphs` ? { url: e.replace(/Akkurat(%20| )LL(%20| )Medium/, (e) => e.replace(`Medium`, `Regular`)) } : { url: e });
const D = mapboxgl;
// Slope legend and Terrain only on hillside lots (Ann, 24 Dec).
const hilly = (e) => e.envelope?.lot?.padDepthFt != null || !!e.data?.hillside;
var C = (0, S.createContext)(null);
function w() {
  let e = (0, S.useContext)(C),
    t = e.kind !== `illus` && !!e.scenario.envelope?.site && e.scenario.envelope.lot.type !== `none`;
  return { ...e, map: t, hybrid: t && e.kind === `hybrid` };
}
var T = (e) => (e == null || e === !1 ? `` : String(e)),
  ee = (e) => e != null && e !== !1,
  E = (e) => e;
function O(e) {
  let t = e.getBoundingClientRect(),
    n = e.closest(`.dopt-card, .mob-drawcard`)?.querySelector(`.dopt-draw, .mob-draw`)?.getBoundingClientRect(),
    r =
      n && n.width && n.height
        ? { top: n.top - t.top, right: t.right - n.right, bottom: t.bottom - n.bottom, left: n.left - t.left }
        : { top: 0, right: 0, bottom: 0, left: 0 },
    i = (e, t, n) => {
      ((e = Math.max(0, e)), (t = Math.max(0, t)));
      let r = e + t > n * 0.6 ? (n * 0.6) / (e + t) : 1;
      return [Math.round(e * r), Math.round(t * r)];
    },
    [a, o] = i(r.left, r.right, t.width),
    [s, c] = i(r.top, r.bottom, t.height);
  return { top: s, right: o, bottom: c, left: a };
}
var te = (e, t) => ({ top: e.top + t, right: e.right + t, bottom: e.bottom + t, left: e.left + t }),
  A = `mapbox://mapbox.mapbox-terrain-dem-v1`,
  ne = 1,
  j = 18,
  M = `mapbox://styles/mapbox/standard-satellite`,
  N = (e) => (e === `satellite` || e === `terrain` ? M : n),
  re = 0.3048,
  ie = 10.5;
function P({ scenario: e, view: t, full: n, bands: i = 7 }) {
  let o = (0, S.useRef)(null),
    s = (0, S.useRef)(null),
    l = (0, S.useRef)(t),
    u = (0, S.useRef)(N(t)),
    d = (0, S.useRef)(null),
    p = e.envelope,
    m = p.site,
    hl = hilly(e);
  return (
    (0, S.useEffect)(() => {
      let e = m.ring,
        t = e.map((e) => e[0]),
        n = e.map((e) => e[1]),
        i = new D.Map({
          container: o.current,
          accessToken: r,
          style: u.current,
          bounds: [
            [Math.min(...t), Math.min(...n)],
            [Math.max(...t), Math.max(...n)],
          ],
          fitBoundsOptions: { padding: 56 },
          projection: `mercator`,
          attributionControl: !1,
          transformRequest: a,
          scrollZoom: !1,
          maxZoom: 21,
        });
      s.current = i;
      let c = () => O(o.current);
      i.on(`style.load`, () => {
        (ae(i, p, u.current === M, d.current), B(i, l.current, e, c(), !1));
      });
      let f = 0,
        h = new ResizeObserver(() => {
          (i.resize(),
            clearTimeout(f),
            (f = window.setTimeout(() => {
              R(i) && B(i, l.current, e, c(), !0);
            }, 120)));
        });
      return (
        h.observe(o.current),
        () => {
          (clearTimeout(f), h.disconnect(), i.remove(), (s.current = null));
        }
      );
    }, [m, p]),
    (0, S.useEffect)(() => {
      let e = !0;
      return (
        c(f(m.ring), r, b(i)).then((t) => {
          let n = s.current;
          if (!e || !t || !n || ((d.current = t), !R(n) || !hl)) return;
          let r = n.getSource(`ubr-slope`);
          (r ? r.updateImage({ url: t.url, coordinates: t.coordinates }) : L(n, t), z(n, `ubr-slope`, l.current === `terrain` || l.current === `3d`));
        }),
        () => {
          e = !1;
        }
      );
    }, [m, i]),
    (0, S.useEffect)(() => {
      l.current = t;
      let e = s.current;
      if (!e) return;
      let n = N(t);
      if (n !== u.current) {
        ((u.current = n), e.setStyle(n));
        return;
      }
      R(e) && B(e, t, m.ring, O(o.current), !0);
    }, [t, m]),
    (0, S.useEffect)(() => {
      let e = s.current;
      e && (n ? e.scrollZoom.enable() : e.scrollZoom.disable());
    }, [n]),
    (0, k.jsx)(`div`, { className: `bm`, children: (0, k.jsx)(`div`, { ref: o, className: `bm-map` }) })
  );
}
function F(e) {
  let t = e.getStyle();
  return t?.imports?.length || t?.layers?.some((e) => e.type === `slot`) ? { slot: `middle` } : {};
}
function I(e) {
  for (let t of e.getStyle()?.layers ?? []) {
    let e = t.layout?.[`text-font`];
    if (Array.isArray(e) && e.every((e) => typeof e == `string`)) return e;
  }
  return [`DIN Pro Regular`, `Arial Unicode MS Regular`];
}
function ae(e, t, n, r) {
  let i = t.site,
    a = n ? `#ffffff` : `#291b17`,
    o = (i.heightFt ?? t.existing.stories * ie) * re,
    s = F(e);
  (e.hasImage(`ubr-hatch`) || e.addImage(`ubr-hatch`, h(n ? `rgba(255,255,255,.55)` : `rgba(110,94,88,.5)`), { pixelRatio: 2 }),
    e.hasImage(`ubr-hatch-light`) || e.addImage(`ubr-hatch-light`, h(`rgba(255,255,255,.7)`), { pixelRatio: 2 }),
    e.addSource(`ubr-lot`, { type: `geojson`, data: p(i.ring) }),
    e.addSource(`ubr-foot`, { type: `geojson`, data: p(i.footprint, { h: o }) }),
    e.addSource(`ubr-contours`, { type: `vector`, url: `mapbox://mapbox.mapbox-terrain-v2` }),
    e.addSource(`ubr-shade`, { type: `raster-dem`, url: A, tileSize: 512, maxzoom: 14 }),
    e.addLayer({
      ...s,
      id: `ubr-hill`,
      type: `hillshade`,
      source: `ubr-shade`,
      layout: { visibility: `none` },
      paint: {
        "hillshade-exaggeration": 0.9,
        "hillshade-shadow-color": `#4a3c37`,
        "hillshade-highlight-color": `#ffffff`,
        "hillshade-accent-color": `#8d7d75`,
        "hillshade-illumination-anchor": `map`,
      },
    }),
    e.addLayer({
      ...s,
      id: `ubr-contour`,
      type: `line`,
      source: `ubr-contours`,
      "source-layer": `contour`,
      layout: { visibility: `none`, "line-join": `round` },
      paint: { "line-color": `#ffffff`, "line-width": [`match`, [`get`, `index`], [5, 10], 1.6, 0.9], "line-opacity": 0.9 },
    }),
    e.addLayer({
      ...s,
      id: `ubr-contour-label`,
      type: `symbol`,
      source: `ubr-contours`,
      "source-layer": `contour`,
      layout: {
        visibility: `none`,
        "symbol-placement": `line`,
        "symbol-spacing": 320,
        "text-field": [`concat`, [`to-string`, [`get`, `ele`]], `m`],
        "text-font": I(e),
        "text-size": 11,
        "text-max-angle": 30,
      },
      paint: { "text-color": `#ffffff`, "text-halo-color": `rgba(18,18,18,.75)`, "text-halo-width": 1.4 },
    }),
    e.addLayer({ ...s, id: `ubr-lot-fill`, type: `fill`, source: `ubr-lot`, paint: { "fill-pattern": `ubr-hatch` } }),
    e.addLayer({
      ...s,
      id: `ubr-lot-fill-relief`,
      type: `fill`,
      source: `ubr-lot`,
      layout: { visibility: `none` },
      paint: { "fill-pattern": `ubr-hatch-light` },
    }),
    r && L(e, r),
    e.addLayer({
      ...s,
      id: `ubr-lot-halo`,
      type: `line`,
      source: `ubr-lot`,
      layout: { visibility: `none` },
      paint: { "line-color": `#291b17`, "line-width": 5.5, "line-opacity": 0.55 },
    }),
    e.addLayer({ ...s, id: `ubr-lot-line`, type: `line`, source: `ubr-lot`, paint: { "line-color": n ? `#ffffff` : `#121212`, "line-width": 3 } }),
    e.addLayer({ ...s, id: `ubr-foot`, type: `fill`, source: `ubr-foot`, paint: { "fill-color": `#ffffff`, "fill-outline-color": `#d9d4cf` } }),
    e.addLayer({
      id: `ubr-foot-3d`,
      type: `fill-extrusion`,
      source: `ubr-foot`,
      layout: { visibility: `none` },
      paint: { "fill-extrusion-color": `#ffffff`, "fill-extrusion-height": [`get`, `h`], "fill-extrusion-opacity": 1 },
    }));
}
function L(e, t) {
  e.getSource(`ubr-slope`) ||
    (e.addSource(`ubr-slope`, { type: `image`, url: t.url, coordinates: t.coordinates }),
    e.addLayer(
      {
        ...F(e),
        id: `ubr-slope`,
        type: `raster`,
        source: `ubr-slope`,
        layout: { visibility: `none` },
        paint: { "raster-opacity": 0.7, "raster-resampling": `nearest`, "raster-fade-duration": 0 },
      },
      [`ubr-contour`, `ubr-lot-halo`].find((t) => e.getLayer(t)),
    ));
}
function oe(e, t) {
  try {
    e.setConfigProperty(`basemap`, `colorBuildingSelect`, `#ffffff`);
    let n = t.map((t) => e.project(t)),
      r = [
        [Math.min(...n.map((e) => e.x)), Math.min(...n.map((e) => e.y))],
        [Math.max(...n.map((e) => e.x)), Math.max(...n.map((e) => e.y))],
      ],
      i = e.queryRenderedFeatures(r, { target: { featuresetId: `buildings`, importId: `basemap` } }).filter((e) => {
        let n = e.geometry,
          r = n.type === `Polygon` ? n.coordinates[0] : n.type === `MultiPolygon` ? n.coordinates[0][0] : null;
        return !!r && _(f(r), t);
      });
    return (i.forEach((t) => e.setFeatureState(t, { select: !0 })), i.length > 0);
  } catch {
    return !1;
  }
}
var R = (e) => !!e.getLayer(`ubr-lot-fill`),
  z = (e, t, n) => e.getLayer(t) && e.setLayoutProperty(t, `visibility`, n ? `visible` : `none`);
function B(e, t, n, r, i) {
  let a = t === `3d`,
    o = a || t === `terrain`;
  if (
    (z(e, `ubr-foot`, !a),
    z(e, `ubr-foot-3d`, !1),
    z(e, `ubr-hill`, a),
    z(e, `ubr-contour`, o),
    z(e, `ubr-contour-label`, o),
    z(e, `ubr-slope`, o),
    z(e, `ubr-lot-fill`, !o),
    z(e, `ubr-lot-halo`, o),
    z(e, `ubr-lot-fill-relief`, o),
    e.getStyle()?.imports?.some((e) => e.id === `basemap`))
  )
    try {
      e.setConfigProperty(`basemap`, `show3dObjects`, a);
    } catch {}
  a
    ? (e.getSource(`ubr-dem`) || e.addSource(`ubr-dem`, { type: `raster-dem`, url: A, tileSize: 512, maxzoom: 14 }),
      e.setTerrain({ source: `ubr-dem`, exaggeration: ne }),
      e.once(`idle`, () => {
        oe(e, n) || z(e, `ubr-foot-3d`, !0);
      }))
    : e.getTerrain() && e.setTerrain(null);
  let s = a ? 50 : 0,
    c = n.map((e) => e[0]),
    l = n.map((e) => e[1]),
    u = te(r, a ? 64 : 48),
    d = e.cameraForBounds(
      [
        [Math.min(...c), Math.min(...l)],
        [Math.max(...c), Math.max(...l)],
      ],
      { padding: u, pitch: s, bearing: 0 },
    );
  if (!d) return;
  let f = { zoom: a && d.zoom != null ? Math.min(d.zoom, j) : d.zoom, center: d.center, pitch: s, bearing: 0, padding: r };
  i ? e.easeTo({ ...f, duration: 700 }) : e.jumpTo(f);
  // Once the relief is in, centre the lot again at its real height (Ann, 24 Dec).
  a && e.once(`idle`, () => e.getTerrain() && e.easeTo({ ...f, pitch: 45, duration: 500 }));
}
var V = 0.3048;
function H(e) {
  let t = e.site,
    { world: n, box: r } = l(t.ring),
    i = (r.a1 - r.a0) / e.lot.depthFt,
    a = (r.b1 - r.b0) / e.lot.widthFt,
    o = t.frontEdge,
    { local: s } = l(t.ring),
    c = (s(t.ring[o])[0] + s(t.ring[o + 1])[0]) / 2 > (r.a0 + r.a1) / 2,
    u = (e, t) => n([c ? r.a1 - e * i : r.a0 + e * i, r.b0 + t * a]),
    d = (e, t, n, r) => [u(e, n), u(t, n), u(t, r), u(e, r), u(e, n)],
    { front: f, side: p, otherSide: m, rear: h } = e.setbacks,
    g = e.lot.depthFt,
    _ = e.lot.widthFt,
    v = d(f, g - h, p, _ - m),
    [y, b] = u(0, _ / 2),
    [x, S] = u(g, _ / 2);
  return { at: u, rect: d, buildable: v, bearing: (Math.atan2((x - y) * Math.cos((b * Math.PI) / 180), S - b) * 180) / Math.PI };
}
function U(e, t, n, r, i, a = 28) {
  let [o, s] = e[0],
    c = Math.cos((s * Math.PI) / 180),
    l = 111320 * c,
    u = 110540,
    d = (t * Math.PI) / 180,
    f = [Math.cos(d), -Math.sin(d)],
    p = [Math.sin(d), Math.cos(d)],
    m = 1 / 0,
    h = -1 / 0,
    g = 1 / 0,
    _ = -1 / 0;
  for (let [t, n] of e) {
    let e = (t - o) * l,
      r = (n - s) * u,
      i = e * f[0] + r * f[1],
      a = e * p[0] + r * p[1];
    ((m = Math.min(m, i)), (h = Math.max(h, i)), (g = Math.min(g, a)), (_ = Math.max(_, a)));
  }
  let v = h - m,
    y = (_ - g) * Math.cos((n * Math.PI) / 180),
    b = 78271.517 * c,
    x = Math.min(Math.log2((b * Math.max(40, r - 2 * a)) / v), Math.log2((b * Math.max(40, i * 0.72 - 2 * a)) / y)),
    S = (m + h) / 2,
    C = (g + _) / 2,
    w = S * f[0] + C * p[0],
    T = S * f[1] + C * p[1];
  return { center: [o + w / l, s + T / u], zoom: Math.min(19, x), bearing: t, pitch: n };
}
function W(e, t) {
  return { type: `Feature`, properties: {}, geometry: { type: `Polygon`, coordinates: [e.site.ring, t.buildable.slice().reverse()] } };
}
var G = (e, t) => (t && e.maxHeightFlatFt) || e.maxHeightFt || 35,
  K = (e) => e.h > 0.3 && e.x1 - e.x0 > 0.3;
function q(e, t) {
  return s(e.filter(K).map((e) => p(t.rect(e.x0, e.x1, e.y0, e.y1), { h: e.h * V, color: ce(e.kind) })));
}
var se = (e, t) => {
    let { ex: n } = u(e, `asis`);
    return p(t.rect(n.x, n.x + n.dep, n.y, n.y + n.wid));
  },
  ce = (e) => g[e].b,
  J = (e) => `${e} ft`;
function le(e, t, n, r, i) {
  let { front: a, side: o, otherSide: s, rear: c } = e.setbacks,
    l = e.lot.depthFt,
    u = e.lot.widthFt,
    d = e.lot.type,
    f = (a + l - c) / 2,
    p = [
      { at: n.at(a, o), text: `Max height ${J(G(e, i))}`, cls: `dlb pill-top` },
      { at: n.at(a / 2, u / 2), text: `Front ${J(a)}`, cls: `dlb setb` },
      d === `through`
        ? { at: n.at(l - c / 2, u / 2), text: `Second front ${J(c)}`, cls: `dlb setb` }
        : { at: n.at(l - c / 2, u / 2), text: `Rear ${J(c)}`, cls: `dlb setb` },
      { at: n.at(f, o / 2), text: `Interior side ${J(o)}`, cls: `dlb setb` },
    ];
  (d === `corner`
    ? p.push({ at: n.at(f, u - s / 2), text: `Corner side ${J(s)}`, cls: `dlb setb` })
    : s !== o && p.push({ at: n.at(f, u - s / 2), text: `Interior side ${J(s)}`, cls: `dlb setb` }),
    t.lotType === `flag` && t.poleW && p.push({ at: n.at(a / 2, t.poleW / 2), text: `Access strip ${J(t.poleW)}`, cls: `dlb setb` }));
  for (let e of r) K(e) && p.push({ at: n.at((e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2), text: e.name, cls: `dlb vol vol-${e.kind}` });
  return p;
}
var ue = `#6aa7c9`,
  de = `#cee7db`,
  fe = 60,
  pe = -32,
  Y = () => typeof window < `u` && !!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;
function X({ scenario: e, opt: t, flat: i, full: s }) {
  let c = (0, S.useRef)(null),
    l = (0, S.useRef)(null),
    u = (0, S.useRef)([]),
    f = (0, S.useRef)(null),
    h = (0, S.useRef)(0),
    g = e.envelope,
    _ = (0, S.useMemo)(() => o(g, e.rules), [g, e.rules]),
    v = (0, S.useMemo)(() => H(g), [g]),
    y = (0, S.useRef)({ opt: t, flat: i });
  ((0, S.useEffect)(() => {
    y.current = { opt: t, flat: i };
  }),
    (0, S.useEffect)(() => {
      let e = g.site.ring,
        t = e.map((e) => e[0]),
        i = e.map((e) => e[1]),
        o = [
          [Math.min(...t), Math.min(...i)],
          [Math.max(...t), Math.max(...i)],
        ],
        s = new D.Map({
          container: c.current,
          accessToken: r,
          style: n,
          bounds: o,
          fitBoundsOptions: { padding: 40 },
          projection: `mercator`,
          attributionControl: !1,
          logoPosition: `top-left`,
          transformRequest: a,
          scrollZoom: !1,
          maxZoom: 21,
        });
      ((l.current = s),
        s.on(`style.load`, () => {
          me(s);
          let { opt: e, flat: t } = y.current;
          he(s, g, v, _, t);
          let n = b();
          if (Y()) {
            (s.jumpTo(n), x(e, e, 1, t));
            return;
          }
          (x(e, e, 0, t), s.flyTo({ ...n, duration: 1600, essential: !0 }), s.once(`moveend`, () => C(e, e, t, 900, !0)));
        }));
      let d = 0,
        p = () => {
          if (s.getSource(`ubh-vols`)) {
            if (s.isMoving()) {
              s.once(`moveend`, p);
              return;
            }
            s.easeTo({ ...b(), duration: 500 });
          }
        },
        m = new ResizeObserver(() => {
          (s.resize(), clearTimeout(d), (d = window.setTimeout(p, 120)));
        });
      return (
        m.observe(c.current),
        () => {
          (clearTimeout(d),
            cancelAnimationFrame(h.current),
            m.disconnect(),
            u.current.forEach((e) => e.remove()),
            (u.current = []),
            s.remove(),
            (l.current = null),
            (f.current = null));
        }
      );
    }, [g, v, _]));
  function b() {
    let e = c.current.getBoundingClientRect(),
      t = O(c.current),
      n = e.width - t.left - t.right,
      r = e.height - t.top - t.bottom;
    return { ...U(g.site.ring, v.bearing + pe, fe, n, r), padding: t };
  }
  function x(e, t, n, r, i = !1) {
    let a = l.current;
    if (!a || !a.getSource(`ubh-vols`)) return;
    let o, s;
    if (i || e === t) {
      let e = i ? 1 - (1 - n) ** 3 : 1;
      ((o = Object.values(d(_, t, r)).map((t) => ({ ...t, h: t.h * e }))), (s = t === `reb`));
    } else {
      let i = m(_, e, t, n, r);
      ((o = i.vols), (s = i.ghost));
    }
    (a.getSource(`ubh-vols`).setData(q(o, v)),
      a.getSource(`ubh-max`).setData(p(v.buildable, { h: G(g, r) * V })),
      a.setLayoutProperty(`ubh-ghost`, `visibility`, s ? `visible` : `none`),
      w(a, n < 1 ? [] : le(g, _, v, o, r)),
      n >= 1 && (f.current = { opt: t, flat: r }));
  }
  function C(e, t, n, r, i = !1) {
    cancelAnimationFrame(h.current);
    let a = performance.now(),
      o = (s) => {
        let c = Math.min(1, (s - a) / r);
        (x(e, t, c, n, i), c < 1 && (h.current = requestAnimationFrame(o)));
      };
    h.current = requestAnimationFrame(o);
  }
  function w(e, t) {
    (u.current.forEach((e) => e.remove()),
      (u.current = t.map((t) => {
        let n = document.createElement(`div`);
        n.className = `bh-lbl`;
        let r = document.createElement(`span`);
        return ((r.className = t.cls), (r.textContent = t.text), n.appendChild(r), new D.Marker({ element: n, anchor: `center` }).setLngLat(t.at).addTo(e));
      })));
  }
  return (
    (0, S.useEffect)(() => {
      let e = f.current;
      if (!e || (e.opt === t && e.flat === i)) return;
      if (Y()) {
        x(t, t, 1, i);
        return;
      }
      if (e.opt === t) {
        x(t, t, 1, i);
        return;
      }
      let n = Object.keys(d(_, e.opt, i)),
        r = Object.keys(d(_, t, i)),
        a = n.some((e) => !r.includes(e)) && r.some((e) => !n.includes(e));
      C(e.opt, t, i, a ? 1100 : 700);
    }, [t, i, _]),
    (0, S.useEffect)(() => {
      let e = l.current;
      e && (s ? e.scrollZoom.enable() : e.scrollZoom.disable());
    }, [s]),
    (0, k.jsx)(`div`, { className: `bm bh`, children: (0, k.jsx)(`div`, { ref: c, className: `bm-map` }) })
  );
}
function me(e) {
  try {
    e.setConfigProperty(`basemap`, `show3dObjects`, !1);
  } catch {}
  for (let t of e.getStyle()?.layers ?? [])
    (t.type === `fill-extrusion` || t.type === `model`) && !t.id.startsWith(`ubh-`) && e.setLayoutProperty(t.id, `visibility`, `none`);
}
function he(e, t, n, r, i) {
  let a = t.site.ring;
  (e.addSource(`ubh-lot`, { type: `geojson`, data: p(a) }),
    e.addSource(`ubh-bands`, { type: `geojson`, data: W(t, n) }),
    e.addSource(`ubh-buildable`, { type: `geojson`, data: p(n.buildable) }),
    e.addSource(`ubh-max`, { type: `geojson`, data: p(n.buildable, { h: G(t, i) * V }) }),
    e.addSource(`ubh-ghost`, { type: `geojson`, data: se(r, n) }),
    e.addSource(`ubh-vols`, { type: `geojson`, data: s([]) }),
    e.addLayer({ id: `ubh-lot-fill`, type: `fill`, source: `ubh-lot`, paint: { "fill-color": `#f7f2ec`, "fill-opacity": 0.9 } }),
    e.addLayer({ id: `ubh-bands`, type: `fill`, source: `ubh-bands`, paint: { "fill-color": de, "fill-opacity": 0.85 } }),
    e.addLayer({
      id: `ubh-buildable-line`,
      type: `line`,
      source: `ubh-buildable`,
      paint: { "line-color": `#2f5d4a`, "line-width": 1.4, "line-dasharray": [3, 2] },
    }),
    e.addLayer({ id: `ubh-lot-line`, type: `line`, source: `ubh-lot`, paint: { "line-color": `#291b17`, "line-width": 2.2 } }),
    e.addLayer({
      id: `ubh-ghost`,
      type: `line`,
      source: `ubh-ghost`,
      layout: { visibility: `none` },
      paint: { "line-color": `#45352e`, "line-width": 1.4, "line-dasharray": [2, 2] },
    }),
    e.addLayer({
      id: `ubh-vols`,
      type: `fill-extrusion`,
      source: `ubh-vols`,
      paint: {
        "fill-extrusion-color": [`get`, `color`],
        "fill-extrusion-height": [`get`, `h`],
        "fill-extrusion-opacity": 1,
        "fill-extrusion-vertical-gradient": !0,
        "fill-extrusion-ambient-occlusion-intensity": 0.35,
      },
    }),
    e.addLayer({
      id: `ubh-max`,
      type: `fill-extrusion`,
      source: `ubh-max`,
      paint: { "fill-extrusion-color": ue, "fill-extrusion-height": [`get`, `h`], "fill-extrusion-opacity": 0.2 },
    }));
}
var ge = [
    { id: `streets`, name: `Streets` },
    { id: `3d`, name: `3D` },
    { id: `satellite`, name: `Satellite` },
    { id: `terrain`, name: `Terrain` },
  ],
  _e = {
    streets: (0, k.jsx)(`svg`, {
      width: `20`,
      height: `20`,
      viewBox: `0 0 256 256`,
      fill: `currentColor`,
      "aria-hidden": `true`,
      children: (0, k.jsx)(`path`, {
        d: `M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z`,
      }),
    }),
    "3d": (0, k.jsx)(`svg`, {
      width: `20`,
      height: `20`,
      viewBox: `0 0 256 256`,
      fill: `currentColor`,
      "aria-hidden": `true`,
      children: (0, k.jsx)(`path`, {
        d: `M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z`,
      }),
    }),
    satellite: (0, k.jsxs)(`svg`, {
      width: `20`,
      height: `20`,
      viewBox: `0 0 16 16`,
      fill: `none`,
      "aria-hidden": `true`,
      children: [
        (0, k.jsx)(`path`, {
          d: `M9.00058 4.3333L6.90192 2.23464C6.75126 2.08401 6.54695 1.99939 6.33392 1.99939C6.12088 1.99939 5.91657 2.08401 5.76591 2.23464L4.23525 3.7653C4.08462 3.91596 4 4.12027 4 4.3333C4 4.54634 4.08462 4.75065 4.23525 4.9013L6.33392 6.99997`,
          strokeWidth: `1.33`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          stroke: `currentColor`,
        }),
        (0, k.jsx)(`path`, { d: `M11 4.99998L12.6667 3.33331`, strokeWidth: `1.33`, strokeLinecap: `round`, strokeLinejoin: `round`, stroke: `currentColor` }),
        (0, k.jsx)(`path`, {
          d: `M11.6667 7L13.7653 9.09867C13.916 9.24932 14.0006 9.45363 14.0006 9.66667C14.0006 9.8797 13.916 10.084 13.7653 10.2347L12.2347 11.7653C12.084 11.916 11.8797 12.0006 11.6667 12.0006C11.4536 12.0006 11.2493 11.916 11.0987 11.7653L9 9.66667`,
          strokeWidth: `1.33`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          stroke: `currentColor`,
        }),
        (0, k.jsx)(`path`, {
          d: `M6 14C6 12.9391 5.57857 11.9217 4.82843 11.1716C4.07828 10.4214 3.06087 10 2 10`,
          strokeWidth: `1.33`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          stroke: `currentColor`,
        }),
        (0, k.jsx)(`path`, {
          d: `M6.23525 7.09864C6.08462 7.24929 6 7.4536 6 7.66664C6 7.87967 6.08462 8.08399 6.23525 8.23464L7.76591 9.7653C7.91657 9.91593 8.12088 10.0006 8.33391 10.0006C8.54695 10.0006 8.75126 9.91593 8.90192 9.7653L11.7659 6.9013C11.9165 6.75065 12.0012 6.54634 12.0012 6.3333C12.0012 6.12027 11.9165 5.91596 11.7659 5.7653L10.2352 4.23464C10.0846 4.08401 9.88028 3.99939 9.66725 3.99939C9.45421 3.99939 9.2499 4.08401 9.09925 4.23464L6.23525 7.09864Z`,
          strokeWidth: `1.33`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          stroke: `currentColor`,
        }),
      ],
    }),
    terrain: (0, k.jsx)(`svg`, {
      width: `20`,
      height: `20`,
      viewBox: `0 0 256 256`,
      fill: `currentColor`,
      "aria-hidden": `true`,
      children: (0, k.jsx)(`path`, {
        d: `M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l18.74,31.8,0,0L154,192Zm150.57,0-16.66-28.28L186.55,112,234,192Z`,
      }),
    }),
  };
function Z({ view: e, onView: t, hill: hl }) {
  return (0, k.jsx)(`div`, {
    className: `dopt-views`,
    role: `tablist`,
    "aria-label": `Map view`,
    children: ge.filter((e) => hl || e.id !== `terrain`).map(({ id: n, name: r }) => {
      let i = n === e;
      return (0, k.jsxs)(
        `button`,
        {
          type: `button`,
          role: `tab`,
          "aria-selected": i,
          onClick: () => t(n),
          className: `dopt-view`,
          "aria-label": r,
          title: r,
          style: { background: i ? `#efe9e6` : ``, fontWeight: i ? 700 : 400 },
          children: [
            (0, k.jsx)(`span`, {
              "aria-hidden": `true`,
              className: `dopt-vic`,
              style: { color: i ? `#121212` : `#81756f`, background: `transparent`, boxShadow: `none` },
              children: _e[n],
            }),
            (0, k.jsx)(`span`, { className: `dopt-vl`, children: r }),
          ],
        },
        n,
      );
    }),
  });
}
var Q = (e) => `${e.toLocaleString(`en-US`, { maximumFractionDigits: 1 })}`;
// The slope key: compact on the card, explained when the map is expanded (Ann, 24 Dec).
function SlopeKey({ bands: e, full: t }) {
  let n = b(e),
    r = n.colors.length - 1;
  return (0, k.jsxs)(`div`, {
    className: `bm-bands${t ? `` : ` compact`}`,
    children: [
      (0, k.jsx)(`span`, { className: `bm-bands-t`, children: `Slope` }),
      t
        ? (0, k.jsx)(`p`, {
            className: `bm-bands-d`,
            children: `How steep the ground is: 15% climbs 15\xA0ft every 100\xA0ft, and 100% is 45°. Steeper ground lowers the max home size.`,
          })
        : null,
      (0, k.jsx)(`div`, { className: `bm-bands-bar`, "aria-hidden": `true`, children: n.colors.map((e, t) => (0, k.jsx)(`i`, { style: { background: e } }, t)) }),
      (0, k.jsx)(`div`, {
        className: `bm-bands-ticks`,
        children: n.colors.map((e, t) => (0, k.jsx)(`span`, { children: t === 0 ? `0%` : `${Q(n.stops[t - 1])}%${t === r ? `+` : ``}` }, t)),
      }),
      t ? (0, k.jsxs)(`div`, { className: `bm-bands-ends`, children: [(0, k.jsx)(`span`, { children: `Flat` }), (0, k.jsx)(`span`, { children: `Steep` })] }) : null,
    ],
  });
}
function ve({ v: e }) {
  let t = w(),
    [n, r] = (0, S.useState)(`streets`),
    i = t.hybrid
      ? (0, k.jsx)(X, { scenario: t.scenario, opt: e.dopt?.opt, flat: e.dopt?.roof === `flat`, full: !!e.dopt?.full })
      : t.map
        ? (0, k.jsx)(P, { scenario: t.scenario, view: n, full: !!e.dopt?.full, bands: t.bands })
        : null;
  return (0, k.jsx)(k.Fragment, {
    children: e.gShow
      ? (0, k.jsx)(S.Fragment, {
          children: (0, k.jsxs)(`div`, {
            className: `dopt-wrap`,
            children: [
              e.dopt?.full ? (0, k.jsx)(S.Fragment, { children: (0, k.jsx)(`div`, { className: `dopt-scrim`, onClick: e.dopt?.toggleFull }) }) : null,
              (0, k.jsxs)(`div`, {
                className: `dopt-card${T(e.dopt?.fullCls)}${i ? ` bleed mapbleed` : ``}`,
                children: [
                  i ? (0, k.jsx)(`div`, { className: `dopt-bleed bm-bleed`, children: i }) : null,
                  !t.map && e.dopt?.bleed?.on
                    ? (0, k.jsx)(S.Fragment, {
                        children: (0, k.jsxs)(`div`, {
                          className: `dopt-bleed`,
                          children: [
                            e.dopt?.bleed?.hasImg
                              ? (0, k.jsx)(S.Fragment, {
                                  children: (0, k.jsx)(`img`, {
                                    className: `dopt-bimg`,
                                    src: e.dopt?.satSrc,
                                    alt: e.dopt?.satAlt,
                                    style: E({
                                      left: `${T(e.dopt?.bleed?.img?.l)}`,
                                      top: `${T(e.dopt?.bleed?.img?.t)}`,
                                      width: `${T(e.dopt?.bleed?.img?.w)}`,
                                      height: `${T(e.dopt?.bleed?.img?.h)}`,
                                      objectFit: `${T(e.dopt?.bleed?.fit)}`,
                                      objectPosition: `${T(e.dopt?.bleed?.pos)}`,
                                    }),
                                  }),
                                })
                              : null,
                            ` `,
                            (0, k.jsx)(`img`, { className: `dopt-bover`, src: e.dopt?.bleed?.uri, alt: e.dopt?.drawAlt }),
                            ` `,
                            (e.dopt?.bleed?.labels || []).map((t, n) =>
                              (0, k.jsx)(
                                S.Fragment,
                                {
                                  children: (0, k.jsx)(`span`, {
                                    className: t?.cls,
                                    style: E({ left: `${T(t?.l)}`, top: `${T(t?.t)}`, opacity: `${T(e.dopt?.lblOp)}` }),
                                    children: T(t?.text),
                                  }),
                                },
                                n,
                              ),
                            ),
                          ],
                        }),
                      })
                    : null,
                  (0, k.jsxs)(`div`, {
                    className: `dopt-stage`,
                    children: [
                      !t.map && e.dopt?.approx
                        ? (0, k.jsx)(S.Fragment, {
                            children: (0, k.jsx)(`span`, { className: `dopt-approx`, children: `Illustrative layout · lot shape and placement approximate` }),
                          })
                        : null,
                      !t.map && e.dopt?.isBars
                        ? (0, k.jsx)(S.Fragment, {
                            children: (0, k.jsxs)(`div`, {
                              className: `nbc`,
                              children: [
                                (0, k.jsxs)(`div`, {
                                  className: `nbc-hd`,
                                  children: [
                                    (0, k.jsx)(`p`, { className: `nbc-t`, children: `Lot shape not on record` }),
                                    (0, k.jsx)(`p`, { className: `nbc-s`, children: `These bars need only the lot area and the zoning numbers.` }),
                                  ],
                                }),
                                (e.dopt?.nb || []).map((e, t) =>
                                  (0, k.jsx)(
                                    S.Fragment,
                                    {
                                      children: (0, k.jsxs)(`div`, {
                                        className: `nbc-g`,
                                        children: [
                                          (0, k.jsxs)(`div`, {
                                            className: `nbc-gh`,
                                            children: [
                                              (0, k.jsx)(`span`, { className: `nbc-eb`, children: T(e?.k) }),
                                              (0, k.jsxs)(`span`, { className: `nbc-lim`, children: [`Limit `, T(e?.limit), ` ft²`] }),
                                            ],
                                          }),
                                          (0, k.jsx)(`div`, {
                                            className: `nbc-rows`,
                                            style: E({ "--lim": `${T(e?.limPos)}` }),
                                            children: (e?.rows || []).map((e, t) =>
                                              (0, k.jsx)(
                                                S.Fragment,
                                                {
                                                  children: (0, k.jsxs)(`div`, {
                                                    className: `nbc-r${T(e?.cls)}`,
                                                    children: [
                                                      (0, k.jsx)(`span`, { className: `nbc-n`, children: T(e?.name) }),
                                                      (0, k.jsxs)(`span`, {
                                                        className: `nbc-tr`,
                                                        children: [
                                                          (0, k.jsx)(`i`, { style: E({ width: `${T(e?.exW)}`, background: `${T(e?.exC)}` }) }),
                                                          (0, k.jsx)(`i`, { style: E({ width: `${T(e?.nwW)}`, background: `${T(e?.nwC)}` }) }),
                                                        ],
                                                      }),
                                                      (0, k.jsx)(`span`, { className: `nbc-v`, children: T(e?.val) }),
                                                    ],
                                                  }),
                                                },
                                                t,
                                              ),
                                            ),
                                          }),
                                        ],
                                      }),
                                    },
                                    t,
                                  ),
                                ),
                              ],
                            }),
                          })
                        : null,
                      (0, k.jsx)(`div`, {
                        className: `dopt-draw`,
                        children: i
                          ? null
                          : e.dopt?.noBleed
                            ? (0, k.jsxs)(S.Fragment, {
                                children: [
                                  e.dopt?.isSat
                                    ? (0, k.jsx)(S.Fragment, {
                                        children: (0, k.jsx)(`img`, {
                                          className: `dopt-sat`,
                                          src: e.dopt?.satSrc,
                                          alt: e.dopt?.satAlt,
                                          style: E({ objectFit: `${T(e.dopt?.satFit)}` }),
                                        }),
                                      })
                                    : null,
                                  ` `,
                                  (0, k.jsx)(`img`, { className: `dopt-img`, src: e.dopt?.draw?.uri, alt: e.dopt?.drawAlt }),
                                  ` `,
                                  (e.dopt?.draw?.labels || []).map((t, n) =>
                                    (0, k.jsx)(
                                      S.Fragment,
                                      {
                                        children: (0, k.jsx)(`span`, {
                                          className: t?.cls,
                                          style: E({ left: `${T(t?.l)}`, top: `${T(t?.t)}`, opacity: `${T(e.dopt?.lblOp)}` }),
                                          children: T(t?.text),
                                        }),
                                      },
                                      n,
                                    ),
                                  ),
                                ],
                              })
                            : null,
                      }),
                      t.map && !t.hybrid && (n === `terrain` || n === `3d`) && hilly(t.scenario)
                        ? (0, k.jsx)(`div`, { className: `bm-bands-at`, children: (0, k.jsx)(SlopeKey, { bands: t.bands, full: !!e.dopt?.full }) })
                        : null,
                      (0, k.jsxs)(`div`, {
                        className: `dopt-tools`,
                        children: [
                          t.map && !t.hybrid && !e.dopt?.roofDiff
                            ? (0, k.jsx)(`div`, {})
                            : (0, k.jsx)(`div`, {
                                className: `dopt-roof`,
                                role: `radiogroup`,
                                "aria-label": `Roof`,
                                children: (e.dopt?.roofs || []).map((e, t) =>
                                  (0, k.jsx)(
                                    S.Fragment,
                                    {
                                      children: (0, k.jsxs)(`button`, {
                                        type: `button`,
                                        role: `radio`,
                                        className: `dopt-rb`,
                                        "aria-checked": e?.sel,
                                        "aria-label": e?.aria,
                                        title: e?.aria,
                                        onClick: e?.go,
                                        style: E({ background: `${T(e?.bg)}`, fontWeight: `${T(e?.fw)}` }),
                                        children: [
                                          (0, k.jsxs)(`span`, {
                                            "aria-hidden": `true`,
                                            className: `dopt-vic`,
                                            style: E({ color: `${T(e?.fg)}`, background: `${T(e?.cb)}`, boxShadow: `${T(e?.cr)}` }),
                                            children: [
                                              e?.isFlat
                                                ? (0, k.jsx)(S.Fragment, {
                                                    children: (0, k.jsxs)(`svg`, {
                                                      width: `20`,
                                                      height: `20`,
                                                      viewBox: `0 0 24 24`,
                                                      fill: `none`,
                                                      stroke: `currentColor`,
                                                      strokeWidth: `1.7`,
                                                      strokeLinejoin: `round`,
                                                      strokeLinecap: `round`,
                                                      "aria-hidden": `true`,
                                                      children: [
                                                        (0, k.jsx)(`path`, { d: `M3 8.5h18` }),
                                                        (0, k.jsx)(`path`, { d: `M5 8.5V20h14V8.5` }),
                                                        (0, k.jsx)(`path`, { d: `M10 20v-5h4v5` }),
                                                      ],
                                                    }),
                                                  })
                                                : null,
                                              e?.isPitched
                                                ? (0, k.jsx)(S.Fragment, {
                                                    children: (0, k.jsxs)(`svg`, {
                                                      width: `20`,
                                                      height: `20`,
                                                      viewBox: `0 0 24 24`,
                                                      fill: `none`,
                                                      stroke: `currentColor`,
                                                      strokeWidth: `1.7`,
                                                      strokeLinejoin: `round`,
                                                      strokeLinecap: `round`,
                                                      "aria-hidden": `true`,
                                                      children: [
                                                        (0, k.jsx)(`path`, { d: `M3 11.5 12 4l9 7.5` }),
                                                        (0, k.jsx)(`path`, { d: `M5 10v10h14V10` }),
                                                        (0, k.jsx)(`path`, { d: `M10 20v-5h4v5` }),
                                                      ],
                                                    }),
                                                  })
                                                : null,
                                            ],
                                          }),
                                          (0, k.jsx)(`span`, { className: `dopt-vl`, children: T(e?.name) }),
                                        ],
                                      }),
                                    },
                                    t,
                                  ),
                                ),
                              }),
                          t.hybrid
                            ? (0, k.jsx)(`div`, {})
                            : t.map
                              ? (0, k.jsx)(Z, { view: n, onView: r, hill: hilly(t.scenario) })
                              : (0, k.jsx)(`div`, {
                                  className: `dopt-views`,
                                  role: `tablist`,
                                  "aria-label": `View`,
                                  children: (e.dopt?.views || []).map((e, t) =>
                                    (0, k.jsx)(
                                      S.Fragment,
                                      {
                                        children: (0, k.jsxs)(`button`, {
                                          type: `button`,
                                          role: `tab`,
                                          "aria-selected": e?.sel,
                                          onClick: e?.pick,
                                          className: `dopt-view`,
                                          "aria-label": e?.name,
                                          title: e?.name,
                                          style: E({ background: `${T(e?.bg)}`, fontWeight: `${T(e?.fw)}` }),
                                          children: [
                                            (0, k.jsxs)(`span`, {
                                              "aria-hidden": `true`,
                                              className: `dopt-vic`,
                                              style: E({ color: `${T(e?.ic)}`, background: `${T(e?.cb)}`, boxShadow: `${T(e?.cr)}` }),
                                              children: [
                                                e?.is_plan
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M228.92,49.69a8,8,0,0,0-6.86-1.45L160.93,63.52,99.58,32.84a8,8,0,0,0-5.52-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.94,7.76l61.13-15.28,61.35,30.68A8.15,8.15,0,0,0,160,224a8,8,0,0,0,1.94-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.92,49.69ZM104,52.94l48,24V203.06l-48-24ZM40,62.25l48-12v127.5l-48,12Zm176,131.5-48,12V78.25l48-12Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_section
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_td
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_streets
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_slope
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l18.74,31.8,0,0L154,192Zm150.57,0-16.66-28.28L186.55,112,234,192Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_bars
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsx)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 256 256`,
                                                        fill: `currentColor`,
                                                        "aria-hidden": `true`,
                                                        children: (0, k.jsx)(`path`, {
                                                          d: `M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z`,
                                                        }),
                                                      }),
                                                    })
                                                  : null,
                                                e?.is_sat
                                                  ? (0, k.jsx)(S.Fragment, {
                                                      children: (0, k.jsxs)(`svg`, {
                                                        width: `20`,
                                                        height: `20`,
                                                        viewBox: `0 0 16 16`,
                                                        fill: `none`,
                                                        "aria-hidden": `true`,
                                                        children: [
                                                          (0, k.jsx)(`path`, {
                                                            d: `M9.00058 4.3333L6.90192 2.23464C6.75126 2.08401 6.54695 1.99939 6.33392 1.99939C6.12088 1.99939 5.91657 2.08401 5.76591 2.23464L4.23525 3.7653C4.08462 3.91596 4 4.12027 4 4.3333C4 4.54634 4.08462 4.75065 4.23525 4.9013L6.33392 6.99997`,
                                                            strokeWidth: `1.33`,
                                                            strokeLinecap: `round`,
                                                            strokeLinejoin: `round`,
                                                            stroke: `currentColor`,
                                                          }),
                                                          (0, k.jsx)(`path`, {
                                                            d: `M11 4.99998L12.6667 3.33331`,
                                                            strokeWidth: `1.33`,
                                                            strokeLinecap: `round`,
                                                            strokeLinejoin: `round`,
                                                            stroke: `currentColor`,
                                                          }),
                                                          (0, k.jsx)(`path`, {
                                                            d: `M11.6667 7L13.7653 9.09867C13.916 9.24932 14.0006 9.45363 14.0006 9.66667C14.0006 9.8797 13.916 10.084 13.7653 10.2347L12.2347 11.7653C12.084 11.916 11.8797 12.0006 11.6667 12.0006C11.4536 12.0006 11.2493 11.916 11.0987 11.7653L9 9.66667`,
                                                            strokeWidth: `1.33`,
                                                            strokeLinecap: `round`,
                                                            strokeLinejoin: `round`,
                                                            stroke: `currentColor`,
                                                          }),
                                                          (0, k.jsx)(`path`, {
                                                            d: `M6 14C6 12.9391 5.57857 11.9217 4.82843 11.1716C4.07828 10.4214 3.06087 10 2 10`,
                                                            strokeWidth: `1.33`,
                                                            strokeLinecap: `round`,
                                                            strokeLinejoin: `round`,
                                                            stroke: `currentColor`,
                                                          }),
                                                          (0, k.jsx)(`path`, {
                                                            d: `M6.23525 7.09864C6.08462 7.24929 6 7.4536 6 7.66664C6 7.87967 6.08462 8.08399 6.23525 8.23464L7.76591 9.7653C7.91657 9.91593 8.12088 10.0006 8.33391 10.0006C8.54695 10.0006 8.75126 9.91593 8.90192 9.7653L11.7659 6.9013C11.9165 6.75065 12.0012 6.54634 12.0012 6.3333C12.0012 6.12027 11.9165 5.91596 11.7659 5.7653L10.2352 4.23464C10.0846 4.08401 9.88028 3.99939 9.66725 3.99939C9.45421 3.99939 9.2499 4.08401 9.09925 4.23464L6.23525 7.09864Z`,
                                                            strokeWidth: `1.33`,
                                                            strokeLinecap: `round`,
                                                            strokeLinejoin: `round`,
                                                            stroke: `currentColor`,
                                                          }),
                                                        ],
                                                      }),
                                                    })
                                                  : null,
                                              ],
                                            }),
                                            (0, k.jsx)(`span`, { className: `dopt-vl`, children: T(e?.name) }),
                                          ],
                                        }),
                                      },
                                      t,
                                    ),
                                  ),
                                }),
                          (0, k.jsxs)(`button`, {
                            type: `button`,
                            className: `dopt-fs`,
                            onClick: e.dopt?.toggleFull,
                            "aria-label": e.dopt?.fullLabel,
                            children: [
                              e.dopt?.notFull
                                ? (0, k.jsx)(S.Fragment, {
                                    children: (0, k.jsx)(`svg`, {
                                      width: `18`,
                                      height: `18`,
                                      viewBox: `0 0 256 256`,
                                      fill: `currentColor`,
                                      "aria-hidden": `true`,
                                      children: (0, k.jsx)(`path`, {
                                        d: `M220,48V96a12,12,0,0,1-24,0V77l-39.51,39.52a12,12,0,0,1-17-17L179,60H160a12,12,0,0,1,0-24h48A12,12,0,0,1,220,48ZM99.51,139.51,60,179V160a12,12,0,0,0-24,0v48a12,12,0,0,0,12,12H96a12,12,0,0,0,0-24H77l39.52-39.51a12,12,0,0,0-17-17Z`,
                                      }),
                                    }),
                                  })
                                : null,
                              e.dopt?.full
                                ? (0, k.jsx)(S.Fragment, {
                                    children: (0, k.jsx)(`svg`, {
                                      width: `18`,
                                      height: `18`,
                                      viewBox: `0 0 256 256`,
                                      fill: `currentColor`,
                                      "aria-hidden": `true`,
                                      children: (0, k.jsx)(`path`, {
                                        d: `M216.49,56.48,177,96h19a12,12,0,0,1,0,24H148a12,12,0,0,1-12-12V60a12,12,0,0,1,24,0V79l39.51-39.52a12,12,0,0,1,17,17ZM108,136H60a12,12,0,0,0,0,24H79L39.51,199.51a12,12,0,0,0,17,17L96,177v19a12,12,0,0,0,24,0V148A12,12,0,0,0,108,136Z`,
                                      }),
                                    }),
                                  })
                                : null,
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, k.jsxs)(`aside`, {
                    className: `dopt-side`,
                    "aria-label": `Option details`,
                    children: [
                      (0, k.jsx)(`div`, {
                        className: `dopt-head`,
                        children: (0, k.jsxs)(`div`, {
                          className: `dopt-total`,
                          children: [
                            (0, k.jsx)(`p`, { className: `dopt-eyebrow`, children: `Total floor area` }),
                            (0, k.jsxs)(`p`, { className: `dopt-big`, children: [T(e.dopt?.shownTotal), (0, k.jsx)(`span`, { children: `ft²` })] }),
                            (0, k.jsx)(`p`, { className: `dopt-line`, children: T(e.dopt?.line) }),
                          ],
                        }),
                      }),
                      (0, k.jsx)(`div`, {
                        className: `dopt-rows`,
                        role: `radiogroup`,
                        "aria-label": `Build option`,
                        children: (e.dopt?.rows || []).map((e, t) =>
                          (0, k.jsx)(
                            S.Fragment,
                            {
                              children: (0, k.jsxs)(`button`, {
                                type: `button`,
                                role: `radio`,
                                "aria-checked": e?.sel,
                                onClick: e?.pick,
                                className: `dopt-row`,
                                style: E({ boxShadow: `${T(e?.bs)}` }),
                                children: [
                                  (0, k.jsx)(`span`, { "aria-hidden": `true`, className: `dopt-sw`, style: E({ background: `${T(e?.sw)}` }) }),
                                  (0, k.jsx)(`span`, { className: `dopt-rn`, style: E({ fontWeight: `${T(e?.fw)}` }), children: T(e?.name) }),
                                  (0, k.jsxs)(`span`, { className: `dopt-rt`, children: [T(e?.total), (0, k.jsx)(`small`, { children: `ft²` })] }),
                                  (0, k.jsx)(`span`, { className: `dopt-rd`, style: E({ color: `${T(e?.dc)}` }), children: T(e?.delta) }),
                                ],
                              }),
                            },
                            t,
                          ),
                        ),
                      }),
                      e.dopt?.showBars
                        ? (0, k.jsx)(S.Fragment, {
                            children: (0, k.jsx)(`div`, {
                              className: `dopt-bars`,
                              children: (e.dopt?.bars || []).map((e, t) =>
                                (0, k.jsx)(
                                  S.Fragment,
                                  {
                                    children: (0, k.jsxs)(`div`, {
                                      className: `dopt-bar`,
                                      children: [
                                        (0, k.jsxs)(`div`, {
                                          className: `dopt-bh`,
                                          children: [(0, k.jsx)(`span`, { children: T(e?.k) }), (0, k.jsx)(`b`, { children: T(e?.val) })],
                                        }),
                                        (0, k.jsxs)(`div`, {
                                          className: `dopt-track`,
                                          children: [
                                            (0, k.jsx)(`span`, { style: E({ width: `${T(e?.ex)}`, background: `#cdbfb2` }) }),
                                            (0, k.jsx)(`span`, { style: E({ width: `${T(e?.nw)}`, background: `${T(e?.nc)}` }) }),
                                          ],
                                        }),
                                        (0, k.jsxs)(`div`, {
                                          className: `dopt-bf`,
                                          children: [
                                            (0, k.jsx)(`span`, { children: T(e?.how) }),
                                            (0, k.jsx)(`span`, { style: E({ color: `${T(e?.noteC)}`, fontWeight: `${T(e?.noteW)}` }), children: T(e?.note) }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  },
                                  t,
                                ),
                              ),
                            }),
                          })
                        : null,
                    ],
                  }),
                ],
              }),
              e.gc?.hasCombined
                ? (0, k.jsx)(S.Fragment, {
                    children: (0, k.jsxs)(`div`, {
                      "data-ins": `combined`,
                      style: E({ background: `#e3e7e3`, borderRadius: `24px`, padding: `18px 20px` }),
                      children: [
                        (0, k.jsx)(`p`, { style: E({ fontSize: `14px`, fontWeight: `700` }), children: `Can options be combined?` }),
                        (0, k.jsx)(`p`, { style: E({ fontSize: `14px`, lineHeight: `21px`, marginTop: `4px` }), children: T(e.gc?.combined) }),
                      ],
                    }),
                  })
                : null,
            ],
          }),
        })
      : null,
  });
}
function ye(e, t) {
  let [n] = (0, S.useState)(() => {
      let t = new v({});
      return ((t.state = { ...t.state, scn: e }), t);
    }),
    [, r] = (0, S.useReducer)((e) => e + 1, 0),
    i = (0, S.useRef)(t);
  return (
    (0, S.useEffect)(() => {
      i.current = t;
    }),
    (0, S.useEffect)(
      () =>
        n.subscribe((e, t) => {
          (r(), e.scn !== t.scn && i.current(e.scn));
        }),
      [n],
    ),
    (0, S.useEffect)(() => (n.componentDidMount(), () => n.componentWillUnmount()), [n]),
    (0, S.useEffect)(() => {
      n.state.scn !== e && n.setState({ scn: e });
    }, [n, e]),
    (0, S.useEffect)(() => n.componentDidUpdate()),
    n.renderVals()
  );
}
export { X as a, ee as c, w as d, Z as i, T as l, ve as n, P as o, SlopeKey as r, E as s, ye as t, C as u };

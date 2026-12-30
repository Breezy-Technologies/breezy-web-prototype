// @ts-nocheck
/* eslint-disable */
// Pedro's Underbuilt v2 report (pd-bittencourt/underbuilt-roi, branch underbuilt-report),
// recovered from his deployed preview on 30 Dec because the repo isn't readable from here:
// the logic is his, the short names are the bundler's. Replace with his source once it is.
// The report sections and drawers. His demo shell (nav, property panel, dev menu, phone view) is left out.
import * as S from "react";
import * as w from "react/jsx-runtime";
import { c as m, l as h, n as ie, o as ae, r as oe, s as g, d as ne, i as re, u as v, a as p } from "./maps";
var C = `data:image/svg+xml,%3csvg%20preserveAspectRatio='none'%20overflow='visible'%20style='display:%20block;'%20width='24'%20height='24'%20viewBox='0%200%2024%2024'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3e%3cg%20id='Icon'%20clip-path='url(%23clip0_0_4)'%3e%3crect%20width='24'%20height='24'%20fill='white'%20fill-opacity='0.01'/%3e%3cg%20id='Vector'%3e%3cuse%20xlink:href='%23stroke0_0_4'%20fill='url(%23paint0_radial_0_4)'/%3e%3cuse%20xlink:href='%23stroke0_0_4'%20fill='url(%23paint1_linear_0_4)'%20fill-opacity='0.5'/%3e%3c/g%3e%3cpath%20id='Vector_2'%20d='M8.4%2012.2L10.8%2014.6L15.6%209.6'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'%20stroke='white'/%3e%3c/g%3e%3cdefs%3e%3cradialGradient%20id='paint0_radial_0_4'%20cx='0'%20cy='0'%20r='1'%20gradientTransform='matrix(2.51125%20-22.67%2017.8187%201.92431%2010.3497%2023.02)'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20stop-color='%232C88B5'/%3e%3cstop%20offset='1'%20stop-color='%232C88B5'/%3e%3c/radialGradient%3e%3clinearGradient%20id='paint1_linear_0_4'%20x1='11.5966'%20y1='23.02'%20x2='20.5232'%20y2='4.00081'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20stop-color='%23EAD7D2'%20stop-opacity='0'/%3e%3cstop%20offset='1'%20stop-color='%23EAD7D2'%20stop-opacity='0.88'/%3e%3c/linearGradient%3e%3cclipPath%20id='clip0_0_4'%3e%3crect%20width='24'%20height='24'%20fill='white'/%3e%3c/clipPath%3e%3cpath%20id='stroke0_0_4'%20d='M12%200.35L12.4%200.42L12.8%200.62L13.16%200.93L13.5%201.32L13.81%201.76L14.08%202.21L14.34%202.62L14.59%202.97L14.85%203.24L15.13%203.4L15.45%203.46L15.82%203.42L16.24%203.31L16.7%203.16L17.2%202.99L17.72%202.85L18.23%202.77H18.71L19.13%202.87L19.49%203.08L19.75%203.39L19.93%203.79L20.01%204.27L20.02%204.78L19.97%205.32L19.89%205.83L19.82%206.32L19.78%206.75L19.81%207.12L19.92%207.42L20.13%207.68L20.44%207.88L20.83%208.07L21.28%208.25L21.77%208.44L22.26%208.67L22.7%208.93L23.07%209.24L23.34%209.59L23.47%209.98L23.48%2010.39L23.35%2010.81L23.11%2011.22L22.78%2011.62L22.4%2012L22.01%2012.35L21.64%2012.67L21.34%2012.98L21.12%2013.28L21.01%2013.59V13.92L21.11%2014.27L21.29%2014.66L21.52%2015.09L21.77%2015.56L22%2016.04L22.17%2016.53L22.26%2017L22.23%2017.44L22.09%2017.82L21.83%2018.14L21.46%2018.38L21.01%2018.54L20.5%2018.64L19.97%2018.68L19.44%2018.7L18.95%2018.71L18.52%2018.75L18.16%2018.85L17.88%2019.01L17.67%2019.26L17.52%2019.6L17.4%2020.01L17.31%2020.49L17.2%2021.01L17.06%2021.52L16.88%2022.01L16.64%2022.42L16.34%2022.74L15.98%2022.95L15.58%2023.02L15.15%2022.97L14.69%2022.8L14.24%2022.55L13.81%2022.24L13.39%2021.92L13.01%2021.61L12.65%2021.37L12.32%2021.21L12%2021.15L11.68%2021.21L11.35%2021.37L10.99%2021.61L10.61%2021.92L10.19%2022.24L9.76%2022.55L9.31%2022.8L8.85%2022.97L8.42%2023.02L8.02%2022.95L7.66%2022.74L7.36%2022.42L7.12%2022.01L6.94%2021.52L6.8%2021.01L6.69%2020.49L6.6%2020.01L6.48%2019.6L6.33%2019.26L6.12%2019.01L5.84%2018.85L5.48%2018.75L5.05%2018.71L4.56%2018.7L4.03%2018.68L3.5%2018.64L2.99%2018.54L2.54%2018.38L2.17%2018.14L1.91%2017.83L1.77%2017.44L1.74%2017L1.83%2016.53L2%2016.04L2.23%2015.56L2.48%2015.09L2.71%2014.66L2.89%2014.27L2.99%2013.92V13.59L2.88%2013.28L2.66%2012.98L2.36%2012.67L1.99%2012.35L1.6%2012L1.22%2011.62L0.89%2011.22L0.65%2010.81L0.52%2010.39L0.53%209.98L0.66%209.59L0.93%209.24L1.3%208.93L1.74%208.67L2.23%208.44L2.72%208.25L3.17%208.07L3.56%207.88L3.87%207.68L4.08%207.42L4.19%207.12L4.22%206.75L4.18%206.32L4.11%205.83L4.03%205.32L3.98%204.78L3.99%204.27L4.07%203.79L4.25%203.39L4.51%203.08L4.87%202.87L5.29%202.77H5.77L6.28%202.85L6.8%202.99L7.3%203.16L7.76%203.31L8.18%203.42L8.55%203.46L8.87%203.4L9.15%203.24L9.41%202.97L9.66%202.62L9.92%202.21L10.19%201.76L10.5%201.32L10.84%200.93L11.2%200.62L11.6%200.42L12%200.35Z'/%3e%3c/defs%3e%3c/svg%3e`;
function T({ v: e }) {
  return e.hasApplies
    ? (0, w.jsxs)(`div`, {
        "data-ins": `applies`,
        style: g({ display: `flex`, flexDirection: `column`, gap: `14px` }),
        children: [
          (0, w.jsxs)(`div`, {
            style: g({
              borderRadius: `20px`,
              border: `1px solid var(--card-line)`,
              background: `var(--surface-lighter)`,
              padding: `18px 20px`,
              display: `flex`,
              flexDirection: `column`,
              gap: `12px`,
            }),
            children: [
              (0, w.jsx)(`p`, {
                style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                children: `Who to contact`,
              }),
              (0, w.jsx)(`div`, {
                style: g({ display: `grid`, gridTemplateColumns: `repeat(auto-fit,minmax(180px,1fr))`, gap: `10px 24px` }),
                children: (e.applies?.contacts || []).map((e, t) =>
                  (0, w.jsx)(
                    S.Fragment,
                    {
                      children: (0, w.jsxs)(`div`, {
                        style: g({ minWidth: `0` }),
                        children: [
                          (0, w.jsx)(`p`, { style: g({ fontSize: `12px`, lineHeight: `16px`, color: `#605b57`, letterSpacing: `.3px` }), children: h(e?.k) }),
                          (0, w.jsx)(`p`, {
                            style: g({ fontSize: `15px`, lineHeight: `21px`, fontWeight: `700`, overflowWrap: `anywhere` }),
                            children: h(e?.v),
                          }),
                        ],
                      }),
                    },
                    t,
                  ),
                ),
              }),
            ],
          }),
          (0, w.jsxs)(`div`, {
            style: g({ display: `flex`, flexDirection: `column`, gap: `4px`, marginTop: `8px` }),
            children: [
              (0, w.jsx)(`p`, {
                style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                children: h(e.applies?.title),
              }),
              (0, w.jsx)(`p`, { style: g({ fontSize: `16px`, lineHeight: `24px`, color: `#494341` }), children: h(e.applies?.sub) }),
            ],
          }),
          (0, w.jsx)(`div`, {
            style: g({ display: `grid`, gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,240px),1fr))`, gap: `12px` }),
            children: (e.applies?.items || []).map((e, t) =>
              (0, w.jsx)(
                S.Fragment,
                {
                  children: (0, w.jsxs)(`div`, {
                    style: g({
                      borderRadius: `20px`,
                      border: `1px solid var(--card-line)`,
                      background: `#ffffff`,
                      padding: `16px 18px`,
                      display: `flex`,
                      flexDirection: `column`,
                      gap: `6px`,
                    }),
                    children: [
                      (0, w.jsx)(`p`, { style: g({ fontSize: `16px`, lineHeight: `22px`, fontWeight: `700` }), children: h(e?.t) }),
                      (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, textWrap: `pretty` }), children: h(e?.d) }),
                    ],
                  }),
                },
                t,
              ),
            ),
          }),
        ],
      })
    : null;
}
function E({ v: e }) {
  return e.showUses
    ? (0, w.jsxs)(`div`, {
        "data-ins": `uses`,
        style: g({ display: `flex`, flexDirection: `column`, gap: `14px` }),
        children: [
          (0, w.jsxs)(`div`, {
            style: g({ display: `flex`, flexDirection: `column`, gap: `4px` }),
            children: [
              (0, w.jsx)(`p`, {
                style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                children: `Allowed uses`,
              }),
              e.zoneLink?.has
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`p`, {
                      style: g({ fontSize: `16px`, lineHeight: `24px`, color: `#494341` }),
                      children: [
                        h(e.zoneLink?.pre),
                        (0, w.jsx)(`button`, {
                          type: `button`,
                          className: `zl-link`,
                          onClick: e.zoneLink?.go,
                          "aria-haspopup": `dialog`,
                          title: `District details`,
                          children: h(e.zoneLink?.t),
                        }),
                        h(e.zoneLink?.post),
                      ],
                    }),
                  })
                : null,
              e.zoneLink?.no
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsx)(`p`, { style: g({ fontSize: `16px`, lineHeight: `24px`, color: `#494341` }), children: h(e.useZoneLine) }),
                  })
                : null,
            ],
          }),
          (0, w.jsx)(`div`, {
            className: `uc-wrap`,
            children: (0, w.jsx)(`div`, {
              className: `uc-grid`,
              children: (e.useCards || []).map((e, t) =>
                (0, w.jsx)(
                  S.Fragment,
                  {
                    children: (0, w.jsxs)(`div`, {
                      className: `uc-card`,
                      style: g({
                        borderRadius: `24px`,
                        border: `0`,
                        background: `linear-gradient(160deg, color-mix(in srgb, ${h(e?.bg)} 45%, transparent) 0%, color-mix(in srgb, ${h(e?.bg)} 85%, transparent) 100%)`,
                        WebkitBackdropFilter: `blur(10px)`,
                        backdropFilter: `blur(10px)`,
                        padding: `20px`,
                        display: `flex`,
                        flexDirection: `column`,
                        gap: `16px`,
                      }),
                      children: [
                        (0, w.jsxs)(`button`, {
                          type: `button`,
                          className: `uc-title uc-head`,
                          onClick: e?.toggle,
                          "aria-expanded": e?.exp,
                          children: [
                            ` `,
                            (0, w.jsx)(`span`, {
                              "aria-hidden": `true`,
                              style: g({
                                flex: `none`,
                                width: `22px`,
                                height: `22px`,
                                borderRadius: `50%`,
                                background: `url('${h(e?.sym)}') center/contain no-repeat`,
                                boxShadow: `0 1px 2px rgba(30,18,12,.12)`,
                              }),
                            }),
                            (0, w.jsx)(`p`, {
                              style: g({
                                fontSize: `12px`,
                                lineHeight: `16px`,
                                letterSpacing: `.08em`,
                                textTransform: `uppercase`,
                                fontWeight: `700`,
                                color: `${h(e?.color)}`,
                              }),
                              children: h(e?.t),
                            }),
                            (0, w.jsx)(`span`, { className: `uc-count`, children: h(e?.count) }),
                            (0, w.jsx)(`span`, {
                              className: `uc-chev`,
                              "aria-hidden": `true`,
                              style: g({ color: `${h(e?.color)}` }),
                              children: (0, w.jsx)(`svg`, {
                                width: `16`,
                                height: `16`,
                                viewBox: `0 0 256 256`,
                                fill: `currentColor`,
                                "aria-hidden": `true`,
                                children: (0, w.jsx)(`path`, {
                                  d: `M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z`,
                                }),
                              }),
                            }),
                            ` `,
                          ],
                        }),
                        (0, w.jsx)(`div`, {
                          className: `uc-body${h(e?.shut)}`,
                          children: (0, w.jsx)(`div`, {
                            className: `uc-inner`,
                            children: (e?.groups || []).map((t, n) =>
                              (0, w.jsx)(
                                S.Fragment,
                                {
                                  children: (0, w.jsxs)(`div`, {
                                    className: `ug`,
                                    style: g({
                                      display: `flex`,
                                      flexDirection: `column`,
                                      gap: `2px`,
                                      paddingTop: `12px`,
                                      borderTop: `1px solid ${h(e?.line)}`,
                                    }),
                                    children: [
                                      t?.label
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`p`, {
                                              style: g({
                                                fontSize: `11px`,
                                                fontWeight: `700`,
                                                letterSpacing: `0.44px`,
                                                textTransform: `uppercase`,
                                                color: `${h(e?.color)}`,
                                                marginBottom: `4px`,
                                              }),
                                              children: h(t?.label),
                                            }),
                                          })
                                        : null,
                                      (t?.items || []).map((e, t) =>
                                        (0, w.jsx)(
                                          S.Fragment,
                                          {
                                            children: (0, w.jsxs)(`div`, {
                                              style: g({
                                                display: `flex`,
                                                justifyContent: `space-between`,
                                                gap: `12px`,
                                                alignItems: `baseline`,
                                                padding: `3px 0`,
                                              }),
                                              children: [
                                                (0, w.jsxs)(`span`, {
                                                  style: g({
                                                    display: `flex`,
                                                    flexWrap: `wrap`,
                                                    gap: `4px 8px`,
                                                    alignItems: `baseline`,
                                                    fontSize: `15px`,
                                                    lineHeight: `21px`,
                                                    color: `#121212`,
                                                    fontWeight: `${h(e?.fw)}`,
                                                    textWrap: `pretty`,
                                                  }),
                                                  children: [
                                                    h(e?.n),
                                                    e?.mine
                                                      ? (0, w.jsx)(S.Fragment, {
                                                          children: (0, w.jsx)(`span`, {
                                                            style: g({
                                                              fontSize: `10px`,
                                                              lineHeight: `16px`,
                                                              fontWeight: `700`,
                                                              letterSpacing: `0.4px`,
                                                              textTransform: `uppercase`,
                                                              padding: `1px 8px`,
                                                              borderRadius: `999px`,
                                                              background: `#121212`,
                                                              color: `#ffffff`,
                                                            }),
                                                            children: `Your plan`,
                                                          }),
                                                        })
                                                      : null,
                                                  ],
                                                }),
                                                ` `,
                                                e?.isCode
                                                  ? (0, w.jsx)(S.Fragment, {
                                                      children: (0, w.jsx)(`button`, {
                                                        type: `button`,
                                                        onClick: e?.openCode,
                                                        title: `Read ${h(e?.ref)} in the township code`,
                                                        className: `code-ref`,
                                                        children: h(e?.ref),
                                                      }),
                                                    })
                                                  : null,
                                                e?.notCode
                                                  ? (0, w.jsx)(S.Fragment, {
                                                      children: (0, w.jsx)(`span`, {
                                                        style: g({ flex: `none`, fontSize: `12px`, color: `#605b57` }),
                                                        children: h(e?.ref),
                                                      }),
                                                    })
                                                  : null,
                                              ],
                                            }),
                                          },
                                          t,
                                        ),
                                      ),
                                    ],
                                  }),
                                },
                                n,
                              ),
                            ),
                          }),
                        }),
                      ],
                    }),
                  },
                  t,
                ),
              ),
            }),
          }),
        ],
      })
    : null;
}
var ce = `linear-gradient(3.98deg, rgba(18,18,18,.45) 25.65%, rgba(18,18,18,.18) 80.03%), url("data:image/svg+xml;utf8,<svg viewBox='0 0 788 52' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect width='100%' height='100%' fill='url(%23g)'/><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(8.6187 -5.2 61.155 0.44139 337.36 52)'><stop stop-color='%232c88b5'/><stop offset='.5' stop-color='%2322688c'/><stop offset='1' stop-color='%23184762'/></radialGradient></defs></svg>")`;
function le({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsxs)(`section`, {
      id: `b-answer`,
      style: g({ display: `flex`, flexDirection: `column`, gap: `56px`, padding: `40px 0 48px` }),
      children: [
        (0, w.jsxs)(`div`, {
          style: g({ display: `flex`, flexWrap: `wrap`, gap: `28px 40px`, alignItems: `center`, justifyContent: `space-between` }),
          children: [
            (0, w.jsxs)(`div`, {
              "data-ins": `hero`,
              style: g({ flex: `1 1 380px`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `12px` }),
              children: [
                (0, w.jsxs)(`h2`, {
                  style: g({ fontSize: `48px`, lineHeight: `54px`, letterSpacing: `-2.4px`, fontWeight: `300`, textWrap: `balance` }),
                  children: [
                    e.hero?.hasBand
                      ? (0, w.jsxs)(S.Fragment, {
                          children: [
                            h(e.hero?.pre),
                            (0, w.jsx)(`span`, { style: g({ fontWeight: `700`, color: `#93594B` }), children: h(e.hero?.band) }),
                            h(e.hero?.post),
                          ],
                        })
                      : null,
                    e.hero?.noBand ? (0, w.jsx)(S.Fragment, { children: h(e.hero?.title) }) : null,
                  ],
                }),
                (0, w.jsx)(`p`, {
                  style: g({ fontSize: `18px`, lineHeight: `27px`, letterSpacing: `-0.3px`, color: `#605b57`, maxWidth: `52ch`, textWrap: `pretty` }),
                  children: h(e.hero?.sub),
                }),
              ],
            }),
            e.heroIllus?.show
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsx)(`div`, {
                    style: g({ flex: `none`, width: `240px`, maxWidth: `100%`, display: `flex`, justifyContent: `center` }),
                    children: (0, w.jsx)(`img`, {
                      src: e.heroIllus?.src,
                      alt: ``,
                      width: `240`,
                      height: `174`,
                      style: g({ display: `block`, width: `100%`, height: `auto` }),
                    }),
                  }),
                })
              : null,
            e.heroIllus?.no
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    "data-ins": `radar`,
                    style: g({ display: `flex`, flexDirection: `column`, alignItems: `center`, gap: `12px` }),
                    children: [
                      e.hasMax
                        ? (0, w.jsx)(S.Fragment, {
                            children: (0, w.jsxs)(`div`, {
                              style: g({ position: `relative`, width: `157px`, height: `157px` }),
                              children: [
                                (0, w.jsxs)(`svg`, {
                                  width: `157`,
                                  height: `157`,
                                  viewBox: `0 0 157 157`,
                                  "aria-hidden": `true`,
                                  style: g({ display: `block` }),
                                  children: [
                                    (0, w.jsx)(`defs`, {
                                      children: (0, w.jsxs)(`linearGradient`, {
                                        id: `bg-ring-g`,
                                        x1: `0`,
                                        y1: `0`,
                                        x2: `1`,
                                        y2: `1`,
                                        children: [
                                          (0, w.jsx)(`stop`, { offset: `0`, stopColor: `#E7D3CD` }),
                                          (0, w.jsx)(`stop`, { offset: `.55`, stopColor: `#C2A69F` }),
                                          (0, w.jsx)(`stop`, { offset: `1`, stopColor: `#9C7E76` }),
                                        ],
                                      }),
                                    }),
                                    (0, w.jsx)(`circle`, { cx: `78.5`, cy: `78.5`, r: `70`, fill: `none`, stroke: `#EDE6E3`, strokeWidth: `7` }),
                                    (0, w.jsx)(`circle`, {
                                      cx: `78.5`,
                                      cy: `78.5`,
                                      r: `70`,
                                      fill: `none`,
                                      stroke: `url(#bg-ring-g)`,
                                      strokeWidth: `7`,
                                      strokeLinecap: `round`,
                                      strokeDasharray: e.ring?.dash70,
                                      transform: `rotate(-90 78.5 78.5)`,
                                    }),
                                  ],
                                }),
                                (0, w.jsxs)(`p`, {
                                  role: `img`,
                                  "aria-label": e.ring?.aria,
                                  style: g({
                                    position: `absolute`,
                                    inset: `0`,
                                    display: `flex`,
                                    alignItems: `center`,
                                    justifyContent: `center`,
                                    fontSize: `47px`,
                                    lineHeight: `1`,
                                    letterSpacing: `-.47px`,
                                    fontWeight: `300`,
                                  }),
                                  children: [
                                    (0, w.jsx)(`span`, { children: h(e.ring?.pct) }),
                                    (0, w.jsx)(`span`, {
                                      style: g({ fontSize: `26px`, letterSpacing: `0`, transform: `translateY(-14px)`, marginLeft: `2px` }),
                                      children: `%`,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                          })
                        : null,
                      e.noMax
                        ? (0, w.jsx)(S.Fragment, {
                            children: (0, w.jsxs)(`div`, {
                              style: g({ position: `relative`, width: `157px`, height: `157px` }),
                              children: [
                                (0, w.jsx)(`svg`, {
                                  width: `157`,
                                  height: `157`,
                                  viewBox: `0 0 132 132`,
                                  "aria-hidden": `true`,
                                  style: g({ display: `block` }),
                                  children: (0, w.jsx)(`circle`, {
                                    cx: `66`,
                                    cy: `66`,
                                    r: `52`,
                                    fill: `none`,
                                    stroke: `#dfcbc5`,
                                    strokeWidth: `2`,
                                    strokeDasharray: `3 6`,
                                    strokeLinecap: `round`,
                                  }),
                                }),
                                (0, w.jsxs)(`p`, {
                                  role: `img`,
                                  "aria-label": e.ring?.aria,
                                  style: g({
                                    position: `absolute`,
                                    inset: `0`,
                                    display: `flex`,
                                    flexDirection: `column`,
                                    alignItems: `center`,
                                    justifyContent: `center`,
                                    gap: `2px`,
                                    textAlign: `center`,
                                    padding: `0 14px`,
                                  }),
                                  children: [
                                    (0, w.jsx)(`span`, {
                                      style: g({ fontSize: `36px`, lineHeight: `1`, fontWeight: `300`, color: `#a98c84` }),
                                      children: h(e.ring?.noTop),
                                    }),
                                    (0, w.jsx)(`span`, { style: g({ fontSize: `12px`, lineHeight: `15px`, color: `#605b57` }), children: h(e.ring?.noLabel) }),
                                  ],
                                }),
                              ],
                            }),
                          })
                        : null,
                      (0, w.jsxs)(`p`, {
                        style: g({ display: `flex`, gap: `8px`, alignItems: `center`, fontSize: `17px`, letterSpacing: `-0.3px` }),
                        children: [
                          (0, w.jsxs)(`span`, { children: [(0, w.jsx)(`b`, { style: g({ fontWeight: `700` }), children: `Underbuilt` }), ` Radar`] }),
                          (0, w.jsxs)(`span`, {
                            className: `ur-tip`,
                            children: [
                              (0, w.jsx)(`span`, {
                                tabIndex: 0,
                                role: `img`,
                                "aria-label": `About Underbuilt Radar`,
                                "aria-describedby": `ur-tip-t`,
                                className: `ur-tip-i`,
                                style: g({
                                  display: `inline-flex`,
                                  alignItems: `center`,
                                  justifyContent: `center`,
                                  flex: `none`,
                                  width: `18px`,
                                  height: `18px`,
                                  boxSizing: `border-box`,
                                  borderRadius: `50%`,
                                  border: `1.2px solid #121212`,
                                  cursor: `help`,
                                }),
                                children: (0, w.jsxs)(`svg`, {
                                  width: `10`,
                                  height: `10`,
                                  viewBox: `0 0 10 10`,
                                  "aria-hidden": `true`,
                                  style: g({ display: `block` }),
                                  children: [
                                    (0, w.jsx)(`circle`, { cx: `5`, cy: `2`, r: `1`, fill: `#121212` }),
                                    (0, w.jsx)(`rect`, { x: `4.25`, y: `3.9`, width: `1.5`, height: `5`, rx: `.6`, fill: `#121212` }),
                                  ],
                                }),
                              }),
                              (0, w.jsx)(`span`, { id: `ur-tip-t`, role: `tooltip`, className: `ur-tip-b`, children: h(e.ring?.tipTxt) }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                })
              : null,
          ],
        }),
        (0, w.jsx)(`div`, {
          "data-ins": `numbers`,
          style: g({ display: `grid`, gridTemplateColumns: `repeat(auto-fit,minmax(200px,1fr))`, gap: `28px 32px` }),
          children: (e.hero?.cols || []).map((e, t) =>
            (0, w.jsx)(
              S.Fragment,
              {
                children: (0, w.jsxs)(`div`, {
                  style: g({ display: `flex`, flexDirection: `column`, gap: `8px`, minWidth: `0` }),
                  children: [
                    (0, w.jsxs)(`p`, {
                      style: g({ fontSize: `44px`, lineHeight: `1`, letterSpacing: `-1.6px`, fontWeight: `300`, color: `${h(e?.numC)}` }),
                      children: [
                        h(e?.num),
                        e?.unit
                          ? (0, w.jsx)(S.Fragment, {
                              children: (0, w.jsx)(`span`, { style: g({ fontSize: `20px`, letterSpacing: `-0.3px`, marginLeft: `4px` }), children: `ft²` }),
                            })
                          : null,
                      ],
                    }),
                    (0, w.jsx)(`p`, {
                      style: g({ fontSize: `18px`, lineHeight: `24px`, letterSpacing: `-0.3px`, fontWeight: `700`, marginTop: `8px` }),
                      children: h(e?.title),
                    }),
                    (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#605b57`, textWrap: `pretty` }), children: h(e?.body) }),
                    e?.cta
                      ? (0, w.jsx)(S.Fragment, {
                          children: (0, w.jsxs)(`a`, {
                            href: `#`,
                            style: g({
                              display: `flex`,
                              gap: `8px`,
                              alignItems: `center`,
                              alignSelf: `flex-start`,
                              marginTop: `8px`,
                              fontSize: `14px`,
                              fontWeight: `700`,
                              color: `#8e5f3e`,
                              textDecoration: `none`,
                            }),
                            children: [
                              `Get Comps`,
                              (0, w.jsx)(`svg`, {
                                width: `15`,
                                height: `15`,
                                viewBox: `0 0 24 24`,
                                "aria-hidden": `true`,
                                style: g({ flex: `none` }),
                                children: (0, w.jsx)(`path`, {
                                  d: `M4 12h15M13 6l6 6-6 6`,
                                  fill: `none`,
                                  stroke: `currentColor`,
                                  strokeWidth: `1.6`,
                                  strokeLinecap: `round`,
                                  strokeLinejoin: `round`,
                                }),
                              }),
                            ],
                          }),
                        })
                      : null,
                  ],
                }),
              },
              t,
            ),
          ),
        }),
        (0, w.jsxs)(`div`, {
          style: g({ display: `flex`, flexDirection: `column`, gap: `28px` }),
          children: [
            e.draft?.show
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    "data-ins": `draft`,
                    role: `note`,
                    "aria-label": `Draft notice`,
                    style: g({
                      borderRadius: `20px`,
                      border: `1.5px dashed #8b7fb0`,
                      background: `#f7f5fb`,
                      padding: `18px 20px`,
                      display: `flex`,
                      flexDirection: `column`,
                      gap: `10px`,
                    }),
                    children: [
                      (0, w.jsx)(`p`, {
                        style: g({
                          fontSize: `11px`,
                          lineHeight: `14px`,
                          fontWeight: `700`,
                          letterSpacing: `.08em`,
                          textTransform: `uppercase`,
                          color: `#5b4f86`,
                        }),
                        children: `Internal draft · not part of the report`,
                      }),
                      (0, w.jsx)(`p`, { style: g({ fontSize: `17px`, lineHeight: `22px`, fontWeight: `700`, color: `#2d2546` }), children: h(e.draft?.title) }),
                      (0, w.jsx)(`ul`, {
                        style: g({ margin: `0`, paddingLeft: `18px`, display: `flex`, flexDirection: `column`, gap: `6px` }),
                        children: (e.draft?.items || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsx)(`li`, {
                                style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#3d3653`, textWrap: `pretty` }),
                                children: h(e?.t),
                              }),
                            },
                            t,
                          ),
                        ),
                      }),
                    ],
                  }),
                })
              : null,
            e.showVerified
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    "data-ins": `verified`,
                    style: g({
                      display: `flex`,
                      flexWrap: `wrap`,
                      gap: `6px 20px`,
                      alignItems: `center`,
                      justifyContent: `center`,
                      padding: `14px 24px`,
                      borderRadius: `16px`,
                      backgroundImage: ce,
                    }),
                    children: [
                      (0, w.jsxs)(`span`, {
                        style: g({ display: `flex`, gap: `8px`, alignItems: `center`, fontSize: `16px`, fontWeight: `700`, color: `#e3f2fe` }),
                        children: [(0, w.jsx)(`img`, { src: C, width: `24`, height: `24`, alt: ``, style: g({ flex: `none` }) }), `Verified `],
                      }),
                      ` `,
                      (0, w.jsx)(`span`, { style: g({ fontSize: `16px`, color: `#fdfcfc` }), children: h(e.verifiedText) }),
                    ],
                  }),
                })
              : null,
            e.terrain?.show
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    "data-ins": `terrain`,
                    role: `note`,
                    className: `terrain-bn`,
                    children: [
                      (0, w.jsx)(`p`, { className: `terrain-t`, children: h(e.terrain?.title) }),
                      (0, w.jsx)(`p`, { className: `terrain-x`, children: h(e.terrain?.text) }),
                    ],
                  }),
                })
              : null,
            e.banner?.show
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    "data-ins": `banner`,
                    role: `note`,
                    style: g({
                      display: `flex`,
                      gap: `14px`,
                      alignItems: `flex-start`,
                      padding: `18px 20px`,
                      borderRadius: `20px`,
                      background: `${h(e.banner?.bg)}`,
                      border: `1px solid ${h(e.banner?.line)}`,
                    }),
                    children: [
                      (0, w.jsx)(`img`, {
                        src: e.banner?.icon,
                        alt: ``,
                        width: `22`,
                        height: `22`,
                        style: g({ flex: `none`, marginTop: `1px`, borderRadius: `50%`, boxShadow: `0 1px 2px rgba(30,18,12,.12)` }),
                      }),
                      (0, w.jsxs)(`div`, {
                        style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `6px` }),
                        children: [
                          (0, w.jsxs)(`div`, {
                            style: g({ display: `flex`, flexWrap: `wrap`, gap: `8px 12px`, alignItems: `center` }),
                            children: [
                              (0, w.jsx)(`p`, {
                                style: g({ fontSize: `17px`, lineHeight: `22px`, fontWeight: `700`, color: `${h(e.banner?.fg)}` }),
                                children: h(e.banner?.title),
                              }),
                              (e.banner?.tags || []).map((t, n) =>
                                (0, w.jsx)(
                                  S.Fragment,
                                  {
                                    children: (0, w.jsx)(`span`, {
                                      style: g({
                                        fontSize: `11px`,
                                        lineHeight: `16px`,
                                        fontWeight: `700`,
                                        letterSpacing: `.4px`,
                                        textTransform: `uppercase`,
                                        padding: `3px 10px`,
                                        borderRadius: `999px`,
                                        background: `${h(e.banner?.tagBg)}`,
                                        color: `${h(e.banner?.fg)}`,
                                      }),
                                      children: h(t?.t),
                                    }),
                                  },
                                  n,
                                ),
                              ),
                            ],
                          }),
                          e.banner?.noParas
                            ? (0, w.jsx)(S.Fragment, {
                                children: (0, w.jsx)(`p`, {
                                  style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, maxWidth: `72ch`, textWrap: `pretty` }),
                                  children: h(e.banner?.text),
                                }),
                              })
                            : null,
                          e.banner?.hasParas
                            ? (0, w.jsx)(S.Fragment, {
                                children: (0, w.jsx)(`div`, {
                                  className: `bn-paras`,
                                  children: (e.banner?.paras || []).map((e, t) =>
                                    (0, w.jsx)(
                                      S.Fragment,
                                      { children: (0, w.jsxs)(`p`, { children: [(0, w.jsx)(`b`, { children: h(e?.b) }), ` `, h(e?.t)] }) },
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
                })
              : null,
          ],
        }),
        (0, w.jsx)(T, { v: e }),
        (0, w.jsx)(E, { v: e }),
      ],
    }),
  });
}
function ue({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: e.showCannot
      ? (0, w.jsx)(S.Fragment, {
          children: (0, w.jsx)(`section`, {
            "data-ins": `cannot`,
            id: `b-cannot`,
            style: g({ display: `flex`, flexDirection: `column`, gap: `16px` }),
            children: (0, w.jsxs)(`div`, {
              style: g({
                background: `var(--breezy-color-primitives-feedback-error-lightest, #fbeff0)`,
                border: `1px solid rgba(89,27,42,.18)`,
                borderRadius: `24px`,
                padding: `28px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `22px`,
              }),
              children: [
                (0, w.jsxs)(`div`, {
                  style: g({ display: `flex`, gap: `16px`, alignItems: `flex-start` }),
                  children: [
                    (0, w.jsx)(`span`, {
                      style: g({
                        flex: `none`,
                        width: `48px`,
                        height: `48px`,
                        borderRadius: `50%`,
                        background: `#591b2a`,
                        display: `flex`,
                        alignItems: `center`,
                        justifyContent: `center`,
                      }),
                      children: (0, w.jsxs)(`svg`, {
                        width: `26`,
                        height: `26`,
                        viewBox: `0 0 24 24`,
                        "aria-hidden": `true`,
                        style: g({ flex: `none` }),
                        children: [
                          (0, w.jsx)(`circle`, { cx: `12`, cy: `12`, r: `9.5`, fill: `none`, stroke: `#ffffff`, strokeWidth: `2` }),
                          (0, w.jsx)(`path`, { d: `M5.3 5.3l13.4 13.4`, stroke: `#ffffff`, strokeWidth: `2`, strokeLinecap: `round` }),
                        ],
                      }),
                    }),
                    (0, w.jsxs)(`div`, {
                      style: g({ display: `flex`, flexDirection: `column`, gap: `6px`, minWidth: `0` }),
                      children: [
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#591b2a` }),
                          children: h(e.tt?.cannotEyebrow),
                        }),
                        (0, w.jsx)(`h2`, {
                          style: g({ fontSize: `40px`, lineHeight: `46px`, letterSpacing: `-2px`, fontWeight: `300`, color: `#121212` }),
                          children: h(e.tt?.cannot),
                        }),
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `16px`, lineHeight: `24px`, color: `#494341`, maxWidth: `58ch`, textWrap: `pretty` }),
                          children: h(e.tt?.cannotSub),
                        }),
                      ],
                    }),
                  ],
                }),
                (0, w.jsx)(`div`, {
                  style: g({ display: `grid`, gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,300px),1fr))`, gap: `10px` }),
                  children: (e.cannot || []).map((e, t) =>
                    (0, w.jsx)(
                      S.Fragment,
                      {
                        children: (0, w.jsxs)(`div`, {
                          style: g({
                            background: `#ffffff`,
                            borderRadius: `16px`,
                            padding: `16px 18px`,
                            display: `flex`,
                            gap: `14px`,
                            alignItems: `flex-start`,
                          }),
                          children: [
                            (0, w.jsxs)(`svg`, {
                              width: `22`,
                              height: `22`,
                              viewBox: `0 0 24 24`,
                              "aria-hidden": `true`,
                              style: g({ flex: `none` }),
                              children: [
                                (0, w.jsx)(`circle`, { cx: `12`, cy: `12`, r: `9.5`, fill: `none`, stroke: `#591b2a`, strokeWidth: `2` }),
                                (0, w.jsx)(`path`, { d: `M5.3 5.3l13.4 13.4`, stroke: `#591b2a`, strokeWidth: `2`, strokeLinecap: `round` }),
                              ],
                            }),
                            (0, w.jsxs)(`div`, {
                              style: g({ display: `flex`, flexDirection: `column`, gap: `4px`, minWidth: `0` }),
                              children: [
                                (0, w.jsx)(`p`, {
                                  style: g({
                                    fontSize: `16px`,
                                    lineHeight: `22px`,
                                    letterSpacing: `-0.3px`,
                                    fontWeight: `700`,
                                    color: `#591b2a`,
                                    textWrap: `pretty`,
                                  }),
                                  children: h(e?.k),
                                }),
                                (0, w.jsx)(`p`, {
                                  style: g({ fontSize: `14px`, lineHeight: `20px`, color: `#494341`, textWrap: `pretty` }),
                                  children: h(e?.d),
                                }),
                              ],
                            }),
                          ],
                        }),
                      },
                      t,
                    ),
                  ),
                }),
              ],
            }),
          }),
        })
      : null,
  });
}
function D({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: e.codeModal?.open
      ? (0, w.jsx)(S.Fragment, {
          children: (0, w.jsx)(`div`, {
            className: `cm-scrim${h(e.codeModal?.cls)}`,
            onClick: e.codeModal?.close,
            style: g({
              position: `fixed`,
              inset: `0`,
              zIndex: `1010`,
              background: `rgba(7,6,6,.45)`,
              display: `flex`,
              alignItems: `center`,
              justifyContent: `center`,
              padding: `24px`,
            }),
            children: (0, w.jsxs)(`div`, {
              className: `cm-dialog${h(e.codeModal?.cls)}`,
              role: `dialog`,
              "aria-modal": `true`,
              "aria-label": e.codeModal?.ref,
              onClick: e.codeModal?.stop,
              style: g({
                background: `#ffffff`,
                borderRadius: `24px`,
                boxShadow: `var(--breezy-shadow-lg, 0 24px 64px rgba(7,6,6,.2))`,
                width: `100%`,
                maxWidth: `480px`,
                padding: `24px`,
                display: `flex`,
                flexDirection: `column`,
                gap: `16px`,
                fontFamily: `inherit`,
                color: `#121212`,
              }),
              children: [
                (0, w.jsxs)(`div`, {
                  style: g({ display: `flex`, alignItems: `center`, gap: `10px` }),
                  children: [
                    (0, w.jsx)(`p`, {
                      style: g({ flex: `1`, fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                      children: `Larchmere Township Code · Ch. 245 Zoning`,
                    }),
                    (0, w.jsx)(`button`, {
                      type: `button`,
                      onClick: e.codeModal?.close,
                      "aria-label": `Close`,
                      className: `ic-btn pc-cbtn`,
                      children: (0, w.jsx)(`svg`, {
                        width: `18`,
                        height: `18`,
                        viewBox: `0 0 256 256`,
                        fill: `currentColor`,
                        "aria-hidden": `true`,
                        children: (0, w.jsx)(`path`, {
                          d: `M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z`,
                        }),
                      }),
                    }),
                  ],
                }),
                (0, w.jsxs)(`div`, {
                  style: g({ display: `flex`, flexDirection: `column`, gap: `4px` }),
                  children: [
                    (0, w.jsx)(`p`, {
                      style: g({ fontSize: `28px`, lineHeight: `32px`, letterSpacing: `-0.8px`, fontWeight: `300` }),
                      children: h(e.codeModal?.ref),
                    }),
                    (0, w.jsx)(`p`, { style: g({ fontSize: `16px`, lineHeight: `22px`, fontWeight: `700` }), children: h(e.codeModal?.title) }),
                  ],
                }),
                (0, w.jsx)(`blockquote`, {
                  style: g({
                    margin: `0`,
                    padding: `12px 16px`,
                    borderLeft: `3px solid #dfcbc5`,
                    background: `#faf6f5`,
                    borderRadius: `0 12px 12px 0`,
                    fontSize: `15px`,
                    lineHeight: `23px`,
                    color: `#36312e`,
                    textWrap: `pretty`,
                  }),
                  children: h(e.codeModal?.text),
                }),
                (0, w.jsxs)(`div`, {
                  style: g({ display: `flex`, flexWrap: `wrap`, alignItems: `center`, gap: `8px`, paddingTop: `12px`, borderTop: `1px solid #F1E7E4` }),
                  children: [
                    (0, w.jsx)(`a`, { href: `#`, className: `ds-btn ds-btn-primary`, onClick: e.codeModal?.stop, children: `Open in the township code` }),
                    ` `,
                    (0, w.jsx)(`button`, { type: `button`, className: `ds-btn`, onClick: e.codeModal?.toGlossary, children: `What does § mean?` }),
                  ],
                }),
              ],
            }),
          }),
        })
      : null,
  });
}
function O({ v: e }) {
  return (0, w.jsxs)(w.Fragment, {
    children: [
      (0, w.jsx)(`div`, {
        "aria-hidden": `true`,
        onClick: e.gloss?.close,
        style: g({
          position: `fixed`,
          inset: `0`,
          zIndex: `1002`,
          background: `rgba(7,6,6,.28)`,
          transition: `opacity 300ms ease, visibility 300ms`,
          opacity: `${h(e.gloss?.op)}`,
          visibility: `${h(e.gloss?.vis)}`,
        }),
      }),
      (0, w.jsxs)(`aside`, {
        role: `dialog`,
        "aria-modal": `true`,
        "aria-label": `Glossary`,
        "aria-hidden": e.gloss?.hidden,
        id: `g-drawer`,
        style: g({
          position: `fixed`,
          top: `12px`,
          right: `12px`,
          bottom: `12px`,
          zIndex: `1003`,
          width: `min(440px,calc(100vw - 24px))`,
          display: `flex`,
          flexDirection: `column`,
          background: `#FDFCFC`,
          borderRadius: `28px`,
          boxShadow: `0 24px 64px rgba(57,41,37,.22),0 2px 8px rgba(57,41,37,.08)`,
          overflow: `hidden`,
          transition: `transform 420ms cubic-bezier(0.32,0.72,0,1), visibility 420ms`,
          transform: `${h(e.gloss?.tf)}`,
          visibility: `${h(e.gloss?.vis)}`,
          fontFamily: `inherit`,
          color: `#121212`,
        }),
        children: [
          (0, w.jsxs)(`div`, {
            style: g({ flex: `none`, display: `flex`, alignItems: `flex-start`, gap: `12px`, padding: `24px 24px 16px`, borderBottom: `1px solid #F1E7E4` }),
            children: [
              (0, w.jsxs)(`div`, {
                style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `4px` }),
                children: [
                  (0, w.jsx)(`p`, {
                    style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                    children: `Glossary`,
                  }),
                  (0, w.jsx)(`p`, {
                    style: g({ fontSize: `24px`, lineHeight: `30px`, letterSpacing: `-0.6px`, fontWeight: `300` }),
                    children: `The terms in this report`,
                  }),
                ],
              }),
              (0, w.jsx)(`button`, {
                type: `button`,
                className: `ic-btn soft g-x`,
                onClick: e.gloss?.close,
                "aria-label": `Close the glossary`,
                children: (0, w.jsx)(`svg`, {
                  width: `16`,
                  height: `16`,
                  viewBox: `0 0 256 256`,
                  fill: `currentColor`,
                  "aria-hidden": `true`,
                  children: (0, w.jsx)(`path`, {
                    d: `M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z`,
                  }),
                }),
              }),
            ],
          }),
          (0, w.jsx)(`div`, {
            id: `g-list`,
            style: g({ flex: `1`, minHeight: `0`, overflowY: `auto`, overscrollBehavior: `contain`, padding: `8px 12px 24px` }),
            children: (e.gloss?.items || []).map((e, t) =>
              (0, w.jsx)(
                S.Fragment,
                {
                  children: (0, w.jsxs)(`div`, {
                    id: e?.id,
                    style: g({
                      padding: `14px 12px`,
                      borderRadius: `14px`,
                      background: `${h(e?.bg)}`,
                      borderBottom: `1px solid #F5F0EE`,
                      transition: `background .3s ease`,
                    }),
                    children: [
                      (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, lineHeight: `21px`, fontWeight: `700` }), children: h(e?.t) }),
                      (0, w.jsx)(`p`, {
                        style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, marginTop: `3px`, textWrap: `pretty` }),
                        children: h(e?.d),
                      }),
                    ],
                  }),
                },
                t,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function k({ v: e }) {
  return (0, w.jsxs)(`div`, {
    "data-ins": `optMath`,
    style: g({
      background: `var(--surface-lighter)`,
      border: `1px solid var(--card-line)`,
      borderRadius: `24px`,
      padding: `20px 24px`,
      display: `flex`,
      flexDirection: `column`,
      gap: `8px`,
    }),
    children: [
      (0, w.jsx)(`p`, { style: g({ fontSize: `20px`, lineHeight: `26px`, letterSpacing: `-0.4px`, fontWeight: `700` }), children: h(e.optMath?.title) }),
      (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341` }), children: h(e.optMath?.sub) }),
      (e.optMath?.rows || []).map((e, t) =>
        (0, w.jsx)(
          S.Fragment,
          {
            children: (0, w.jsxs)(`div`, {
              style: g({
                display: `grid`,
                gridTemplateColumns: `minmax(0,1fr) minmax(0,1.2fr)`,
                gap: `12px`,
                padding: `10px 0`,
                borderTop: `1px solid var(--card-line)`,
              }),
              children: [
                (0, w.jsxs)(`span`, {
                  style: g({ display: `flex`, gap: `8px`, alignItems: `center`, fontSize: `14.5px` }),
                  children: [(0, w.jsx)(`img`, { src: e?.sym, alt: e?.ml, width: `14`, height: `14`, style: g({ flex: `none` }) }), h(e?.n)],
                }),
                ` `,
                (0, w.jsxs)(`span`, {
                  style: g({ display: `flex`, flexDirection: `column`, gap: `2px` }),
                  children: [
                    (0, w.jsx)(`span`, { style: g({ fontSize: `14.5px` }), children: h(e?.v) }),
                    (0, w.jsx)(`span`, { style: g({ fontSize: `12.5px`, color: `#3f4e63` }), children: h(e?.howT) }),
                  ],
                }),
              ],
            }),
          },
          t,
        ),
      ),
    ],
  });
}
function A({ v: e }) {
  return !e.condMath && !(e.limits || []).length
    ? null
    : (0, w.jsxs)(`div`, {
        style: g({ display: `flex`, flexDirection: `column`, gap: `10px` }),
        children: [
          e.condMath ? (0, w.jsx)(k, { v: e }) : null,
          (0, w.jsx)(`div`, {
            "data-ins": `tiles`,
            style: g({ display: `grid`, gridTemplateColumns: `repeat(3,minmax(0,1fr))`, gap: `10px` }),
            children: (e.limits || []).map((e, t) =>
              (0, w.jsx)(
                S.Fragment,
                {
                  children: (0, w.jsxs)(`div`, {
                    style: g({ background: `#e3e7e3`, borderRadius: `16px`, padding: `14px 16px` }),
                    children: [
                      (0, w.jsx)(`span`, {
                        "aria-hidden": `true`,
                        style: g({
                          width: `24px`,
                          height: `24px`,
                          marginBottom: `8px`,
                          display: `inline-block`,
                          background: `url(${h(e?.icon)}) center/contain no-repeat`,
                        }),
                      }),
                      (0, w.jsx)(`p`, { style: g({ fontSize: `12px`, color: `#494341` }), children: h(e?.n) }),
                      (0, w.jsx)(`p`, { style: g({ fontSize: `28px`, lineHeight: `34px`, letterSpacing: `-1.2px`, fontWeight: `300` }), children: h(e?.v) }),
                      (0, w.jsx)(`p`, { style: g({ fontSize: `11.5px`, color: `#3f4e63` }), children: h(e?.howT) }),
                    ],
                  }),
                },
                t,
              ),
            ),
          }),
        ],
      });
}
var j = `M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16Zm8,200a8,8,0,0,1-8,8H80a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h96a8,8,0,0,1,8,8ZM140,60a12,12,0,1,1-12-12A12,12,0,0,1,140,60Z`,
  M = `M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24h72v16H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V200h72a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Z`;
var F = 90;
function I({ v: e }) {
  let t = (0, S.useRef)(null),
    n = (0, S.useRef)(null),
    r = (0, S.useRef)(null),
    i = !!e.mInfo?.open;
  (0, S.useEffect)(() => {
    if (!i) return;
    let e = document.activeElement;
    n.current?.scrollTo(0, 0);
    let t = setTimeout(() => r.current?.focus({ preventScroll: !0 }), 60);
    return () => {
      (clearTimeout(t), e?.focus?.({ preventScroll: !0 }));
    };
  }, [i]);
  let a = (0, S.useRef)(null),
    o = (n) => {
      e.mob?.on &&
        !n.target.closest(`button`) &&
        ((a.current = n.clientY), n.currentTarget.setPointerCapture(n.pointerId), t.current?.classList.add(`dragging`));
    },
    s = (e) => {
      a.current !== null && t.current?.style.setProperty(`--drag`, `${Math.max(0, e.clientY - a.current)}px`);
    },
    c = (n) => {
      if (a.current === null) return;
      let r = n.type === `pointerup` && n.clientY - a.current > F;
      ((a.current = null), t.current?.classList.remove(`dragging`), t.current?.style.removeProperty(`--drag`), r && e.mInfo?.close?.());
    };
  return (0, w.jsxs)(w.Fragment, {
    children: [
      (0, w.jsx)(`div`, {
        className: `rule-scrim`,
        "aria-hidden": `true`,
        onClick: e.mInfo?.close,
        style: g({
          position: `fixed`,
          inset: `0`,
          zIndex: `1000`,
          background: `rgba(7,6,6,.28)`,
          transition: `opacity 300ms ease, visibility 300ms`,
          opacity: `${h(e.mInfo?.op)}`,
          visibility: `${h(e.mInfo?.vis)}`,
        }),
      }),
      (0, w.jsxs)(`aside`, {
        ref: t,
        className: `rule-sheet`,
        role: `dialog`,
        "aria-modal": `true`,
        "aria-label": e.mInfo?.n,
        "aria-hidden": e.mInfo?.hidden,
        style: g({
          position: `fixed`,
          top: `12px`,
          right: `12px`,
          bottom: `12px`,
          zIndex: `1001`,
          width: `min(460px,calc(100vw - 24px))`,
          display: `flex`,
          flexDirection: `column`,
          background: `#FDFCFC`,
          borderRadius: `28px`,
          boxShadow: `0 24px 64px rgba(57,41,37,.22),0 2px 8px rgba(57,41,37,.08)`,
          overflow: `hidden`,
          transition: `transform 420ms cubic-bezier(0.32,0.72,0,1), visibility 420ms`,
          transform: `${h(e.mInfo?.tf)}`,
          visibility: `${h(e.mInfo?.vis)}`,
          fontFamily: `inherit`,
          color: `#121212`,
        }),
        children: [
          (0, w.jsx)(`span`, { className: `rule-grab`, "aria-hidden": `true` }),
          (0, w.jsxs)(`div`, {
            className: `rule-sheet-h`,
            onPointerDown: o,
            onPointerMove: s,
            onPointerUp: c,
            onPointerCancel: c,
            style: g({ flex: `none`, display: `flex`, alignItems: `flex-start`, gap: `12px`, padding: `24px 24px 18px`, borderBottom: `1px solid #F1E7E4` }),
            children: [
              (0, w.jsxs)(`div`, {
                style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `6px` }),
                children: [
                  (0, w.jsxs)(`p`, {
                    style: g({
                      display: `flex`,
                      alignItems: `center`,
                      gap: `8px`,
                      fontSize: `12px`,
                      fontWeight: `700`,
                      letterSpacing: `0.48px`,
                      textTransform: `uppercase`,
                      color: `${h(e.mInfo?.color)}`,
                    }),
                    children: [
                      (0, w.jsx)(`span`, {
                        "aria-hidden": `true`,
                        style: g({ flex: `none`, width: `20px`, height: `20px`, background: `url(${h(e.mInfo?.sym)}) center/contain no-repeat` }),
                      }),
                      h(e.mInfo?.label),
                    ],
                  }),
                  (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, lineHeight: `21px`, color: `#605b57` }), children: h(e.mInfo?.n) }),
                  (0, w.jsx)(`p`, { style: g({ fontSize: `30px`, lineHeight: `34px`, letterSpacing: `-0.8px`, fontWeight: `300` }), children: h(e.mInfo?.v) }),
                ],
              }),
              (0, w.jsx)(`button`, {
                ref: r,
                type: `button`,
                className: `ic-btn soft g-x`,
                onClick: e.mInfo?.close,
                "aria-label": `Close the details`,
                children: (0, w.jsx)(`svg`, {
                  width: `16`,
                  height: `16`,
                  viewBox: `0 0 256 256`,
                  fill: `currentColor`,
                  "aria-hidden": `true`,
                  children: (0, w.jsx)(`path`, {
                    d: `M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z`,
                  }),
                }),
              }),
            ],
          }),
          (0, w.jsxs)(`div`, {
            ref: n,
            className: `rule-sheet-b`,
            style: g({
              flex: `1`,
              minHeight: `0`,
              overflowY: `auto`,
              overscrollBehavior: `contain`,
              padding: `20px 24px 28px`,
              display: `flex`,
              flexDirection: `column`,
              gap: `20px`,
            }),
            children: [
              e.mInfo?.note
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsx)(`p`, {
                      style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                      children: h(e.mInfo?.note),
                    }),
                  })
                : null,
              e.mInfo?.hasX
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      style: g({ display: `flex`, flexDirection: `column`, gap: `18px` }),
                      children: [
                        e.mInfo?.xRule
                          ? (0, w.jsx)(S.Fragment, {
                              children: (0, w.jsxs)(`div`, {
                                style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                                children: [
                                  (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, fontWeight: `700` }), children: `The rule` }),
                                  (0, w.jsx)(`p`, {
                                    style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                                    children: h(e.mInfo?.xRule),
                                  }),
                                ],
                              }),
                            })
                          : null,
                        (e.mInfo?.xBlocks || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsxs)(`div`, {
                                style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                                children: [
                                  (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, fontWeight: `700` }), children: h(e?.h) }),
                                  (0, w.jsx)(`p`, {
                                    style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                                    children: h(e?.t),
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
              e.mInfo?.hasEx
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      style: g({ display: `flex`, flexDirection: `column`, gap: `18px` }),
                      children: [
                        (0, w.jsxs)(`div`, {
                          style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                          children: [
                            (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, fontWeight: `700` }), children: `What it means for you` }),
                            (0, w.jsx)(`p`, {
                              style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                              children: h(e.mInfo?.means),
                            }),
                          ],
                        }),
                        (0, w.jsxs)(`div`, {
                          style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                          children: [
                            (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, fontWeight: `700` }), children: `What counts and what doesn’t` }),
                            (0, w.jsx)(`p`, {
                              style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                              children: h(e.mInfo?.counts),
                            }),
                          ],
                        }),
                        (0, w.jsxs)(`div`, {
                          style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                          children: [
                            (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, fontWeight: `700` }), children: `Watch out for` }),
                            (0, w.jsx)(`p`, {
                              style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#36312e`, textWrap: `pretty` }),
                              children: h(e.mInfo?.watch),
                            }),
                          ],
                        }),
                      ],
                    }),
                  })
                : null,
              e.mInfo?.showCalc
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      style: g({ background: `#faf6f5`, borderRadius: `16px`, padding: `14px 16px`, display: `flex`, flexDirection: `column`, gap: `4px` }),
                      children: [
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                          children: h(e.mInfo?.calcTitle),
                        }),
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, textWrap: `pretty` }),
                          children: h(e.mInfo?.calc),
                        }),
                      ],
                    }),
                  })
                : null,
              e.mInfo?.hasCode
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      style: g({
                        border: `1px solid #F1E7E4`,
                        borderRadius: `16px`,
                        padding: `14px 16px`,
                        display: `flex`,
                        flexDirection: `column`,
                        gap: `6px`,
                      }),
                      children: [
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                          children: `Source in the code`,
                        }),
                        (0, w.jsxs)(`p`, {
                          style: g({ fontSize: `14px`, lineHeight: `20px`, fontWeight: `700` }),
                          children: [h(e.mInfo?.codeRef), ` · `, h(e.mInfo?.codeTitle)],
                        }),
                        (0, w.jsxs)(`p`, {
                          style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, fontStyle: `italic`, textWrap: `pretty` }),
                          children: [`“`, h(e.mInfo?.codeText), `”`],
                        }),
                        (0, w.jsx)(`button`, {
                          type: `button`,
                          onClick: e.mInfo?.openCode,
                          className: `code-ref`,
                          style: g({ alignSelf: `flex-start`, fontSize: `13px`, fontWeight: `700`, color: `#594540` }),
                          children: `Read the full section`,
                        }),
                      ],
                    }),
                  })
                : null,
              e.mInfo?.src
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      style: g({ display: `flex`, flexDirection: `column`, gap: `2px` }),
                      children: [
                        (0, w.jsx)(`p`, {
                          style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                          children: `Source`,
                        }),
                        (0, w.jsx)(`p`, { style: g({ fontSize: `13px`, lineHeight: `19px`, color: `#605b57` }), children: h(e.mInfo?.src) }),
                      ],
                    }),
                  })
                : null,
              (0, w.jsx)(`div`, {
                style: g({ borderTop: `1px solid #F1E7E4`, paddingTop: `16px` }),
                children: (0, w.jsx)(`p`, {
                  style: g({ fontSize: `13px`, lineHeight: `19px`, color: `#605b57`, textWrap: `pretty` }),
                  children: h(e.mInfo?.meaning),
                }),
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
var L = (0, w.jsxs)(w.Fragment, {
  children: [(0, w.jsx)(`circle`, { cx: `12`, cy: `12`, r: `9.5` }), (0, w.jsx)(`path`, { d: `M5.3 5.3l13.4 13.4`, strokeLinecap: `round` })],
});
function R({ v: e }) {
  return e.mob?.hasCannot
    ? (0, w.jsx)(`section`, {
        className: `mob-sec`,
        id: `m-cannot`,
        children: (0, w.jsxs)(`div`, {
          className: `mob-cannot`,
          children: [
            (0, w.jsxs)(`div`, {
              className: `mob-cannot-h`,
              children: [
                (0, w.jsx)(`span`, {
                  className: `mob-cannot-ic`,
                  children: (0, w.jsx)(`svg`, {
                    width: `26`,
                    height: `26`,
                    viewBox: `0 0 24 24`,
                    fill: `none`,
                    stroke: `currentColor`,
                    strokeWidth: `2`,
                    "aria-hidden": `true`,
                    children: L,
                  }),
                }),
                (0, w.jsxs)(`div`, {
                  children: [
                    (0, w.jsx)(`h2`, { className: `mob-h2`, children: h(e.tt?.cannot) }),
                    (0, w.jsx)(`p`, { className: `mob-p`, children: h(e.tt?.cannotSub) }),
                  ],
                }),
              ],
            }),
            (0, w.jsx)(`ul`, {
              children: (e.mob?.cannot || []).map((e, t) =>
                (0, w.jsxs)(
                  `li`,
                  {
                    children: [
                      (0, w.jsx)(`svg`, {
                        width: `22`,
                        height: `22`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `currentColor`,
                        strokeWidth: `2`,
                        "aria-hidden": `true`,
                        children: L,
                      }),
                      (0, w.jsxs)(`div`, {
                        children: [
                          (0, w.jsx)(`p`, { className: `mob-cannot-k`, children: h(e?.k) }),
                          (0, w.jsx)(`p`, { className: `mob-cannot-d`, children: h(e?.d) }),
                        ],
                      }),
                    ],
                  },
                  t,
                ),
              ),
            }),
          ],
        }),
      })
    : null;
}
function z({ v: e }) {
  let t = (0, S.useRef)(null),
    n = (e.mob?.tabs || []).find((e) => e.cls)?.name;
  return (
    (0, S.useEffect)(() => {
      let e = t.current,
        n = e?.querySelector(`.on`);
      e && n && e.scrollTo({ left: n.offsetLeft - e.offsetLeft - (e.clientWidth - n.offsetWidth) / 2 });
    }, [n]),
    (0, w.jsx)(`div`, {
      className: `mob-seg`,
      ref: t,
      children: (e.mob?.tabs || []).map((e, t) =>
        (0, w.jsx)(`button`, { type: `button`, className: `mob-tab${h(e?.cls)}`, "aria-current": e?.cur, onClick: e?.go, children: h(e?.name) }, t),
      ),
    })
  );
}
function B({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsxs)(`div`, {
      className: `mob-head${h(e.mob?.headCls)}`,
      children: [
        (0, w.jsxs)(`div`, {
          className: `mob-status`,
          "aria-hidden": `true`,
          children: [
            (0, w.jsx)(`span`, { children: `9:41` }),
            (0, w.jsx)(`i`, { className: `mob-island` }),
            (0, w.jsxs)(`span`, {
              className: `mob-sig`,
              children: [
                (0, w.jsxs)(`svg`, {
                  width: `18`,
                  height: `12`,
                  viewBox: `0 0 18 12`,
                  fill: `currentColor`,
                  children: [
                    (0, w.jsx)(`rect`, { x: `0`, y: `8`, width: `3`, height: `4`, rx: `1` }),
                    (0, w.jsx)(`rect`, { x: `5`, y: `5.5`, width: `3`, height: `6.5`, rx: `1` }),
                    (0, w.jsx)(`rect`, { x: `10`, y: `3`, width: `3`, height: `9`, rx: `1` }),
                    (0, w.jsx)(`rect`, { x: `15`, y: `0`, width: `3`, height: `12`, rx: `1` }),
                  ],
                }),
                (0, w.jsx)(`svg`, {
                  width: `16`,
                  height: `12`,
                  viewBox: `0 0 16 12`,
                  fill: `currentColor`,
                  children: (0, w.jsx)(`path`, {
                    d: `M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4 10.4 10.4 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4a6.6 6.6 0 0 0-4.7 1.8l1.3 1.3C5.5 6.3 6.7 5.8 8 5.8Zm0 3.5c-.6 0-1.1.2-1.5.6L8 11.5l1.5-1.6c-.4-.4-.9-.6-1.5-.6Z`,
                  }),
                }),
                (0, w.jsxs)(`svg`, {
                  width: `26`,
                  height: `12`,
                  viewBox: `0 0 26 12`,
                  children: [
                    (0, w.jsx)(`rect`, { x: `.5`, y: `.5`, width: `22`, height: `11`, rx: `3.2`, fill: `none`, stroke: `currentColor`, opacity: `.4` }),
                    (0, w.jsx)(`rect`, { x: `2`, y: `2`, width: `19`, height: `8`, rx: `2`, fill: `currentColor` }),
                    (0, w.jsx)(`rect`, { x: `23.6`, y: `4`, width: `1.6`, height: `4`, rx: `.8`, fill: `currentColor`, opacity: `.45` }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, w.jsxs)(`header`, {
          className: `mob-top`,
          children: [
            (0, w.jsx)(`button`, {
              type: `button`,
              className: `mob-ic mob-back`,
              "aria-label": `Back`,
              children: (0, w.jsx)(`svg`, {
                width: `22`,
                height: `22`,
                viewBox: `0 0 256 256`,
                fill: `currentColor`,
                "aria-hidden": `true`,
                children: (0, w.jsx)(`path`, {
                  d: `M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z`,
                }),
              }),
            }),
            (0, w.jsxs)(`div`, {
              className: `mob-tt`,
              children: [
                (0, w.jsx)(`p`, { className: `mob-tt1`, children: h(e.mob?.addrFull) }),
                (0, w.jsx)(`p`, { className: `mob-tt2`, children: h(e.mob?.headLine) }),
              ],
            }),
            (0, w.jsx)(`button`, {
              type: `button`,
              className: `mob-ic mob-adj`,
              "aria-label": `Adjust assumptions`,
              title: `Adjust assumptions`,
              "aria-haspopup": `dialog`,
              onClick: e.dataM?.openIt,
              children: (0, w.jsx)(`svg`, {
                width: `20`,
                height: `20`,
                viewBox: `0 0 256 256`,
                fill: `currentColor`,
                "aria-hidden": `true`,
                children: (0, w.jsx)(`path`, {
                  d: `M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z`,
                }),
              }),
            }),
          ],
        }),
        e.mob?.stuck
          ? (0, w.jsx)(S.Fragment, {
              children: (0, w.jsx)(`nav`, { className: `mob-tabs mob-tabs-in`, "aria-label": `Report sections`, children: (0, w.jsx)(z, { v: e }) }),
            })
          : null,
      ],
    }),
  });
}
function V({ v: e }) {
  return (0, w.jsxs)(w.Fragment, {
    children: [
      (0, w.jsx)(`p`, {
        "data-ins": `disclaimer`,
        style: g({ fontSize: `12px`, lineHeight: `18px`, color: `#605b57`, maxWidth: `80ch` }),
        children: h(e.disclaimer),
      }),
      e.hasHillNote
        ? (0, w.jsx)(S.Fragment, {
            children: (0, w.jsx)(`p`, {
              "data-ins": `hillNote`,
              style: g({ fontSize: `12px`, lineHeight: `18px`, color: `#605b57`, maxWidth: `80ch`, paddingTop: `12px`, borderTop: `1px solid #F1E7E4` }),
              children: h(e.hillNote),
            }),
          })
        : null,
      e.hasDevNote
        ? (0, w.jsx)(S.Fragment, {
            children: (0, w.jsx)(`p`, {
              "data-ins": `devNote`,
              style: g({ fontSize: `12px`, lineHeight: `18px`, color: `#605b57`, maxWidth: `80ch`, paddingTop: `12px`, borderTop: `1px solid #F1E7E4` }),
              children: h(e.devNote),
            }),
          })
        : null,
      e.isMFR
        ? (0, w.jsx)(S.Fragment, {
            children: (0, w.jsx)(`p`, {
              "data-ins": `fireNote`,
              style: g({ fontSize: `12px`, lineHeight: `18px`, color: `#605b57`, maxWidth: `80ch`, paddingTop: `12px`, borderTop: `1px solid #F1E7E4` }),
              children: h(e.fireNote),
            }),
          })
        : null,
      e.hasSfaNote
        ? (0, w.jsx)(S.Fragment, {
            children: (0, w.jsx)(`p`, {
              "data-ins": `sfaNote`,
              style: g({ fontSize: `12px`, lineHeight: `18px`, color: `#605b57`, maxWidth: `80ch`, paddingTop: `12px`, borderTop: `1px solid #F1E7E4` }),
              children: h(e.sfaNote),
            }),
          })
        : null,
    ],
  });
}
function H({ size: e = 20, className: t }) {
  return (0, w.jsx)(`svg`, {
    className: t,
    width: e,
    height: e,
    viewBox: `0 0 256 256`,
    fill: `currentColor`,
    "aria-hidden": `true`,
    children: (0, w.jsx)(`path`, { d: `M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z` }),
  });
}
function U({ size: e = 16, className: t }) {
  return (0, w.jsx)(`svg`, {
    className: t,
    width: e,
    height: e,
    viewBox: `0 0 256 256`,
    fill: `currentColor`,
    "aria-hidden": `true`,
    children: (0, w.jsx)(`path`, {
      d: `M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z`,
    }),
  });
}
function W({ title: e, text: t, icon: n, onOpen: r }) {
  return (0, w.jsxs)(`button`, {
    type: `button`,
    className: `mob-link`,
    onClick: r,
    "aria-haspopup": `dialog`,
    children: [
      (0, w.jsx)(`span`, {
        className: `mob-link-ic`,
        children: (0, w.jsx)(`svg`, {
          width: `26`,
          height: `26`,
          viewBox: `0 0 24 24`,
          fill: `none`,
          stroke: `currentColor`,
          strokeWidth: `1.5`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          "aria-hidden": `true`,
          children: n,
        }),
      }),
      (0, w.jsxs)(`span`, {
        className: `mob-link-t`,
        children: [(0, w.jsx)(`span`, { className: `mob-link-n`, children: e }), (0, w.jsx)(`span`, { className: `mob-link-d`, children: t })],
      }),
      (0, w.jsxs)(`span`, { className: `ds-btn ds-btn-ir`, children: [`Open`, (0, w.jsx)(U, {})] }),
    ],
  });
}
function de({ v: e }) {
  return (0, w.jsxs)(w.Fragment, {
    children: [
      (0, w.jsx)(`section`, {
        className: `mob-sec`,
        id: `m-next`,
        children: (0, w.jsxs)(`div`, {
          className: `mob-next`,
          children: [
            (0, w.jsx)(`h2`, { className: `mob-h2`, children: h(e.tt?.next) }),
            (0, w.jsx)(`ul`, { children: (e.mob?.next || []).map((e, t) => (0, w.jsx)(`li`, { children: h(e?.t) }, t)) }),
          ],
        }),
      }),
      (0, w.jsxs)(`section`, {
        className: `mob-sec mob-words`,
        children: [
          e.showGS
            ? (0, w.jsxs)(w.Fragment, {
                children: [
                  (0, w.jsx)(`h2`, { className: `mob-h2`, children: h(e.tt?.words) }),
                  (0, w.jsx)(W, {
                    title: `Glossary`,
                    text: `${h(e.gloss?.count)} plain-English definitions of the terms in this report.`,
                    onOpen: () => e.gloss?.openIt?.(),
                    icon: (0, w.jsxs)(w.Fragment, {
                      children: [
                        (0, w.jsx)(`path`, { d: `M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z` }),
                        (0, w.jsx)(`path`, { d: `M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z` }),
                        (0, w.jsx)(`path`, { d: `M9 8h7M9 11.5h5` }),
                      ],
                    }),
                  }),
                  e.showSrc
                    ? (0, w.jsx)(W, {
                        title: `Sources`,
                        text: `${h(e.srcModal?.count)} records and codes this report is built from.`,
                        onOpen: () => e.srcModal?.openIt?.(),
                        icon: (0, w.jsxs)(w.Fragment, {
                          children: [
                            (0, w.jsx)(`ellipse`, { cx: `12`, cy: `5.5`, rx: `7.5`, ry: `2.5` }),
                            (0, w.jsx)(`path`, { d: `M4.5 5.5v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5.5` }),
                            (0, w.jsx)(`path`, { d: `M4.5 12v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V12` }),
                          ],
                        }),
                      })
                    : null,
                ],
              })
            : null,
          (0, w.jsx)(V, { v: e }),
        ],
      }),
    ],
  });
}
function G({ v: e }) {
  return (0, w.jsxs)(w.Fragment, {
    children: [
      e.condMath
        ? (0, w.jsxs)(`div`, {
            className: `mob-math`,
            children: [
              (0, w.jsx)(`p`, { className: `mob-math-t`, children: h(e.optMath?.title) }),
              (0, w.jsx)(`p`, { className: `mob-math-s`, children: h(e.optMath?.sub) }),
              (e.optMath?.rows || []).map((e, t) =>
                (0, w.jsxs)(
                  `div`,
                  {
                    className: `mob-math-r`,
                    children: [
                      (0, w.jsx)(`img`, { src: e?.sym, alt: e?.ml, width: `14`, height: `14` }),
                      (0, w.jsx)(`p`, { children: h(e?.n) }),
                      (0, w.jsx)(`p`, { children: h(e?.v) }),
                      e?.howT ? (0, w.jsx)(`p`, { className: `mob-math-how`, children: h(e?.howT) }) : null,
                    ],
                  },
                  t,
                ),
              ),
            ],
          })
        : null,
      (e.limits || []).length
        ? (0, w.jsx)(`div`, {
            className: `mob-tiles`,
            children: (e.limits || []).map((e, t) =>
              (0, w.jsxs)(
                `div`,
                {
                  children: [
                    (0, w.jsx)(`img`, { src: e?.icon, alt: ``, width: `24`, height: `24` }),
                    (0, w.jsx)(`p`, { className: `mob-tile-n`, children: h(e?.n) }),
                    (0, w.jsx)(`p`, { className: h(e?.v).length > 12 ? `mob-tile-v long` : `mob-tile-v`, children: h(e?.v) }),
                    (0, w.jsx)(`p`, { className: `mob-tile-how`, children: h(e?.howT) }),
                  ],
                },
                t,
              ),
            ),
          })
        : null,
    ],
  });
}
function fe({ v: e }) {
  let t = ne(),
    [n, r] = (0, S.useState)(`streets`),
    i = t.hybrid
      ? (0, w.jsx)(p, { scenario: t.scenario, opt: e.dopt?.opt, flat: e.dopt?.roof === `flat`, full: !!e.mob?.d?.full })
      : t.map
        ? (0, w.jsx)(ae, { scenario: t.scenario, view: n, full: !!e.mob?.d?.full, bands: t.bands })
        : null;
  return e.mob?.hasDraw
    ? (0, w.jsxs)(`section`, {
        className: `mob-sec mob-stack`,
        id: `m-options`,
        children: [
          (0, w.jsx)(`h2`, { className: `mob-h2`, children: `Your build options` }),
          e.optIntro && e.nbhd?.show && e.showIntro ? (0, w.jsx)(`p`, { className: `mob-p`, children: h(e.optIntro) }) : null,
          (0, w.jsxs)(`div`, {
            className: `mob-card mob-drawcard${h(e.mob?.d?.fullCls)}${i ? ` mapbleed` : ``}`,
            children: [
              i ? (0, w.jsx)(`div`, { className: `bm-bleed`, children: i }) : null,
              (0, w.jsxs)(`div`, {
                className: `mob-dtop`,
                children: [
                  t.map && !t.hybrid && !e.mob?.d?.roofDiff
                    ? (0, w.jsx)(`div`, {})
                    : (0, w.jsx)(`div`, {
                        className: `dopt-roof`,
                        role: `radiogroup`,
                        "aria-label": `Roof`,
                        children: (e.mob?.d?.roofs || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsxs)(`button`, {
                                type: `button`,
                                role: `radio`,
                                className: `dopt-rb`,
                                "aria-checked": e?.sel,
                                "aria-label": e?.aria,
                                title: e?.aria,
                                onClick: e?.go,
                                style: g({ background: `${h(e?.bg)}`, fontWeight: `${h(e?.fw)}` }),
                                children: [
                                  (0, w.jsxs)(`span`, {
                                    "aria-hidden": `true`,
                                    className: `dopt-vic`,
                                    style: g({ color: `${h(e?.fg)}`, background: `${h(e?.cb)}`, boxShadow: `${h(e?.cr)}` }),
                                    children: [
                                      e?.isFlat
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsxs)(`svg`, {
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
                                                (0, w.jsx)(`path`, { d: `M3 8.5h18` }),
                                                (0, w.jsx)(`path`, { d: `M5 8.5V20h14V8.5` }),
                                                (0, w.jsx)(`path`, { d: `M10 20v-5h4v5` }),
                                              ],
                                            }),
                                          })
                                        : null,
                                      e?.isPitched
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsxs)(`svg`, {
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
                                                (0, w.jsx)(`path`, { d: `M3 11.5 12 4l9 7.5` }),
                                                (0, w.jsx)(`path`, { d: `M5 10v10h14V10` }),
                                                (0, w.jsx)(`path`, { d: `M10 20v-5h4v5` }),
                                              ],
                                            }),
                                          })
                                        : null,
                                    ],
                                  }),
                                  (0, w.jsx)(`span`, { className: `dopt-vl`, children: h(e?.name) }),
                                ],
                              }),
                            },
                            t,
                          ),
                        ),
                      }),
                  (0, w.jsxs)(`button`, {
                    type: `button`,
                    className: `dopt-fs`,
                    onClick: e.mob?.d?.toggleFull,
                    "aria-label": e.mob?.d?.fullLabel,
                    children: [
                      e.mob?.d?.notFull
                        ? (0, w.jsx)(S.Fragment, {
                            children: (0, w.jsx)(`svg`, {
                              width: `18`,
                              height: `18`,
                              viewBox: `0 0 256 256`,
                              fill: `currentColor`,
                              "aria-hidden": `true`,
                              children: (0, w.jsx)(`path`, {
                                d: `M220,48V96a12,12,0,0,1-24,0V77l-39.51,39.52a12,12,0,0,1-17-17L179,60H160a12,12,0,0,1,0-24h48A12,12,0,0,1,220,48ZM99.51,139.51,60,179V160a12,12,0,0,0-24,0v48a12,12,0,0,0,12,12H96a12,12,0,0,0,0-24H77l39.52-39.51a12,12,0,0,0-17-17Z`,
                              }),
                            }),
                          })
                        : null,
                      e.mob?.d?.full
                        ? (0, w.jsx)(S.Fragment, {
                            children: (0, w.jsx)(`svg`, {
                              width: `18`,
                              height: `18`,
                              viewBox: `0 0 256 256`,
                              fill: `currentColor`,
                              "aria-hidden": `true`,
                              children: (0, w.jsx)(`path`, {
                                d: `M216.49,56.48,177,96h19a12,12,0,0,1,0,24H148a12,12,0,0,1-12-12V60a12,12,0,0,1,24,0V79l39.51-39.52a12,12,0,0,1,17,17ZM108,136H60a12,12,0,0,0,0,24H79L39.51,199.51a12,12,0,0,0,17,17L96,177v19a12,12,0,0,0,24,0V148A12,12,0,0,0,108,136Z`,
                              }),
                            }),
                          })
                        : null,
                    ],
                  }),
                ],
              }),
              !t.map && e.mob?.d?.isBars
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      className: `nbc mob-nbc`,
                      children: [
                        (0, w.jsxs)(`div`, {
                          className: `nbc-hd`,
                          children: [
                            (0, w.jsx)(`p`, { className: `nbc-t`, children: `Lot shape not on record` }),
                            (0, w.jsx)(`p`, { className: `nbc-s`, children: `These bars need only the lot area and the zoning numbers.` }),
                          ],
                        }),
                        (e.mob?.d?.nb || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsxs)(`div`, {
                                className: `nbc-g`,
                                children: [
                                  (0, w.jsxs)(`div`, {
                                    className: `nbc-gh`,
                                    children: [
                                      (0, w.jsx)(`span`, { className: `nbc-eb`, children: h(e?.k) }),
                                      (0, w.jsxs)(`span`, { className: `nbc-lim`, children: [`Limit `, h(e?.limit), ` ft²`] }),
                                    ],
                                  }),
                                  (0, w.jsx)(`div`, {
                                    className: `nbc-rows`,
                                    style: g({ "--lim": `${h(e?.limPos)}` }),
                                    children: (e?.rows || []).map((e, t) =>
                                      (0, w.jsx)(
                                        S.Fragment,
                                        {
                                          children: (0, w.jsxs)(`div`, {
                                            className: `nbc-r${h(e?.cls)}`,
                                            children: [
                                              (0, w.jsx)(`span`, { className: `nbc-n`, children: h(e?.name) }),
                                              (0, w.jsxs)(`span`, {
                                                className: `nbc-tr`,
                                                children: [
                                                  (0, w.jsx)(`i`, { style: g({ width: `${h(e?.exW)}`, background: `${h(e?.exC)}` }) }),
                                                  (0, w.jsx)(`i`, { style: g({ width: `${h(e?.nwW)}`, background: `${h(e?.nwC)}` }) }),
                                                ],
                                              }),
                                              (0, w.jsx)(`span`, { className: `nbc-v`, children: h(e?.val) }),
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
              t.map
                ? (0, w.jsx)(`div`, { className: `mob-draw` })
                : e.mob?.d?.isDraw
                  ? (0, w.jsx)(S.Fragment, {
                      children: (0, w.jsxs)(`div`, {
                        className: `mob-draw`,
                        children: [
                          e.mob?.d?.isSat
                            ? (0, w.jsx)(S.Fragment, {
                                children: (0, w.jsx)(`img`, {
                                  className: `mob-sat`,
                                  src: e.mob?.d?.satSrc,
                                  alt: e.mob?.d?.satAlt,
                                  style: g({ objectFit: `${h(e.mob?.d?.satFit)}` }),
                                }),
                              })
                            : null,
                          ` `,
                          (0, w.jsx)(`img`, { className: `mob-dimg`, src: e.mob?.d?.uri, alt: e.mob?.d?.alt }),
                          ` `,
                          (e.mob?.d?.labels || []).map((e, t) =>
                            (0, w.jsx)(
                              S.Fragment,
                              {
                                children: (0, w.jsx)(`span`, { className: e?.cls, style: g({ left: `${h(e?.l)}`, top: `${h(e?.t)}` }), children: h(e?.text) }),
                              },
                              t,
                            ),
                          ),
                        ],
                      }),
                    })
                  : null,
              t.map && !t.hybrid && (n === `terrain` || n === `3d`) && e.shell?.devOn === `true`
                ? (0, w.jsx)(`div`, { className: `mob-bandsbar`, children: (0, w.jsx)(oe, { bands: t.bands, onBands: t.setBands }) })
                : null,
              (0, w.jsx)(`div`, {
                className: `mob-vbar`,
                children: t.hybrid
                  ? (0, w.jsx)(`div`, {})
                  : t.map
                    ? (0, w.jsx)(re, { view: n, onView: r })
                    : (0, w.jsx)(`div`, {
                        className: `dopt-views`,
                        role: `tablist`,
                        "aria-label": `View`,
                        children: (e.dopt?.views || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsxs)(`button`, {
                                type: `button`,
                                role: `tab`,
                                "aria-selected": e?.sel,
                                onClick: e?.pick,
                                className: `dopt-view`,
                                "aria-label": e?.name,
                                title: e?.name,
                                style: g({ background: `${h(e?.bg)}`, fontWeight: `${h(e?.fw)}` }),
                                children: [
                                  (0, w.jsxs)(`span`, {
                                    "aria-hidden": `true`,
                                    className: `dopt-vic`,
                                    style: g({ color: `${h(e?.ic)}`, background: `${h(e?.cb)}`, boxShadow: `${h(e?.cr)}` }),
                                    children: [
                                      e?.is_plan
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M228.92,49.69a8,8,0,0,0-6.86-1.45L160.93,63.52,99.58,32.84a8,8,0,0,0-5.52-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.94,7.76l61.13-15.28,61.35,30.68A8.15,8.15,0,0,0,160,224a8,8,0,0,0,1.94-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.92,49.69ZM104,52.94l48,24V203.06l-48-24ZM40,62.25l48-12v127.5l-48,12Zm176,131.5-48,12V78.25l48-12Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_section
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_td
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_streets
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_slope
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l18.74,31.8,0,0L154,192Zm150.57,0-16.66-28.28L186.55,112,234,192Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_bars
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsx)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 256 256`,
                                              fill: `currentColor`,
                                              "aria-hidden": `true`,
                                              children: (0, w.jsx)(`path`, {
                                                d: `M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z`,
                                              }),
                                            }),
                                          })
                                        : null,
                                      e?.is_sat
                                        ? (0, w.jsx)(S.Fragment, {
                                            children: (0, w.jsxs)(`svg`, {
                                              width: `20`,
                                              height: `20`,
                                              viewBox: `0 0 16 16`,
                                              fill: `none`,
                                              "aria-hidden": `true`,
                                              children: [
                                                (0, w.jsx)(`path`, {
                                                  d: `M9.00058 4.3333L6.90192 2.23464C6.75126 2.08401 6.54695 1.99939 6.33392 1.99939C6.12088 1.99939 5.91657 2.08401 5.76591 2.23464L4.23525 3.7653C4.08462 3.91596 4 4.12027 4 4.3333C4 4.54634 4.08462 4.75065 4.23525 4.9013L6.33392 6.99997`,
                                                  strokeWidth: `1.33`,
                                                  strokeLinecap: `round`,
                                                  strokeLinejoin: `round`,
                                                  stroke: `currentColor`,
                                                }),
                                                (0, w.jsx)(`path`, {
                                                  d: `M11 4.99998L12.6667 3.33331`,
                                                  strokeWidth: `1.33`,
                                                  strokeLinecap: `round`,
                                                  strokeLinejoin: `round`,
                                                  stroke: `currentColor`,
                                                }),
                                                (0, w.jsx)(`path`, {
                                                  d: `M11.6667 7L13.7653 9.09867C13.916 9.24932 14.0006 9.45363 14.0006 9.66667C14.0006 9.8797 13.916 10.084 13.7653 10.2347L12.2347 11.7653C12.084 11.916 11.8797 12.0006 11.6667 12.0006C11.4536 12.0006 11.2493 11.916 11.0987 11.7653L9 9.66667`,
                                                  strokeWidth: `1.33`,
                                                  strokeLinecap: `round`,
                                                  strokeLinejoin: `round`,
                                                  stroke: `currentColor`,
                                                }),
                                                (0, w.jsx)(`path`, {
                                                  d: `M6 14C6 12.9391 5.57857 11.9217 4.82843 11.1716C4.07828 10.4214 3.06087 10 2 10`,
                                                  strokeWidth: `1.33`,
                                                  strokeLinecap: `round`,
                                                  strokeLinejoin: `round`,
                                                  stroke: `currentColor`,
                                                }),
                                                (0, w.jsx)(`path`, {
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
                                  (0, w.jsx)(`span`, { className: `dopt-vl`, children: h(e?.name) }),
                                ],
                              }),
                            },
                            t,
                          ),
                        ),
                      }),
              }),
            ],
          }),
          (0, w.jsxs)(`div`, {
            className: `mob-optd`,
            children: [
              (0, w.jsxs)(`div`, {
                children: [
                  (0, w.jsx)(`p`, { className: `mob-eb`, children: `Total floor area` }),
                  (0, w.jsxs)(`p`, { className: `mob-big`, children: [h(e.mob?.d?.total), (0, w.jsx)(`span`, { children: `\xA0ft²` })] }),
                  (0, w.jsx)(`p`, { className: `mob-line`, children: h(e.mob?.d?.line) }),
                ],
              }),
              (0, w.jsx)(`div`, {
                className: `mob-opts`,
                role: `radiogroup`,
                "aria-label": `Build option`,
                children: (e.mob?.d?.rows || []).map((e, t) =>
                  (0, w.jsxs)(
                    `button`,
                    {
                      type: `button`,
                      role: `radio`,
                      className: `mob-opt`,
                      "aria-checked": e?.sel,
                      onClick: e?.pick,
                      children: [
                        (0, w.jsx)(`i`, { style: g({ background: `${h(e?.sw)}` }) }),
                        (0, w.jsx)(`span`, { children: h(e?.name) }),
                        (0, w.jsx)(`b`, { children: h(e?.total) }),
                        (0, w.jsx)(`span`, { style: g({ color: `${h(e?.dc)}` }), children: h(e?.delta) }),
                      ],
                    },
                    t,
                  ),
                ),
              }),
              e.mob?.d?.showBars
                ? (0, w.jsx)(`div`, {
                    className: `mob-bars`,
                    children: (e.mob?.d?.bars || []).map((e, t) =>
                      (0, w.jsxs)(
                        `div`,
                        {
                          children: [
                            (0, w.jsxs)(`div`, {
                              className: `mob-bar-h`,
                              children: [(0, w.jsx)(`span`, { children: h(e?.k) }), (0, w.jsx)(`b`, { children: h(e?.val) })],
                            }),
                            (0, w.jsxs)(`div`, {
                              className: `mob-bar-t`,
                              children: [
                                (0, w.jsx)(`i`, { style: g({ width: `${h(e?.ex)}`, background: `#cdbfb2` }) }),
                                (0, w.jsx)(`i`, { style: g({ width: `${h(e?.nw)}`, background: `${h(e?.nc)}` }) }),
                              ],
                            }),
                            (0, w.jsxs)(`div`, {
                              className: `mob-bar-f`,
                              children: [
                                (0, w.jsx)(`span`, { children: h(e?.how) }),
                                (0, w.jsx)(`span`, { style: g({ color: `${h(e?.noteC)}`, fontWeight: `${h(e?.noteW)}` }), children: h(e?.note) }),
                              ],
                            }),
                          ],
                        },
                        t,
                      ),
                    ),
                  })
                : null,
            ],
          }),
          e.gc?.hasCombined
            ? (0, w.jsxs)(`div`, {
                className: `mob-combined`,
                children: [
                  (0, w.jsx)(`p`, { children: (0, w.jsx)(`b`, { children: `Can options be combined?` }) }),
                  (0, w.jsx)(`p`, { children: h(e.gc?.combined) }),
                ],
              })
            : null,
          (0, w.jsx)(G, { v: e }),
        ],
      })
    : e.condMath || (e.limits || []).length
      ? (0, w.jsx)(`section`, { className: `mob-sec mob-stack`, children: (0, w.jsx)(G, { v: e }) })
      : null;
}
function pe({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsxs)(`section`, {
      className: `mob-sec mob-first`,
      id: `m-overview`,
      children: [
        (0, w.jsxs)(`div`, {
          className: `mob-photo`,
          children: [
            (0, w.jsx)(`img`, { src: e.mob?.photo, alt: e.mob?.photoAlt }),
            (0, w.jsx)(`span`, { className: `mob-zone`, children: h(e.mob?.pill) }),
            (0, w.jsxs)(`span`, { className: `mob-count`, children: [`1/`, h(e.mob?.photos)] }),
          ],
        }),
        (0, w.jsx)(`p`, { className: `mob-city`, children: h(e.mob?.city) }),
        (0, w.jsx)(`h1`, { className: `mob-addr`, children: h(e.mob?.addrFull) }),
        (0, w.jsx)(`div`, {
          className: `mob-facts`,
          children: (e.mob?.facts || []).map((e, t) =>
            (0, w.jsx)(
              S.Fragment,
              {
                children: (0, w.jsxs)(`div`, {
                  children: [(0, w.jsx)(`p`, { className: `mob-fv`, children: h(e?.v) }), (0, w.jsx)(`p`, { className: `mob-fl`, children: h(e?.l) })],
                }),
              },
              t,
            ),
          ),
        }),
      ],
    }),
  });
}
function me({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsxs)(`section`, {
      className: `mob-sec mob-herosec`,
      id: `m-score`,
      children: [
        (0, w.jsxs)(`div`, {
          className: `mob-hero`,
          children: [
            e.mob?.ring?.has
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    className: `mob-ring`,
                    children: [
                      (0, w.jsxs)(`svg`, {
                        width: `157`,
                        height: `157`,
                        viewBox: `0 0 157 157`,
                        "aria-hidden": `true`,
                        style: g({ display: `block` }),
                        children: [
                          (0, w.jsx)(`defs`, {
                            children: (0, w.jsxs)(`linearGradient`, {
                              id: `mob-ring-g`,
                              x1: `0`,
                              y1: `0`,
                              x2: `1`,
                              y2: `1`,
                              children: [
                                (0, w.jsx)(`stop`, { offset: `0`, stopColor: `#E7D3CD` }),
                                (0, w.jsx)(`stop`, { offset: `.55`, stopColor: `#C2A69F` }),
                                (0, w.jsx)(`stop`, { offset: `1`, stopColor: `#9C7E76` }),
                              ],
                            }),
                          }),
                          (0, w.jsx)(`circle`, { cx: `78.5`, cy: `78.5`, r: `70`, fill: `none`, stroke: `#EDE6E3`, strokeWidth: `7` }),
                          (0, w.jsx)(`circle`, {
                            cx: `78.5`,
                            cy: `78.5`,
                            r: `70`,
                            fill: `none`,
                            stroke: `url(#mob-ring-g)`,
                            strokeWidth: `7`,
                            strokeLinecap: `round`,
                            strokeDasharray: e.mob?.ring?.dash70,
                            transform: `rotate(-90 78.5 78.5)`,
                          }),
                        ],
                      }),
                      (0, w.jsxs)(`p`, {
                        role: `img`,
                        "aria-label": e.mob?.ring?.aria,
                        className: `mob-ring-c`,
                        children: [
                          (0, w.jsx)(`span`, { className: `mob-ring-n`, children: h(e.mob?.ring?.pct) }),
                          (0, w.jsx)(`span`, { className: `mob-ring-p`, children: `%` }),
                        ],
                      }),
                    ],
                  }),
                })
              : null,
            e.mob?.ring?.none
              ? (0, w.jsx)(S.Fragment, {
                  children: (0, w.jsxs)(`div`, {
                    className: `mob-ring`,
                    children: [
                      (0, w.jsx)(`svg`, {
                        width: `157`,
                        height: `157`,
                        viewBox: `0 0 132 132`,
                        "aria-hidden": `true`,
                        style: g({ display: `block` }),
                        children: (0, w.jsx)(`circle`, {
                          cx: `66`,
                          cy: `66`,
                          r: `52`,
                          fill: `none`,
                          stroke: `#dfcbc5`,
                          strokeWidth: `2`,
                          strokeDasharray: `3 6`,
                          strokeLinecap: `round`,
                        }),
                      }),
                      (0, w.jsxs)(`p`, {
                        role: `img`,
                        "aria-label": e.mob?.ring?.aria,
                        className: `mob-ring-c mob-ring-c0`,
                        children: [
                          (0, w.jsx)(`span`, { className: `mob-ring-n0`, children: h(e.mob?.ring?.noTop) }),
                          (0, w.jsx)(`span`, { className: `mob-ring-l0`, children: h(e.mob?.ring?.noLabel) }),
                        ],
                      }),
                    ],
                  }),
                })
              : null,
            e.mob?.tip?.open
              ? (0, w.jsx)(S.Fragment, { children: (0, w.jsx)(`div`, { className: `mob-tipscrim`, onClick: e.mob?.tip?.close, "aria-hidden": `true` }) })
              : null,
            (0, w.jsxs)(`div`, {
              className: `mob-radar`,
              children: [
                (0, w.jsxs)(`button`, {
                  type: `button`,
                  className: `mob-radar-b`,
                  "aria-expanded": e.mob?.tip?.exp,
                  "aria-describedby": `mob-tip-t`,
                  onClick: e.mob?.tip?.toggle,
                  children: [
                    (0, w.jsxs)(`span`, { children: [(0, w.jsx)(`b`, { children: `Underbuilt` }), ` Radar`] }),
                    (0, w.jsx)(`span`, {
                      className: `mob-info`,
                      "aria-hidden": `true`,
                      children: (0, w.jsxs)(`svg`, {
                        width: `12`,
                        height: `12`,
                        viewBox: `0 0 10 10`,
                        children: [
                          (0, w.jsx)(`circle`, { cx: `5`, cy: `2`, r: `1`, fill: `#121212` }),
                          (0, w.jsx)(`rect`, { x: `4.25`, y: `3.9`, width: `1.5`, height: `5`, rx: `.6`, fill: `#121212` }),
                        ],
                      }),
                    }),
                  ],
                }),
                ` `,
                e.mob?.tip?.open
                  ? (0, w.jsx)(S.Fragment, {
                      children: (0, w.jsx)(`span`, { role: `tooltip`, id: `mob-tip-t`, className: `mob-tipb`, children: h(e.mob?.ring?.tipTxt) }),
                    })
                  : null,
              ],
            }),
            (0, w.jsxs)(`h2`, {
              className: `mob-h2`,
              children: [
                e.mob?.hero?.hasBand
                  ? (0, w.jsxs)(S.Fragment, { children: [h(e.mob?.hero?.pre), (0, w.jsx)(`em`, { children: h(e.mob?.hero?.band) }), h(e.mob?.hero?.post)] })
                  : null,
                e.mob?.hero?.noBand ? (0, w.jsx)(S.Fragment, { children: h(e.mob?.hero?.title) }) : null,
              ],
            }),
            (0, w.jsx)(`p`, { className: `mob-sub`, children: h(e.mob?.hero?.sub) }),
          ],
        }),
        (0, w.jsx)(`div`, {
          className: `mob-stats`,
          children: (e.hero?.cols || []).map((e, t) =>
            (0, w.jsxs)(
              `div`,
              {
                children: [
                  (0, w.jsxs)(`p`, { className: `mob-big`, children: [h(e?.num), e?.unit ? (0, w.jsx)(`span`, { children: `\xA0ft²` }) : null] }),
                  (0, w.jsx)(`p`, { className: `mob-stat-t`, children: h(e?.title) }),
                  (0, w.jsx)(`p`, { className: `mob-stat-b`, children: h(e?.body) }),
                  e?.cta
                    ? (0, w.jsxs)(`a`, {
                        href: `#`,
                        className: `mob-stat-a`,
                        onClick: (e) => e.preventDefault(),
                        children: [
                          `Get Comps`,
                          (0, w.jsx)(`svg`, {
                            width: `15`,
                            height: `15`,
                            viewBox: `0 0 24 24`,
                            fill: `none`,
                            stroke: `currentColor`,
                            strokeWidth: `1.6`,
                            strokeLinecap: `round`,
                            strokeLinejoin: `round`,
                            "aria-hidden": `true`,
                            children: (0, w.jsx)(`path`, { d: `M4 12h15M13 6l6 6-6 6` }),
                          }),
                        ],
                      })
                    : null,
                ],
              },
              t,
            ),
          ),
        }),
        e.mob?.verified
          ? (0, w.jsxs)(`div`, {
              className: `mob-ver`,
              children: [
                (0, w.jsxs)(`p`, { children: [(0, w.jsx)(`img`, { src: C, width: `24`, height: `24`, alt: `` }), `Verified`] }),
                (0, w.jsx)(`p`, { children: h(e.mob?.verifiedText) }),
              ],
            })
          : null,
        e.mob?.terrain?.show
          ? (0, w.jsx)(S.Fragment, {
              children: (0, w.jsxs)(`div`, {
                role: `note`,
                className: `terrain-bn mob-terrain`,
                children: [
                  (0, w.jsx)(`p`, { className: `terrain-t`, children: h(e.mob?.terrain?.title) }),
                  (0, w.jsx)(`p`, { className: `terrain-x`, children: h(e.mob?.terrain?.text) }),
                ],
              }),
            })
          : null,
        e.mob?.banner?.show
          ? (0, w.jsxs)(`div`, {
              role: `note`,
              className: `mob-banner`,
              style: g({ background: h(e.mob?.banner?.bg) }),
              children: [
                (0, w.jsx)(`img`, { src: e.mob?.banner?.icon, alt: ``, width: `22`, height: `22` }),
                (0, w.jsxs)(`div`, {
                  children: [
                    (0, w.jsx)(`p`, { className: `mob-banner-t`, style: g({ color: h(e.mob?.banner?.fg) }), children: h(e.mob?.banner?.title) }),
                    e.mob?.banner?.hasParas
                      ? (e.mob?.banner?.paras || []).map((e, t) =>
                          (0, w.jsxs)(`p`, { children: [e?.b ? (0, w.jsxs)(`b`, { children: [h(e.b), ` `] }) : null, h(e?.t)] }, t),
                        )
                      : (0, w.jsx)(`p`, { children: h(e.mob?.banner?.text) }),
                  ],
                }),
              ],
            })
          : null,
        (0, w.jsx)(T, { v: e }),
      ],
    }),
  });
}
function he({ v: e }) {
  let t = e.mob?.sum;
  return (0, w.jsxs)(`section`, {
    className: `mob-sec mob-stack`,
    id: `m-summary`,
    children: [
      (0, w.jsx)(`h2`, { className: `mob-h2`, children: `Summary` }),
      t?.has
        ? (0, w.jsxs)(`div`, {
            className: `mob-sum`,
            children: [
              (0, w.jsx)(`p`, { className: `mob-p`, children: h(t.lead) }),
              t.open ? (t.more || []).map((e, t) => (0, w.jsx)(`p`, { className: `mob-p`, children: h(e?.t) }, t)) : null,
              t.hasMore
                ? (0, w.jsxs)(`button`, {
                    type: `button`,
                    className: `mob-more`,
                    onClick: t.toggle,
                    "aria-expanded": t.exp,
                    children: [h(t.btn), (0, w.jsx)(`span`, { style: g({ transform: h(t.rot) }), children: (0, w.jsx)(H, { size: 14 }) })],
                  })
                : null,
            ],
          })
        : null,
      (e.mob?.keyfacts || []).length
        ? (0, w.jsx)(`dl`, {
            className: `mob-kf`,
            children: (e.mob?.keyfacts || []).map((e, t) =>
              (0, w.jsxs)(
                `div`,
                {
                  children: [
                    e?.icon ? (0, w.jsx)(`img`, { src: e?.icon, alt: ``, width: `20`, height: `20` }) : (0, w.jsx)(`span`, {}),
                    (0, w.jsx)(`dt`, { children: h(e?.k) }),
                    (0, w.jsx)(`dd`, { children: h(e?.v) }),
                  ],
                },
                t,
              ),
            ),
          })
        : null,
    ],
  });
}
function ge({ v: e }) {
  return e.showUses ? (0, w.jsx)(`section`, { className: `mob-sec`, id: `m-uses`, children: (0, w.jsx)(E, { v: e }) }) : null;
}
function _e({ v: e }) {
  return e.mob?.hasSecs
    ? (0, w.jsx)(`section`, {
        className: `mob-sec mob-zoning`,
        id: `m-zoning`,
        children: (e.mob?.secs || []).map((e, t) =>
          (0, w.jsxs)(
            `div`,
            {
              className: `mob-rules`,
              children: [
                (0, w.jsxs)(`div`, {
                  className: `mob-rules-h`,
                  children: [
                    (0, w.jsx)(`h2`, { className: `mob-h2`, children: h(e?.title) }),
                    e?.sub ? (0, w.jsx)(`p`, { className: `mob-p`, children: h(e?.sub) }) : null,
                  ],
                }),
                (0, w.jsx)(`div`, {
                  children: (e?.groups || []).map((e, t) =>
                    (0, w.jsxs)(
                      `div`,
                      {
                        children: [
                          (0, w.jsx)(`h3`, {
                            children: (0, w.jsxs)(`button`, {
                              type: `button`,
                              className: `mob-grp`,
                              onClick: e?.toggle,
                              "aria-expanded": e?.exp,
                              children: [
                                (0, w.jsx)(`span`, {
                                  className: `mob-grp-ic`,
                                  children: e?.icon ? (0, w.jsx)(`img`, { src: e?.icon, alt: ``, width: `20`, height: `20` }) : null,
                                }),
                                (0, w.jsxs)(`span`, {
                                  className: `mob-grp-t`,
                                  children: [
                                    (0, w.jsx)(`span`, { className: `mob-grp-n`, children: h(e?.title) }),
                                    (0, w.jsx)(`span`, { className: `mob-grp-c`, children: h(e?.count) }),
                                  ],
                                }),
                                (0, w.jsx)(H, { className: `mob-caret` }),
                              ],
                            }),
                          }),
                          e?.open
                            ? (0, w.jsx)(`ul`, {
                                className: `mob-rows`,
                                children: (e?.rows || []).map((e, t) =>
                                  (0, w.jsx)(
                                    `li`,
                                    {
                                      children: (0, w.jsxs)(`button`, {
                                        type: `button`,
                                        className: `mob-rule`,
                                        onClick: e?.openMark,
                                        "aria-haspopup": `dialog`,
                                        children: [
                                          (0, w.jsx)(`span`, {
                                            className: `mob-rule-ic`,
                                            children: e?.icon ? (0, w.jsx)(`img`, { src: e?.icon, alt: ``, width: `22`, height: `22` }) : null,
                                          }),
                                          (0, w.jsxs)(`span`, {
                                            className: `mob-rule-t`,
                                            children: [
                                              (0, w.jsx)(`span`, { className: `mob-rule-n`, children: h(e?.n) }),
                                              (0, w.jsxs)(`span`, {
                                                className: `mob-rule-v`,
                                                children: [
                                                  e?.m === `a` ? (0, w.jsx)(`img`, { src: e?.sym, alt: e?.ml, width: `18`, height: `18` }) : null,
                                                  (0, w.jsx)(`span`, { children: h(e?.v) }),
                                                ],
                                              }),
                                            ],
                                          }),
                                          (0, w.jsx)(U, {}),
                                        ],
                                      }),
                                    },
                                    t,
                                  ),
                                ),
                              })
                            : null,
                        ],
                      },
                      t,
                    ),
                  ),
                }),
              ],
            },
            t,
          ),
        ),
      })
    : null;
}
var ye = {
    surface: { background: `var(--breezy-color-primitives-primary-lightest)`, color: `var(--breezy-color-foreground-primary)` },
    plain: { background: `var(--breezy-color-primitives-neutral-lightest)`, color: `var(--breezy-color-foreground-primary)` },
    inverse: { background: `#111010`, color: `var(--breezy-color-primitives-primary-lightest)` },
  },
  K = {
    none: `0px`,
    md: `var(--breezy-radius-md)`,
    lg: `var(--breezy-radius-lg-base)`,
    xl: `var(--breezy-radius-xl)`,
    "2xl": `var(--breezy-radius-2xl)`,
    "3xl": `var(--breezy-radius-3xl)`,
  },
  q = { none: `0`, sm: `16px`, lg: `24px`, xl: `40px`, "2xl": `60px` },
  J = { none: `none`, xs: `var(--breezy-shadow-xs)`, sm: `var(--breezy-shadow-sm)`, md: `var(--breezy-shadow-md)`, lg: `var(--breezy-shadow-lg)` };
function be({ tone: e = `surface`, radius: t = `lg`, padding: n = `lg`, elevation: r = `sm`, children: i }) {
  return (0, w.jsx)(`div`, { style: { borderRadius: K[t] || K.lg, padding: q[n] ?? q.lg, boxShadow: J[r] ?? J.sm, ...ye[e] }, children: i });
}
function xe({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsx)(`section`, {
      "data-ins": `next`,
      id: `b-next`,
      style: g({ display: `flex`, flexDirection: `column`, gap: `16px` }),
      children: (0, w.jsx)(be, {
        tone: `inverse`,
        radius: `2xl`,
        padding: `2xl`,
        elevation: `md`,
        children: (0, w.jsxs)(`div`, {
          style: g({ display: `flex`, flexDirection: `column`, gap: `14px` }),
          children: [
            (0, w.jsx)(`p`, {
              style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#d4b9b2` }),
              children: h(e.tt?.nextEyebrow),
            }),
            (0, w.jsx)(`h2`, {
              style: g({ fontSize: `40px`, lineHeight: `46px`, letterSpacing: `-2px`, fontWeight: `300`, color: `#faf6f5` }),
              children: h(e.tt?.next),
            }),
            (e.nextSteps || []).map((e, t) =>
              (0, w.jsx)(
                S.Fragment,
                {
                  children: (0, w.jsxs)(`div`, {
                    style: g({
                      display: `flex`,
                      gap: `14px`,
                      alignItems: `flex-start`,
                      fontSize: `16px`,
                      lineHeight: `24px`,
                      color: `#faf6f5`,
                      paddingTop: `12px`,
                      borderTop: `1px solid rgba(250,246,245,.16)`,
                    }),
                    children: [
                      (0, w.jsx)(`span`, {
                        style: g({ flex: `none`, width: `22px`, height: `22px`, borderRadius: `50%`, border: `1.5px solid #d4b9b2`, marginTop: `1px` }),
                      }),
                      (0, w.jsx)(`span`, { children: h(e) }),
                    ],
                  }),
                },
                t,
              ),
            ),
          ],
        }),
      }),
    }),
  });
}
function Se({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: e.showOptions
      ? (0, w.jsx)(S.Fragment, {
          children: (0, w.jsxs)(`section`, {
            "data-ins": `options`,
            id: `b-options`,
            style: g({ display: `flex`, flexDirection: `column`, gap: `16px` }),
            children: [
              (0, w.jsx)(`h2`, { style: g({ fontSize: `40px`, lineHeight: `46px`, letterSpacing: `-2px`, fontWeight: `300` }), children: h(e.tt?.options) }),
              e.showIntro
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsx)(`p`, {
                      "data-ins": `intro`,
                      style: g({ fontSize: `16px`, color: `#494341`, maxWidth: `64ch`, textWrap: `pretty` }),
                      children: h(e.optIntro),
                    }),
                  })
                : null,
              e.nbhd?.show
                ? (0, w.jsx)(S.Fragment, {
                    children: (0, w.jsxs)(`div`, {
                      "data-ins": `nbhd`,
                      className: `nb-card`,
                      children: [
                        (0, w.jsx)(`p`, { className: `nb-lead`, children: h(e.nbhd?.lead) }),
                        (0, w.jsx)(`div`, {
                          className: `nb-more${h(e.nbhd?.cls)}`,
                          id: `nb-more`,
                          "aria-hidden": e.nbhd?.hidden,
                          children: (0, w.jsx)(`div`, {
                            children: (e.nbhd?.more || []).map((e, t) => (0, w.jsx)(S.Fragment, { children: (0, w.jsx)(`p`, { children: h(e?.t) }) }, t)),
                          }),
                        }),
                        (0, w.jsxs)(`button`, {
                          type: `button`,
                          className: `nb-tog`,
                          onClick: e.nbhd?.toggle,
                          "aria-expanded": e.nbhd?.exp,
                          "aria-controls": `nb-more`,
                          children: [
                            h(e.nbhd?.btn),
                            (0, w.jsx)(`svg`, {
                              width: `14`,
                              height: `14`,
                              viewBox: `0 0 24 24`,
                              fill: `none`,
                              stroke: `currentColor`,
                              strokeWidth: `2.2`,
                              strokeLinecap: `round`,
                              strokeLinejoin: `round`,
                              "aria-hidden": `true`,
                              style: g({ transform: `${h(e.nbhd?.rot)}`, transition: `transform .25s ease` }),
                              children: (0, w.jsx)(`path`, { d: `M6 9l6 6 6-6` }),
                            }),
                          ],
                        }),
                      ],
                    }),
                  })
                : null,
              (0, w.jsx)(ie, { v: e }),
              (0, w.jsx)(A, { v: e }),
              e.altMax
                ? (0, w.jsxs)(S.Fragment, {
                    children: [
                      (0, w.jsx)(`div`, {
                        style: g({ display: `grid`, gridTemplateColumns: `repeat(auto-fit,minmax(220px,1fr))`, gap: `12px` }),
                        children: (e.altOpts || []).map((e, t) =>
                          (0, w.jsx)(
                            S.Fragment,
                            {
                              children: (0, w.jsxs)(`div`, {
                                style: g({
                                  background: `var(--surface-lighter)`,
                                  border: `1px solid var(--card-line)`,
                                  borderRadius: `24px`,
                                  padding: `20px`,
                                  display: `flex`,
                                  flexDirection: `column`,
                                  gap: `14px`,
                                  boxShadow: `var(--breezy-shadow-xs)`,
                                }),
                                children: [
                                  (0, w.jsxs)(`div`, {
                                    style: g({ display: `flex`, flexDirection: `column`, gap: `4px` }),
                                    children: [
                                      (0, w.jsxs)(`p`, {
                                        style: g({
                                          fontSize: `12px`,
                                          fontWeight: `700`,
                                          letterSpacing: `.48px`,
                                          textTransform: `uppercase`,
                                          color: `var(--content-tertiary)`,
                                        }),
                                        children: [`Option `, h(e?.num)],
                                      }),
                                      (0, w.jsx)(`p`, {
                                        style: g({ fontSize: `20px`, lineHeight: `26px`, letterSpacing: `-0.4px`, fontWeight: `700` }),
                                        children: h(e?.name),
                                      }),
                                      (0, w.jsxs)(`p`, {
                                        style: g({ fontSize: `32px`, lineHeight: `36px`, letterSpacing: `-1.2px`, fontWeight: `300` }),
                                        children: [
                                          h(e?.total),
                                          (0, w.jsx)(`span`, { style: g({ fontSize: `15px`, letterSpacing: `0`, marginLeft: `4px` }), children: `ft²` }),
                                        ],
                                      }),
                                      (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, color: `${h(e?.dc)}` }), children: h(e?.delta) }),
                                      (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, lineHeight: `20px`, color: `#494341` }), children: h(e?.what) }),
                                    ],
                                  }),
                                  (0, w.jsx)(`div`, {
                                    style: g({ display: `flex`, flexDirection: `column`, borderTop: `1px solid var(--card-line)` }),
                                    children: (e?.rows || []).map((e, t) =>
                                      (0, w.jsx)(
                                        S.Fragment,
                                        {
                                          children: (0, w.jsxs)(`div`, {
                                            style: g({
                                              display: `flex`,
                                              justifyContent: `space-between`,
                                              gap: `12px`,
                                              padding: `8px 0`,
                                              borderBottom: `1px solid var(--card-line)`,
                                              fontSize: `13.5px`,
                                              lineHeight: `19px`,
                                            }),
                                            children: [
                                              (0, w.jsx)(`span`, { style: g({ color: `#605b57` }), children: h(e?.k) }),
                                              (0, w.jsx)(`b`, { style: g({ fontWeight: `400`, textAlign: `right` }), children: h(e?.v) }),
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
                      }),
                      (0, w.jsx)(`p`, {
                        style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, maxWidth: `70ch`, textWrap: `pretty` }),
                        children: h(e.altOptNote),
                      }),
                    ],
                  })
                : null,
              e.noMax
                ? (0, w.jsxs)(S.Fragment, {
                    children: [
                      (0, w.jsxs)(`div`, {
                        style: g({
                          borderRadius: `24px`,
                          border: `1px dashed #cdc7c4`,
                          background: `#ffffff`,
                          padding: `28px`,
                          display: `flex`,
                          flexDirection: `column`,
                          gap: `10px`,
                        }),
                        children: [
                          (0, w.jsx)(`p`, {
                            style: g({ fontSize: `20px`, lineHeight: `26px`, letterSpacing: `-0.4px`, fontWeight: `700` }),
                            children: `Build options need a max build`,
                          }),
                          (0, w.jsxs)(`p`, {
                            style: g({ fontSize: `15px`, lineHeight: `23px`, color: `#494341`, maxWidth: `62ch`, textWrap: `pretty` }),
                            children: [
                              h(e.hero?.noMaxWhy),
                              ` Once the township approves a plan, the options and the 3D envelope can be calculated. The rules below still apply to any design.`,
                            ],
                          }),
                        ],
                      }),
                      e.hasOptMath ? (0, w.jsx)(k, { v: e }) : null,
                    ],
                  })
                : null,
            ],
          }),
        })
      : null,
  });
}
function De({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (e.sections || []).map((e, t) =>
      (0, w.jsx)(
        S.Fragment,
        {
          children: (0, w.jsxs)(`section`, {
            id: e?.bId,
            "data-ins": `sec:${h(e?.id)}`,
            style: g({
              background: `var(--surface-lighter)`,
              border: `1px solid var(--card-line)`,
              borderRadius: `32px`,
              boxShadow: `none`,
              padding: `24px`,
              display: `flex`,
              flexDirection: `column`,
              gap: `32px`,
            }),
            children: [
              (0, w.jsxs)(`div`, {
                style: g({ display: `flex`, flexDirection: `column`, gap: `10px` }),
                children: [
                  (0, w.jsx)(`h2`, {
                    style: g({ fontSize: `44px`, lineHeight: `1.12`, letterSpacing: `-1.6px`, fontWeight: `300`, textWrap: `balance` }),
                    children: h(e?.title),
                  }),
                  (0, w.jsx)(`p`, { style: g({ fontSize: `16px`, lineHeight: `24px`, color: `#494341`, maxWidth: `70ch` }), children: h(e?.sub) }),
                ],
              }),
              (e?.groups || []).map((e, t) =>
                (0, w.jsx)(
                  S.Fragment,
                  {
                    children: (0, w.jsxs)(`div`, {
                      "data-ins": `grp:${h(e?.title)}`,
                      style: g({ display: `flex`, flexDirection: `column`, gap: `6px` }),
                      children: [
                        (0, w.jsx)(`h3`, {
                          style: g({
                            fontSize: `13px`,
                            lineHeight: `18px`,
                            letterSpacing: `.8px`,
                            textTransform: `uppercase`,
                            fontWeight: `700`,
                            color: `#121212`,
                          }),
                          children: h(e?.title),
                        }),
                        e?.sub
                          ? (0, w.jsx)(S.Fragment, { children: (0, w.jsx)(`p`, { style: g({ fontSize: `14px`, color: `#605b57` }), children: h(e?.sub) }) })
                          : null,
                        (0, w.jsx)(`div`, {
                          style: g({ marginTop: `14px`, display: `flex`, flexDirection: `column` }),
                          children: (e?.rows || []).map((e, t) =>
                            (0, w.jsx)(
                              S.Fragment,
                              {
                                children: (0, w.jsxs)(`div`, {
                                  "data-ins": `row:${h(e?.n)}`,
                                  style: g({
                                    display: `grid`,
                                    gridTemplateColumns: `180px minmax(0,1fr) auto`,
                                    gap: `0 24px`,
                                    alignItems: `center`,
                                    padding: `16px 0`,
                                    borderTop: `${h(e?.eSep)}`,
                                  }),
                                  children: [
                                    (0, w.jsxs)(`div`, {
                                      style: g({ display: `flex`, gap: `10px`, alignItems: `flex-start`, minWidth: `0` }),
                                      children: [
                                        (0, w.jsx)(`span`, {
                                          "aria-hidden": `true`,
                                          style: g({
                                            flex: `none`,
                                            width: `22px`,
                                            height: `22px`,
                                            display: `inline-block`,
                                            background: `url(${h(e?.icon)}) center/contain no-repeat`,
                                          }),
                                        }),
                                        ` `,
                                        (0, w.jsx)(`span`, {
                                          style: g({
                                            minWidth: `0`,
                                            fontSize: `14px`,
                                            lineHeight: `20px`,
                                            fontWeight: `700`,
                                            overflowWrap: `anywhere`,
                                            display: `-webkit-box`,
                                            WebkitLineClamp: `2`,
                                            WebkitBoxOrient: `vertical`,
                                            overflow: `hidden`,
                                          }),
                                          children: h(e?.n),
                                        }),
                                      ],
                                    }),
                                    (0, w.jsxs)(`div`, {
                                      style: g({
                                        minWidth: `0`,
                                        alignSelf: `stretch`,
                                        borderLeft: `2px solid #E6D3CE`,
                                        paddingLeft: `24px`,
                                        display: `flex`,
                                        alignItems: `center`,
                                        gap: `10px`,
                                        minHeight: `40px`,
                                      }),
                                      children: [
                                        (0, w.jsx)(`img`, { src: e?.sym, alt: e?.ml, title: e?.ml, width: `20`, height: `20`, style: g({ flex: `none` }) }),
                                        ` `,
                                        (0, w.jsx)(`span`, {
                                          style: g({
                                            minWidth: `0`,
                                            fontSize: `14px`,
                                            lineHeight: `20px`,
                                            fontWeight: `700`,
                                            color: `#897069`,
                                            textWrap: `pretty`,
                                          }),
                                          children: h(e?.v),
                                        }),
                                      ],
                                    }),
                                    (0, w.jsx)(`button`, {
                                      type: `button`,
                                      className: `ds-btn`,
                                      onClick: e?.openMark,
                                      "aria-label": `Details: ${h(e?.n)}`,
                                      children: `Details`,
                                    }),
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
        },
        t,
      ),
    ),
  });
}
function Oe({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsx)(`nav`, {
      className: `d-dots`,
      "aria-label": `Report sections`,
      children: (e.bToc || []).map((e, t) =>
        (0, w.jsx)(
          S.Fragment,
          {
            children: (0, w.jsxs)(`a`, {
              href: `#${h(e?.id)}`,
              onClick: e?.go,
              "aria-current": e?.cur,
              children: [
                ` `,
                (0, w.jsx)(`span`, { className: `d-lbl`, style: g({ fontWeight: `${h(e?.dW)}` }), children: h(e?.label) }),
                ` `,
                (0, w.jsx)(`span`, {
                  className: `d-dash`,
                  children: (0, w.jsx)(`span`, { style: g({ width: `${h(e?.dotS)}`, background: `${h(e?.dotC)}` }) }),
                }),
                ` `,
              ],
            }),
          },
          t,
        ),
      ),
    }),
  });
}
function ke({ v: e }) {
  return (0, w.jsxs)(w.Fragment, {
    children: [
      (0, w.jsx)(`div`, {
        "aria-hidden": `true`,
        onClick: e.srcModal?.close,
        style: g({
          position: `fixed`,
          inset: `0`,
          zIndex: `1002`,
          background: `rgba(7,6,6,.28)`,
          transition: `opacity 300ms ease, visibility 300ms`,
          opacity: `${h(e.srcModal?.op)}`,
          visibility: `${h(e.srcModal?.vis)}`,
        }),
      }),
      (0, w.jsxs)(`aside`, {
        role: `dialog`,
        "aria-modal": `true`,
        "aria-label": `Sources`,
        "aria-hidden": e.srcModal?.hidden,
        id: `s-drawer`,
        style: g({
          position: `fixed`,
          top: `12px`,
          right: `12px`,
          bottom: `12px`,
          zIndex: `1003`,
          width: `min(440px,calc(100vw - 24px))`,
          display: `flex`,
          flexDirection: `column`,
          background: `#FDFCFC`,
          borderRadius: `28px`,
          boxShadow: `0 24px 64px rgba(57,41,37,.22),0 2px 8px rgba(57,41,37,.08)`,
          overflow: `hidden`,
          transition: `transform 420ms cubic-bezier(0.32,0.72,0,1), visibility 420ms`,
          transform: `${h(e.srcModal?.tf)}`,
          visibility: `${h(e.srcModal?.vis)}`,
          fontFamily: `inherit`,
          color: `#121212`,
        }),
        children: [
          (0, w.jsxs)(`div`, {
            style: g({ flex: `none`, display: `flex`, alignItems: `flex-start`, gap: `12px`, padding: `24px 24px 16px`, borderBottom: `1px solid #F1E7E4` }),
            children: [
              (0, w.jsxs)(`div`, {
                style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `4px` }),
                children: [
                  (0, w.jsx)(`p`, {
                    style: g({ fontSize: `12px`, fontWeight: `700`, letterSpacing: `0.48px`, textTransform: `uppercase`, color: `#594540` }),
                    children: `Sources`,
                  }),
                  (0, w.jsx)(`p`, {
                    style: g({ fontSize: `24px`, lineHeight: `30px`, letterSpacing: `-0.6px`, fontWeight: `300` }),
                    children: `Where the numbers come from`,
                  }),
                ],
              }),
              (0, w.jsx)(`button`, {
                type: `button`,
                className: `ic-btn soft g-x`,
                onClick: e.srcModal?.close,
                "aria-label": `Close the sources`,
                children: (0, w.jsx)(`svg`, {
                  width: `16`,
                  height: `16`,
                  viewBox: `0 0 256 256`,
                  fill: `currentColor`,
                  "aria-hidden": `true`,
                  children: (0, w.jsx)(`path`, {
                    d: `M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z`,
                  }),
                }),
              }),
            ],
          }),
          (0, w.jsx)(`div`, {
            style: g({ flex: `1`, minHeight: `0`, overflowY: `auto`, overscrollBehavior: `contain`, padding: `8px 12px 24px` }),
            children: (e.srcModal?.items || []).map((e, t) =>
              (0, w.jsx)(
                S.Fragment,
                {
                  children: (0, w.jsxs)(`div`, {
                    style: g({ padding: `14px 12px`, borderBottom: `1px solid #F5F0EE` }),
                    children: [
                      (0, w.jsx)(`p`, { style: g({ fontSize: `15px`, lineHeight: `21px`, fontWeight: `700` }), children: h(e?.d) }),
                      (0, w.jsx)(`p`, {
                        style: g({ fontSize: `14px`, lineHeight: `21px`, color: `#494341`, marginTop: `3px`, textWrap: `pretty` }),
                        children: h(e?.s),
                      }),
                    ],
                  }),
                },
                t,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function je({ v: e }) {
  return (0, w.jsx)(w.Fragment, {
    children: (0, w.jsxs)(`section`, {
      "data-ins": `glossary`,
      id: `b-words`,
      style: g({ display: `flex`, flexDirection: `column`, gap: `16px` }),
      children: [
        e.showGS
          ? (0, w.jsxs)(S.Fragment, {
              children: [
                (0, w.jsx)(`h2`, { style: g({ fontSize: `40px`, lineHeight: `46px`, letterSpacing: `-2px`, fontWeight: `300` }), children: h(e.tt?.words) }),
                (0, w.jsxs)(`button`, {
                  type: `button`,
                  onClick: e.gloss?.openIt,
                  "aria-haspopup": `dialog`,
                  style: g({
                    width: `100%`,
                    fontFamily: `inherit`,
                    textAlign: `left`,
                    display: `flex`,
                    alignItems: `center`,
                    gap: `20px`,
                    padding: `24px`,
                    borderRadius: `24px`,
                    border: `1px solid var(--card-line)`,
                    background: `var(--surface-lighter)`,
                    color: `#121212`,
                    cursor: `pointer`,
                  }),
                  children: [
                    ` `,
                    (0, w.jsx)(`span`, {
                      "aria-hidden": `true`,
                      style: g({
                        flex: `none`,
                        width: `56px`,
                        height: `56px`,
                        borderRadius: `16px`,
                        background: `#F5F0EE`,
                        display: `flex`,
                        alignItems: `center`,
                        justifyContent: `center`,
                      }),
                      children: (0, w.jsxs)(`svg`, {
                        width: `26`,
                        height: `26`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `#594540`,
                        strokeWidth: `1.5`,
                        strokeLinecap: `round`,
                        strokeLinejoin: `round`,
                        children: [
                          (0, w.jsx)(`path`, { d: `M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z` }),
                          (0, w.jsx)(`path`, { d: `M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z` }),
                          (0, w.jsx)(`path`, { d: `M9 8h7M9 11.5h5` }),
                        ],
                      }),
                    }),
                    ` `,
                    (0, w.jsxs)(`span`, {
                      style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `4px` }),
                      children: [
                        ` `,
                        (0, w.jsx)(`span`, {
                          style: g({ fontSize: `20px`, lineHeight: `26px`, letterSpacing: `-0.4px`, fontWeight: `700` }),
                          children: `Glossary`,
                        }),
                        ` `,
                        (0, w.jsxs)(`span`, {
                          style: g({ fontSize: `15px`, lineHeight: `22px`, color: `#494341`, textWrap: `pretty` }),
                          children: [h(e.gloss?.count), ` plain-English definitions of the terms in this report.`],
                        }),
                        ` `,
                      ],
                    }),
                    ` `,
                    (0, w.jsxs)(`span`, {
                      className: `ds-btn ds-btn-ir`,
                      children: [
                        `Open`,
                        (0, w.jsx)(`svg`, {
                          width: `16`,
                          height: `16`,
                          viewBox: `0 0 24 24`,
                          fill: `none`,
                          stroke: `currentColor`,
                          strokeWidth: `1.5`,
                          strokeLinecap: `round`,
                          strokeLinejoin: `round`,
                          "aria-hidden": `true`,
                          children: (0, w.jsx)(`path`, { d: `M9 5l7 7-7 7` }),
                        }),
                      ],
                    }),
                    ` `,
                  ],
                }),
                ` `,
                e.showSrc
                  ? (0, w.jsx)(S.Fragment, {
                      children: (0, w.jsxs)(`button`, {
                        type: `button`,
                        onClick: e.srcModal?.openIt,
                        "aria-haspopup": `dialog`,
                        style: g({
                          width: `100%`,
                          fontFamily: `inherit`,
                          textAlign: `left`,
                          display: `flex`,
                          alignItems: `center`,
                          gap: `20px`,
                          padding: `24px`,
                          borderRadius: `24px`,
                          border: `1px solid var(--card-line)`,
                          background: `var(--surface-lighter)`,
                          color: `#121212`,
                          cursor: `pointer`,
                        }),
                        children: [
                          ` `,
                          (0, w.jsx)(`span`, {
                            "aria-hidden": `true`,
                            style: g({
                              flex: `none`,
                              width: `56px`,
                              height: `56px`,
                              borderRadius: `16px`,
                              background: `#F5F0EE`,
                              display: `flex`,
                              alignItems: `center`,
                              justifyContent: `center`,
                            }),
                            children: (0, w.jsxs)(`svg`, {
                              width: `26`,
                              height: `26`,
                              viewBox: `0 0 24 24`,
                              fill: `none`,
                              stroke: `#594540`,
                              strokeWidth: `1.5`,
                              strokeLinecap: `round`,
                              strokeLinejoin: `round`,
                              children: [
                                (0, w.jsx)(`ellipse`, { cx: `12`, cy: `5.5`, rx: `7.5`, ry: `2.5` }),
                                (0, w.jsx)(`path`, { d: `M4.5 5.5v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5.5` }),
                                (0, w.jsx)(`path`, { d: `M4.5 12v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V12` }),
                              ],
                            }),
                          }),
                          ` `,
                          (0, w.jsxs)(`span`, {
                            style: g({ flex: `1`, minWidth: `0`, display: `flex`, flexDirection: `column`, gap: `4px` }),
                            children: [
                              ` `,
                              (0, w.jsx)(`span`, {
                                style: g({ fontSize: `20px`, lineHeight: `26px`, letterSpacing: `-0.4px`, fontWeight: `700` }),
                                children: `Sources`,
                              }),
                              ` `,
                              (0, w.jsxs)(`span`, {
                                style: g({ fontSize: `15px`, lineHeight: `22px`, color: `#494341`, textWrap: `pretty` }),
                                children: [h(e.srcModal?.count), ` records and codes this report is built from.`],
                              }),
                              ` `,
                            ],
                          }),
                          ` `,
                          (0, w.jsxs)(`span`, {
                            className: `ds-btn ds-btn-ir`,
                            children: [
                              `Open`,
                              (0, w.jsx)(`svg`, {
                                width: `16`,
                                height: `16`,
                                viewBox: `0 0 24 24`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.5`,
                                strokeLinecap: `round`,
                                strokeLinejoin: `round`,
                                "aria-hidden": `true`,
                                children: (0, w.jsx)(`path`, { d: `M9 5l7 7-7 7` }),
                              }),
                            ],
                          }),
                          ` `,
                        ],
                      }),
                    })
                  : null,
              ],
            })
          : null,
        (0, w.jsx)(V, { v: e }),
      ],
    }),
  });
}
export { le as Overview, Se as Options, A as Measures, De as Rules, ue as Cannot, xe as Next, je as Words, Oe as Rail, I as RuleDrawer, D as CodeModal, ke as Sources, O as Glossary };

/* ============================================================
   Alma 配色引擎 —— OKLCH 版
   原则（来自 better-colors skill）：
   · 明度梯度按 OKLCH L 等感知步长，浅端更细
   · 每条色阶色相恒定，彩度中段最高、两端收敛
   · 同一层级不同色相「感知明度一致」，彩度取各自上限的同一比例
   · 状态色与主色相至少隔 15°，全部随主色旋转以保持整体和谐
   · 两端不碰纯黑纯白；正文对比度自动兜底到 4.5:1
   ============================================================ */
(function (global) {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const parse = h => {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };
  const s2l = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const l2s = v => { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return clamp(v * 255, 0, 255); };

  function toOklab(hex) {
    const c = parse(hex);
    const R = s2l(c.r), G = s2l(c.g), B = s2l(c.b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return {
      L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    };
  }
  function toOklch(hex) {
    const o = toOklab(hex);
    const C = Math.sqrt(o.a * o.a + o.b * o.b);
    let H = Math.atan2(o.b, o.a) * 180 / Math.PI;
    if (H < 0) H += 360;
    return { L: o.L, C, H };
  }
  function rawRgb(L, C, H) {
    const hr = H * Math.PI / 180;
    const a = C * Math.cos(hr), b = C * Math.sin(hr);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    const R = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const G = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const B = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    return { R, G, B };
  }
  const inGamut = ({ R, G, B }) => [R, G, B].every(v => v >= -0.0005 && v <= 1.0005);

  /* 给定 L/H，找该色相能达到的最大彩度（sRGB 内），用于「同比例彩度」 */
  function maxChroma(L, H) {
    let lo = 0, hi = 0.42;
    if (inGamut(rawRgb(L, 0, H))) {
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (inGamut(rawRgb(L, mid, H))) lo = mid; else hi = mid;
      }
    }
    return lo;
  }
  function hexOf(L, C, H) {
    L = clamp(L, 0, 1);
    let c = Math.max(0, C);
    if (!inGamut(rawRgb(L, c, H))) c = maxChroma(L, H);
    const { R, G, B } = rawRgb(L, c, H);
    const t = v => Math.round(l2s(clamp(v, 0, 1))).toString(16).padStart(2, '0');
    return '#' + t(R) + t(G) + t(B);
  }

  /* 标准色位（OKLCH 色相角），整体随主色旋转 → 内部关系恒定 */
  const HUE = { blue: 255, nord: 246, purple: 300, pink: 342, red: 28, orange: 62, yellow: 98, green: 148, teal: 178, cyan: 202 };
  const rotH = (h, rot) => ((h + rot) % 360 + 360) % 360;

  function contrastHex(a, b) {
    const lin = c => { const p = parse(c); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p.r) + 0.7152 * f(p.g) + 0.0722 * f(p.b); };
    const l1 = lin(a), l2 = lin(b);
    const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  /* 把任意种子对齐到目标明暗模式的合理区间 */
  function snapSeeds(seeds, type) {
    const dark = type !== 'light';
    const bg = toOklch(seeds.background), fg = toOklch(seeds.foreground);
    const out = Object.assign({}, seeds);
    if (dark) {
      if (bg.L > 0.42) out.background = hexOf(0.185, Math.min(bg.C, 0.016), bg.H);
      if (fg.L < 0.70) out.foreground = hexOf(0.945, Math.min(fg.C, 0.008), bg.H);
    } else {
      if (bg.L < 0.60) out.background = hexOf(0.975, Math.min(bg.C, 0.010), bg.H);
      if (fg.L > 0.45) out.foreground = hexOf(0.255, Math.min(fg.C, 0.014), bg.H);
    }
    return out;
  }

  function build(seeds, type, opts) {
    opts = opts || {};
    const dark = type !== 'light';
    const cScale = opts.chromaScale == null ? 1 : opts.chromaScale;
    const lShift = opts.lShift || 0;
    const s = snapSeeds(seeds, type);
    const bg = toOklch(s.background), fg = toOklch(s.foreground);
    const acc = toOklch(s.accent);
    const bgL = dark ? clEn(bg.L, 0.14, 0.24) : clEn(bg.L, 0.955, 0.99);
    const tintH = bg.C > 0.004 ? bg.H : acc.H;
    const tintC = (dark ? 0.013 : 0.0075) * (opts.tintScale == null ? 1 : opts.tintScale);

    const L = dark ? {
      darker_black: bgL - 0.060, black: bgL - 0.038, black2: bgL - 0.019,
      one_bg: bgL, statusline_bg: bgL + 0.011, line: bgL + 0.020, one_bg2: bgL + 0.033,
      one_bg3: bgL + 0.057, lightbg: bgL + 0.045, grey: bgL + 0.125, grey_fg: bgL + 0.185,
      light_grey: bgL + 0.250, grey_fg2: clEn(fg.L - 0.32, 0.52, 0.68)
    } : {
      black: Math.min(0.995, bgL + 0.010), black2: bgL - 0.028, darker_black: bgL - 0.050,
      one_bg: bgL, statusline_bg: bgL - 0.006, line: bgL - 0.030, one_bg2: bgL - 0.016,
      one_bg3: bgL - 0.060, lightbg: bgL - 0.044, grey: bgL - 0.092, grey_fg: bgL - 0.148,
      light_grey: bgL - 0.235, grey_fg2: clEn(fg.L + 0.28, 0.44, 0.56)
    };

    let whiteL = dark ? clEn(Math.max(fg.L, 0.905), 0.905, 0.962) : clEn(Math.min(fg.L, 0.30), 0.19, 0.30);
    const b30 = {};
    const neutral = (key, l, c, h) => { b30[key] = hexOf(l, c, h == null ? tintH : h); };
    neutral('white', whiteL, dark ? 0.007 : 0.012);
    neutral('darker_black', L.darker_black, tintC);
    neutral('black', L.black, tintC * 1.05);
    neutral('black2', L.black2, tintC);
    neutral('one_bg', L.one_bg, tintC);
    neutral('statusline_bg', L.statusline_bg, tintC * 0.9);
    neutral('line', L.line, tintC * 0.75);
    neutral('one_bg2', L.one_bg2, tintC * 0.95);
    neutral('one_bg3', L.one_bg3, tintC * 1.05);
    neutral('lightbg', L.lightbg, tintC * 0.9);
    neutral('grey', L.grey, tintC * 0.7);
    neutral('grey_fg', L.grey_fg, tintC * 0.55);
    neutral('light_grey', L.light_grey, tintC * 0.8);
    neutral('grey_fg2', L.grey_fg2, tintC * 0.7);

    /* 强调色：感知明度一致、彩度取各色相上限同一比例；状态色相与主色保持 15° 以上距离 */
    const hueL = dark
      ? { blue: 0.735, nord: 0.715, purple: 0.725, pink: 0.760, red: 0.660, orange: 0.750, yellow: 0.795, green: 0.780, teal: 0.775, cyan: 0.800 }
      : { blue: 0.500, nord: 0.545, purple: 0.470, pink: 0.545, red: 0.500, orange: 0.560, yellow: 0.555, green: 0.520, teal: 0.480, cyan: 0.510 };
    const primH = acc.H;
    const dist = (a, b) => { let d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; };
    const hueFor = (slot) => {
      if (slot === 'blue') return primH;
      if (slot === 'nord') return primH;
      let h = HUE[slot];
      if (dist(h, primH) < 22) h = h + (dist(h + 25, primH) > dist(h - 25, primH) ? 25 : -25);
      return ((h % 360) + 360) % 360;
    };
    const accHex = (slot) => {
      const h = hueFor(slot), l = clEn(hueL[slot] + lShift, 0.2, 0.95);
      const mxc = maxChroma(l, h);
      const status = slot === 'red' || slot === 'green' || slot === 'orange' || slot === 'yellow';
      const cap = (dark ? (status ? 0.170 : 0.140) : (status ? 0.135 : 0.112)) * cScale;
      const c = slot === 'nord' ? mxc * 0.42 : Math.min(cap, mxc * 0.88);
      return hexOf(l, c, h);
    };
    const userBlue = (() => {
      const near = Math.abs(acc.L - hueL.blue) < 0.16 && acc.C > 0.02;
      return near ? s.accent : null;
    })();
    Object.keys(HUE).forEach(slot => { b30[slot === 'nord' ? 'nord_blue' : slot] = accHex(slot); });
    if (userBlue) b30.blue = userBlue;
    const gh = hueFor('green'), yh = hueFor('yellow'), ph = hueFor('purple'), pkh = hueFor('pink');
    b30.vibrant_green = hexOf(clEn(hueL.green + 0.045, 0, 1), 0.90 * maxChroma(clEn(hueL.green + 0.045, 0, 1), gh), gh);
    b30.sun = hexOf(clEn(hueL.yellow + 0.040, 0, 1), 0.78 * maxChroma(clEn(hueL.yellow + 0.040, 0, 1), yh), yh);
    b30.dark_purple = hexOf(hueL.purple - 0.055, 0.72 * maxChroma(hueL.purple - 0.055, ph), ph);
    b30.baby_pink = hexOf(hueL.pink - 0.050, 0.45 * maxChroma(hueL.pink - 0.050, pkh), pkh);
    b30.pmenu_bg = hexOf(L.one_bg3 + (dark ? 0.012 : -0.012), 0.030, primH);
    b30.folder_bg = b30.blue;
    return { base30: b30, base16: b16(b30, dark) };
  }

  function clEn(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* 代码高亮底：直接从语义色板映射，注释位用最弱的中性色 */
  function b16(c, dark) {
    const o = h => toOklch(h);
    const lift = (h, d) => { const q = o(h); return hexOf(clEn(q.L + d, 0, 1), q.C * 0.9, q.H); };
    return {
      base00: c.one_bg, base01: c.one_bg2, base02: c.one_bg3, base03: c.grey_fg,
      base04: c.grey_fg2, base05: c.white, base06: lift(c.white, dark ? 0.012 : -0.012),
      base07: lift(c.white, dark ? 0.024 : -0.024),
      base08: c.red, base09: c.orange, base0A: c.yellow, base0B: c.green,
      base0C: c.cyan, base0D: c.blue, base0E: c.purple, base0F: c.dark_purple
    };
  }

  /* 正文对比度兜底：只动文字明度，不改色相/彩度 */
  function guardText(b30, dark) {
    for (let i = 0; i < 24; i++) {
      if (contrastHex(b30.white, b30.one_bg) >= 4.6) break;
      const q = toOklch(b30.white);
      const next = dark ? q.L + 0.02 : q.L - 0.02;
      if (dark ? next > 0.99 : next < 0.12) break;
      b30.white = hexOf(next, q.C, q.H);
    }
    if (contrastHex(b30.white, b30.one_bg2) < 4.2) {
      const q = toOklch(b30.one_bg2);
      const d = dark ? -0.03 : 0.03;
      b30.one_bg2 = hexOf(clEn(q.L + d, 0, 1), q.C, q.H);
    }
    return b30;
  }

  /* 旧的「内置精选」列表已废弃，改用 CURATED_PRESETS */


  /* ---------------------------------------------------------------
     亲自调的 14 套：低饱和、带一点色温，不刺眼。
     seeds 只给四个核心色，其余全部由上面那套 OKLCH 规则推导。
     --------------------------------------------------------------- */
  const CURATED_PRESETS = [
    { id: 'my-mist', name: '雾蓝', vibe: '冷调，适合长时间盯屏', type: 'dark',
      seeds: { background: '#1a1d24', foreground: '#e6e8ef', accent: '#8fa8d8', secondary: '#9fbfa8' }, opts: { chromaScale: 0.72 } },
    { id: 'my-celadon', name: '青瓷', vibe: '灰绿，安静', type: 'dark',
      seeds: { background: '#171d1c', foreground: '#e3e9e6', accent: '#7fb3ad', secondary: '#a8bf9b' }, opts: { chromaScale: 0.66 } },
    { id: 'my-ink-jade', name: '墨玉', vibe: '更深更沉，夜里看', type: 'dark',
      seeds: { background: '#12191a', foreground: '#dfe7e4', accent: '#6fa89a', secondary: '#8fae86' }, opts: { chromaScale: 0.62, tintScale: 0.9 } },
    { id: 'my-mocha', name: '奶咖', vibe: '暖，书桌灯光那种', type: 'dark',
      seeds: { background: '#1e1a17', foreground: '#ece3d9', accent: '#c99a6b', secondary: '#a8b37f' }, opts: { chromaScale: 0.7 } },
    { id: 'my-dune', name: '沙丘', vibe: '暖砂色，不闷', type: 'dark',
      seeds: { background: '#211d18', foreground: '#ece2d4', accent: '#d2a86a', secondary: '#9db07a' }, opts: { chromaScale: 0.72 } },
    { id: 'my-polar', name: '极夜', vibe: '冷蓝，干净', type: 'dark',
      seeds: { background: '#161a20', foreground: '#e2e8f0', accent: '#8aa9cf', secondary: '#8fc0a9' }, opts: { chromaScale: 0.74 } },
    { id: 'my-plum', name: '葡萄', vibe: '偏紫，柔和', type: 'dark',
      seeds: { background: '#1c1820', foreground: '#e9e2ef', accent: '#b295cf', secondary: '#a7bfa0' }, opts: { chromaScale: 0.68 } },
    { id: 'my-rosewood', name: '玫瑰灰', vibe: '带粉的灰，不俗', type: 'dark',
      seeds: { background: '#1d191a', foreground: '#eee3e3', accent: '#cf9a9f', secondary: '#b0a9c9' }, opts: { chromaScale: 0.66 } },
    { id: 'my-olive', name: '橄榄', vibe: '低饱和绿，耐看', type: 'dark',
      seeds: { background: '#1a1c16', foreground: '#e7e9dd', accent: '#a8b46f', secondary: '#c9a97a' }, opts: { chromaScale: 0.64 } },
    { id: 'my-slate', name: '石板', vibe: '几乎中性，最不抢戏', type: 'dark',
      seeds: { background: '#1b1d20', foreground: '#e5e7ea', accent: '#9aa4b2', secondary: '#96a89a' }, opts: { chromaScale: 0.5, tintScale: 0.55 } },
    { id: 'my-indigo', name: '靛青', vibe: '深蓝紫，有点夜航感', type: 'dark',
      seeds: { background: '#14161f', foreground: '#e4e6f2', accent: '#8f9ad6', secondary: '#79a8a2' }, opts: { chromaScale: 0.78 } },
    { id: 'my-paper', name: '宣纸', vibe: '浅色，暖白', type: 'light',
      seeds: { background: '#f7f4ee', foreground: '#2b2620', accent: '#a8734f', secondary: '#6f8a5e' }, opts: { chromaScale: 0.8 } },
    { id: 'my-mint-paper', name: '薄荷纸', vibe: '浅色，冷一点', type: 'light',
      seeds: { background: '#f3f7f4', foreground: '#23302a', accent: '#5c8f7c', secondary: '#8a9f6a' }, opts: { chromaScale: 0.76 } },
    { id: 'my-sand', name: '暖砂', vibe: '浅色，像旧纸', type: 'light',
      seeds: { background: '#f8f2e8', foreground: '#33291f', accent: '#b47a4a', secondary: '#7d8f68' }, opts: { chromaScale: 0.78 } }
  ];

  function buildSafe(seeds, type) {
    const r = build(seeds, type);
    guardText(r.base30, type !== 'light');
    r.base16 = b16(r.base30, type !== 'light');
    return r;
  }

  global.AlmaPalette = {
    build: buildSafe, snapSeeds, toOklch, hexOf, maxChroma, contrastHex, CURATED_PRESETS,
    version: 'oklch-1'
  };
})(typeof window !== 'undefined' ? window : globalThis);

'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ---------- 颜色工具 ---------- */
const hx = h => { h = String(h || '').trim().replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); if (!/^[0-9a-fA-F]{6}$/.test(h)) return { r: 0, g: 0, b: 0 }; const n = parseInt(h, 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }; };
const hex = ({ r, g, b }) => '#' + [r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rgb2hsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d) + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
  return { h, s: s * 100, l: l * 100 };
}
function hsl2rgb({ h, s, l }) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}
const hsl = (h, s, l) => hex(hsl2rgb({ h, s, l }));
const lighten = (c, d) => { const q = rgb2hsl(hx(c)); return hsl(q.h, q.s, clamp(q.l + d, 0, 100)); };
const darken = (c, d) => { const q = rgb2hsl(hx(c)); return hsl(q.h, q.s, clamp(q.l - d, 0, 100)); };
const hueShift = (c, d) => { const q = rgb2hsl(hx(c)); return hsl(q.h + d, q.s, q.l); };
const satShift = (c, d) => { const q = rgb2hsl(hx(c)); return hsl(q.h, clamp(q.s + d, 0, 100), q.l); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return hex({ r: A.r * t + B.r * (1 - t), g: A.g * t + B.g * (1 - t), b: A.b * t + B.b * (1 - t) }); };
const lum = c => { const { r, g, b } = hx(c); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]; return (hi + .05) / (lo + .05); };

/* ---------- Alma 的色板推导（照抄其 simple 模式） ---------- */
function simpleDerive(bg, fg, accent, secondary, type) {
  const dark = type === 'dark';
  const d = dark ? darken(bg, 3) : lighten(bg, 3);
  const m = dark ? lighten(bg, 3) : darken(bg, 3);
  const oneBg = dark ? lighten(bg, 5) : darken(bg, 5);
  const oneBg2 = dark ? lighten(bg, 10) : darken(bg, 10);
  const oneBg3 = dark ? lighten(bg, 12) : darken(bg, 12);
  const status = dark ? lighten(bg, 2) : darken(bg, 2);
  const lightbg = dark ? lighten(bg, 8) : darken(bg, 8);
  const line = dark ? lighten(bg, 7) : darken(bg, 7);
  const grey = mix(bg, fg, .30), greyFg = mix(bg, fg, .55), greyFg2 = mix(bg, fg, .45), lightGrey = mix(bg, fg, .40);
  const red = hueShift(accent, -30);
  const babyPink = satShift(mix(hueShift(accent, -60), '#000000', .2), 20);
  const pink = satShift(babyPink, 15);
  const orange = hueShift(accent, 120);
  const yellow = hueShift(secondary, 120);
  const sun = lighten(yellow, 10);
  const green = secondary;
  const vibrantGreen = satShift(lighten(secondary, 10), 20);
  const blue = accent;
  const nordBlue = mix(accent, '#81A1C1', .5);
  const cyan = hueShift(accent, 180);
  const teal = mix(cyan, secondary, .5);
  const purple = hueShift(accent, -90);
  const darkPurple = lighten(hueShift(accent, -90), 10);
  const base30 = { white: fg, darker_black: d, black: bg, black2: m, one_bg: oneBg, one_bg2: oneBg2, one_bg3: oneBg3,
    grey, grey_fg: greyFg, grey_fg2: greyFg2, light_grey: lightGrey, red, baby_pink: babyPink, pink, line,
    green, vibrant_green: vibrantGreen, nord_blue: nordBlue, blue, yellow, sun, purple, dark_purple: darkPurple,
    teal, orange, cyan, statusline_bg: status, lightbg, pmenu_bg: accent, folder_bg: accent };
  const base16 = { base00: bg, base01: oneBg, base02: oneBg2, base03: grey, base04: greyFg, base05: fg,
    base06: dark ? lighten(fg, 5) : darken(fg, 5), base07: dark ? lighten(fg, 10) : darken(fg, 10),
    base08: red, base09: orange, base0A: yellow, base0B: green, base0C: cyan, base0D: blue, base0E: purple,
    base0F: darken(red, 10) };
  return { base30, base16 };
}

/* ---------- Alma 的 CSS 变量映射 ---------- */
function swt(pal, type) {
  const c = k => (pal[k] || '#000000');
  if (type !== 'light') {
    return { '--background': c('one_bg'), '--foreground': c('white'), '--card': c('black2'), '--card-foreground': c('white'),
      '--popover': c('black2'), '--popover-foreground': c('white'), '--primary': c('blue'), '--primary-foreground': c('black'),
      '--secondary': c('one_bg2'), '--secondary-foreground': c('white'), '--muted': c('one_bg3'),
      '--muted-foreground': c('white') + '99', '--accent': c('green'), '--accent-foreground': c('black'),
      '--destructive': c('red'), '--destructive-foreground': c('white'), '--border': c('grey'), '--input': c('one_bg2'),
      '--ring': c('blue') + '40', '--sidebar': c('darker_black'), '--sidebar-foreground': c('white'),
      '--sidebar-accent': c('one_bg'), '--sidebar-border': c('grey'), '--chat-user-bg': c('one_bg2'),
      '--chart-1': c('blue'), '--chart-2': c('purple'), '--chart-3': c('yellow'), '--chart-4': c('green'), '--chart-5': c('red') };
  }
  return { '--background': c('black'), '--foreground': c('white'), '--card': c('black'), '--card-foreground': c('white'),
    '--popover': c('black'), '--popover-foreground': c('white'), '--primary': c('blue'), '--primary-foreground': c('black'),
    '--secondary': c('darker_black'), '--secondary-foreground': c('white'), '--muted': c('darker_black'),
    '--muted-foreground': c('grey_fg2'), '--accent': c('black2'), '--accent-foreground': c('white'),
    '--destructive': c('red'), '--destructive-foreground': c('white'), '--border': c('white') + '20', '--input': c('darker_black'),
    '--ring': c('blue') + '40', '--sidebar': c('black'), '--sidebar-foreground': c('white'),
    '--sidebar-accent': c('black2'), '--sidebar-border': c('white') + '20', '--chat-user-bg': c('darker_black'),
    '--chart-1': c('blue'), '--chart-2': c('purple'), '--chart-3': c('yellow'), '--chart-4': c('green'), '--chart-5': c('red') };
}

/* ---------- 角色元数据 ---------- */
const NEUTRAL = [
  ['white', 'white · 正文', '主文字色，全场最亮'],
  ['darker_black', 'darker_black · 侧栏底', '侧边栏 / 标题栏背景'],
  ['black', 'black · 基础底', '主题最底色（主按钮文字也用它）'],
  ['black2', 'black2 · 卡片底', '卡片、弹层、代码块背景'],
  ['one_bg', 'one_bg · 界面底', '主内容区背景'],
  ['one_bg2', 'one_bg2 · 次级底', '输入框、选中条'],
  ['one_bg3', 'one_bg3 · 柔和底', '弱化区块'],
  ['grey', 'grey · 边框', '主边框色'],
  ['grey_fg', 'grey_fg · 次边框', '次级线条'],
  ['grey_fg2', 'grey_fg2 · 弱文本', '说明文字（浅色主题用）'],
  ['light_grey', 'light_grey · 弱文本 2', '更淡的辅助文字'],
  ['line', 'line · 分隔线', '细分割线'],
  ['lightbg', 'lightbg · 浅块', '浅色填充块'],
  ['statusline_bg', 'statusline_bg · 状态条', '状态栏背景']
];
const ACCENT30 = [
  ['blue', 'blue · 主色', '按钮、高亮、链接、光标'],
  ['nord_blue', 'nord_blue · 辅助蓝', '次级高亮'],
  ['green', 'green · 强调色', '成功、强调、accent'],
  ['vibrant_green', 'vibrant_green · 鲜绿', '强调提亮'],
  ['red', 'red · 危险色', '错误、删除'],
  ['baby_pink', 'baby_pink · 粉调', '柔和粉'],
  ['pink', 'pink · 亮粉', '粉色强调'],
  ['yellow', 'yellow · 黄', '警示 / 图表 3'],
  ['sun', 'sun · 暖黄', '高亮黄'],
  ['purple', 'purple · 紫', '图表 2'],
  ['dark_purple', 'dark_purple · 深紫', '紫色副色'],
  ['teal', 'teal · 青绿', '辅助色'],
  ['orange', 'orange · 橙', '暖色'],
  ['cyan', 'cyan · 青', '辅助色'],
  ['pmenu_bg', 'pmenu_bg · 补全底', '补全菜单背景'],
  ['folder_bg', 'folder_bg · 文件夹', '图标 / 文件夹色']
];
const B16 = [['base00', '底'], ['base01', '浅底'], ['base02', '选中'], ['base03', '注释'], ['base04', '深前景'], ['base05', '前景'],
  ['base06', '浅前景'], ['base07', '最浅'], ['base08', '变量 / 红'], ['base09', '常量 / 橙'], ['base0A', '类 / 黄'],
  ['base0B', '字符串 / 绿'], ['base0C', '正则 / 青'], ['base0D', '函数 / 蓝'], ['base0E', '关键字 / 紫'], ['base0F', '弃用 / 棕']];
const QUICK = {
  ocean: { name: 'Ocean', dark: ['#1a1b26', '#c0caf5', '#7aa2f7', '#9ece6a'], light: ['#f5f5f5', '#343b58', '#2e7de9', '#587539'] },
  forest: { name: 'Forest', dark: ['#1e2326', '#d3c6aa', '#a7c080', '#83c092'], light: ['#fdf6e3', '#5c6a72', '#8da101', '#35a77c'] },
  sunset: { name: 'Sunset', dark: ['#1f1d2e', '#e0def4', '#eb6f92', '#f6c177'], light: ['#faf4ed', '#575279', '#b4637a', '#ea9d34'] },
  nord: { name: 'Nord', dark: ['#2e3440', '#eceff4', '#88c0d0', '#a3be8c'], light: ['#eceff4', '#2e3440', '#5e81ac', '#a3be8c'] },
  monokai: { name: 'Monokai', dark: ['#272822', '#f8f8f2', '#66d9ef', '#a6e22e'], light: ['#fafafa', '#272822', '#0095d8', '#7eb105'] }
};

/* ---------- 状态 ---------- */
const S = { presets: {}, custom: [], active: { dark: null, light: null }, apiBase: '', loaded: false };
const E = { id: null, name: '', displayName: 'My Theme', type: 'dark', base30: {}, base16: {}, basedOn: null, simple: null };
let mode = 'simple', srcTab = 'art', view = 'chat', jelly = false, query = '', dirty = false;

async function jget(p) { const r = await fetch(p); const d = await r.json(); if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; }
async function jpost(p, body) { const r = await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; }

function toast(msg, kind) {
  const t = el('div', 'toast ' + (kind || ''), msg);
  $('#toasts').appendChild(t);
  setTimeout(() => { t.style.transition = '.3s'; t.style.opacity = '0'; t.style.transform = 'translateY(6px)'; setTimeout(() => t.remove(), 320); }, kind === 'err' ? 6000 : 3200);
}

/* ---------- 载入 ---------- */
async function boot() {
  try {
    const st = await jget('/api/state');
    S.presets = withCurated(st.presets); S.custom = st.customThemes; S.active = st.active; S.apiBase = st.apiBase;
    $('#connLine').innerHTML = '<span class="dot"></span> 已连接 · ' + st.apiBase + ' · 内置 ' + Object.keys(S.presets).length + ' 套 · 自定义 ' + S.custom.length + ' 套';
    S.loaded = true;
    renderChips();
    const first = S.active.dark && S.presets[S.active.dark] ? S.active.dark : (S.custom[0] ? 'custom:' + S.custom[0].name : (curatedThemes()[0] || { id: Object.keys(S.presets)[0] }).id);
    loadTheme(first);
    if (srcTab === 'art') { const a = paintingThemes()[0]; if (a) loadTheme(a.id); }
    renderPresets();
  } catch (e) {
    $('#connLine').innerHTML = '<span class="dot off"></span> 连不上 Alma：' + e.message;
    toast('连不上 Alma 后端：' + e.message, 'err');
  }
}


/* ---------- 精选：真实设计主题（官方色板移植） ---------- */
function curatedThemes() {
  const real = window.__CURATED_REAL__;
  if (real && Object.keys(real).length) {
    return Object.keys(real).map(k => ({
      id: 'real-' + k, name: real[k].name, vibe: real[k].vibe, type: real[k].type,
      base30: real[k].base30, base16: real[k].base16
    }));
  }
  const eng = engine();
  if (!eng || !eng.CURATED_PRESETS) return [];
  return eng.CURATED_PRESETS.map(c => {
    const p = eng.build(c.seeds, c.type, c.opts);
    return { id: 'my-' + c.id, name: c.name, vibe: c.vibe, type: c.type, base30: p.base30, base16: p.base16 };
  });
}
function paintingThemes() {
  const real = window.__PAINTING_REAL__;
  if (!real) return [];
  return Object.keys(real).map(k => ({
    id: 'art-' + k, name: real[k].name, vibe: real[k].vibe, type: real[k].type,
    base30: real[k].base30, base16: real[k].base16, art: true
  }));
}
function withCurated(src) {
  const out = Object.assign({}, src || {});
  curatedThemes().forEach(c => {
    out[c.id] = { name: c.name, type: c.type, base30: c.base30, base16: c.base16, vibe: c.vibe, curated: true };
  });
  paintingThemes().forEach(c => {
    out[c.id] = { name: c.name, type: c.type, base30: c.base30, base16: c.base16, vibe: c.vibe, art: true };
  });
  return out;
}

function themeOf(key) {
  if (key && key.startsWith('custom:')) { const nm = key.slice(7); const t = S.custom.find(x => x.name === nm); return t ? { pal: { base30: t.base30 || {}, base16: t.base16 || {} }, type: t.type, displayName: t.displayName || nm, basedOn: t.basedOn, id: t.id, name: t.name } : null; }
  const b = S.presets[key]; if (!b) return null;
  return { pal: { base30: b.base30, base16: b.base16 }, type: b.type, displayName: b.name, basedOn: null, id: null, name: key };
}

function renderChips() {
  const box = $('#activeChips'); box.innerHTML = '';
  [['dark', '深色'], ['light', '浅色']].forEach(([k, lab]) => {
    const cur = (S.active[k] || '').replace('custom:', '');
    const isCustom = (S.active[k] || '').startsWith('custom:');
    const c = el('div', 'chip', lab + '：<b>' + (cur || '默认') + '</b>' + (isCustom ? ' <span style="opacity:.6">自定义</span>' : ''));
    c.onclick = () => { if (cur) loadTheme(S.active[k]); };
    c.title = '点击载入这套作为起点';
    box.appendChild(c);
  });
}

function loadTheme(key, keepName) {
  const t = themeOf(key); if (!t) return;
  E.base30 = Object.assign({}, t.pal.base30);
  E.base16 = Object.assign({}, t.pal.base16);
  E.type = t.type || 'dark';
  E.id = t.id || null;
  E.name = t.id ? t.name : '';
  E.basedOn = t.basedOn || (t.id ? null : key);
  E.displayName = t.id ? (t.displayName || t.name) : (t.displayName + (keepName ? '' : ' 改'));
  E.palettes = {};
  E.simple = { background: E.base30.one_bg || E.base30.black, foreground: E.base30.white, accent: E.base30.blue, secondary: E.base30.green };
  dirty = false;
  $('#displayName').value = E.displayName;
  syncTypeSeg();
  renderEditor(); renderPreview(); renderPresets();
  $('#editingHint').textContent = (E.id ? '在改：' + E.displayName : '新主题（基于 ' + (E.basedOn || '空白') + '）');
}

function syncTypeSeg() { $$('#typeSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === E.type)); }

function swatchesFor(pal) {
  const c = k => pal[k] || '#000';
  return [c('one_bg'), c('blue'), c('green'), c('purple'), c('yellow'), c('red')];
}

function renderPresets() {
  const grid = $('#pgrid'); grid.innerHTML = '';
  const q = query.toLowerCase();
  let items = [];
  const builtinKeys = Object.keys(S.presets).filter(k => !S.presets[k].curated && !S.presets[k].art);
  const curatedKeys = Object.keys(S.presets).filter(k => S.presets[k].curated);
  const artKeys = Object.keys(S.presets).filter(k => S.presets[k].art);
  if (srcTab === 'art') {
    items = artKeys.map(k => ({ key: k, name: S.presets[k].name, type: S.presets[k].type, pal: S.presets[k].base30, vibe: S.presets[k].vibe }));
  } else if (srcTab === 'curated') {
    items = curatedKeys.map(k => ({ key: k, name: S.presets[k].name, type: S.presets[k].type, pal: S.presets[k].base30, vibe: S.presets[k].vibe }));
  } else if (srcTab === 'builtin') {
    items = builtinKeys.map(k => ({ key: k, name: S.presets[k].name, type: S.presets[k].type, pal: S.presets[k].base30 }));
  } else {
    items = S.custom.map(t => ({ key: 'custom:' + t.name, name: t.displayName || t.name, type: t.type, pal: t.base30 || {}, vibe: t.basedOn ? '基于 ' + t.basedOn : '' }));
  }
  items = items.filter(i => !q || i.name.toLowerCase().includes(q));
  if (srcTab !== 'curated' && srcTab !== 'art') items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : (a.type === 'dark' ? -1 : 1)));
  if (!items.length) grid.appendChild(el('div', '', '<div style="font-size:11.5px;color:var(--faint);padding:8px 2px">' + (srcTab === 'custom' ? '还没有自定义主题。改一个色然后「保存并应用」就有了。' : '没找到') + '</div>'));
  items.forEach(it => {
    const card = el('div', 'pcard' + ((E.id && 'custom:' + E.name === it.key) || (!E.id && E.basedOn === it.key) ? ' on' : ''));
    const c = k => it.pal[k] || '#000';
    const isL = it.type === 'light';
    const bgC = isL ? c('black') : c('one_bg');
    const sideC = isL ? c('black2') : c('darker_black');
    const brdC = isL ? (c('white') + '26') : c('grey');
    const mini = el('div', 'mini',
      '<div class="mb" style="background:' + bgC + '"></div>' +
      '<div class="ms" style="background:' + sideC + ';border-right-color:' + brdC + '"></div>' +
      '<div class="mt" style="background:' + c('white') + '"></div>' +
      '<div class="mt2" style="background:' + (isL ? c('grey_fg2') : c('white')) + '"></div>' +
      '<div class="md" style="background:' + c('blue') + '"></div>' +
      '<div class="md2" style="background:' + c('green') + '"></div>');
    card.appendChild(mini);
    card.appendChild(el('div', 'nm', it.name));
    if (it.vibe) card.appendChild(el('div', 'vibe', it.vibe));
    card.appendChild(el('div', 'tag', it.type === 'dark' ? '暗' : '亮'));
    card.onclick = () => loadTheme(it.key);
    grid.appendChild(card);
  });
}

const SIMPLE_META = [
  ['background', '背景', '整个界面的底色'], ['foreground', '文字', '主要文字颜色'],
  ['accent', '主色', '按钮 / 高亮 / 光标'], ['secondary', '强调色', '成功 / 次强调']
];

function colorRow(key, label, desc, val, onInput) {
  const row = el('div', 'row');
  const pick = document.createElement('input'); pick.type = 'color'; pick.value = /^#[0-9a-f]{6}$/i.test(val) ? val : '#000000';
  const txt = document.createElement('input'); txt.className = 'hexin'; txt.value = val; txt.spellcheck = false;
  const lab = el('div', 'lab', '<b>' + label + '</b><span>' + desc + '</span>');
  pick.oninput = () => { txt.value = pick.value; onInput(pick.value); };
  txt.oninput = () => {
    let v = txt.value.trim(); if (v && v[0] !== '#') v = '#' + v;
    if (/^#[0-9a-f]{6}$/i.test(v)) { pick.value = v; onInput(v); }
  };
  row.appendChild(pick); row.appendChild(txt); row.appendChild(lab);
  return row;
}

function renderEditor() {
  /* 简单模式 */
  const sp = $('#simpleRoles'); sp.innerHTML = '';
  SIMPLE_META.forEach(([k, label, desc]) => {
    const val = (E.simple && E.simple[k]) || '#000000';
    sp.appendChild(colorRow(k, label, desc, val, v => { E.simple[k] = v; applySimple(); }));
  });
  const qp = $('#quickPresets'); qp.innerHTML = '';
  const pool = curatedThemes();
  const useLight = E.type === 'light';
  const picked = pool.filter(c => (useLight ? c.type === 'light' : c.type === 'dark'));
  picked.forEach(c => {
    const b = el('button', 'btn ghost', c.name);
    b.style.cssText = 'padding:6px 11px;font-size:11.5px';
    b.title = c.vibe || '';
    b.onclick = () => loadTheme(c.id);
    qp.appendChild(b);
  });
  if (!picked.length) {
    qp.appendChild(el('div', '', '<div style="font-size:11px;color:var(--faint);padding:4px 2px">这套模式下暂时没有精选起点</div>'));
  }
  renderAdvanced();
  $('#modeTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  $('#simplePane').style.display = mode === 'simple' ? '' : 'none';
  $('#advPane').style.display = mode === 'advanced' ? '' : 'none';
  $('#basedOnLine').textContent = E.basedOn ? '基于 ' + E.basedOn : (E.id ? '' : '');
}

function engine() { return window.AlmaPalette || null; }

function derive(seeds) {
  const eng = engine();
  if (eng) return eng.build(seeds, E.type);
  return simpleDerive(seeds.background, seeds.foreground, seeds.accent, seeds.secondary, E.type);
}

function applySimple() {
  const d = derive(E.simple);
  E.base30 = Object.assign({}, E.base30, d.base30);
  E.base16 = Object.assign({}, E.base16, d.base16);
  dirty = true;
  renderAdvanced(); renderPreview();
}

function renderAdvanced() {
  if (!$('#advGroups')) return;
  const g = $('#advGroups'); g.innerHTML = '';
  const addGroup = (title, defs, store) => {
    g.appendChild(el('div', 'grp-title', title));
    const box = el('div', 'roles');
    defs.forEach(([k, label, desc]) => {
      const val = (store === 'b30' ? E.base30 : E.base16)[k] || '#000000';
      box.appendChild(colorRow(k, label, desc, val, v => {
        if (store === 'b30') E.base30[k] = v; else E.base16[k] = v;
        dirty = true; renderPreview();
      }));
    });
    g.appendChild(box);
  };
  addGroup('明暗阶 · 14 色', NEUTRAL, 'b30');
  addGroup('语义色 · 16 色', ACCENT30, 'b30');
  const b16 = $('#b16Roles'); b16.innerHTML = '';
  B16.forEach(([k, label]) => {
    const val = E.base16[k] || '#000000';
    b16.appendChild(colorRow(k, k + ' · ' + label, '', val, v => { E.base16[k] = v; dirty = true; renderPreview(); }));
  });
  const extra = Object.keys(E.base30).filter(k => !NEUTRAL.some(x => x[0] === k) && !ACCENT30.some(x => x[0] === k));
  if (extra.length) {
    g.appendChild(el('div', 'grp-title', '其它（这套主题自带）'));
    const box = el('div', 'roles');
    extra.forEach(k => box.appendChild(colorRow(k, k, '', E.base30[k], v => { E.base30[k] = v; dirty = true; renderPreview(); })));
    g.appendChild(box);
  }
}

function mockChat() {
  return `<div class="mock ${jelly ? 'jelly' : ''}" id="mock">
  <div class="chrome"><div class="lights"><i style="background:var(--destructive)"></i><i style="background:var(--chart-3)"></i><i style="background:var(--accent)"></i></div>
    <div class="t">Alma</div></div>
  <div class="body2">
    <div class="side">
      <div class="brand"><b>A</b> Alma</div>
      <div class="nav on"><i></i> 新对话</div>
      <div class="nav"><i></i> 搜索</div>
      <div class="nav"><i></i> 项目</div>
      <div class="sec">最近</div>
      <div class="nav"><i></i> 主题助手</div>
      <div class="nav"><i></i> 接口重构笔记</div>
      <div class="nav"><i></i> 备份巡检</div>
      <div class="sec">技能</div>
      <div class="nav"><i></i> image-gen</div>
    </div>
    <div class="main2">
      <div class="head"><div class="h1">主题助手</div><div class="pill">deepseek-flash</div></div>
      <div class="thread">
        <div class="user">帮我把界面调成偏青的水晶果冻感，别太花。</div>
        <div class="asst">好，我把主色压到低饱和的青，底色留深一点，边框带一点透光。<b>这样看起来干净又不刺眼。</b></div>
        <div class="tool"><span class="ic"></span> 读取设置 · themeConfig<span class="st">✓</span></div>
        <div class="tool"><span class="ic"></span> 保存自定义主题 · crystal_teal<span class="st">✓</span></div>
        <div class="asst">已经套上了。不喜欢随时说，我给你回滚到上一套。</div>
        <div class="codeblk"><div class="cb-h">theme.json</div><pre><span style="color:var(--chart-2)">"one_bg"</span>: <span style="color:var(--chart-4)">"#12181c"</span>,
<span style="color:var(--chart-2)">"blue"</span>:   <span style="color:var(--chart-4)">"#4fb3bf"</span></pre></div>
      </div>
      <div class="composer"><div class="ph">问 Alma 点什么…</div><div class="send">↑</div></div>
    </div>
  </div>
</div>`;
}

function mockSettings() {
  return `<div class="mock ${jelly ? 'jelly' : ''}" id="mock">
  <div class="chrome"><div class="lights"><i style="background:var(--destructive)"></i><i style="background:var(--chart-3)"></i><i style="background:var(--accent)"></i></div><div class="t">设置</div></div>
  <div class="settings">
    <div class="setnav">
      <div class="it">通用</div><div class="it">用户界面</div><div class="it on">配色方案</div><div class="it">快捷键</div>
      <div class="it">聊天</div><div class="it">语音</div><div class="it">提供商</div><div class="it">Agents</div>
    </div>
    <div class="setmain">
      <div class="ttl">✏️ 配色方案</div>
      <div class="sect">
        <div class="st">自定义主题</div><div class="sd">创建和管理您自己的配色方案</div>
        <div class="btnrow"><u class="pri">+ 创建主题</u></div>
        <div style="display:flex;gap:7px;margin-top:9px">
          <div class="tcard"><div class="sw"><i style="background:${E.base30.white}"></i><i style="background:${E.base30.blue}"></i><i style="background:${E.base30.green}"></i><i style="background:${E.base30.purple}"></i><i style="background:${E.base30.yellow}"></i><i style="background:${E.base30.red}"></i></div><div class="nm">${E.displayName || 'My Theme'}</div><div class="ops"><span>✎</span><span style="color:var(--destructive)">🗑</span></div></div>
        </div>
      </div>
      <div class="sect">
        <div class="st">${E.type === 'dark' ? '深色模式主题' : '浅色模式主题'}</div><div class="sd">选择${E.type === 'dark' ? '深色' : '浅色'}模式的配色方案</div>
        <div style="display:flex;gap:7px">
          ${[0, 1, 2].map(i => `<div class="tcard" style="width:74px"><div class="sw">${swatchesFor(E.base30).slice(0, 4).map(c => `<i style="background:${c}"></i>`).join('')}</div></div>`).join('')}
        </div>
      </div>
    </div>
  </div>
</div>`;
}

function mockCode() {
  const s = E.base16, c = k => s[k] || '#888';
  const L = [
    ['<span style="color:' + c('base03') + '"># 主题推导（Alma 同款算法）</span>', 1],
    ['<span style="color:' + c('base0E') + '">def</span> <span style="color:' + c('base0D') + '">derive</span>(bg, fg, accent):', 2],
    ['    ladder = [<span style="color:' + c('base0D') + '">darken</span>(bg, <span style="color:' + c('base09') + '">3</span>), bg, <span style="color:' + c('base0D') + '">lighten</span>(bg, <span style="color:' + c('base09') + '">5</span>)]', 3],
    ['    <span style="color:' + c('base0E') + '">return</span> {<span style="color:' + c('base0B') + '">"one_bg"</span>: ladder[<span style="color:' + c('base09') + '">2</span>],', 4],
    ['            <span style="color:' + c('base0B') + '">"blue"</span>: accent}', 5],
    ['', 6],
    ['<span style="color:' + c('base03') + '"># 对比度检查</span>', 7],
    ['<span style="color:' + c('base0E') + '">if</span> <span style="color:' + c('base0D') + '">contrast</span>(fg, bg) &lt; <span style="color:' + c('base09') + '">4.5</span>:', 8],
    ['    <span style="color:' + c('base0D') + '">print</span>(<span style="color:' + c('base0B') + '">"文字太糊了"</span>)', 9]
  ];
  return `<div class="mock ${jelly ? 'jelly' : ''}" id="mock">
  <div class="chrome"><div class="lights"><i style="background:var(--destructive)"></i><i style="background:var(--chart-3)"></i><i style="background:var(--accent)"></i></div><div class="t">workspace · theme.py</div></div>
  <div class="codepane">
    <div class="linebar">${L.map(l => l[1]).join('<br>')}</div>
    <div class="codetext">${L.map(l => l[0] || ' ').join('\n')}</div>
  </div>
</div>`;
}

function mockVSCode() {
  const vsc = window.AlmaVSCode ? window.AlmaVSCode.toVSCodeTheme({
    displayName: E.displayName || 'Alma Theme', type: E.type, base30: E.base30, base16: E.base16
  }) : null;
  const col = k => (vsc && vsc.colors && vsc.colors[k]) || '#222';
  const s = E.base16, b16 = k => s[k] || col('editor.foreground');
  const lines = [
    '<span style="color:' + b16('base03') + ';font-style:italic"># Alma + VS Code 双端同步色板</span>',
    '<span style="color:' + b16('base0E') + '">def</span> <span style="color:' + b16('base0D') + '">apply_palette</span>(<span style="color:' + b16('base08') + '">theme</span>: <span style="color:' + b16('base0A') + '">Theme</span>):',
    '    <span style="color:' + b16('base05') + '">targets</span> = [<span style="color:' + b16('base0B') + '">"Alma"</span>, <span style="color:' + b16('base0B') + '">"VS Code"</span>]',
    '    <span style="color:' + b16('base0E') + '">for</span> <span style="color:' + b16('base05') + '">app</span> <span style="color:' + b16('base0E') + '">in</span> <span style="color:' + b16('base05') + '">targets</span>:',
    '        <span style="color:' + b16('base0D') + '">sync</span>(<span style="color:' + b16('base05') + '">app</span>, <span style="color:' + b16('base08') + '">contrast</span>=<span style="color:' + b16('base09') + '">16.5</span>)',
    '    <span style="color:' + b16('base0E') + '">return</span> <span style="color:' + b16('base0C') + '">True</span>'
  ];
  return `<div class="mock ${jelly ? 'jelly' : ''}" id="mock" style="--vsc-pri:${col('button.background')};background:${col('editor.background')};color:${col('editor.foreground')}">
  <div class="chrome" style="background:${col('titleBar.activeBackground')};border-bottom-color:${col('titleBar.border')};color:${col('titleBar.activeForeground')}">
    <div class="lights"><i style="background:${col('terminal.ansiRed')}"></i><i style="background:${col('terminal.ansiYellow')}"></i><i style="background:${col('terminal.ansiGreen')}"></i></div>
    <div class="t" style="color:${col('descriptionForeground')}">Visual Studio Code · ${E.displayName || 'Alma Theme'}</div>
  </div>
  <div class="vsc-body">
    <div class="vsc-act" style="background:${col('activityBar.background')};color:${col('activityBar.foreground')};border-right-color:${col('activityBar.border')}">
      <i class="on"></i><i></i><i></i><i></i>
    </div>
    <div class="vsc-exp" style="background:${col('sideBar.background')};color:${col('sideBar.foreground')};border-right-color:${col('sideBar.border')}">
      <div class="xh" style="color:${col('sideBarSectionHeader.foreground')}">EXPLORER</div>
      <div class="xf" style="background:${col('list.activeSelectionBackground')};color:${col('list.activeSelectionForeground')};font-weight:600">▸ sync_to_vscode.py</div>
      <div class="xf" style="color:${col('gitDecoration.modifiedResourceForeground')}">  theme_palette.ts</div>
      <div class="xf" style="color:${col('gitDecoration.addedResourceForeground')}">  analysis.R</div>
      <div class="xf" style="color:${col('descriptionForeground')}">  README.md</div>
    </div>
    <div class="vsc-right">
      <div class="vsc-tabs" style="background:${col('editorGroupHeader.tabsBackground')};border-bottom-color:${col('editorGroupHeader.tabsBorder')}">
        <div class="vsc-tab on" style="background:${col('tab.activeBackground')};color:${col('tab.activeForeground')};border-right-color:${col('tab.border')}">sync_to_vscode.py</div>
        <div class="vsc-tab" style="background:${col('tab.inactiveBackground')};color:${col('tab.inactiveForeground')};border-right-color:${col('tab.border')}">analysis.R</div>
      </div>
      <div class="vsc-ed" style="background:${col('editor.background')}">
        <div class="vsc-gut" style="color:${col('editorLineNumber.foreground')}">1<br>2<br><span style="color:${col('editorLineNumber.activeForeground')}">3</span><br>4<br>5<br>6</div>
        <div class="vsc-code">${lines.join('\n')}</div>
      </div>
      <div class="vsc-term" style="background:${col('terminal.background')};border-top-color:${col('panel.border')};color:${col('terminal.foreground')}">
        <div class="vsc-term-h"><span style="color:${col('panelTitle.activeForeground')};border-bottom:1px solid ${col('panelTitle.activeBorder')}">TERMINAL</span><span style="color:${col('panelTitle.inactiveForeground')}">PROBLEMS</span></div>
        <div><span style="color:${col('terminal.ansiBlue')}">PS&gt;</span> python sync_to_vscode.py</div>
        <div><span style="color:${col('terminal.ansiGreen')}">[OK]</span> Installed into VS Code · <span style="color:${col('terminal.ansiCyan')}">Ctrl+K Ctrl+T</span></div>
      </div>
    </div>
  </div>
  <div class="vsc-stat" style="background:${col('statusBar.background')};color:${col('statusBar.foreground')};border-top-color:${col('statusBar.border')}">
    <span class="vsc-badge" style="background:${col('statusBarItem.remoteBackground')};color:${col('statusBarItem.remoteForeground')}">Alma Sync</span>
    <span>main*</span>
    <span style="margin-left:auto">UTF-8 · Python</span>
  </div>
</div>`;
}

function syncStudioChrome(pal, type) {
  const isLight = type === 'light';
  const root = document.documentElement.style;
  document.body.classList.toggle('is-light', isLight);
  const bg = (isLight ? pal.black : pal.one_bg) || (isLight ? '#f7f4ee' : '#151923');
  const deep = (isLight ? pal.darker_black : pal.darker_black) || (isLight ? '#ece7dd' : '#0d1018');
  const lift = (isLight ? pal.black : pal.one_bg2) || (isLight ? '#faf7f2' : '#1f2433');
  const fg = pal.white || (isLight ? '#262320' : '#e6e8ef');
  const pri = pal.blue || '#8b9cf1';
  const sec = pal.green || pal.purple || '#56d1cc';
  const priFg = pal.black || (isLight ? '#faf7f2' : '#0d1018');
  const { r, g, b } = hx(fg);
  root.setProperty('--page-bg', isLight ? deep : deep);
  root.setProperty('--panel-bg', bg);
  root.setProperty('--panel-hi', lift);
  root.setProperty('--ink', fg);
  root.setProperty('--dim', isLight ? (pal.grey_fg2 || `rgba(${r},${g},${b},.68)`) : `rgba(${r},${g},${b},.66)`);
  root.setProperty('--faint', `rgba(${r},${g},${b},${isLight ? '.50' : '.44'})`);
  root.setProperty('--stroke', isLight ? `rgba(${r},${g},${b},.15)` : `rgba(${r},${g},${b},.14)`);
  root.setProperty('--stroke-soft', isLight ? `rgba(${r},${g},${b},.085)` : `rgba(${r},${g},${b},.08)`);
  root.setProperty('--acc', pri);
  root.setProperty('--acc2', sec);
  root.setProperty('--pri-bg', pri);
  root.setProperty('--pri-fg', priFg);
}

function renderPreview() {
  const wrap = $('#mockWrap');
  wrap.innerHTML = view === 'chat' ? mockChat() : view === 'settings' ? mockSettings() : view === 'vscode' ? mockVSCode() : mockCode();
  const vars = swt(E.base30, E.type);
  const host = wrap.firstElementChild;
  Object.entries(vars).forEach(([k, v]) => host.style.setProperty(k, v));
  const bg = vars['--background'], fg = /^#?[0-9a-f]{6}$/i.test(E.base30.white) ? E.base30.white : '#fff';
  const ratio = contrast(fg, bg.slice(0, 7));
  const okc = ratio >= 4.5;
  $('#contrastLine').innerHTML = '正文对比度 <b style="color:' + (okc ? '#2ea86a' : '#e0525c') + '">' + ratio.toFixed(1) + ':1</b> · 字体 <code style="font-family:ui-monospace,Consolas,monospace">' + fg + '</code>';
  const strip = $('#swatchStrip'); strip.innerHTML = '';
  swatchesFor(E.base30).concat([E.base30.white]).forEach(c => { const i = document.createElement('i'); i.style.cssText = 'width:14px;height:14px;border-radius:4px;display:block;background:' + c + ';box-shadow:inset 0 0 0 1px var(--stroke)'; strip.appendChild(i); });
  syncStudioChrome(E.base30, E.type);
}

/* ---------- 保存 / 应用 ---------- */
function payload() {
  return { action: E.id ? 'update' : 'create', id: E.id, name: E.name, displayName: ($('#displayName').value || 'My Theme').trim(),
    type: E.type, basedOn: E.basedOn || null, base30: E.base30, base16: E.base16 };
}
async function save(apply) {
  const body = payload();
  body.apply = apply ? E.type : null;
  const btn = apply ? $('#btnApply') : $('#btnSave');
  btn.disabled = true; const old = btn.textContent; btn.textContent = '保存中…';
  try {
    const r = await jpost('/api/save', body);
    toast((apply ? '已保存并应用 · ' : '已保存 · ') + r.displayName + (apply ? '（' + (E.type === 'dark' ? '深色' : '浅色') + '位）· 界面没变就切一下设置页' : ''), 'ok');
    if (r.backup) console.log('backup', r.backup);
    await refreshState();
    E.id = r.id; E.name = r.name; E.displayName = r.displayName;
    $('#displayName').value = E.displayName;
    E.basedOn = r.basedOn || E.basedOn;
    dirty = false; renderEditor(); renderPreview(); renderPresets();
    $('#editingHint').textContent = '在改：' + E.displayName;
  } catch (e) { toast('保存失败：' + e.message, 'err'); }
  finally { btn.disabled = false; btn.textContent = old; }
}
async function refreshState() {
  const st = await jget('/api/state');
  S.presets = withCurated(st.presets); S.custom = st.customThemes; S.active = st.active; S.apiBase = st.apiBase;
  renderChips();
  $('#connLine').innerHTML = '<span class="dot"></span> 已连接 · ' + st.apiBase + ' · 内置 ' + Object.keys(S.presets).length + ' 套 · 自定义 ' + S.custom.length + ' 套';
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function exportVSCodeJson() {
  if (!window.AlmaVSCode) return toast('缺少 VS Code 导出模块', 'err');
  const body = payload();
  const vsc = window.AlmaVSCode.toVSCodeTheme(body);
  const blob = new Blob([JSON.stringify(vsc, null, 2)], { type: 'application/json' });
  const fn = (body.displayName || 'alma-theme').replace(/[\/:*?"<>|]/g, '_') + '.vscode-color-theme.json';
  downloadBlob(blob, fn);
  toast('已导出 VS Code 主题 JSON', 'ok');
}

function exportVSCodeVsix(allThemes) {
  if (!window.AlmaVSCode) return toast('缺少 VS Code 导出模块', 'err');
  let list = [];
  if (allThemes) {
    const seen = new Set();
    const pushOne = t => {
      if (!t || !t.base30 || !t.base16) return;
      const k = (t.name || t.displayName || '').toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      list.push(t);
    };
    pushOne(payload());
    (S.custom || []).forEach(t => pushOne({ name: t.name, displayName: t.displayName || t.name, type: t.type, base30: t.base30, base16: t.base16 }));
    paintingThemes().forEach(t => pushOne({ name: t.id.replace(/^art-/, ''), displayName: t.name, type: t.type, base30: t.base30, base16: t.base16 }));
  } else {
    list = [payload()];
  }
  const res = window.AlmaVSCode.buildVsixBlob(list, allThemes ? { name: 'alma-themes', displayName: 'Alma Theme Studio Pack' } : {});
  downloadBlob(res.blob, res.filename);
  toast('已下载 ' + res.filename + '（含 ' + res.labels.length + ' 套，VS Code 扩展页选「从 VSIX 安装」即可）', 'ok');
}

async function copyVSCodeSettings() {
  if (!window.AlmaVSCode) return toast('缺少 VS Code 导出模块', 'err');
  const snippet = window.AlmaVSCode.toSettingsSnippet(payload());
  const text = JSON.stringify(snippet, null, 2);
  try { await navigator.clipboard.writeText(text); toast('已复制 settings.json 配色片段', 'ok'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove(); toast('已复制 settings.json 片段', 'ok');
  }
}

async function openVSCodeModal() {
  const wrap = $('#modalWrap'); wrap.classList.add('on');
  const curName = ($('#displayName').value || 'My Theme').trim();
  $('#modalTitle').textContent = '用于 VS Code · ' + curName;
  const body = $('#modalBody');
  const isLocalServer = /^https?:$/.test(location.protocol);
  body.innerHTML = `
    <div class="vsc-grid">
      <div class="vsc-card">
        <b>① 下载标准扩展包 (.vsix)</b>
        <p>把当前这套「${curName}」打包成官方 VS Code 扩展，在 VS Code 扩展页右上角「…」→「从 VSIX 安装」即可选主题，不动原有设置。</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn primary" id="vscDlOne">下载当前这套 .vsix</button>
          <button class="btn" id="vscDlPack">打包全部主题 .vsix</button>
        </div>
      </div>
      <div class="vsc-card">
        <b>② 导出 JSON / settings.json 片段</b>
        <p>导出完整 VS Code Color Theme JSON，或复制 <code>workbench.colorCustomizations</code> + 语法高亮片段直接贴进 settings.json。</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn" id="vscDlJson">导出 .json</button>
          <button class="btn" id="vscCopySet">复制 settings 片段</button>
        </div>
      </div>
    </div>
    <div id="vscLocalBox"></div>
    <div class="vsc-note">
      <div>· <b>本机一键全量同步：</b>直接双击工程目录里的 <code>同步到VSCode.bat</code>（或跑 <code>python sync_to_vscode.py</code>），会自动把 Alma 里的全部自定义主题打包并注册进 VS Code，然后按 <code>Ctrl+K Ctrl+T</code> 选以 <code>Alma ·</code> 开头的主题即可。</div>
      <div>· <b>提示：</b>如果 VS Code <code>settings.json</code> 里之前写过全局 <code>workbench.colorCustomizations</code>（如强锁 <code>sideBar.background</code> / <code>terminal.background</code>），切到浅色主题时这些全局覆盖会优先于主题色。</div>
    </div>`;

  $('#vscDlOne').onclick = () => exportVSCodeVsix(false);
  $('#vscDlPack').onclick = () => exportVSCodeVsix(true);
  $('#vscDlJson').onclick = exportVSCodeJson;
  $('#vscCopySet').onclick = copyVSCodeSettings;

  if (isLocalServer) {
    const box = $('#vscLocalBox');
    box.innerHTML = '<div class="vsc-card" style="margin-bottom:12px"><b>③ 本机直装到 VS Code（本地服务已连上）</b><p id="vscStatLine">检测本机 VS Code…</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="vscInstallNow">一键安装到 VS Code</button><button class="btn" id="vscInstallApply">安装并切换当前主题</button></div></div>';
    try {
      const st = await jget('/api/vscode/status');
      $('#vscStatLine').textContent = (st.cli ? '已检测到 VS Code' : '未检测到 code CLI') + ' · 当前主题：' + (st.currentTheme || '默认') + (st.installed ? ' · 已安装 Alma 主题包' : '');
    } catch (e) {
      $('#vscStatLine').textContent = '检测状态失败：' + e.message;
    }
    const runInst = async (doApply) => {
      const b1 = $('#vscInstallNow'), b2 = $('#vscInstallApply');
      b1.disabled = b2.disabled = true;
      try {
        const p = payload();
        const r = await jpost('/api/vscode/install', Object.assign({}, p, { apply: !!doApply }));
        toast('已同步 ' + r.count + ' 套主题到 VS Code' + (doApply ? ' 并切换为 Alma · ' + curName : '（按 Ctrl+K Ctrl+T 选择）'), 'ok');
      } catch (e) {
        toast('安装失败：' + e.message, 'err');
      } finally { b1.disabled = b2.disabled = false; }
    };
    $('#vscInstallNow').onclick = () => runInst(false);
    $('#vscInstallApply').onclick = () => runInst(true);
  }
}

function exportJson() {
  const body = payload(); delete body.action; delete body.id;
  const text = JSON.stringify(body, null, 2);
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (body.displayName || 'theme').replace(/[\/:*?"<>|]/g, '_') + '.json';
  a.click(); URL.revokeObjectURL(a.href);
  toast('已导出 JSON', 'ok');
}

async function copyMsg() {
  const body = payload(); delete body.action; delete body.id;
  const text = 'Alma主题kit:' + JSON.stringify(body);
  try { await navigator.clipboard.writeText(text); toast('已复制，直接发给 Alma 就行', 'ok'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove(); toast('已复制', 'ok');
  }
}

async function delTheme() {
  if (!E.id) return toast('还没保存过，没什么可删的', 'err');
  if (!confirm('删除自定义主题「' + E.displayName + '」？如果它正被使用，会先把当前主题换成默认。')) return;
  try { await jpost('/api/delete', { id: E.id, name: E.name }); toast('已删除', 'ok'); E.id = null; await refreshState(); loadTheme(S.active.dark || Object.keys(S.presets)[0]); }
  catch (e) { toast('删除失败：' + e.message, 'err'); }
}

/* ---------- 备份 ---------- */
async function openBackups() {
  const wrap = $('#modalWrap'); wrap.classList.add('on');
  $('#modalTitle').textContent = '备份与回滚';
  const body = $('#modalBody'); body.innerHTML = '<div style="font-size:11.5px;color:var(--faint)">读取中…</div>';
  try {
    const d = await jget('/api/backups');
    body.innerHTML = '';
    if (!d.backups.length) body.appendChild(el('div', '', '<div style="font-size:12px;color:var(--faint)">每次保存前都会自动存一份快照。现在还没有。</div>'));
    d.backups.forEach(b => {
      const row = el('div', 'bk');
      row.appendChild(el('div', 't', '<b style="font-size:12px">' + b.time + '</b><small>' + b.detail + '</small>'));
      const btn = el('button', 'btn', '恢复');
      btn.onclick = async () => {
        if (!confirm('恢复到 ' + b.time + ' 的主题状态？会覆盖当前的深/浅色主题选择。')) return;
        try { await jpost('/api/restore', { file: b.file }); toast('已恢复', 'ok'); wrap.classList.remove('on'); await refreshState(); loadTheme(S.active.dark || Object.keys(S.presets)[0]); }
        catch (e) { toast('恢复失败：' + e.message, 'err'); }
      };
      row.appendChild(btn);
      body.appendChild(row);
    });
    const hint = el('div', '', '<div style="font-size:11px;color:var(--faint);margin-top:12px;line-height:1.7">恢复只动「深/浅色主题选题」和缺失的自定义主题，不会碰你的其他设置。</div>');
    body.appendChild(hint);
  } catch (e) { body.innerHTML = '<div style="color:#ff9aa2;font-size:12px">读取失败：' + e.message + '</div>'; }
}

/* ---------- 界面质感 ---------- */
const LOOK = { blur: 26, alpha: 11, radius: 20, sat: 170 };
const LOOK_PRESETS = {
  glass: { blur: 34, alpha: 14, radius: 22, sat: 185 },
  matte: { blur: 18, alpha: 7, radius: 14, sat: 120 },
  flat: { blur: 0, alpha: 4, radius: 10, sat: 100 }
};
function applyLook(l, save) {
  Object.assign(LOOK, l);
  const root = document.documentElement.style;
  root.setProperty('--blur', LOOK.blur + 'px');
  root.setProperty('--glassA', (LOOK.alpha / 100).toFixed(3));
  root.setProperty('--r', LOOK.radius + 'px');
  root.setProperty('--sat', LOOK.sat + '%');
  const set = (id, v) => { const e = $('#' + id); if (e) e.value = v; };
  set('sBlur', LOOK.blur); set('sAlpha', LOOK.alpha); set('sRadius', LOOK.radius); set('sSat', LOOK.sat);
  const txt = (id, t) => { const e = $('#' + id); if (e) e.textContent = t; };
  txt('vBlur', LOOK.blur + 'px'); txt('vAlpha', LOOK.alpha + '%'); txt('vRadius', LOOK.radius + 'px'); txt('vSat', LOOK.sat + '%');
  if (save !== false) { try { localStorage.setItem('almaStudioLook', JSON.stringify(LOOK)); } catch (e) {} }
}
(function initLook() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('almaStudioLook') || 'null'); } catch (e) {}
  applyLook(saved || LOOK, false);
})();
const lookBind = (id, key, unit) => {
  const e = $('#' + id); if (!e) return;
  e.oninput = () => { const l = {}; l[key] = +e.value; applyLook(l); };
};
lookBind('sBlur', 'blur'); lookBind('sAlpha', 'alpha'); lookBind('sRadius', 'radius'); lookBind('sSat', 'sat');
$('#btnLook').onclick = () => $('#lookPanel').classList.toggle('on');
$$('#lookPanel .presets button').forEach(b => {
  b.onclick = () => { applyLook(LOOK_PRESETS[b.dataset.look]); toast('已切换到「' + b.textContent + '」质感', 'ok'); };
});

/* ---------- 交互 ---------- */
$('#srcTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; srcTab = b.dataset.t; $$('#srcTabs button').forEach(x => x.classList.toggle('on', x === b)); renderPresets(); };
$('#modeTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; renderEditor(); };
$('#viewTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; $$('#viewTabs button').forEach(x => x.classList.toggle('on', x === b)); renderPreview(); };
$('#btnJelly').onclick = () => { jelly = !jelly; $('#btnJelly').classList.toggle('primary', jelly); renderPreview(); };
$('#search').oninput = e => { query = e.target.value; renderPresets(); };
function adaptForType() {
  const s = E.simple; if (!s) return;
  const eng = engine();
  if (eng) { E.simple = eng.snapSeeds(s, E.type); return; }
  const isLight = E.type === 'light';
  const bg = rgb2hsl(hx(s.background)), fg = rgb2hsl(hx(s.foreground));
  const ac = rgb2hsl(hx(s.accent)), se = rgb2hsl(hx(s.secondary));
  if (isLight) {
    if (bg.l < 55) s.background = hsl(bg.h, Math.min(bg.s, 22), 96);
    if (fg.l > 55) s.foreground = hsl(bg.h, Math.min(bg.s, 18), 14);
    s.accent = hsl(ac.h, Math.max(ac.s, 45), Math.min(ac.l, 48));
    s.secondary = hsl(se.h, Math.max(se.s, 35), Math.min(se.l, 44));
  } else {
    if (bg.l > 45) s.background = hsl(bg.h, Math.min(bg.s, 24), 9);
    if (fg.l < 55) s.foreground = hsl(bg.h, Math.min(bg.s, 12), 94);
    s.accent = hsl(ac.h, Math.max(ac.s, 50), Math.max(ac.l, 62));
    s.secondary = hsl(se.h, Math.max(se.s, 42), Math.max(se.l, 58));
  }
}
$('#typeSeg').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.dataset.v === E.type) return;
  E.palettes = E.palettes || {};
  E.palettes[E.type] = { base30: Object.assign({}, E.base30), base16: Object.assign({}, E.base16) };
  E.type = b.dataset.v; syncTypeSeg();
  const cached = E.palettes[E.type];
  if (cached) {
    E.base30 = Object.assign({}, cached.base30);
    E.base16 = Object.assign({}, cached.base16);
    renderAdvanced(); renderPreview();
  } else if (E.simple) {
    E.simple = Object.assign({}, E.simple);
    adaptForType(); applySimple();
  } else renderPreview();
  renderEditor();
};
$('#btnLadder').onclick = () => {
  const d = derive({ background: E.base30.one_bg, foreground: E.base30.white, accent: E.base30.blue, secondary: E.base30.green });
  NEUTRAL.forEach(([k]) => { if (d.base30[k]) E.base30[k] = d.base30[k]; });
  dirty = true; renderAdvanced(); renderPreview(); toast('明暗阶已按 OKLCH 等步长重建', 'ok');
};
$('#btnRandom').onclick = () => {
  const eng = engine();
  const HUES = [252, 262, 272, 282, 295, 318, 344, 20, 44, 70, 96, 148];
  const h = HUES[Math.floor(Math.random() * HUES.length)] + (Math.random() * 8 - 4);
  const l0 = E.type === 'light' ? 0.50 : 0.735;
  const acc = eng ? eng.hexOf(l0, Math.min(E.type === 'light' ? 0.115 : 0.135, eng.maxChroma(l0, h) * 0.86), h) : hsl(h, 62, 66);
  E.simple = {
    background: E.base30.one_bg || (E.type === 'light' ? '#fbf9f5' : '#1b1b22'),
    foreground: E.base30.white || (E.type === 'light' ? '#241f1b' : '#e6e6e6'),
    accent: acc, secondary: E.base30.green || acc
  };
  renderEditor(); applySimple();
  toast('换了个主色，整块色板已按新主色重排', 'ok');
};
$('#btnApply').onclick = () => save(true);
$('#btnSave').onclick = () => save(false);
$('#btnVSCode').onclick = openVSCodeModal;
$('#btnExport').onclick = exportJson;
$('#btnCopy').onclick = copyMsg;
$('#btnBackups').onclick = openBackups;
$('#modalClose').onclick = () => $('#modalWrap').classList.remove('on');
$('#modalWrap').onclick = e => { if (e.target.id === 'modalWrap') e.currentTarget.classList.remove('on'); };
$('#displayName').oninput = () => { dirty = true; $('#editingHint').textContent = '未保存'; };
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(false); }
  if (e.key === 'Escape') $('#modalWrap').classList.remove('on');
});
(() => {
  const del = el('button', 'btn danger', '删除这套');
  del.onclick = delTheme;
  $('#editingHint').parentElement.insertBefore(del, $('#editingHint'));
})();

boot();

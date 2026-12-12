import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = process.env.ALMA_API_BASE || 'http://127.0.0.1:23001';
const PLUGIN_ID = 'alma-atelier-themes';

const FONT_ALIAS_MAP = {
  'LXGW WenKai': '霞鹜文楷',
  'LXGW WenKai Regular': '霞鹜文楷',
  'LXGW WenKai Mono': '霞鹜文楷等宽',
  'LXGW WenKai Mono Regular': '霞鹜文楷等宽',
  'STZhongsong': '华文中宋',
  'DengXian': '等线',
};

function normalizeFont(name) {
  if (!name || typeof name !== 'string') return '';
  const trimmed = name.trim();
  return FONT_ALIAS_MAP[trimmed] || trimmed;
}

function activeThemeKey(s) {
  const mode = (s?.general?.theme || 'dark').toLowerCase();
  const tc = s?.themeConfig || {};
  if (mode === 'light') return tc.lightTheme || (tc.pluginThemeId ? `plugin:${tc.pluginThemeId}` : '');
  return tc.darkTheme || (tc.pluginThemeId ? `plugin:${tc.pluginThemeId}` : '');
}

function styleFontForKey(styles, key) {
  if (!styles || !key) return '';
  const candidates = [key];
  if (key.startsWith('plugin:')) candidates.push(key.slice(7));
  if (key.startsWith('custom:')) candidates.push(key.slice(7));
  for (const k of candidates) {
    const f = styles[k]?.font;
    if (f && typeof f === 'string' && f.trim()) return normalizeFont(f);
  }
  return '';
}

export function activate(context) {
  const raw = fs.readFileSync(path.join(__dirname, 'themes.json'), 'utf-8');
  const themes = JSON.parse(raw);
  const pluginTypeById = new Map();
  const disposables = [];

  for (const t of themes) {
    pluginTypeById.set(`${PLUGIN_ID}:${t.name}`, t.type);
    if (context?.ui?.theme?.register) {
      disposables.push(context.ui.theme.register({
        name: t.name,
        displayName: t.displayName,
        type: t.type,
        description: t.description,
        colors: t.colors,
      }));
    }
  }

  // Lightweight background guard:
  // 1) Prevent light/dark polarity collision when switching between plugin and custom themes
  // 2) Keep terminal font synced with chat UI font (0 writes at steady state)
  let stopped = false;
  let busy = false;
  let lastThemeKey = null;
  let lastUiSig = null;

  async function syncGuard() {
    if (stopped || busy) return;
    busy = true;
    try {
      const res = await fetch(`${API_BASE}/api/settings`);
      if (!res.ok) return;
      const s = await res.json();
      if (!s || typeof s !== 'object') return;

      const mode = (s?.general?.theme || 'dark').toLowerCase();
      const tc = s.themeConfig || {};
      const activeSlot = mode === 'light' ? (tc.lightTheme || '') : (tc.darkTheme || '');
      const pid = tc.pluginThemeId || '';

      let needClearPlugin = false;
      if (pid && pid.startsWith(`${PLUGIN_ID}:`)) {
        const pidType = pluginTypeById.get(pid);
        const slotIsNonPlugin = activeSlot && !activeSlot.startsWith('plugin:');
        const polarityConflict =
          (mode === 'light' && pidType === 'dark') ||
          ((mode === 'dark' || mode === 'soft-dark') && pidType === 'light');
        if (slotIsNonPlugin || polarityConflict) needClearPlugin = true;
      }

      if (needClearPlugin) {
        try { await fetch(`${API_BASE}/api/plugin-themes/clear`, { method: 'POST' }); } catch {}
        s.themeConfig = Object.assign({}, tc, { pluginThemeId: null });
      }

      const curKey = activeThemeKey(s);
      const ui = s.ui || {};
      const term = s.terminal || {};
      const styles = s.themeConfig?.styles || {};
      const rawUiFont = ui.fontFamily || '';
      const uiFont = normalizeFont(rawUiFont);
      const uiSize = Number(ui.fontSize) || 18;
      const clampedTermSize = Math.max(8, Math.min(24, Math.round(uiSize)));
      const themeFont = styleFontForKey(styles, curKey);

      const isFirstRun = lastThemeKey === null;
      const themeChanged = !isFirstRun && curKey !== lastThemeKey;
      const curUiSig = `${uiFont}|${uiSize}`;
      const uiChanged = lastUiSig !== null && curUiSig !== lastUiSig;
      const rawTermFont = term.fontFamily || '';
      const curTermFont = normalizeFont(rawTermFont);
      const curTermSize = Number(term.fontSize) || 13;

      let needUiUpdate = false;
      let needTermUpdate = false;
      let targetFont = uiFont;

      if (isFirstRun || themeChanged || uiChanged) {
        if (themeChanged && themeFont) targetFont = themeFont;
        else if (!targetFont && themeFont) targetFont = themeFont;
        needUiUpdate = Boolean(targetFont && rawUiFont !== targetFont);
        needTermUpdate = Boolean((targetFont && rawTermFont !== targetFont) || (curTermSize !== clampedTermSize));
      }

      if (needClearPlugin || needUiUpdate || needTermUpdate) {
        if (needUiUpdate) s.ui = Object.assign({}, ui, { fontFamily: targetFont });
        if (needTermUpdate) {
          s.terminal = Object.assign({}, term, {
            fontFamily: targetFont || curTermFont,
            fontSize: clampedTermSize,
          });
        }
        const putRes = await fetch(`${API_BASE}/api/settings`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(s),
        });
        if (putRes.ok) {
          lastThemeKey = activeThemeKey(s);
          lastUiSig = `${s.ui?.fontFamily || uiFont}|${s.ui?.fontSize || uiSize}`;
        }
        return;
      }
      lastThemeKey = curKey;
      lastUiSig = curUiSig;
    } catch {
      // Silent tolerance when Alma API is unavailable
    } finally {
      busy = false;
    }
  }

  const initTimer = setTimeout(() => { syncGuard(); }, 900);
  const pollTimer = setInterval(() => { syncGuard(); }, 2000);

  return {
    dispose() {
      stopped = true;
      clearTimeout(initTimer);
      clearInterval(pollTimer);
      for (const d of disposables) {
        try { d?.dispose?.(); } catch {}
      }
    }
  };
}

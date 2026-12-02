/* ============ 单文件版的数据层（直连 Alma API，CORS 已开放） ============ */
(function () {
  'use strict';
  const API = (location.protocol === 'file:' || !/^https?:$/.test(location.protocol))
    ? 'http://127.0.0.1:23001' : '';
  let online = false;
  const SNAP_KEY = 'almaStudioSnapshots';

  window.jget = async function (p) {
    const r = await fetch(API + p, { cache: 'no-store' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
    return d;
  };
  window.jpost = async function (p, body, method) {
    const r = await fetch(API + p, {
      method: method || 'POST', headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
    return d;
  };
  const del = (p) => jpost(p, undefined, 'DELETE');

  const slug = (t) => (String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'theme');

  /* ---- 本地快照（浏览器里的“备份与回滚”） ---- */
  function loadSnaps() { try { return JSON.parse(localStorage.getItem(SNAP_KEY) || '[]'); } catch (e) { return []; } }
  function saveSnaps(list) { try { localStorage.setItem(SNAP_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {} }
  async function snapshot(reason) {
    try {
      const st = await jget('/api/settings'), th = await jget('/api/custom-themes');
      const list = loadSnaps();
      list.unshift({ time: Date.now(), reason, themeConfig: st.themeConfig || {}, customThemes: th });
      saveSnaps(list);
    } catch (e) {}
  }

  window.boot = async function () {
    S.presets = withCurated(window.__PRESETS__ || {});
    try {
      S.custom = await jget('/api/custom-themes');
      const st = await jget('/api/settings');
      const tc = st.themeConfig || {};
      S.active = { dark: tc.darkTheme || null, light: tc.lightTheme || null };
      online = true;
      $('#connLine').innerHTML = '<span class="dot"></span> 已连接 Alma · ' + Object.keys(S.presets).length + ' 套内置 · ' + S.custom.length + ' 套自定义';
    } catch (e) {
      online = false;
      S.custom = []; S.active = { dark: null, light: null };
      $('#connLine').innerHTML = '<span class="dot off"></span> 离线调色模式（Alma 没开也能调，改完点「复制发给 Alma」）';
    }
    $('#btnApply').textContent = online ? '保存并应用' : '复制发给 Alma';
    S.loaded = true;
    renderChips();
    const first = (S.active.dark && S.presets[S.active.dark]) ? S.active.dark
      : (S.custom[0] ? 'custom:' + S.custom[0].name : Object.keys(S.presets)[0]);
    loadTheme(first);
    if (srcTab === 'art') { const a = paintingThemes()[0]; if (a) loadTheme(a.id); }
    renderPresets();
  };

  window.refreshState = async function () {
    try {
      S.custom = await jget('/api/custom-themes');
      const st = await jget('/api/settings');
      const tc2 = st.themeConfig || {};
      S.active = { dark: tc2.darkTheme || null, light: tc2.lightTheme || null };
      online = true;
      $('#connLine').innerHTML = '<span class="dot"></span> 已连接 Alma · ' + Object.keys(S.presets).length + ' 套内置 · ' + S.custom.length + ' 套自定义';
      $('#btnApply').textContent = '保存并应用';
    } catch (e) { online = false; }
    renderChips();
  };

  window.save = async function (apply) {
    const btn = apply ? $('#btnApply') : $('#btnSave');
    const body = payload();
    if (!online) { copyMsg(); return; }
    btn.disabled = true; const old = btn.textContent; btn.textContent = '保存中…';
    try {
      await snapshot((apply ? 'apply:' : 'save:') + body.displayName);
      const themes = await jget('/api/custom-themes');
      const byName = {}; themes.forEach(t => byName[t.name] = t);
      let name = body.name || slug(body.displayName);
      let target = E.id ? themes.find(t => t.id === E.id) : byName[name];
      const data = { name, displayName: body.displayName, type: body.type, base30: body.base30, base16: body.base16 };
      if (body.basedOn) data.basedOn = body.basedOn;
      let saved;
      if (target) saved = await jpost('/api/custom-themes/' + target.id, data, 'PUT');
      else saved = await jpost('/api/custom-themes', data, 'POST');
      name = (saved && saved.name) || name;
      if (apply) {
        const st = await jget('/api/settings');
        st.themeConfig = st.themeConfig || {};
        st.themeConfig[body.type === 'dark' ? 'darkTheme' : 'lightTheme'] = 'custom:' + name;
        await jpost('/api/settings', st, 'PUT');
      }
      toast((apply ? '已保存并应用 · ' : '已保存 · ') + body.displayName + (apply ? '（没变色就切一下设置页）' : ''), 'ok');
      E.id = (saved && saved.id) || E.id; E.name = name;
      await refreshState(); renderEditor(); renderPreview(); renderPresets();
      $('#editingHint').textContent = '在改：' + body.displayName;
    } catch (e) {
      toast('保存失败：' + e.message, 'err');
    } finally { btn.disabled = false; btn.textContent = old; }
  };

  window.delTheme = async function () {
    if (!E.id) return toast('还没保存过，没什么可删的', 'err');
    if (!confirm('删除自定义主题「' + E.displayName + '」？如果它正被使用，会把当前主题换成默认。')) return;
    try {
      await snapshot('delete:' + E.displayName);
      const st = await jget('/api/settings');
      let changed = false;
      ['darkTheme', 'lightTheme'].forEach(k => {
        if (st.themeConfig && st.themeConfig[k] === 'custom:' + E.name) { st.themeConfig[k] = null; changed = true; }
      });
      if (changed) await jpost('/api/settings', st, 'PUT');
      await del('/api/custom-themes/' + E.id);
      toast('已删除', 'ok');
      E.id = null; await refreshState(); loadTheme(S.active.dark || Object.keys(S.presets)[0]);
    } catch (e) { toast('删除失败：' + e.message, 'err'); }
  };

  window.openBackups = async function () {
    const wrap = $('#modalWrap'); wrap.classList.add('on');
    $('#modalTitle').textContent = '备份与回滚（存在这个浏览器里）';
    const body = $('#modalBody'); body.innerHTML = '';
    const list = loadSnaps();
    if (!list.length) body.appendChild(el('div', '', '<div style="font-size:12px;color:var(--faint)">每次保存前都会在这存一份快照，目前还没有。</div>'));
    list.forEach(s => {
      const row = el('div', 'bk');
      const d = new Date(s.time);
      const pad = n => String(n).padStart(2, '0');
      const tc = s.themeConfig || {};
      row.appendChild(el('div', 't', '<b style="font-size:12px">' + (d.getMonth() + 1) + '-' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + '</b><small>' +
        (s.reason || '') + ' · 深色：' + String(tc.darkTheme || '默认').replace('custom:', '') + ' · 浅色：' + String(tc.lightTheme || '默认').replace('custom:', '') + '</small>'));
      const btn = el('button', 'btn', '恢复');
      btn.onclick = async () => {
        if (!confirm('恢复到这个时间点的主题设置？')) return;
        try {
          const cur = await jget('/api/custom-themes');
          const byName = {}; cur.forEach(t => byName[t.name] = t);
          for (const t of (s.customThemes || [])) {
            const data = { name: t.name, displayName: t.displayName || t.name, type: t.type || 'dark', base30: t.base30, base16: t.base16 };
            if (t.basedOn) data.basedOn = t.basedOn;
            if (byName[t.name]) await jpost('/api/custom-themes/' + byName[t.name].id, data, 'PUT');
            else await jpost('/api/custom-themes', data, 'POST');
          }
          const st = await jget('/api/settings');
          st.themeConfig = Object.assign({}, st.themeConfig, { darkTheme: (s.themeConfig || {}).darkTheme, lightTheme: (s.themeConfig || {}).lightTheme });
          await jpost('/api/settings', st, 'PUT');
          toast('已恢复', 'ok'); wrap.classList.remove('on'); await refreshState(); loadTheme(S.active.dark || Object.keys(S.presets)[0]);
        } catch (e) { toast('恢复失败：' + e.message, 'err'); }
      };
      row.appendChild(btn);
      body.appendChild(row);
    });
    body.appendChild(el('div', '', '<div style="font-size:11px;color:var(--faint);margin-top:12px;line-height:1.7">只回滚「深/浅色选了哪套」和缺失的自定义主题，不动你其它设置。</div>'));
  };
})();

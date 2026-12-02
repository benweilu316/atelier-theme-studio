# -*- coding: utf-8 -*-
"""
Alma 主题助手 —— 调色板可视化编辑 + 一键应用到 Alma（带自动备份/回滚）。

只用 Python 标准库。启动后在浏览器打开 http://127.0.0.1:28877
配置读写全部走 Alma 自己的本地 API（~/.config/alma/api-spec.md 里记录的端口）。
"""
import json
import os
import re
import sys
import time
import webbrowser
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

HERE = os.path.dirname(os.path.abspath(__file__))
ALMA_CONFIG = os.path.expanduser(os.path.join('~', '.config', 'alma'))
STUDIO_DIR = os.path.join(ALMA_CONFIG, 'theme-studio')
BACKUP_DIR = os.path.join(STUDIO_DIR, 'backups')
BUILTIN_FILE = os.path.join(HERE, 'builtin_themes.json')
MAX_BACKUPS = 40
DEFAULT_PORT = 28877

BASE = None
PORT_HINT = None


def discover_base():
    """从 api-spec.md 找 Alma 本地 API 端口。"""
    global PORT_HINT
    spec = os.path.join(ALMA_CONFIG, 'api-spec.md')
    try:
        with open(spec, 'r', encoding='utf-8', errors='ignore') as f:
            found = re.findall(r'localhost:(\d+)', f.read())
        if found:
            PORT_HINT = found[0]
            return 'http://127.0.0.1:' + found[0]
    except Exception:
        pass
    return 'http://127.0.0.1:23001'


def api(method, path, body=None, timeout=25, retry=True):
    global BASE
    if BASE is None:
        BASE = discover_base()
    data = None if body is None else json.dumps(body).encode('utf-8')
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        detail = ''
        try:
            detail = e.read().decode('utf-8', 'ignore')
        except Exception:
            pass
        raise RuntimeError('Alma API %s %s -> %s %s' % (method, path, e.code, detail[:300]))
    except (urllib.error.URLError, ConnectionError, OSError) as e:
        if retry:
            BASE = discover_base()
            return api(method, path, body, timeout, retry=False)
        raise RuntimeError('连不上 Alma（%s）：%s' % (BASE, e))


def load_builtin():
    with open(BUILTIN_FILE, 'r', encoding='utf-8') as f:
        raw = json.load(f)
    out = {}
    for k, v in raw.items():
        out[k] = {'name': v.get('name', k), 'type': v.get('type', 'dark'),
                  'base30': v.get('base30') or {}, 'base16': v.get('base16') or {}}
    return out


def slugify(text):
    s = re.sub(r'[^a-z0-9]+', '_', (text or '').lower()).strip('_')
    return s or 'theme'


def backup_now(reason):
    try:
        settings = api('GET', '/api/settings')
        themes = api('GET', '/api/custom-themes')
    except Exception as e:
        return None
    os.makedirs(BACKUP_DIR, exist_ok=True)
    ts = time.strftime('%Y%m%d_%H%M%S')
    path = os.path.join(BACKUP_DIR, ts + '.json')
    n = 2
    while os.path.exists(path):
        path = os.path.join(BACKUP_DIR, '%s_%d.json' % (ts, n))
        n += 1
    payload = {'time': ts, 'reason': reason, 'themeConfig': settings.get('themeConfig') or {},
               'customThemes': themes}
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=1)
    files = sorted(os.listdir(BACKUP_DIR))
    for old in files[:-MAX_BACKUPS]:
        try:
            os.remove(os.path.join(BACKUP_DIR, old))
        except Exception:
            pass
    return path


def apply_theme_slot(kind, value):
    """只改 themeConfig 里的一项，其余原样回写。"""
    settings = api('GET', '/api/settings')
    tc = settings.setdefault('themeConfig', {}) or {}
    settings['themeConfig'] = tc
    tc['darkTheme' if kind == 'dark' else 'lightTheme'] = value
    api('PUT', '/api/settings', settings)
    return tc


def do_save(body):
    display = (body.get('displayName') or '').strip() or 'My Theme'
    kind = body.get('type') if body.get('type') in ('dark', 'light') else 'dark'
    base30 = body.get('base30') or {}
    base16 = body.get('base16') or {}
    if not base30 or not base16:
        raise RuntimeError('色板不完整，没法保存')

    themes = api('GET', '/api/custom-themes')
    by_name = {t.get('name'): t for t in themes}
    target = None
    if body.get('action') == 'update' and body.get('id'):
        target = next((t for t in themes if t.get('id') == body['id']), None)
    name = body.get('name') or slugify(display)
    if not target and name in by_name:
        target = by_name[name]      # 同名 → 覆盖更新，避免堆一堆重复主题

    backup = backup_now('save:' + display)

    payload = {'name': name, 'displayName': display, 'type': kind,
               'base30': base30, 'base16': base16}
    if body.get('basedOn'):
        payload['basedOn'] = body['basedOn']

    if target:
        saved = api('PUT', '/api/custom-themes/' + target['id'], payload)
        saved = saved if isinstance(saved, dict) and saved.get('id') else dict(target, **payload)
    else:
        saved = api('POST', '/api/custom-themes', payload)

    applied = None
    if body.get('apply') in ('dark', 'light'):
        apply_theme_slot(body['apply'], 'custom:' + saved.get('name', name))
        applied = body['apply']

    return {'ok': True, 'id': saved.get('id'), 'name': saved.get('name', name),
            'displayName': saved.get('displayName', display), 'basedOn': saved.get('basedOn'),
            'applied': applied, 'backup': backup}


def do_delete(body):
    tid = body.get('id')
    if not tid:
        raise RuntimeError('缺少主题 id')
    backup_now('delete')
    settings = api('GET', '/api/settings')
    tc = settings.get('themeConfig') or {}
    name = body.get('name') or ''
    changed = False
    for slot in ('darkTheme', 'lightTheme'):
        if name and tc.get(slot) == 'custom:' + name:
            tc[slot] = None
            changed = True
    if changed:
        settings['themeConfig'] = tc
        api('PUT', '/api/settings', settings)
    api('DELETE', '/api/custom-themes/' + tid)
    return {'ok': True}


def list_backups():
    out = []
    if not os.path.isdir(BACKUP_DIR):
        return out
    for fn in sorted(os.listdir(BACKUP_DIR), reverse=True):
        if not fn.endswith('.json'):
            continue
        p = os.path.join(BACKUP_DIR, fn)
        try:
            with open(p, 'r', encoding='utf-8') as f:
                d = json.load(f)
        except Exception:
            continue
        tc = d.get('themeConfig') or {}
        detail = '深色：%s · 浅色：%s · 自定义主题 %d 套' % (
            (tc.get('darkTheme') or '默认').replace('custom:', ''),
            (tc.get('lightTheme') or '默认').replace('custom:', ''),
            len(d.get('customThemes') or []))
        ts = d.get('time', fn[:15])
        try:
            nice = time.strftime('%m-%d %H:%M:%S', time.strptime(str(ts)[:15], '%Y%m%d_%H%M%S'))
        except Exception:
            nice = ts
        out.append({'file': fn, 'time': nice, 'detail': detail})
    return out


def do_restore(body):
    fn = os.path.basename(body.get('file') or '')
    path = os.path.join(BACKUP_DIR, fn)
    if not os.path.isfile(path):
        raise RuntimeError('找不到备份文件')
    with open(path, 'r', encoding='utf-8') as f:
        snap = json.load(f)
    backup_now('restore-before')

    current = api('GET', '/api/custom-themes')
    by_name = {t.get('name'): t for t in current}
    for t in snap.get('customThemes') or []:
        name = t.get('name')
        if not name:
            continue
        payload = {'name': name, 'displayName': t.get('displayName') or name, 'type': t.get('type') or 'dark',
                   'base30': t.get('base30') or {}, 'base16': t.get('base16') or {}}
        if t.get('basedOn'):
            payload['basedOn'] = t['basedOn']
        if name in by_name:
            api('PUT', '/api/custom-themes/' + by_name[name]['id'], payload)
        else:
            api('POST', '/api/custom-themes', payload)

    settings = api('GET', '/api/settings')
    tc = settings.get('themeConfig') or {}
    snap_tc = snap.get('themeConfig') or {}
    for slot in ('darkTheme', 'lightTheme'):
        tc[slot] = snap_tc.get(slot)
    settings['themeConfig'] = tc
    api('PUT', '/api/settings', settings)
    return {'ok': True, 'themeConfig': tc}


def state():
    builtin = load_builtin()
    try:
        themes = api('GET', '/api/themes')
        ids = [t['id'] for t in (themes.get('themes') or []) if t.get('id') in builtin]
    except Exception:
        ids = list(builtin)
    ordered = {k: builtin[k] for k in ids}
    settings = api('GET', '/api/settings')
    tc = settings.get('themeConfig') or {}
    return {'apiBase': BASE or discover_base(), 'presets': ordered,
            'customThemes': api('GET', '/api/custom-themes'),
            'active': {'dark': tc.get('darkTheme'), 'light': tc.get('lightTheme')}}


STATIC = {'/': 'studio_ui.html', '/studio_ui.html': 'studio_ui.html',
          '/studio.js': 'studio.js', '/palette-engine.js': 'palette-engine.js',
          '/vscode-exporter.js': 'vscode-exporter.js',
          '/curated-presets.js': 'curated-presets.js', '/painting-presets.js': 'painting-presets.js'}


def _vscode_mod():
    import sync_to_vscode
    return sync_to_vscode


def do_vscode_install(body):
    mod = _vscode_mod()
    display = (body.get('displayName') or '').strip() or 'My Theme'
    kind = body.get('type') if body.get('type') in ('dark', 'light') else 'dark'
    base30 = body.get('base30') or {}
    base16 = body.get('base16') or {}
    extra = None
    if base30 and base16:
        extra = {
            'name': body.get('name') or slugify(display),
            'displayName': display,
            'type': kind,
            'base30': base30,
            'base16': base16,
        }
    apply_label = None
    if body.get('apply') and extra:
        raw = extra['displayName']
        apply_label = raw if raw.startswith('Alma') else ('Alma · ' + raw)
    return mod.sync_to_vscode(
        extra_theme=extra,
        apply_label=apply_label,
        include_modern=bool(body.get('includeModern')),
    )


class Handler(BaseHTTPRequestHandler):
    server_version = 'AlmaThemeStudio/1.0'

    def log_message(self, fmt, *args):
        pass

    def _send(self, code, body, ctype='application/json; charset=utf-8'):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode('utf-8')
        elif isinstance(body, str):
            body = body.encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        path = self.path.split('?')[0]
        try:
            if path in STATIC:
                fp = os.path.join(HERE, STATIC[path])
                with open(fp, 'rb') as f:
                    data = f.read()
                ctype = 'application/javascript; charset=utf-8' if fp.endswith('.js') else 'text/html; charset=utf-8'
                return self._send(200, data, ctype)
            if path == '/api/state':
                return self._send(200, state())
            if path == '/api/backups':
                return self._send(200, {'backups': list_backups()})
            if path == '/api/vscode/status':
                return self._send(200, _vscode_mod().detect_vscode())
            if path == '/api/health':
                return self._send(200, {'ok': True, 'api': BASE or discover_base()})
            return self._send(404, {'error': 'NotFound'})
        except Exception as e:
            return self._send(500, {'error': str(e)})

    def do_POST(self):
        path = self.path.split('?')[0]
        try:
            length = int(self.headers.get('Content-Length') or 0)
            raw = self.rfile.read(length) if length else b'{}'
            body = json.loads(raw.decode('utf-8') or '{}')
        except Exception:
            return self._send(400, {'error': '请求体不是合法 JSON'})
        try:
            if path == '/api/save':
                return self._send(200, do_save(body))
            if path == '/api/delete':
                return self._send(200, do_delete(body))
            if path == '/api/restore':
                return self._send(200, do_restore(body))
            if path == '/api/vscode/install':
                return self._send(200, do_vscode_install(body))
            return self._send(404, {'error': 'NotFound'})
        except Exception as e:
            return self._send(500, {'error': str(e)})


def main():
    global BASE
    BASE = discover_base()
    if not os.path.isfile(BUILTIN_FILE):
        print('缺少 builtin_themes.json，请和脚本放同一目录')
        input('按回车退出')
        return
    port = DEFAULT_PORT
    httpd = None
    for p in range(port, port + 12):
        try:
            httpd = ThreadingHTTPServer(('127.0.0.1', p), Handler)
            port = p
            break
        except OSError:
            continue
    if httpd is None:
        print('端口都被占了，关掉点东西再试')
        input('按回车退出')
        return
    url = 'http://127.0.0.1:%d/' % port
    print('Alma 主题助手已启动')
    print('  Alma API : %s' % BASE)
    print('  界面地址 : %s' % url)
    print('  备份目录 : %s' % BACKUP_DIR)
    print('关闭这个窗口即退出。')
    try:
        webbrowser.open(url)
    except Exception:
        pass
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\n已退出')


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""把 studio_ui.html + 各 js + 色板 合并成单文件 Alma主题助手.html（改完任何一部分都要跑这个）。"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)

def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

ui = rd('studio_ui.html')
paint = rd('painting-presets.js')
cur = rd('curated-presets.js')
engine = rd('palette-engine.js')
vsc = rd('vscode-exporter.js')
studio = rd('studio.js').rstrip()
presets = rd('builtin_themes.json').strip()
over = rd('standalone-overrides.js').strip()

assert studio.endswith('boot();'), 'studio.js 结尾应保留 boot();'
studio = studio[:-len('boot();')].rstrip()

tag = ('<script src="painting-presets.js"></script>\n'
       '<script src="curated-presets.js"></script>\n'
       '<script src="palette-engine.js"></script>\n'
       '<script src="vscode-exporter.js"></script>\n'
       '<script src="studio.js"></script>')
assert tag in ui, 'studio_ui.html 里的 script 引用被改过了'

inline = ('<script>window.__PRESETS__ = ' + presets + ';</script>\n'
          '<script>\n' + paint + '\n</script>\n'
          '<script>\n' + cur + '\n</script>\n'
          '<script>\n' + engine + '\n</script>\n'
          '<script>\n' + vsc + '\n</script>\n'
          '<script>\n' + studio + '\n</script>\n'
          '<script>\n' + over + '\n</script>\n'
          '<script>boot();</script>')

out = ui.replace(tag, inline, 1)
with open('Alma主题助手.html', 'w', encoding='utf-8', newline='') as f:
    f.write(out)
print('built Alma主题助手.html  %.0f KB' % (os.path.getsize('Alma主题助手.html') / 1024))

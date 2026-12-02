# -*- coding: utf-8 -*-
"""把真实设计师做的主题色板（官方仓库 hex）移植成 Alma base30/base16。"""
import json, math

def _rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def _hex(r, g, b):
    return '#%02x%02x%02x' % (max(0, min(255, round(r))), max(0, min(255, round(g))), max(0, min(255, round(b))))
def _s2l(v):
    v /= 255
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
def _l2s(v):
    v = 12.92 * v if v <= .0031308 else 1.055 * (v ** (1 / 2.4)) - .055
    return v * 255
def to_oklab(h):
    r, g, b = [_s2l(v) for v in _rgb(h)]
    l = (0.4122214708*r + 0.5363325363*g + 0.0514459929*b) ** (1/3)
    m = (0.2119034982*r + 0.6806995451*g + 0.1073969566*b) ** (1/3)
    s = (0.0883024619*r + 0.2817188376*g + 0.6299787005*b) ** (1/3)
    return (0.2104542553*l + 0.7936177850*m - 0.0040720468*s,
            1.9779984951*l - 2.4285922050*m + 0.4505937099*s,
            0.0259040371*l + 0.7827717662*m - 0.8086757660*s)
def from_oklab(L, a, b):
    l_ = L + 0.3963377774*a + 0.2158037573*b
    m_ = L - 0.1055613458*a - 0.0638541728*b
    s_ = L - 0.0894841775*a - 1.2914855480*b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    R = 4.0767416621*l - 3.3077115913*m + 0.2309699292*s
    G = -1.2684380046*l + 2.6097574011*m - 0.3413193965*s
    B = -0.0041960863*l - 0.7034186147*m + 1.7076147010*s
    return _hex(_l2s(max(0, min(1, R))), _l2s(max(0, min(1, G))), _l2s(max(0, min(1, B))))
def mix(a, b, t):
    A, B = to_oklab(a), to_oklab(b)
    return from_oklab(A[0]*(1-t)+B[0]*t, A[1]*(1-t)+B[1]*t, A[2]*(1-t)+B[2]*t)
def lum(h):
    r, g, b = [_s2l(v) for v in _rgb(h)]
    return .2126*r + .7152*g + .0722*b
def contrast(a, b):
    l1, l2 = lum(a), lum(b)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + .05) / (lo + .05)

T = [
 dict(id='kanagawa', name='Kanagawa', vibe='水墨靛青 · 浮世绘配色', type='dark',
      bg='#1F1F28', card='#16161D', deep='#111117', surface='#2A2A37', surface2='#363646',
      fg='#DCD7BA', fgdim='#C8C093', muted='#727169', border='#54546D',
      a=dict(blue='#7E9CD8', cyan='#7FB4CA', teal='#7AA89F', green='#76946A', red='#C34043',
             yellow='#DCA561', orange='#FF9E3B', purple='#957FB8', pink='#D27E99')),
 dict(id='rosepine', name='Rosé Pine', vibe='雾紫松针 · Rosie 的招牌', type='dark',
      bg='#191724', card='#1f1d2e', deep='#16141f', surface='#26233a', surface2='#403d52',
      fg='#e0def4', fgdim='#d7d4ec', muted='#6e6a86', border='#524f67',
      a=dict(blue='#9ccfd8', cyan='#9ccfd8', teal='#31748f', green='#95b1ac', red='#eb6f92',
             yellow='#f6c177', orange='#ebbcba', purple='#c4a7e7', pink='#ebbcba')),
 dict(id='catppuccin', name='Catppuccin', vibe='奶咖紫 · 全网最受欢迎的配色', type='dark',
      bg='#1e1e2e', card='#181825', deep='#11111b', surface='#313244', surface2='#45475a',
      fg='#cdd6f4', fgdim='#bac2de', muted='#7f849c', border='#585b70',
      a=dict(blue='#89b4fa', cyan='#89dceb', teal='#94e2d5', green='#a6e3a1', red='#f38ba8',
             yellow='#f9e2af', orange='#fab387', purple='#cba6f7', pink='#f5c2e7')),
 dict(id='tokyonight', name='Tokyo Night', vibe='深夜霓虹 · 蓝紫底', type='dark',
      bg='#24283b', card='#1f2335', deep='#1b1e2d', surface='#292e42', surface2='#3b4261',
      fg='#c0caf5', fgdim='#a9b1d6', muted='#565f89', border='#414868',
      a=dict(blue='#7aa2f7', cyan='#7dcfff', teal='#1abc9c', green='#9ece6a', red='#f7768e',
             yellow='#e0af68', orange='#ff9e64', purple='#bb9af7', pink='#f7768e')),
 dict(id='gruvbox', name='Gruvbox', vibe='复古暖褐 · 老派程序员最爱', type='dark',
      bg='#282828', card='#32302f', deep='#1d2021', surface='#3c3836', surface2='#504945',
      fg='#ebdbb2', fgdim='#d5c4a1', muted='#a89984', border='#665c54',
      a=dict(blue='#83a598', cyan='#8ec07c', teal='#8ec07c', green='#b8bb26', red='#fb4934',
             yellow='#fabd2f', orange='#fe8019', purple='#d3869b', pink='#d3869b')),
 dict(id='everforest', name='Everforest', vibe='苔绿暖褐 · 护眼', type='dark',
      bg='#2d353b', card='#272e33', deep='#1e2326', surface='#343f44', surface2='#3d484d',
      fg='#d3c6aa', fgdim='#c9bc9c', muted='#859289', border='#4f585e',
      a=dict(blue='#7fbbb3', cyan='#83c092', teal='#83c092', green='#a7c080', red='#e67e80',
             yellow='#dbbc7f', orange='#e69875', purple='#d699b6', pink='#d699b6')),
 dict(id='nord', name='Nord', vibe='极地冷灰 · 北欧感', type='dark',
      bg='#2e3440', card='#333a45', deep='#272c36', surface='#3b4252', surface2='#434c5e',
      fg='#d8dee9', fgdim='#e5e9f0', muted='#8494ac', border='#4c566a',
      a=dict(blue='#81a1c1', cyan='#88c0d0', teal='#8fbcbb', green='#a3be8c', red='#bf616a',
             yellow='#ebcb8b', orange='#d08770', purple='#b48ead', pink='#b48ead')),
 dict(id='onedark', name='One Dark', vibe='经典平衡 · Atom 同款', type='dark',
      bg='#282c34', card='#21252b', deep='#1b1f24', surface='#2c313a', surface2='#3e4451',
      fg='#abb2bf', fgdim='#c8ccd4', muted='#5c6370', border='#3e4451',
      a=dict(blue='#61afef', cyan='#56b6c2', teal='#56b6c2', green='#98c379', red='#e06c75',
             yellow='#e5c07b', orange='#d19a66', purple='#c678dd', pink='#e06c75')),
 dict(id='latte', name='Catppuccin Latte', vibe='浅色 · 柔和不刺眼', type='light',
      bg='#eff1f5', card='#e6e9ef', deep='#dce0e8', surface='#e6e9ef', surface2='#ccd0da',
      fg='#4c4f69', fgdim='#5c5f77', muted='#8c8fa1', border='#bcc0cc',
      a=dict(blue='#1e66f5', cyan='#179299', teal='#179299', green='#40a02b', red='#d20f39',
             yellow='#df8e1d', orange='#fe640b', purple='#8839ef', pink='#ea76cb')),
 dict(id='dawn', name='Rosé Pine Dawn', vibe='浅色 · 晨雾米', type='light',
      bg='#faf4ed', card='#fffaf3', deep='#f2e9e1', surface='#f4ede8', surface2='#dfdad9',
      fg='#464261', fgdim='#575279', muted='#797593', border='#cecacd',
      a=dict(blue='#56949f', cyan='#56949f', teal='#286983', green='#6d8f89', red='#b4637a',
             yellow='#ea9d34', orange='#d7827e', purple='#907aa9', pink='#d7827e')),
 dict(id='github-light', name='GitHub Light', vibe='浅色 · 最中性', type='light',
      bg='#ffffff', card='#f6f8fa', deep='#eaeef2', surface='#f6f8fa', surface2='#eaeef2',
      fg='#1f2328', fgdim='#424a53', muted='#656d76', border='#d0d7de',
      a=dict(blue='#0969da', cyan='#1b7c83', teal='#1b7c83', green='#1a7f37', red='#cf222e',
             yellow='#9a6700', orange='#bc4c00', purple='#8250df', pink='#bf3989')),
]

def build(t):
    dark = t['type'] == 'dark'
    b = {}
    b['one_bg'] = t['bg']; b['black2'] = t['card']
    b['black'] = t['deep'] if dark else t['bg']
    b['darker_black'] = mix(t['deep'], '#000000', .30) if dark else t['deep']
    b['one_bg2'] = t['surface']; b['one_bg3'] = t['surface2']
    b['lightbg'] = mix(t['surface'], t['surface2'], .5)
    b['statusline_bg'] = t['deep']
    b['line'] = mix(t['surface2'], t['border'], .55)
    b['grey'] = t['border']
    b['grey_fg'] = mix(t['border'], t['muted'], .55)
    b['grey_fg2'] = t['muted']
    b['light_grey'] = mix(t['muted'], t['fgdim'], .55)
    b['white'] = t['fg']
    a = t['a']
    b['blue'] = a['blue']; b['nord_blue'] = mix(a['blue'], t['fg'], .30)
    b['green'] = a['green']; b['vibrant_green'] = mix(a['green'], '#ffffff', .12) if dark else a['green']
    b['red'] = a['red']; b['pink'] = a['pink']; b['baby_pink'] = mix(a['pink'], t['fg'], .32)
    b['yellow'] = a['yellow']; b['sun'] = mix(a['yellow'], '#ffffff', .18 if dark else .05)
    b['purple'] = a['purple']; b['dark_purple'] = mix(a['purple'], t['bg'], .28)
    b['teal'] = a['teal']; b['cyan'] = a['cyan']; b['orange'] = a['orange']
    b['pmenu_bg'] = t['surface2']; b['folder_bg'] = a['blue']

    # 正文对比度兜底（只动文字）
    step = 0
    while contrast(b['white'], b['one_bg']) < 4.6 and step < 20:
        b['white'] = mix(b['white'], '#ffffff' if dark else '#000000', .06)
        step += 1

    b16 = dict(base00=t['bg'], base01=t['surface'], base02=t['surface2'], base03=b['muted'] if 'muted' in b else t['muted'],
               base04=b['grey_fg'], base05=b['white'], base06=t['fgdim'],
               base07=mix(t['fgdim'], '#ffffff' if dark else '#000000', .25),
               base08=a['red'], base09=a['orange'], base0A=a['yellow'], base0B=a['green'],
               base0C=a['cyan'], base0D=a['blue'], base0E=a['purple'], base0F=b['dark_purple'])
    return {'name': t['name'], 'vibe': t['vibe'], 'type': t['type'], 'base30': b, 'base16': b16}

out = {t['id']: build(t) for t in T}
with open('curated-presets.js', 'w', encoding='utf-8') as f:
    f.write('window.__CURATED_REAL__ = ')
    json.dump(out, f, ensure_ascii=False, indent=1)
    f.write(';\n')

for t in T:
    p = out[t['id']]
    b = p['base30']
    print('%-12s %s bg=%s card=%s fg=%s acc=%s  c=%.1f' % (t['name'], t['type'], b['one_bg'], b['black2'], b['white'], b['blue'], contrast(b['white'], b['one_bg'])))
print('written curated-presets.js')

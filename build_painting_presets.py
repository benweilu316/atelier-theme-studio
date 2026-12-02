# -*- coding: utf-8 -*-
"""把名画的取色结果映射成 Alma base30/base16（底色/卡片/文字来自画面主色，点缀来自画面彩色）。"""
import json

def _rgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def _hex(r, g, b):
    f = lambda v: max(0, min(255, round(v)))
    return '#%02x%02x%02x' % (f(r), f(g), f(b))
def _s2l(v):
    v /= 255; return v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
def _l2s(v):
    v = 12.92*v if v <= .0031308 else 1.055*v**(1/2.4) - .055; return v*255
def to_lab(h):
    r, g, b = [_s2l(v) for v in _rgb(h)]
    l = (0.4122214708*r + 0.5363325363*g + 0.0514459929*b)**(1/3)
    m = (0.2119034982*r + 0.6806995451*g + 0.1073969566*b)**(1/3)
    s = (0.0883024619*r + 0.2817188376*g + 0.6299787005*b)**(1/3)
    return (0.2104542553*l + 0.7936177850*m - 0.0040720468*s,
            1.9779984951*l - 2.4285922050*m + 0.4505937099*s,
            0.0259040371*l + 0.7827717662*m - 0.8086757660*s)
def from_lab(L, a, b):
    l_, m_, s_ = L + .3963377774*a + .2158037573*b, L - .1055613458*a - .0638541728*b, L - .0894841775*a - 1.2914855480*b
    l, m, s = l_**3, m_**3, s_**3
    R = 4.0767416621*l - 3.3077115913*m + 0.2309699292*s
    G = -1.2684380046*l + 2.6097574011*m - 0.3413193965*s
    B = -0.0041960863*l - 0.7034186147*m + 1.7076147010*s
    cl = lambda v: _l2s(max(0, min(1, v)))
    return _hex(cl(R), cl(G), cl(B))
def mix(a, b, t):
    A, B = to_lab(a), to_lab(b)
    return from_lab(A[0]*(1-t)+B[0]*t, A[1]*(1-t)+B[1]*t, A[2]*(1-t)+B[2]*t)
def lum(h):
    r, g, b = [_s2l(v) for v in _rgb(h)]
    return .2126*r + .7152*g + .0722*b
def contrast(a, b):
    l1, l2 = lum(a), lum(b); hi, lo = max(l1, l2), min(l1, l2)
    return (hi+.05)/(lo+.05)

P = [
 dict(id='starry', name='星夜 · 梵高', vibe='深靛夜空 + 月亮黄', year='1889', type='dark',
      bg='#151b2e', card='#1b2338', deep='#101524', surface='#222c45', surface2='#2c3a58',
      fg='#e4e6d8', fgdim='#c9cfd8', muted='#7e8aa5', border='#2f3d5c',
      a=dict(blue='#7d9bd1', cyan='#87a9c4', teal='#6f9a9a', green='#9fae86', red='#c47b6b',
             yellow='#d8d07a', orange='#c9976a', purple='#9a8fc4', pink='#c79ab0')),
 dict(id='pearl', name='戴珍珠耳环的少女 · 维米尔', vibe='暖褐 + 群青头巾', year='1665', type='dark',
      bg='#221a10', card='#2a2217', deep='#191208', surface='#332a1e', surface2='#3f3527',
      fg='#ecd8b8', fgdim='#d9c39f', muted='#9c8768', border='#4a3d2b',
      a=dict(blue='#3f6d9c', cyan='#6f8fa3', teal='#5f7f72', green='#7d8a63', red='#a8553f',
             yellow='#cfa96f', orange='#c08a4e', purple='#7f6f95', pink='#c0928f')),
 dict(id='wave', name='神奈川冲浪里 · 北斋', vibe='绘草纸米黄 + 普鲁士蓝', year='1831', type='light',
      bg='#f6efd8', card='#fffaf0', deep='#e8dfc4', surface='#f0e8d2', surface2='#e2d9bf',
      fg='#1f2a33', fgdim='#3a4753', muted='#7c7f6e', border='#cfc6ab',
      a=dict(blue='#1f3c5c', cyan='#3a6b86', teal='#4a7a76', green='#7d8f6a', red='#a4453a',
             yellow='#9a7b3f', orange='#b57a4a', purple='#6a5c7a', pink='#b07a7a')),
 dict(id='kiss', name='吻 · 克利姆特', vibe='金箔 + 墨绿', year='1908', type='dark',
      bg='#1c1810', card='#231e14', deep='#131009', surface='#2a2417', surface2='#332b1a',
      fg='#f0dfb4', fgdim='#dcc79a', muted='#9d8a63', border='#42361f',
      a=dict(blue='#5f7a94', cyan='#7d9aa5', teal='#6f8f77', green='#7c9457', red='#b8543f',
             yellow='#e6b039', orange='#d08a3f', purple='#7d6a8e', pink='#c98f77')),
 dict(id='sunrise', name='日出·印象 · 莫奈', vibe='雾灰绿 + 一轮橙', year='1872', type='light',
      bg='#f2f0e6', card='#faf8f0', deep='#e5e3d6', surface='#eceadf', surface2='#dedcd0',
      fg='#2c3230', fgdim='#465049', muted='#6f7a72', border='#c9c9bd',
      a=dict(blue='#5b7d94', cyan='#6f8f8f', teal='#5f8578', green='#6d8563', red='#a3563f',
             yellow='#b99a5f', orange='#c07a4f', purple='#7a6f8a', pink='#b98a86')),
 dict(id='lilies', name='睡莲 · 莫奈', vibe='蓝绿水面 + 淡粉花', year='1906', type='dark',
      bg='#1a2531', card='#202c3a', deep='#131c26', surface='#26333f', surface2='#2f3f4c',
      fg='#dbe6e6', fgdim='#c0cfd1', muted='#7f9298', border='#33454f',
      a=dict(blue='#6f9dbd', cyan='#7fb0b4', teal='#5f917f', green='#7fa07f', red='#c07a72',
             yellow='#c9ab74', orange='#c08f66', purple='#8f8fc0', pink='#d0a0b4')),
 dict(id='temeraire', name='战舰特梅雷尔号 · 透纳', vibe='暮色琥珀 + 灰蓝', year='1839', type='dark',
      bg='#241d14', card='#2b241a', deep='#1a140d', surface='#322a1f', surface2='#3d3427',
      fg='#ecdfc8', fgdim='#d6c6ab', muted='#9a8b73', border='#4a3f2f',
      a=dict(blue='#6b7d8c', cyan='#7f939a', teal='#6d8a80', green='#87956a', red='#a5624a',
             yellow='#c9ae72', orange='#bd8f56', purple='#80708a', pink='#bd8f8a')),
]


P_LAND = [
 dict(id='qianli', name='千里江山 · 王希孟', vibe='绢本赭黄 + 石青石绿', year='1113', type='light',
      bg='#efe6cc', card='#f7f0dc', deep='#e2d7b8', surface='#e9e0c4', surface2='#d9cfae',
      fg='#2f2b1f', fgdim='#4a4433', muted='#7d7459', border='#c9bd9c',
      a=dict(blue='#3a6478', cyan='#4f7d88', teal='#4a7060', green='#4f7047', red='#a8452f',
             yellow='#8b6b3a', orange='#a8793f', purple='#6b5f7a', pink='#a8746a')),
 dict(id='fuchun', name='富春山居 · 黄公望', vibe='水墨纸本 · 极淡', year='1350', type='light',
      bg='#efe9d2', card='#f8f3e2', deep='#e4dcc0', surface='#eae3c9', surface2='#ddd4b6',
      fg='#33301f', fgdim='#4d4835', muted='#7f7861', border='#cabfa1',
      a=dict(blue='#5a6b72', cyan='#6a7f80', teal='#5d7060', green='#5d6b4a', red='#9c5b45',
             yellow='#8a7748', orange='#9c7a4a', purple='#6d6474', pink='#9c7768')),
 dict(id='plum', name='梅园 · 广重', vibe='米纸 + 朱红 + 靛', year='1857', type='light',
      bg='#f0e8d8', card='#faf4e8', deep='#e3d9c4', surface='#eae1cf', surface2='#dcd2bd',
      fg='#2b3336', fgdim='#454e50', muted='#71796f', border='#c9bfa9',
      a=dict(blue='#3f5c66', cyan='#4d7078', teal='#4f6b5f', green='#5b6f5a', red='#a8452f',
             yellow='#b08a4a', orange='#b0743f', purple='#6a5f72', pink='#b0716a')),
 dict(id='wanderer', name='雾海旅人 · 弗里德里希', vibe='雾灰蓝 + 岩黑', year='1818', type='light',
      bg='#e8ebf0', card='#f4f6f9', deep='#dbe0e8', surface='#e2e6ec', surface2='#d2d8e1',
      fg='#1b1c22', fgdim='#34363f', muted='#6e7480', border='#c3c9d3',
      a=dict(blue='#4f6480', cyan='#5d7a8c', teal='#4f6b6b', green='#5c6f5a', red='#8d4a4a',
             yellow='#8a7a52', orange='#94704f', purple='#6b6478', pink='#8f6f75')),
 dict(id='bierstadt', name='落基山 · 比尔斯塔特', vibe='深褐 + 夕照金', year='1863', type='dark',
      bg='#1a1512', card='#221b17', deep='#120e0c', surface='#2a221c', surface2='#362c24',
      fg='#ecdcc4', fgdim='#d6c3a8', muted='#9c8a75', border='#3f342b',
      a=dict(blue='#6f8fa3', cyan='#7d9aa8', teal='#5f8478', green='#5f7a5a', red='#a85c46',
             yellow='#d8b070', orange='#c08a5a', purple='#8a7a90', pink='#b88a7a')),
 dict(id='haywain', name='干草车 · 康斯特布尔', vibe='英格兰夏云 · 深绿', year='1821', type='dark',
      bg='#1b211a', card='#232a21', deep='#131813', surface='#2b332a', surface2='#374034',
      fg='#e6e0cc', fgdim='#cfc9b4', muted='#8c9078', border='#3f4838',
      a=dict(blue='#7f97a6', cyan='#8aa3ab', teal='#6a8a80', green='#7d9459', red='#9c5a45',
             yellow='#c0a469', orange='#b88a52', purple='#7f7a86', pink='#b08a7c')),
]

def build(t):
    dark = t['type'] == 'dark'
    b = {}
    b['one_bg'] = t['bg']; b['black2'] = t['card']
    b['black'] = t['deep'] if dark else t['bg']
    b['darker_black'] = mix(t['deep'], '#000000', .32) if dark else t['deep']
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
    step = 0
    while contrast(b['white'], b['one_bg']) < 4.6 and step < 24:
        b['white'] = mix(b['white'], '#ffffff' if dark else '#000000', .05); step += 1
    b16 = dict(base00=t['bg'], base01=t['surface'], base02=t['surface2'], base03=t['muted'],
               base04=b['grey_fg'], base05=b['white'], base06=t['fgdim'],
               base07=mix(t['fgdim'], '#ffffff' if dark else '#000000', .22),
               base08=a['red'], base09=a['orange'], base0A=a['yellow'], base0B=a['green'],
               base0C=a['cyan'], base0D=a['blue'], base0E=a['purple'], base0F=b['dark_purple'])
    return {'name': t['name'], 'vibe': '%s · %s' % (t['year'], t['vibe']), 'type': t['type'],
            'base30': b, 'base16': b16, 'art': t['id']}

ALL = P_LAND + P
out = {t['id']: build(t) for t in ALL}
with open('painting-presets.js', 'w', encoding='utf-8') as f:
    f.write('window.__PAINTING_REAL__ = ')
    json.dump(out, f, ensure_ascii=False, indent=1)
    f.write(';\n')
for t in ALL:
    b = out[t['id']]['base30']
    print('%-8s %s bg=%s fg=%s acc=%s c=%.1f' % (t['id'], t['type'], b['one_bg'], b['white'], b['blue'], contrast(b['white'], b['one_bg'])))

# Atelier Theme Studio · v2.0

> **Alma 28 套非纯色高定主题插件（液态玻璃 × 剑履山河 × 东方雅境） + VS Code / Alma 双端 OKLCH 调色工坊**  
> 一键部署 28 套经过 Alma `75%` 纱幕物理反补偿的高清画境主题，自带离线可拖拽 **Liquid Glass 实时折射试戴工坊**，同时完整保留原有 OKLCH 调色引擎与 VS Code `.vsix` 一键同步能力。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Alma Plugin](https://img.shields.io/badge/Alma%20Plugin-28%20Curated%20Themes-6ee0ff)](#-%E8%A7%86%E8%A7%89%E9%A2%84%E8%A7%88gallery)
[![Contrast](https://img.shields.io/badge/WCAG%20AAA-15.8%3A1%20--%2019.1%3A1-52f0b5)](#-%E5%B7%A5%E7%A8%8B%E4%BA%AE%E7%82%B9engineering-highlights)
[![VS Code + Alma](https://img.shields.io/badge/Targets-Alma%20%7C%20VS%20Code-blueviolet)](#oklch-%E8%B0%83%E8%89%B2%E5%B7%A5%E5%9D%8A%E4%B8%8E-vs-code-%E5%8F%8C%E7%AB%AF%E5%90%8C%E6%AD%A5)

---

## ✨ v2.0 重磅新增：Alma 非纯色高定主题包（28 套一键部署）

## ✨ 视觉预览（Gallery）

### 💎 卷一 · 液态玻璃 & 水晶果冻（Liquid Glass & Crystal Jelly · 6 套）
结合原生 GPU `BackdropBlur` 毛玻璃 + `#RRGGBBAA` 8 位半透明玻璃浮层 + `chrome: "longhorn"` 立体水晶控件 + 棱镜色散光学流光背景。

![Liquid Glass & Crystal Jelly](docs/preview_liquid_glass.jpg)

### ⚔️ 卷二 · 剑履山河 & 满幅史诗画卷（100% Full-Bleed Epic · 8 套）
100% 满屏作画、零纯色空洞：灵感源自国漫《牧神记》剑履山河水墨特效、《雾山五行》狂草泼墨、北宋巨幅山水与满幅厚涂刮刀油画。

![Jianlv Shanhe & Full-Bleed Epic](docs/preview_jianlv_epic.jpg)

### 🏔️ 卷三 & 卷四 · 写意水墨 / 手工花草纸 / 宋韵瓷器 / 敦煌 / 非遗螺钿 / 厚涂油画（14 套）

| 浅色雅韵（7 套） | 深色沉浸（7 套） |
| :---: | :---: |
| ![Oriental Light](docs/preview_guofeng_light.jpg) | ![Oriental Dark](docs/preview_guofeng_dark.jpg) |

---

## 🚀 一键部署（One-Click Installation）

支持 **Windows / macOS / Linux**，零第三方依赖（仅需 Python 3.8+ 标准库），安装前会自动备份你现有的 Alma 配置，且**不会覆盖你当前正在用的主题**。

### 方式 A · 一行命令直接部署（无需手动配置，自动备份原设置）

**Windows PowerShell：**
```powershell
irm https://raw.githubusercontent.com/benweilu316/atelier-theme-studio/main/install.ps1 | iex
```

**macOS / Linux：**
```bash
curl -fsSL https://raw.githubusercontent.com/benweilu316/atelier-theme-studio/main/install.sh | bash
```

### 方式 B · 克隆后本地部署（推荐）

```bash
git clone https://github.com/benweilu316/atelier-theme-studio.git
cd atelier-theme-studio
python install.py --open-studio
```

> 可选参数：`python install.py --dry-run`（仅预览不改动）、`python install.py --no-custom`（仅装插件主题）、`python install.py --uninstall`（一键干净卸载）。

安装完成后，打开 `studio/index.html` 即可在浏览器里 **实时预览 75% 纱幕实屏效果、把玩底部 Liquid Glass 实时折射悬浮底栏、一键 0 秒热试戴到正在运行的 Alma 窗口**，并可自由切换「💎 Longhorn 立体水晶控件」与「🪟 极简无边框磨砂」。

---

## 🔬 工程亮点（Engineering Highlights）

1. **针对 Alma 底层 `75%` 纱幕公式的物理反补偿校准**
   - Alma 原生背景绘制采用 `屏幕实见 = 0.25 × 背景图 + 0.75 × 主题 background 色`。本仓库 28 张 1920×1080 画境图均经过逐像素纱幕模拟器校验，既保证穿透遮罩后笔触、剑气、棱镜色散清晰生动，又确保中央读写区最差 P05 对比度稳在 **10.1:1–18.9:1**（远超 WCAG AAA 7:1）。
2. **8 位 `#RRGGBBAA` 半透明玻璃浮层 + 物理隐形交界线**
   - 利用 Alma 原生 `tcColor` 对 8 位 Alpha Hex 的支持，为 6 套液态玻璃主题打造半透明奶玻璃/暗晶卡片与侧栏，彻底告别呆板纯色块；
   - 精准修复 Alma `base30.grey` 映射到 `--sidebar-border` 导致的侧栏刺眼白线问题，所有 28 套插件与自定义主题均采用无痕融边，三栏衔接自然顺滑。
3. **双守卫插件 (`alma-plugin/main.js`)**
   - 自动防止明暗极性切换时的插件主题残留串色；
   - 自动同步主聊天区与右侧集成终端字体字号（稳态 0 写入）。

---

## 🎨 完整 28 套主题目录（Theme Catalog）

### 💎 液态玻璃 & 水晶果冻（6 套）
| ID | 名称 | 明暗 | 画风标签 | 正文 / 实屏 P05 对比度 |
| :--- | :--- | :---: | :--- | :---: |
| `lg12_prism_frost` | **💎 棱镜液态玻璃 · 晨露色散** | ☀️ Light | Liquid Glass · 棱镜色散 | 16.52:1 / 13.94:1 |
| `lg12_peach_jelly` | **🍑 水晶蜜桃果冻 · 凝脂透光** | ☀️ Light | 水晶果冻 · 凝脂蜜桃 | 16.76:1 / 13.78:1 |
| `lg12_jade_waterdrop` | **🧊 冰种翡翠露 · 东方液态玉** | ☀️ Light | 东方液态玉 · 冰种翠露 | 16.43:1 / 14.24:1 |
| `lg12_obsidian_prism` | **🌌 黑曜棱镜 · 暗夜液态玻璃** | 🌙 Dark | 暗夜液态玻璃 · 棱镜极光 | 18.73:1 / 14.02:1 |
| `lg12_aurora_jelly` | **🫧 极光琉璃果冻 · 靛青流光** | 🌙 Dark | 暗夜水晶果冻 · 极光琉璃 | 18.32:1 / 13.95:1 |
| `lg12_amber_crystal` | **🥃 琥珀晶珀 · 鎏金液态琉璃** | 🌙 Dark | 暖金琉璃 · 琥珀液态晶 | 19.14:1 / 12.49:1 |

### ⚔️ 剑履山河 & 满幅史诗（8 套）
| ID | 名称 | 明暗 | 画风标签 | 正文 / 实屏 P05 对比度 |
| :--- | :--- | :---: | :--- | :---: |
| `gf10_jianlv_gold` | **⚔️ 剑履山河 · 鎏金破墨** | 🌙 Dark | 牧神记特效 · 鎏金水墨 | 18.31:1 / 10.09:1 |
| `gf10_jianlv_xuansha` | **⚔️ 剑履山河 · 素宣剑影** | ☀️ Light | 牧神记水墨 · 素宣剑气 | 16.27:1 / 11.43:1 |
| `gf10_kaihuang_blood` | **🩸 一剑开皇 · 玄墨朱砂** | 🌙 Dark | 暗黑国风 · 朱砂裂空 | 18.53:1 / 10.98:1 |
| `gf10_full_shanshui_ink` | **🏔️ 万里江山 · 满幅烟云水墨** | ☀️ Light | 满幅宋画 · 溪山行旅 | 16.38:1 / 10.25:1 |
| `gf10_full_qinglv_epic` | **🦚 满屏千里江山 · 泼彩金碧** | 🌙 Dark | 满幅泼彩 · 金碧青绿 | 17.75:1 / 12.05:1 |
| `gf10_full_wushan_scroll` | **🔥 雾山百妖 · 满幅狂草炽墨** | 🌙 Dark | 雾山五行 · 满幅狂草 | 18.77:1 / 12.27:1 |
| `gf10_full_oil_starry_river` | **🎨 满幅油画 · 沧海星河** | 🌙 Dark | 满幅油画 · 沧海星河 | 18.04:1 / 10.68:1 |
| `gf10_full_oil_clouds_sun` | **🎨 满幅油画 · 莫奈霞光云海** | ☀️ Light | 满幅油画 · 莫奈霞光 | 16.22:1 / 13.62:1 |

### 🏔️ 东方雅境 & 多维画风（14 套）
| ID | 名称 | 明暗 | 画风标签 | 正文 / 实屏 P05 对比度 |
| :--- | :--- | :---: | :--- | :---: |
| `gf9_ink_mist` | **🏔️ 烟雨江南 · 泼墨宣纸** | ☀️ Light | 水墨山水 · 生宣纤维 | 16.51:1 / 14.81:1 |
| `gf9_bamboo_scroll` | **🎋 徽州墨竹 · 素绢竹影** | ☀️ Light | 文人墨竹 · 素绢织纹 | 16.23:1 / 12.85:1 |
| `gf9_gold_xuan_paper` | **📜 撒金冷金笺 · 古法花草纸** | ☀️ Light | 纸质感 · 撒金冷金笺 | 16.52:1 / 15.67:1 |
| `gf9_midnight_ink` | **🌑 松烟夜墨 · 银毫孤峰** | 🌙 Dark | 暗夜水墨 · 银毫孤峰 | 18.16:1 / 15.37:1 |
| `gf9_ru_celadon` | **🏺 汝窑天青 · 雨过开片** | ☀️ Light | 天青釉光 · 冰裂开片 | 15.79:1 / 14.56:1 |
| `gf9_blue_porcelain` | **🫖 青花瓷韵 · 永宣缠枝** | ☀️ Light | 甜白瓷釉 · 青花缠枝 | 16.56:1 / 15.95:1 |
| `gf9_dunhuang_fresco` | **🏜️ 敦煌飞天 · 泥金岩彩** | ☀️ Light | 莫高岩彩 · 藻井飞天 | 16.46:1 / 16.46:1 |
| `gf9_green_landscape` | **⛰️ 千里江山 · 石青石绿** | 🌙 Dark | 青绿夜绢 · 泥金勾山 | 17.44:1 / 13.84:1 |
| `gf9_wushan_flame` | **🔥 雾山五行 · 泼墨炽焰** | 🌙 Dark | 雾山五行 · 泼墨炽焰 | 18.82:1 / 16.88:1 |
| `gf9_wushan_frost` | **🌊 雾山行水 · 沧溟墨浪** | 🌙 Dark | 雾山行水 · 沧溟墨浪 | 18.24:1 / 15.11:1 |
| `gf9_palace_guochao` | **🦚 宫阙螺钿 · 朱墙国潮** | 🌙 Dark | 黑漆螺钿 · 故宫绛阙 | 18.82:1 / 18.89:1 |
| `gf9_oil_lotus_mist` | **🎨 厚涂油画 · 晨雾荷塘** | ☀️ Light | 油画刮刀 · 晨雾荷塘 | 16.12:1 / 13.19:1 |
| `gf9_oil_night_pine` | **🎨 暗夜油画 · 星涌松崖** | 🌙 Dark | 暗夜油画 · 星涌松崖 | 17.89:1 / 16.36:1 |
| `gf9_oil_crimson_gold` | **🎨 典藏油画 · 暮色丹霞金箔** | 🌙 Dark | 典藏油画 · 丹霞金箔 | 18.44:1 / 16.86:1 |

---

## 🙏 Credits & 液态玻璃光学参考

本项目的液态玻璃光学参数（棱镜色散、Fresnel 边缘高光、奶玻璃透度）与交互式工坊底部悬浮液态玻璃底栏灵感源自以下优秀开源项目：

- [Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass) (Apache-2.0) — Liquid Glass Backdrop 光学体系与阻尼弹性交互
- [styropyr0/PrismalAGSL](https://github.com/styropyr0/PrismalAGSL) (MIT) — AGSL/SkSL 折射透镜、色散棱镜边与三档降级架构
- [wzhdgithub/LiquidGlassBar](https://github.com/wzhdgithub/LiquidGlassBar) (GPL-3.0) — 6 层渲染管线文档与顶层手势交互实践参考（注：本项目全部代码与视觉资产均为独立原创 Web/Alma 实现，未复制任何 GPL 代码，以 MIT 协议开源）

---

<!-- LEGACY_OKLCH_STUDIO_SECTION -->
## 🎨 OKLCH 调色工坊与 VS Code 双端同步（原有功能完整保留）

## 核心特性

- **双端实时预览**：内置 **Alma（对话 / 设置 / 代码）** 与 **VS Code（活动栏 / 侧栏 / 标签页 / 语法高亮 / 集成终端 / 状态栏）** 四视图实时渲染，且工具自身界面质感与字体色随当前主题同步变化。
- **零依赖单文件版**：直接浏览器双击打开 `Alma主题助手.html` 即可调色、预览、离线下载标准 VS Code `.vsix` 扩展包 / `.json` 主题文件 / `settings.json` 片段，并可直连本机 Alma API 一键保存应用。
- **16 套「清透名画」主题（深 8 + 浅 8）**：彻底摒弃偏黄发灰的“护眼滤镜”感，浅色采用极净瓷白/雪白画廊底，暗色采用洁净深邃底 + 莹润高亮白字（正文对比度 `16–18:1`，次级文字 `6.4–7.8:1`），将色彩聚焦在纯净名画颜料与结构层次上。
- **OKLCH 感知均匀引擎**：明度等步长、单色相中性阶、彩度按色相上限同比例配额、状态色与主色色相差 ≥ 15°、正文对比度自动兜底。
- **安全可逆**：写入 Alma 前自动快照备份（`~/.config/alma/theme-studio/backups/`）；同步至 VS Code 采用官方 `.vsix` 扩展机制，不破坏原有 `settings.json` 配置。

---

## 快速开始

### 1. 用于 VS Code

- **方式 A · 一键打包并安装全部主题（推荐）**  
  直接双击 `同步到VSCode.bat`，或运行：
  ```bash
  python sync_to_vscode.py
  ```
  脚本会自动合并 Alma 自定义主题与名画预设，生成 `outputs/alma-theme-studio-pack.vsix` 并调用官方 `code --install-extension --force` 注册到本机 VS Code。安装后在 VS Code 中按 `Ctrl+K Ctrl+T` 选择以 **`Alma ·`** 开头的主题即可。

- **方式 B · 直接安装现成 `.vsix`**  
  在 VS Code 扩展页右上角菜单选择 **「从 VSIX 安装…」**，选中 `outputs/alma-theme-studio-pack.vsix`，或在终端执行：
  ```bash
  code --install-extension outputs/alma-theme-studio-pack.vsix --force
  ```

- **方式 C · 在网页工具里按需导出单套主题**  
  打开 `Alma主题助手.html`，调好配色后点击底栏 **`VS Code`**，可离线直接下载单套/全量 `.vsix`、导出标准 `.vscode-color-theme.json`，或一键复制 `settings.json` 配色片段。

> **提示**：如果你的 VS Code `settings.json` 中写过全局 `workbench.colorCustomizations`（例如锁定了 `sideBar.background` 或 `terminal.background`），切换到浅色主题时这些全局覆盖会优先于扩展主题色；可按需将它们收进对应深色主题的作用域（如 `"[One Dark Pro]"`）。

### 2. 用于 Alma

- **单文件即开即用**：直接双击 `Alma主题助手.html`（直连 `http://127.0.0.1:23001` Alma 本地 API，支持离线调色与一键备份/应用）。
- **本地服务模式**：双击 `启动Alma主题助手.bat`（或运行 `python alma_theme_studio.py`），在浏览器打开 `http://127.0.0.1:28877`，同时解锁页面内 **一键直装到本机 VS Code** 与磁盘快照备份管理。

### 3. 浏览主题画廊

直接用浏览器打开 `candidates.html`，即可在一页内横向对比 16 套清透名画的迷你界面预览、对比度与主色色值，支持双击放大细看。

---

## 内置 16 套「清透名画」色板

### 深夜清透组（Dark · 8 套）

| 主题 | 灵感画作 | 底色 | 正文 | 主色 | 第二色 | 正文对比度 |
|---|---|---|---|---|---|---|
| 克莱因 · 国际蓝夜 | Yves Klein · *IKB 191* | `#0f151f` | `#f1f5fa` | `#7aa1f3` | `#57dddc` | 16.7:1 |
| 夏加尔 · 蓝梦星夜 | Marc Chagall · *Blue Dream* | `#121420` | `#f3f4fb` | `#f57bbe` | `#56debd` | 16.7:1 |
| 马蒂斯 · 石墨珊瑚 | Henri Matisse · *Jazz* | `#14171b` | `#f2f5f8` | `#f4786f` | `#80b5f1` | 16.4:1 |
| 霍克尼 · 午夜泳池 | David Hockney · *Midnight Pool* | `#0d1b1e` | `#eff7f8` | `#4bd8e8` | `#f388b9` | 16.2:1 |
| 康定斯基 · 蓝骑星环 | Wassily Kandinsky · *Several Circles* | `#11131f` | `#f2f4fb` | `#9a9bf3` | `#f4a676` | 16.8:1 |
| 张大千 · 泼彩青绿 | 张大千 · 泼彩青绿山水 | `#0c1a17` | `#eff6f4` | `#56dea4` | `#77baf2` | 16.3:1 |
| 惠斯勒 · 蓝银夜曲 | J. M. Whistler · *Nocturne in Blue and Silver* | `#131b21` | `#f1f6f9` | `#4ccbf6` | `#edc56b` | 16.0:1 |
| 梵高 · 清辉星月 | Vincent van Gogh · *The Starry Night* | `#0d1622` | `#f2f6fa` | `#f7c447` | `#69c5f3` | 16.7:1 |

### 亮白画廊组（Light · 8 套）

| 主题 | 灵感画作 | 底色 | 正文 | 主色 | 第二色 | 正文对比度 |
|---|---|---|---|---|---|---|
| 莫奈 · 晴光日出 | Claude Monet · *Impression, Sunrise* | `#f9fcfe` | `#0b1b25` | `#b73c20` | `#266983` | 17.0:1 |
| 克莱因 · 白墙国际蓝 | Yves Klein · *Gallery Monochrome* | `#fbfcff` | `#10151e` | `#1a4bcb` | `#2a7667` | 17.8:1 |
| 马格利特 · 晴空白瓷 | René Magritte · *The Empire of Light* | `#f9fcff` | `#0e1927` | `#2067a8` | `#955d26` | 17.2:1 |
| 蒙德里安 · 纯白构成 | Piet Mondrian · *Composition* | `#fbfcfe` | `#111417` | `#b42728` | `#225fb5` | 18.0:1 |
| 北斋 · 冰蓝富岳 | 葛饰北斋 · 富岳三十六景 | `#f8fcfe` | `#0b1a2c` | `#1c5ca3` | `#277152` | 17.0:1 |
| 莫奈 · 清昼紫藤 | Claude Monet · *Wisteria* | `#fbfbff` | `#161525` | `#5b47bb` | `#297459` | 17.4:1 |
| 霍克尼 · 碧海白墙 | David Hockney · *A Bigger Splash* | `#f8fcfc` | `#0f1e22` | `#236f82` | `#b64026` | 16.5:1 |
| 欧姬芙 · 玉兰绯红 | Georgia O'Keeffe · *Oriental Poppies* | `#fefbfc` | `#1f1319` | `#a62454` | `#2464ab` | 17.5:1 |

---

## 目录结构

| 文件 | 作用 |
|---|---|
| `Alma主题助手.html` | 单文件完整版工具（双击直接打开，支持离线导出 VS Code `.vsix`） |
| `candidates.html` | 16 套清透名画交互式画廊预览页 |
| `outputs/alma-theme-studio-pack.vsix` | 预打包的 VS Code 16 套主题扩展包 |
| `sync_to_vscode.py` / `同步到VSCode.bat` | 一键打包并安装主题包到本机 VS Code |
| `vscode-exporter.js` | 前端零依赖 Alma → VS Code 主题映射与 `.vsix` 打包器 |
| `alma_theme_studio.py` / `启动Alma主题助手.bat` | 本地轻量 Python 服务（仅用标准库） |
| `studio_ui.html` / `studio.js` / `standalone-overrides.js` | 主题工坊前端界面、交互与单文件数据层 |
| `palette-engine.js` | OKLCH 感知均匀色阶引擎 |
| `painting-presets.js` / `curated-presets.js` / `builtin_themes.json` | 名画 16 套 / 现代 12 套 / 基础 74 套色板数据 |
| `build_single.py` | 修改源码后重新打包 `Alma主题助手.html` |

---

## 二次开发

修改 `studio_ui.html`、`studio.js`、`vscode-exporter.js` 或预设文件后，运行以下命令重新打包单文件版：

```bash
python build_single.py
```

---

## License

[MIT](./LICENSE)

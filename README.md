# Atelier Theme Studio

> **Visual OKLCH & Masterpiece Color Theme Studio for VS Code & Alma**  
> 一次调色，双端通用 —— 为 **VS Code** 与 **Alma** 打造的可视化 OKLCH 配色工坊，内置 16 套清透名画主题、12 套现代设计主题与 74 套经典基础色板，零第三方依赖，支持单文件离线使用与 `.vsix` 一键安装。

---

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

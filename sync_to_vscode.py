# -*- coding: utf-8 -*-
"""
Alma -> VS Code 主题同步器（零第三方依赖，纯 Python 标准库）
功能：
  1. 将 Alma base30/base16 主题完整转换为 VS Code Color Theme JSON（120+ UI 色位 + 语法高亮 + 终端色）
  2. 打包为标准 .vsix 扩展（alma-theme-studio.alma-themes）
  3. 调用官方 `code --install-extension --force` 注册进本机 VS Code（不改 settings.json）
  4. 支持被 alma_theme_studio.py 导入调用，也支持命令行/双击独立运行
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import zipfile
from xml.sax.saxutils import escape as xml_esc

HERE = os.path.dirname(os.path.abspath(__file__))
ALMA_CONFIG = os.path.expanduser(os.path.join("~", ".config", "alma"))
BACKUP_DIR = os.path.join(ALMA_CONFIG, "theme-studio", "backups")
DEFAULT_VSIX = os.path.join(HERE, "outputs", "alma-theme-studio-pack.vsix")


def _hex6(h, fallback="#000000"):
    h = str(h or "").strip()
    if not h:
        return fallback
    if not h.startswith("#"):
        h = "#" + h
    if re.fullmatch(r"#[0-9a-fA-F]{3}", h):
        h = "#" + "".join(ch * 2 for ch in h[1:])
    if re.fullmatch(r"#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?", h):
        return h[:7].lower()
    return fallback


def _alpha(h, aa):
    return _hex6(h) + aa


def slugify(text):
    s = re.sub(r"[^a-z0-9_]+", "_", str(text or "").lower()).strip("_")
    return s or "alma_theme"


def to_vscode_theme(theme):
    """与 vscode-exporter.js 完全一致的 Alma -> VS Code Color Theme 映射。"""
    b30 = theme.get("base30") or {}
    b16 = theme.get("base16") or {}
    is_light = theme.get("type") == "light"

    def c(k, fb=None):
        return _hex6(b30.get(k), fb or ("#18181b" if is_light else "#f1f5fa"))

    def s(k, fb=None):
        return _hex6(b16.get(k), fb or c("white"))

    bg       = c("black", "#fafbfd")        if is_light else c("one_bg", "#0f151f")
    sidebar  = c("darker_black", "#eff3f8") if is_light else c("darker_black", "#0a0e16")
    act_bar  = c("darker_black", "#eff3f8") if is_light else c("black", "#080b12")
    card     = c("black", "#fafbfd")        if is_light else c("black2", "#0c101a")
    elevated = c("black2", "#f1f5fa")       if is_light else c("one_bg2", "#192130")
    muted_bg = c("darker_black", "#eff3f8") if is_light else c("one_bg3", "#232c3e")
    fg       = c("white", "#10151e" if is_light else "#f1f5fa")
    muted_fg = c("grey_fg2", "#4c5768")     if is_light else _alpha(fg, "9e")
    faint_fg = _alpha(fg, "66")
    border   = _alpha(fg, "1e")             if is_light else c("grey", "#2a3448")
    border_h = _alpha(fg, "30")             if is_light else c("line", "#313d54")

    pri       = c("blue", "#1a4bcb" if is_light else "#7aa1f3")
    pri_hover = c("nord_blue", pri)
    pri_fg    = c("black", "#fafbfd" if is_light else "#080b12")
    sec       = c("green", "#1f7a5a" if is_light else "#57dddc")
    red       = c("red", "#c42b2b" if is_light else "#f4786f")
    orange    = c("orange", "#b85d19" if is_light else "#f4a676")
    yellow    = c("yellow", "#9c6f0e" if is_light else "#f7c447")
    cyan      = c("cyan", "#0f7394" if is_light else "#4ccbf6")
    teal      = c("teal", sec)
    purple    = c("purple", "#6441c4" if is_light else "#9a9bf3")
    pink      = c("pink", "#b22e66" if is_light else "#f57bbe")

    colors = {
        "focusBorder": _alpha(pri, "99"),
        "foreground": fg,
        "disabledForeground": faint_fg,
        "widget.shadow": "#0f172a18" if is_light else "#00000055",
        "selection.background": _alpha(pri, "33" if is_light else "44"),
        "descriptionForeground": muted_fg,
        "errorForeground": red,
        "icon.foreground": muted_fg,

        "textLink.foreground": pri,
        "textLink.activeForeground": cyan,
        "textBlockQuote.background": elevated,
        "textBlockQuote.border": pri,
        "textCodeBlock.background": card,
        "textPreformat.foreground": pri,

        "button.background": pri,
        "button.foreground": pri_fg,
        "button.hoverBackground": pri_hover,
        "button.secondaryBackground": elevated,
        "button.secondaryForeground": fg,
        "button.secondaryHoverBackground": muted_bg,
        "badge.background": pri,
        "badge.foreground": pri_fg,
        "progressBar.background": pri,

        "input.background": bg if is_light else elevated,
        "input.foreground": fg,
        "input.placeholderForeground": faint_fg,
        "input.border": border_h,
        "inputOption.activeBorder": pri,
        "inputOption.activeBackground": _alpha(pri, "22"),
        "inputOption.activeForeground": fg,
        "dropdown.background": bg if is_light else elevated,
        "dropdown.foreground": fg,
        "dropdown.border": border_h,

        "scrollbar.shadow": "#0f172a10" if is_light else "#00000033",
        "scrollbarSlider.background": _alpha(fg, "24"),
        "scrollbarSlider.hoverBackground": _alpha(fg, "3d"),
        "scrollbarSlider.activeBackground": _alpha(pri, "66"),

        "list.activeSelectionBackground": _alpha(pri, "20" if is_light else "30"),
        "list.activeSelectionForeground": fg,
        "list.inactiveSelectionBackground": elevated if is_light else _alpha(elevated, "cc"),
        "list.inactiveSelectionForeground": fg,
        "list.hoverBackground": elevated if is_light else _alpha(elevated, "88"),
        "list.hoverForeground": fg,
        "list.focusOutline": _alpha(pri, "88"),
        "list.highlightForeground": pri,
        "list.errorForeground": red,
        "list.warningForeground": yellow,

        "activityBar.background": act_bar,
        "activityBar.foreground": fg,
        "activityBar.inactiveForeground": faint_fg,
        "activityBar.activeBorder": pri,
        "activityBar.border": border,
        "activityBarBadge.background": pri,
        "activityBarBadge.foreground": pri_fg,

        "sideBar.background": sidebar,
        "sideBar.foreground": fg,
        "sideBar.border": border,
        "sideBarTitle.foreground": fg,
        "sideBarSectionHeader.background": sidebar,
        "sideBarSectionHeader.foreground": muted_fg,
        "sideBarSectionHeader.border": border,

        "titleBar.activeBackground": sidebar,
        "titleBar.activeForeground": fg,
        "titleBar.inactiveBackground": sidebar,
        "titleBar.inactiveForeground": muted_fg,
        "titleBar.border": border,
        "menu.background": card,
        "menu.foreground": fg,
        "menu.selectionBackground": _alpha(pri, "20" if is_light else "30"),
        "menu.selectionForeground": fg,
        "menu.separatorBackground": border,
        "menu.border": border,

        "editorGroup.border": border,
        "editorGroupHeader.tabsBackground": sidebar,
        "editorGroupHeader.tabsBorder": border,
        "tab.activeBackground": bg,
        "tab.activeForeground": fg,
        "tab.activeBorderTop": pri,
        "tab.activeBorder": bg,
        "tab.inactiveBackground": sidebar,
        "tab.inactiveForeground": muted_fg,
        "tab.hoverBackground": elevated if is_light else _alpha(elevated, "88"),
        "tab.border": border,
        "breadcrumb.background": bg,
        "breadcrumb.foreground": muted_fg,
        "breadcrumb.focusForeground": fg,
        "breadcrumb.activeSelectionForeground": pri,

        "editor.background": bg,
        "editor.foreground": fg,
        "editorCursor.foreground": pri,
        "editorLineNumber.foreground": faint_fg,
        "editorLineNumber.activeForeground": fg,
        "editor.lineHighlightBackground": _alpha(elevated, "b0" if is_light else "68"),
        "editor.lineHighlightBorder": "#00000000",
        "editor.selectionBackground": _alpha(pri, "2c" if is_light else "3d"),
        "editor.inactiveSelectionBackground": _alpha(pri, "18" if is_light else "22"),
        "editor.selectionHighlightBackground": _alpha(pri, "1c" if is_light else "26"),
        "editor.wordHighlightBackground": _alpha(sec, "20" if is_light else "28"),
        "editor.wordHighlightStrongBackground": _alpha(pri, "2a" if is_light else "36"),
        "editor.findMatchBackground": _alpha(yellow, "48" if is_light else "44"),
        "editor.findMatchHighlightBackground": _alpha(yellow, "28" if is_light else "26"),
        "editorIndentGuide.background1": _alpha(fg, "14"),
        "editorIndentGuide.activeBackground1": _alpha(pri, "55"),
        "editorRuler.foreground": _alpha(fg, "14"),
        "editorWhitespace.foreground": _alpha(fg, "1f"),
        "editorBracketMatch.background": _alpha(pri, "22"),
        "editorBracketMatch.border": _alpha(pri, "88"),
        "editorBracketHighlight.foreground1": pri,
        "editorBracketHighlight.foreground2": purple,
        "editorBracketHighlight.foreground3": sec,
        "editorBracketHighlight.foreground4": orange,

        "editorWidget.background": card,
        "editorWidget.foreground": fg,
        "editorWidget.border": border_h,
        "editorSuggestWidget.background": card,
        "editorSuggestWidget.border": border_h,
        "editorSuggestWidget.foreground": fg,
        "editorSuggestWidget.selectedBackground": _alpha(pri, "20" if is_light else "30"),
        "editorSuggestWidget.highlightForeground": pri,
        "editorHoverWidget.background": card,
        "editorHoverWidget.border": border_h,
        "quickInput.background": card,
        "quickInput.foreground": fg,
        "quickInputList.focusBackground": _alpha(pri, "20" if is_light else "30"),
        "quickInputList.focusForeground": fg,

        "editorGutter.background": bg,
        "editorGutter.addedBackground": sec,
        "editorGutter.modifiedBackground": pri,
        "editorGutter.deletedBackground": red,
        "diffEditor.insertedTextBackground": _alpha(sec, "24" if is_light else "28"),
        "diffEditor.removedTextBackground": _alpha(red, "22" if is_light else "28"),
        "diffEditor.insertedLineBackground": _alpha(sec, "16" if is_light else "18"),
        "diffEditor.removedLineBackground": _alpha(red, "16" if is_light else "18"),
        "editorError.foreground": red,
        "editorWarning.foreground": yellow,
        "editorInfo.foreground": cyan,

        "gitDecoration.addedResourceForeground": sec,
        "gitDecoration.modifiedResourceForeground": pri,
        "gitDecoration.deletedResourceForeground": red,
        "gitDecoration.untrackedResourceForeground": teal,
        "gitDecoration.ignoredResourceForeground": faint_fg,
        "gitDecoration.conflictingResourceForeground": orange,

        "panel.background": card,
        "panel.border": border,
        "panelTitle.activeBorder": pri,
        "panelTitle.activeForeground": fg,
        "panelTitle.inactiveForeground": muted_fg,
        "terminal.background": card,
        "terminal.foreground": fg,
        "terminalCursor.foreground": pri,
        "terminal.selectionBackground": _alpha(pri, "2e" if is_light else "3d"),
        "terminal.ansiBlack": fg if is_light else act_bar,
        "terminal.ansiBrightBlack": muted_fg,
        "terminal.ansiRed": red,
        "terminal.ansiBrightRed": red,
        "terminal.ansiGreen": sec,
        "terminal.ansiBrightGreen": c("vibrant_green", sec),
        "terminal.ansiYellow": yellow,
        "terminal.ansiBrightYellow": c("sun", yellow),
        "terminal.ansiBlue": pri,
        "terminal.ansiBrightBlue": pri_hover,
        "terminal.ansiMagenta": purple,
        "terminal.ansiBrightMagenta": pink,
        "terminal.ansiCyan": cyan,
        "terminal.ansiBrightCyan": teal,
        "terminal.ansiWhite": muted_bg if is_light else fg,
        "terminal.ansiBrightWhite": bg if is_light else s("base07", fg),

        "statusBar.background": sidebar,
        "statusBar.foreground": muted_fg,
        "statusBar.border": border,
        "statusBar.noFolderBackground": sidebar,
        "statusBar.debuggingBackground": pri,
        "statusBar.debuggingForeground": pri_fg,
        "statusBarItem.hoverBackground": elevated if is_light else _alpha(elevated, "aa"),
        "statusBarItem.remoteBackground": pri,
        "statusBarItem.remoteForeground": pri_fg,
        "notifications.background": card,
        "notifications.foreground": fg,
        "notifications.border": border_h,
        "notificationCenterHeader.background": elevated,
        "peekView.border": pri,
        "peekViewEditor.background": card,
        "peekViewResult.background": sidebar,
        "peekViewTitle.background": elevated,
    }

    token_colors = [
        {"name": "Comments", "scope": ["comment", "punctuation.definition.comment"], "settings": {"foreground": s("base03", muted_fg), "fontStyle": "italic"}},
        {"name": "Keywords & Storage", "scope": ["keyword", "storage.type", "storage.modifier", "keyword.control"], "settings": {"foreground": s("base0E", purple)}},
        {"name": "Operators & Punctuation", "scope": ["keyword.operator", "punctuation.separator", "punctuation.accessor"], "settings": {"foreground": s("base0C", cyan)}},
        {"name": "Functions & Methods", "scope": ["entity.name.function", "support.function", "meta.function-call.generic", "variable.function"], "settings": {"foreground": s("base0D", pri)}},
        {"name": "Strings", "scope": ["string", "string.quoted", "punctuation.definition.string"], "settings": {"foreground": s("base0B", sec)}},
        {"name": "Regex & Escape", "scope": ["string.regexp", "constant.character.escape"], "settings": {"foreground": s("base0C", cyan)}},
        {"name": "Numbers & Constants", "scope": ["constant.numeric", "constant.language", "constant.character", "variable.other.constant"], "settings": {"foreground": s("base09", orange)}},
        {"name": "Classes & Types", "scope": ["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class"], "settings": {"foreground": s("base0A", yellow)}},
        {"name": "Variables", "scope": ["variable", "variable.other.readwrite", "meta.definition.variable"], "settings": {"foreground": s("base05", fg)}},
        {"name": "Parameters", "scope": ["variable.parameter"], "settings": {"foreground": s("base08", red), "fontStyle": "italic"}},
        {"name": "Properties & Attributes", "scope": ["variable.other.property", "meta.object-literal.key", "entity.other.attribute-name", "support.type.property-name.json"], "settings": {"foreground": s("base0D", pri)}},
        {"name": "HTML / JSX Tags", "scope": ["entity.name.tag", "punctuation.definition.tag"], "settings": {"foreground": s("base08", red)}},
        {"name": "Markdown Heading", "scope": ["markup.heading", "entity.name.section.markdown"], "settings": {"foreground": s("base0D", pri), "fontStyle": "bold"}},
        {"name": "Markdown Bold", "scope": ["markup.bold"], "settings": {"foreground": s("base09", orange), "fontStyle": "bold"}},
        {"name": "Markdown Italic", "scope": ["markup.italic"], "settings": {"foreground": s("base0E", purple), "fontStyle": "italic"}},
        {"name": "Markdown Inline Code", "scope": ["markup.inline.raw", "markup.fenced_code.block"], "settings": {"foreground": s("base0B", sec)}},
        {"name": "Markdown Link", "scope": ["markup.underline.link", "string.other.link.title.markdown"], "settings": {"foreground": s("base0C", cyan)}},
        {"name": "Invalid", "scope": ["invalid", "invalid.illegal"], "settings": {"foreground": red, "fontStyle": "underline"}},
    ]

    semantic = {
        "function": s("base0D", pri),
        "method": s("base0D", pri),
        "class": s("base0A", yellow),
        "type": s("base0A", yellow),
        "interface": s("base0A", yellow),
        "enum": s("base0A", yellow),
        "keyword": s("base0E", purple),
        "string": s("base0B", sec),
        "number": s("base09", orange),
        "property": s("base0D", pri),
        "parameter": s("base08", red),
        "variable": s("base05", fg),
        "variable.readonly": s("base09", orange),
        "comment": {"foreground": s("base03", muted_fg), "italic": True},
    }

    return {
        "$schema": "vscode://schemas/color-theme",
        "name": theme.get("displayName") or theme.get("name") or "Alma Theme",
        "type": "light" if is_light else "dark",
        "semanticHighlighting": True,
        "colors": colors,
        "tokenColors": token_colors,
        "semanticTokenColors": semantic,
    }


def find_code_cli():
    for cand in ("code.cmd", "code"):
        found = shutil.which(cand)
        if found:
            return found
    local_app = os.environ.get("LOCALAPPDATA", "")
    win_default = os.path.join(local_app, "Programs", "Microsoft VS Code", "bin", "code.cmd")
    if os.path.isfile(win_default):
        return win_default
    return None


def find_vscode_settings():
    if os.name == "nt":
        p = os.path.join(os.environ.get("APPDATA", ""), "Code", "User", "settings.json")
    elif sys.platform == "darwin":
        p = os.path.expanduser("~/Library/Application Support/Code/User/settings.json")
    else:
        p = os.path.expanduser("~/.config/Code/User/settings.json")
    return p


def detect_vscode():
    cli = find_code_cli()
    settings_path = find_vscode_settings()
    cur_theme = None
    has_global_overrides = False
    if os.path.isfile(settings_path):
        try:
            with open(settings_path, "r", encoding="utf-8") as f:
                st = json.load(f)
            cur_theme = st.get("workbench.colorTheme")
            cc = st.get("workbench.colorCustomizations") or {}
            has_global_overrides = any(not k.startswith("[") for k in cc.keys())
        except Exception:
            pass
    ext_dir = os.path.expanduser(os.path.join("~", ".vscode", "extensions"))
    installed_pack = [x for x in (os.listdir(ext_dir) if os.path.isdir(ext_dir) else []) if x.startswith("alma-theme-studio.alma-themes")]
    return {
        "cli": cli,
        "settingsPath": settings_path,
        "settingsExists": os.path.isfile(settings_path),
        "currentTheme": cur_theme,
        "hasGlobalColorOverrides": has_global_overrides,
        "installed": bool(installed_pack),
        "installedDirs": installed_pack,
    }


def load_js_presets(filename):
    fp = os.path.join(HERE, filename)
    if not os.path.isfile(fp):
        return []
    txt = open(fp, encoding="utf-8").read()
    m = re.search(r"=\s*(\{[\s\S]*\});", txt)
    if not m:
        return []
    raw = json.loads(m.group(1))
    out = []
    for k, v in raw.items():
        out.append({
            "name": slugify(k),
            "displayName": v.get("name") or k,
            "type": v.get("type") or "dark",
            "base30": v.get("base30") or {},
            "base16": v.get("base16") or {},
        })
    return out


def fetch_alma_custom_themes():
    base = "http://127.0.0.1:23001"
    spec = os.path.join(ALMA_CONFIG, "api-spec.md")
    if os.path.isfile(spec):
        m = re.findall(r"localhost:(\d+)", open(spec, encoding="utf-8", errors="ignore").read())
        if m:
            base = "http://127.0.0.1:" + m[0]
    try:
        with urllib.request.urlopen(base + "/api/custom-themes", timeout=5) as r:
            arr = json.loads(r.read().decode("utf-8"))
        return [
            {
                "name": slugify(t.get("name") or t.get("displayName")),
                "displayName": t.get("displayName") or t.get("name"),
                "type": t.get("type") or "dark",
                "base30": t.get("base30") or {},
                "base16": t.get("base16") or {},
            }
            for t in arr
            if t.get("base30") and t.get("base16")
        ]
    except Exception:
        return []


def build_vsix(themes, out_vsix=DEFAULT_VSIX, version="1.0.0"):
    os.makedirs(os.path.dirname(os.path.abspath(out_vsix)), exist_ok=True)
    publisher = "alma-theme-studio"
    pkg_name = "alma-themes"
    display_name = "Alma Theme Studio Pack"
    desc = f"Alma & VS Code 同步配色主题包（共 {len(themes)} 套：清透名画与自定义主题）"

    contributes_themes = []
    theme_entries = []
    seen = set()
    for t in themes:
        slug = slugify(t.get("name") or t.get("displayName"))
        if slug in seen:
            continue
        seen.add(slug)
        raw_label = (t.get("displayName") or t.get("name") or slug).strip()
        label = raw_label if raw_label.startswith("Alma") else f"Alma · {raw_label}"
        vsc = to_vscode_theme(dict(t, displayName=label))
        contributes_themes.append({
            "id": f"alma-{slug}",
            "label": label,
            "uiTheme": "vs" if t.get("type") == "light" else "vs-dark",
            "path": f"./themes/{slug}.json",
        })
        theme_entries.append((f"extension/themes/{slug}.json", json.dumps(vsc, ensure_ascii=False, indent=2)))

    pkg_json = {
        "name": pkg_name,
        "displayName": display_name,
        "description": desc,
        "version": version,
        "publisher": publisher,
        "engines": {"vscode": "^1.60.0"},
        "categories": ["Themes"],
        "contributes": {"themes": contributes_themes},
    }

    content_types = """<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json"/>
  <Default Extension=".md" ContentType="text/markdown"/>
  <Default Extension=".vsixmanifest" ContentType="text/xml"/>
</Types>"""

    manifest = f"""<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="{xml_esc(pkg_name)}" Version="{xml_esc(version)}" Publisher="{xml_esc(publisher)}"/>
    <DisplayName>{xml_esc(display_name)}</DisplayName>
    <Description xml:space="preserve">{xml_esc(desc)}</Description>
    <Categories>Themes</Categories>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.60.0"/>
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
  </Assets>
</PackageManifest>"""

    readme = "# Alma Theme Studio Pack\n\n由 Alma 主题助手同步生成的 VS Code 配色包。\n\n包含主题：\n" + "\n".join(
        f"- `{x['label']}` ({x['uiTheme']})" for x in contributes_themes
    ) + "\n"

    with zipfile.ZipFile(out_vsix, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types.encode("utf-8"))
        zf.writestr("extension.vsixmanifest", manifest.encode("utf-8"))
        zf.writestr("extension/package.json", json.dumps(pkg_json, ensure_ascii=False, indent=2).encode("utf-8"))
        zf.writestr("extension/README.md", readme.encode("utf-8"))
        for arc_name, body in theme_entries:
            zf.writestr(arc_name, body.encode("utf-8"))

    return {
        "vsix": out_vsix,
        "count": len(contributes_themes),
        "labels": [x["label"] for x in contributes_themes],
    }


def install_vsix(vsix_path):
    cli = find_code_cli()
    if not cli:
        raise RuntimeError("未找到本机 VS Code 命令行工具 (code)，请手动在 VS Code 扩展页选择「从 VSIX 安装」：" + vsix_path)
    proc = subprocess.run(
        [cli, "--install-extension", vsix_path, "--force"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="ignore",
        timeout=60,
    )
    if proc.returncode != 0:
        raise RuntimeError("VS Code 安装失败：" + (proc.stderr or proc.stdout or f"exit {proc.returncode}").strip())
    return (proc.stdout or "").strip()


def apply_vscode_theme(label):
    """仅修改 workbench.colorTheme 一项（改前自动备份 settings.json，不碰 colorCustomizations）。"""
    sp = find_vscode_settings()
    if not os.path.isfile(sp):
        raise RuntimeError("找不到 VS Code settings.json：" + sp)
    os.makedirs(BACKUP_DIR, exist_ok=True)
    ts = time.strftime("%Y%m%d_%H%M%S")
    bk = os.path.join(BACKUP_DIR, f"vscode_settings_{ts}.json")
    shutil.copy2(sp, bk)
    with open(sp, "r", encoding="utf-8") as f:
        data = json.load(f)
    data["workbench.colorTheme"] = label
    with open(sp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)
    return {"settingsPath": sp, "backup": bk, "workbench.colorTheme": label}


def collect_themes(extra_theme=None, include_modern=False):
    """合并：当前正在编辑的主题（优先）+ Alma 实时自定义主题 + 名画预设（去重）。"""
    merged = []
    seen = set()

    def add_list(items):
        for t in items:
            if not t or not t.get("base30") or not t.get("base16"):
                continue
            slug = slugify(t.get("name") or t.get("displayName"))
            if slug in seen:
                continue
            seen.add(slug)
            merged.append(dict(t, name=slug))

    if extra_theme:
        add_list([extra_theme])
    add_list(fetch_alma_custom_themes())
    add_list(load_js_presets("painting-presets.js"))
    if include_modern:
        add_list(load_js_presets("curated-presets.js"))
    return merged


def sync_to_vscode(extra_theme=None, apply_label=None, include_modern=False, out_vsix=DEFAULT_VSIX):
    themes = collect_themes(extra_theme=extra_theme, include_modern=include_modern)
    if not themes:
        raise RuntimeError("没有可同步的主题色板")
    built = build_vsix(themes, out_vsix=out_vsix)
    install_out = install_vsix(built["vsix"])
    applied = None
    if apply_label:
        applied = apply_vscode_theme(apply_label)
    return {
        "ok": True,
        "vsix": built["vsix"],
        "count": built["count"],
        "labels": built["labels"],
        "installOutput": install_out,
        "applied": applied,
        "vscode": detect_vscode(),
    }


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="将 Alma 主题同步打包并安装到本机 VS Code")
    ap.add_argument("--include-modern", action="store_true", help="同时包含 curated-presets.js 里的现代预设")
    ap.add_argument("--apply", default=None, help="安装后顺便把 VS Code 切换到该主题名（改前自动备份 settings.json）")
    ap.add_argument("--build-only", action="store_true", help="只打包 .vsix，不调用 code --install-extension")
    ap.add_argument("--out", default=DEFAULT_VSIX, help="输出 .vsix 路径")
    args = ap.parse_args()

    themes = collect_themes(include_modern=args.include_modern)
    built = build_vsix(themes, out_vsix=args.out)
    print(f"[OK] 已打包 {built['count']} 套主题 -> {built['vsix']} ({os.path.getsize(built['vsix'])} bytes)")
    if not args.build_only:
        out = install_vsix(built["vsix"])
        print(f"[OK] 已安装进本机 VS Code：{out}")
        if args.apply:
            ap_res = apply_vscode_theme(args.apply)
            print(f"[OK] 已切换 VS Code 主题为：{ap_res['workbench.colorTheme']}（原配置备份：{ap_res['backup']}）")
    info = detect_vscode()
    print(f"当前 VS Code 主题：{info['currentTheme']}")
    if info["hasGlobalColorOverrides"]:
        print("提示：检测到 VS Code settings.json 中存在全局 workbench.colorCustomizations（如 sideBar/terminal），切换到浅色主题时这些全局项会优先于主题色。")


if __name__ == "__main__":
    main()

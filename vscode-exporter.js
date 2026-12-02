/* ============================================================
   Alma → VS Code 主题转换与导出器（零外部依赖）
   支持：
   1. 完整 VS Code Color Theme JSON（120+ UI 色位 + TextMate + Semantic Highlighting + 16 ANSI 终端色）
   2. VS Code settings.json 片段（workbench.colorCustomizations + editor.tokenColorCustomizations）
   3. 标准单主题 .vsix 安装包（纯 JS 无压缩 Store ZIP + CRC32，离线双击 HTML 也能直接下载安装）
   ============================================================ */
(function (global) {
  'use strict';

  function normHex(h, fallback) {
    h = String(h || '').trim();
    if (!h) return fallback || '#000000';
    if (h[0] !== '#') h = '#' + h;
    if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return h.toLowerCase();
    return fallback || '#000000';
  }
  function hex6(h, fallback) { return normHex(h, fallback).slice(0, 7); }
  function alpha(h, aa) { return hex6(h) + aa; }

  function slugify(text) {
    const s = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || 'alma-custom-theme';
  }

  /**
   * 将 Alma base30 + base16 映射为完整 VS Code Color Theme 对象
   */
  function toVSCodeTheme(theme) {
    const b30 = theme.base30 || {};
    const b16 = theme.base16 || {};
    const isLight = theme.type === 'light';
    const c = (k, fb) => hex6(b30[k], fb || (isLight ? '#18181b' : '#f1f5fa'));
    const s = (k, fb) => hex6(b16[k], fb || c('white'));

    const bg        = isLight ? c('black', '#fafbfd')        : c('one_bg', '#0f151f');
    const sidebar   = isLight ? c('darker_black', '#eff3f8') : c('darker_black', '#0a0e16');
    const actBar    = isLight ? c('darker_black', '#eff3f8') : c('black', '#080b12');
    const card      = isLight ? c('black', '#fafbfd')        : c('black2', '#0c101a');
    const elevated  = isLight ? c('black2', '#f1f5fa')       : c('one_bg2', '#192130');
    const mutedBg   = isLight ? c('darker_black', '#eff3f8') : c('one_bg3', '#232c3e');
    const fg        = c('white', isLight ? '#10151e' : '#f1f5fa');
    const mutedFg   = isLight ? c('grey_fg2', '#4c5768')     : alpha(fg, '9e');
    const faintFg   = isLight ? alpha(fg, '66')              : alpha(fg, '66');
    const border    = isLight ? alpha(fg, '1e')              : c('grey', '#2a3448');
    const borderHi  = isLight ? alpha(fg, '30')              : c('line', '#313d54');

    const pri       = c('blue', isLight ? '#1a4bcb' : '#7aa1f3');
    const priHover  = c('nord_blue', pri);
    const priFg     = c('black', isLight ? '#fafbfd' : '#080b12');
    const sec       = c('green', isLight ? '#1f7a5a' : '#57dddc');
    const red       = c('red', isLight ? '#c42b2b' : '#f4786f');
    const orange    = c('orange', isLight ? '#b85d19' : '#f4a676');
    const yellow    = c('yellow', isLight ? '#9c6f0e' : '#f7c447');
    const cyan      = c('cyan', isLight ? '#0f7394' : '#4ccbf6');
    const teal      = c('teal', sec);
    const purple    = c('purple', isLight ? '#6441c4' : '#9a9bf3');
    const pink      = c('pink', isLight ? '#b22e66' : '#f57bbe');

    const colors = {
      // Base
      'focusBorder': alpha(pri, '99'),
      'foreground': fg,
      'disabledForeground': faintFg,
      'widget.shadow': isLight ? '#0f172a18' : '#00000055',
      'selection.background': alpha(pri, isLight ? '33' : '44'),
      'descriptionForeground': mutedFg,
      'errorForeground': red,
      'icon.foreground': mutedFg,

      // Text
      'textLink.foreground': pri,
      'textLink.activeForeground': cyan,
      'textBlockQuote.background': elevated,
      'textBlockQuote.border': pri,
      'textCodeBlock.background': card,
      'textPreformat.foreground': pri,

      // Buttons & Badges
      'button.background': pri,
      'button.foreground': priFg,
      'button.hoverBackground': priHover,
      'button.secondaryBackground': elevated,
      'button.secondaryForeground': fg,
      'button.secondaryHoverBackground': mutedBg,
      'badge.background': pri,
      'badge.foreground': priFg,
      'progressBar.background': pri,

      // Inputs & Dropdowns
      'input.background': isLight ? bg : elevated,
      'input.foreground': fg,
      'input.placeholderForeground': faintFg,
      'input.border': borderHi,
      'inputOption.activeBorder': pri,
      'inputOption.activeBackground': alpha(pri, '22'),
      'inputOption.activeForeground': fg,
      'dropdown.background': isLight ? bg : elevated,
      'dropdown.foreground': fg,
      'dropdown.border': borderHi,

      // Scrollbar
      'scrollbar.shadow': isLight ? '#0f172a10' : '#00000033',
      'scrollbarSlider.background': alpha(fg, '24'),
      'scrollbarSlider.hoverBackground': alpha(fg, '3d'),
      'scrollbarSlider.activeBackground': alpha(pri, '66'),

      // Lists & Trees
      'list.activeSelectionBackground': alpha(pri, isLight ? '20' : '30'),
      'list.activeSelectionForeground': fg,
      'list.inactiveSelectionBackground': isLight ? elevated : alpha(elevated, 'cc'),
      'list.inactiveSelectionForeground': fg,
      'list.hoverBackground': isLight ? elevated : alpha(elevated, '88'),
      'list.hoverForeground': fg,
      'list.focusOutline': alpha(pri, '88'),
      'list.highlightForeground': pri,
      'list.errorForeground': red,
      'list.warningForeground': yellow,

      // Activity Bar & Side Bar
      'activityBar.background': actBar,
      'activityBar.foreground': fg,
      'activityBar.inactiveForeground': faintFg,
      'activityBar.activeBorder': pri,
      'activityBar.border': border,
      'activityBarBadge.background': pri,
      'activityBarBadge.foreground': priFg,

      'sideBar.background': sidebar,
      'sideBar.foreground': fg,
      'sideBar.border': border,
      'sideBarTitle.foreground': fg,
      'sideBarSectionHeader.background': sidebar,
      'sideBarSectionHeader.foreground': mutedFg,
      'sideBarSectionHeader.border': border,

      // Title Bar & Menu
      'titleBar.activeBackground': sidebar,
      'titleBar.activeForeground': fg,
      'titleBar.inactiveBackground': sidebar,
      'titleBar.inactiveForeground': mutedFg,
      'titleBar.border': border,
      'menu.background': card,
      'menu.foreground': fg,
      'menu.selectionBackground': alpha(pri, isLight ? '20' : '30'),
      'menu.selectionForeground': fg,
      'menu.separatorBackground': border,
      'menu.border': border,

      // Editor Groups & Tabs
      'editorGroup.border': border,
      'editorGroupHeader.tabsBackground': sidebar,
      'editorGroupHeader.tabsBorder': border,
      'tab.activeBackground': bg,
      'tab.activeForeground': fg,
      'tab.activeBorderTop': pri,
      'tab.activeBorder': bg,
      'tab.inactiveBackground': sidebar,
      'tab.inactiveForeground': mutedFg,
      'tab.hoverBackground': isLight ? elevated : alpha(elevated, '88'),
      'tab.border': border,
      'breadcrumb.background': bg,
      'breadcrumb.foreground': mutedFg,
      'breadcrumb.focusForeground': fg,
      'breadcrumb.activeSelectionForeground': pri,

      // Editor Core
      'editor.background': bg,
      'editor.foreground': fg,
      'editorCursor.foreground': pri,
      'editorLineNumber.foreground': faintFg,
      'editorLineNumber.activeForeground': fg,
      'editor.lineHighlightBackground': isLight ? alpha(elevated, 'b0') : alpha(elevated, '68'),
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': alpha(pri, isLight ? '2c' : '3d'),
      'editor.inactiveSelectionBackground': alpha(pri, isLight ? '18' : '22'),
      'editor.selectionHighlightBackground': alpha(pri, isLight ? '1c' : '26'),
      'editor.wordHighlightBackground': alpha(sec, isLight ? '20' : '28'),
      'editor.wordHighlightStrongBackground': alpha(pri, isLight ? '2a' : '36'),
      'editor.findMatchBackground': alpha(yellow, isLight ? '48' : '44'),
      'editor.findMatchHighlightBackground': alpha(yellow, isLight ? '28' : '26'),
      'editorIndentGuide.background1': alpha(fg, '14'),
      'editorIndentGuide.activeBackground1': alpha(pri, '55'),
      'editorRuler.foreground': alpha(fg, '14'),
      'editorWhitespace.foreground': alpha(fg, '1f'),
      'editorBracketMatch.background': alpha(pri, '22'),
      'editorBracketMatch.border': alpha(pri, '88'),
      'editorBracketHighlight.foreground1': pri,
      'editorBracketHighlight.foreground2': purple,
      'editorBracketHighlight.foreground3': sec,
      'editorBracketHighlight.foreground4': orange,

      // Editor Widgets / Hover / Suggest / Command Palette
      'editorWidget.background': card,
      'editorWidget.foreground': fg,
      'editorWidget.border': borderHi,
      'editorSuggestWidget.background': card,
      'editorSuggestWidget.border': borderHi,
      'editorSuggestWidget.foreground': fg,
      'editorSuggestWidget.selectedBackground': alpha(pri, isLight ? '20' : '30'),
      'editorSuggestWidget.highlightForeground': pri,
      'editorHoverWidget.background': card,
      'editorHoverWidget.border': borderHi,
      'quickInput.background': card,
      'quickInput.foreground': fg,
      'quickInputList.focusBackground': alpha(pri, isLight ? '20' : '30'),
      'quickInputList.focusForeground': fg,

      // Gutter, Diff & Diagnostics
      'editorGutter.background': bg,
      'editorGutter.addedBackground': sec,
      'editorGutter.modifiedBackground': pri,
      'editorGutter.deletedBackground': red,
      'diffEditor.insertedTextBackground': alpha(sec, isLight ? '24' : '28'),
      'diffEditor.removedTextBackground': alpha(red, isLight ? '22' : '28'),
      'diffEditor.insertedLineBackground': alpha(sec, isLight ? '16' : '18'),
      'diffEditor.removedLineBackground': alpha(red, isLight ? '16' : '18'),
      'editorError.foreground': red,
      'editorWarning.foreground': yellow,
      'editorInfo.foreground': cyan,

      // Git Decorations
      'gitDecoration.addedResourceForeground': sec,
      'gitDecoration.modifiedResourceForeground': pri,
      'gitDecoration.deletedResourceForeground': red,
      'gitDecoration.untrackedResourceForeground': teal,
      'gitDecoration.ignoredResourceForeground': faintFg,
      'gitDecoration.conflictingResourceForeground': orange,

      // Panel & Integrated Terminal
      'panel.background': card,
      'panel.border': border,
      'panelTitle.activeBorder': pri,
      'panelTitle.activeForeground': fg,
      'panelTitle.inactiveForeground': mutedFg,
      'terminal.background': card,
      'terminal.foreground': fg,
      'terminalCursor.foreground': pri,
      'terminal.selectionBackground': alpha(pri, isLight ? '2e' : '3d'),
      'terminal.ansiBlack': isLight ? fg : actBar,
      'terminal.ansiBrightBlack': mutedFg,
      'terminal.ansiRed': red,
      'terminal.ansiBrightRed': red,
      'terminal.ansiGreen': sec,
      'terminal.ansiBrightGreen': c('vibrant_green', sec),
      'terminal.ansiYellow': yellow,
      'terminal.ansiBrightYellow': c('sun', yellow),
      'terminal.ansiBlue': pri,
      'terminal.ansiBrightBlue': priHover,
      'terminal.ansiMagenta': purple,
      'terminal.ansiBrightMagenta': pink,
      'terminal.ansiCyan': cyan,
      'terminal.ansiBrightCyan': teal,
      'terminal.ansiWhite': isLight ? mutedBg : fg,
      'terminal.ansiBrightWhite': isLight ? bg : s('base07', fg),

      // Status Bar & Notifications
      'statusBar.background': sidebar,
      'statusBar.foreground': mutedFg,
      'statusBar.border': border,
      'statusBar.noFolderBackground': sidebar,
      'statusBar.debuggingBackground': pri,
      'statusBar.debuggingForeground': priFg,
      'statusBarItem.hoverBackground': isLight ? elevated : alpha(elevated, 'aa'),
      'statusBarItem.remoteBackground': pri,
      'statusBarItem.remoteForeground': priFg,
      'notifications.background': card,
      'notifications.foreground': fg,
      'notifications.border': borderHi,
      'notificationCenterHeader.background': elevated,
      'peekView.border': pri,
      'peekViewEditor.background': card,
      'peekViewResult.background': sidebar,
      'peekViewTitle.background': elevated
    };

    const tokenColors = [
      { name: 'Comments', scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: s('base03', mutedFg), fontStyle: 'italic' } },
      { name: 'Keywords & Storage', scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control'], settings: { foreground: s('base0E', purple) } },
      { name: 'Operators & Punctuation', scope: ['keyword.operator', 'punctuation.separator', 'punctuation.accessor'], settings: { foreground: s('base0C', cyan) } },
      { name: 'Functions & Methods', scope: ['entity.name.function', 'support.function', 'meta.function-call.generic', 'variable.function'], settings: { foreground: s('base0D', pri) } },
      { name: 'Strings', scope: ['string', 'string.quoted', 'punctuation.definition.string'], settings: { foreground: s('base0B', sec) } },
      { name: 'Regex & Escape', scope: ['string.regexp', 'constant.character.escape'], settings: { foreground: s('base0C', cyan) } },
      { name: 'Numbers & Constants', scope: ['constant.numeric', 'constant.language', 'constant.character', 'variable.other.constant'], settings: { foreground: s('base09', orange) } },
      { name: 'Classes & Types', scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.other.inherited-class'], settings: { foreground: s('base0A', yellow) } },
      { name: 'Variables', scope: ['variable', 'variable.other.readwrite', 'meta.definition.variable'], settings: { foreground: s('base05', fg) } },
      { name: 'Parameters', scope: ['variable.parameter'], settings: { foreground: s('base08', red), fontStyle: 'italic' } },
      { name: 'Properties & Attributes', scope: ['variable.other.property', 'meta.object-literal.key', 'entity.other.attribute-name', 'support.type.property-name.json'], settings: { foreground: s('base0D', pri) } },
      { name: 'HTML / JSX Tags', scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: s('base08', red) } },
      { name: 'Markdown Heading', scope: ['markup.heading', 'entity.name.section.markdown'], settings: { foreground: s('base0D', pri), fontStyle: 'bold' } },
      { name: 'Markdown Bold', scope: ['markup.bold'], settings: { foreground: s('base09', orange), fontStyle: 'bold' } },
      { name: 'Markdown Italic', scope: ['markup.italic'], settings: { foreground: s('base0E', purple), fontStyle: 'italic' } },
      { name: 'Markdown Inline Code', scope: ['markup.inline.raw', 'markup.fenced_code.block'], settings: { foreground: s('base0B', sec) } },
      { name: 'Markdown Link', scope: ['markup.underline.link', 'string.other.link.title.markdown'], settings: { foreground: s('base0C', cyan) } },
      { name: 'Invalid', scope: ['invalid', 'invalid.illegal'], settings: { foreground: red, fontStyle: 'underline' } }
    ];

    const semanticTokenColors = {
      'function': s('base0D', pri),
      'method': s('base0D', pri),
      'class': s('base0A', yellow),
      'type': s('base0A', yellow),
      'interface': s('base0A', yellow),
      'enum': s('base0A', yellow),
      'keyword': s('base0E', purple),
      'string': s('base0B', sec),
      'number': s('base09', orange),
      'property': s('base0D', pri),
      'parameter': s('base08', red),
      'variable': s('base05', fg),
      'variable.readonly': s('base09', orange),
      'comment': { foreground: s('base03', mutedFg), italic: true }
    };

    return {
      $schema: 'vscode://schemas/color-theme',
      name: theme.displayName || theme.name || 'Alma Theme',
      type: isLight ? 'light' : 'dark',
      semanticHighlighting: true,
      colors,
      tokenColors,
      semanticTokenColors
    };
  }

  /**
   * 生成可直接粘贴到 VS Code settings.json 的片段
   */
  function toSettingsSnippet(theme) {
    const vsc = toVSCodeTheme(theme);
    return {
      'workbench.colorCustomizations': vsc.colors,
      'editor.tokenColorCustomizations': {
        textMateRules: vsc.tokenColors
      },
      'editor.semanticTokenColorCustomizations': {
        enabled: true,
        rules: vsc.semanticTokenColors
      }
    };
  }

  /* ---- 纯 JS Store-ZIP 构建器（离线单文件 HTML 也能直接下载 .vsix！） ---- */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeZip(entries) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    entries.forEach(([name, content]) => {
      const nameBytes = enc.encode(name);
      const dataBytes = typeof content === 'string' ? enc.encode(content) : content;
      const crc = crc32(dataBytes);
      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // Store
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      new Uint8Array(lh, 30).set(nameBytes);
      parts.push(new Uint8Array(lh), dataBytes);

      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);
      central.push(new Uint8Array(ch));
      offset += 30 + nameBytes.length + dataBytes.length;
    });

    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(eocd)], { type: 'application/octet-stream' });
  }

  function xmlEsc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * 打包 1 套或多套主题为标准 VS Code .vsix Blob
   */
  function buildVsixBlob(themes, pkgOpts) {
    const opts = pkgOpts || {};
    const publisher = opts.publisher || 'alma-theme-studio';
    const pkgName = opts.name || ('alma-theme-' + slugify((themes[0] && (themes[0].name || themes[0].displayName)) || 'custom'));
    const displayName = opts.displayName || (themes.length === 1 ? ('Alma · ' + (themes[0].displayName || themes[0].name)) : 'Alma Theme Studio Pack');
    const version = opts.version || '1.0.0';
    const desc = opts.description || '由 Alma 主题助手生成的 VS Code 同步配色主题';

    const contributesThemes = [];
    const files = [];
    themes.forEach((t, idx) => {
      const slug = (t.name && /^[a-z0-9_-]+$/i.test(t.name)) ? t.name : (slugify(t.displayName || 'theme') + (idx ? '-' + idx : ''));
      const label = (t.displayName || t.name || 'Alma Theme');
      const fullLabel = label.startsWith('Alma') ? label : ('Alma · ' + label);
      const vsc = toVSCodeTheme(Object.assign({}, t, { displayName: fullLabel }));
      const relPath = './themes/' + slug + '.json';
      contributesThemes.push({
        id: 'alma-' + slug,
        label: fullLabel,
        uiTheme: t.type === 'light' ? 'vs' : 'vs-dark',
        path: relPath
      });
      files.push(['extension/themes/' + slug + '.json', JSON.stringify(vsc, null, 2)]);
    });

    const pkgJson = {
      name: pkgName,
      displayName,
      description: desc,
      version,
      publisher,
      engines: { vscode: '^1.60.0' },
      categories: ['Themes'],
      contributes: { themes: contributesThemes }
    };

    const contentTypes = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json"/>
  <Default Extension=".md" ContentType="text/markdown"/>
  <Default Extension=".vsixmanifest" ContentType="text/xml"/>
</Types>`;

    const manifest = `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="${xmlEsc(pkgName)}" Version="${xmlEsc(version)}" Publisher="${xmlEsc(publisher)}"/>
    <DisplayName>${xmlEsc(displayName)}</DisplayName>
    <Description xml:space="preserve">${xmlEsc(desc)}</Description>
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
</PackageManifest>`;

    files.unshift(
      ['[Content_Types].xml', contentTypes],
      ['extension.vsixmanifest', manifest],
      ['extension/package.json', JSON.stringify(pkgJson, null, 2)],
      ['extension/README.md', '# ' + displayName + '\n\n' + desc + '\n']
    );
    return { blob: makeZip(files), filename: pkgName + '-' + version + '.vsix', labels: contributesThemes.map(x => x.label) };
  }

  global.AlmaVSCode = {
    toVSCodeTheme,
    toSettingsSnippet,
    buildVsixBlob,
    version: 'vscode-1'
  };
})(typeof window !== 'undefined' ? window : globalThis);

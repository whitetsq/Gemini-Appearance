import JSZip from 'jszip';
import {
  AppearanceConfig,
  FONT_FAMILY_OPTIONS,
  SITE_DEFINITIONS,
  THEME_PALETTES,
} from '../types/appearance';

export interface ExtensionFilePreview {
  path: string;
  label: string;
  description: string;
  content: string;
}

function getMatchesArray(): string[] {
  // Always register all 3 supported hosts in manifest so per-site toggles in popup take effect immediately without reinstalling.
  return SITE_DEFINITIONS.map((s) => s.pattern);
}

function generateManifestJson(): string {
  return JSON.stringify(
    {
      manifest_version: 3,
      name: 'AI Chat Appearance Settings',
      version: '1.0.0',
      description:
        '统一优化 Gemini / ChatGPT / NotebookLM 网页对话排版：整合 ViewTuner 布局主题、MathJaxify 公式防断行与独立化、Stylebot 样式覆写。',
      permissions: ['storage'],
      action: {
        default_title: 'AI Chat Appearance Settings',
        default_popup: 'popup.html',
        default_icon: {
          '16': 'icons/icon16.png',
          '48': 'icons/icon48.png',
          '128': 'icons/icon128.png',
        },
      },
      icons: {
        '16': 'icons/icon16.png',
        '48': 'icons/icon48.png',
        '128': 'icons/icon128.png',
      },
      content_scripts: [
        {
          matches: getMatchesArray(),
          js: ['content.js'],
          run_at: 'document_idle',
        },
      ],
    },
    null,
    2
  );
}

function generateContentJs(defaultConfig: AppearanceConfig): string {
  const fontStacksMap: Record<string, string> = {};
  (Object.keys(FONT_FAMILY_OPTIONS) as Array<keyof typeof FONT_FAMILY_OPTIONS>).forEach((key) => {
    fontStacksMap[key] = FONT_FAMILY_OPTIONS[key].stack;
  });

  return `/* AI Chat Appearance Settings — Unified Content Script (Manifest V3)
 * 支持: gemini.google.com / chatgpt.com / notebooklm.google.com
 * 整合思路: ViewTuner(布局主题) + MathJaxify(公式防乱/独立化) + Stylebot(CSS变量+自定义规则)
 */
(() => {
  const STYLE_ID = 'ai-chat-appearance-style';
  const STORAGE_KEY = 'aiChatAppearanceConfigV1';
  const FONT_STACKS = ${JSON.stringify(fontStacksMap, null, 2)};
  const DEFAULT_CONFIG = ${JSON.stringify(defaultConfig, null, 2)};
  const COMPLEX_TEX_PATTERN = /\\\\(mathbb|mathcal|nabla|int|sum|prod|frac|lim|partial|begin|left|right|langle|rangle|cdot|approx|equiv|mid|\\|)/;

  let currentConfig = { ...DEFAULT_CONFIG };
  let observer = null;
  let rafPending = false;
  let mutationTimer = null;

  function isCurrentSiteEnabled(cfg) {
    const host = location.hostname;
    const sites = cfg.targetSites || { chatgpt: true, gemini: true, notebooklm: true };
    if (host.includes('chatgpt.com')) return !!sites.chatgpt;
    if (host.includes('gemini.google.com')) return !!sites.gemini;
    if (host.includes('notebooklm.google.com')) return !!sites.notebooklm;
    return true;
  }

  function buildCss(cfg) {
    const fontStack = FONT_STACKS[cfg.fontFamily] || FONT_STACKS.native;
    const isCustomTheme = cfg.themePreset !== 'follow-native';
    const cellPadding =
      cfg.tableCompactness === 'compact'
        ? '6px 10px'
        : cfg.tableCompactness === 'relaxed'
          ? '13px 16px'
          : '9px 13px';

    const preventBreakCss = cfg.preventInlineMathBreak
      ? \`.math-inline:not([data-ga-promoted="true"]), .katex:not(.katex-display .katex):not([data-ga-promoted="true"]), .katex:not(.katex-display .katex):not([data-ga-promoted="true"]) .katex-html { white-space: nowrap !important; display: inline-block !important; }
.math-inline:not([data-ga-promoted="true"]), .katex:not(.katex-display .katex):not([data-ga-promoted="true"]) { padding: 0 0.14em !important; }\`
      : '';

    const mathOverflowCss =
      cfg.mathOverflowMode === 'wrap'
        ? \`
.katex-display, .math-block { max-width: 100% !important; overflow-x: visible !important; }
.katex-display > .katex { white-space: normal !important; text-align: left !important; line-height: 1.75 !important; }
.katex-display > .katex > .katex-html { display: inline !important; white-space: normal !important; }
.katex-display > .katex > .katex-html > .base { display: inline-block !important; margin: 0.18em 0 !important; }\`
        : cfg.mathOverflowMode === 'scale'
          ? \`
.katex-display, .math-block { max-width: 100% !important; overflow-x: auto !important; overflow-y: hidden !important; }
.katex-display > .katex { transform-origin: left center !important; display: inline-block !important; }\`
          : \`
.katex-display, .math-block { max-width: 100% !important; overflow-x: auto !important; overflow-y: hidden !important; padding: 6px 4px !important; scrollbar-width: thin !important; }\`;

    const sidebarCss =
      cfg.sidebarWidth === 0
        ? \`
bard-sidenav, side-navigation-v2, .sidenav-with-history-container, div[class*="sidebar"]:has(nav[aria-label]) {
  width: 0 !important; min-width: 0 !important; overflow: hidden !important; opacity: 0 !important; pointer-events: none !important;
}\`
        : \`
bard-sidenav, side-navigation-v2, .sidenav-with-history-container {
  width: \${cfg.sidebarWidth}px !important; min-width: \${cfg.sidebarWidth}px !important; max-width: \${cfg.sidebarWidth}px !important;
}\`;

    const isLightTheme =
      cfg.themePreset === 'native-light' ||
      cfg.themePreset === 'paper' ||
      cfg.themePreset === 'crisp' ||
      (cfg.themePreset === 'custom' && parseInt(String(cfg.bgColor || '#181A1F').slice(1, 3), 16) > 128);

    const themeCss = isCustomTheme
      ? \`
:root {
  color-scheme: \${isLightTheme ? 'light' : 'dark'} !important;
  --gem-sys-color--surface: \${cfg.bgColor} !important;
  --gem-sys-color--surface-dim: \${cfg.surfaceColor} !important;
  --gem-sys-color--surface-container: \${cfg.surfaceColor} !important;
  --gem-sys-color--surface-container-low: \${cfg.surfaceColor} !important;
  --gem-sys-color--surface-container-high: \${cfg.surfaceColor} !important;
  --gem-sys-color--surface-container-highest: \${cfg.borderColor} !important;
  --gem-sys-color--on-surface: \${cfg.textColor} !important;
  --gem-sys-color--on-surface-variant: \${cfg.mutedTextColor} !important;
  --gem-sys-color--outline: \${cfg.borderColor} !important;
  --gem-sys-color--outline-variant: \${cfg.borderColor} !important;
  --bard-color-surface: \${cfg.bgColor} !important;
  --bard-color-surface-container: \${cfg.surfaceColor} !important;
  --bard-color-on-surface: \${cfg.textColor} !important;
  --bard-color-on-surface-variant: \${cfg.mutedTextColor} !important;
  --main-surface-primary: \${cfg.bgColor} !important;
  --main-surface-secondary: \${cfg.surfaceColor} !important;
  --sidebar-surface-primary: \${cfg.surfaceColor} !important;
  --text-primary: \${cfg.textColor} !important;
  --text-secondary: \${cfg.mutedTextColor} !important;
}
body, chat-app, bard-sidenav-container, bard-sidenav-content, main, .conversation-container, .response-container, notebook-app {
  background-color: \${cfg.bgColor} !important;
  color: \${cfg.textColor} !important;
}
bard-sidenav, side-navigation-content, .sidenav-with-history-container, nav[aria-label], pre, code, .code-block, table thead, .markdown table thead, .prose table thead {
  background-color: \${cfg.surfaceColor} !important;
  border-color: \${cfg.borderColor} !important;
  color: \${cfg.textColor} !important;
}
bard-sidenav, bard-sidenav a, bard-sidenav button, bard-sidenav span, bard-sidenav mat-icon,
side-navigation-content, side-navigation-content a, side-navigation-content button, side-navigation-content span, side-navigation-content mat-icon,
nav[aria-label] a, nav[aria-label] span {
  color: \${cfg.textColor} !important;
}
bard-sidenav .selected, bard-sidenav [aria-current="page"], side-navigation-content .selected {
  background-color: \${cfg.borderColor} !important;
  color: \${cfg.textColor} !important;
}
model-response, .markdown, .markdown p, .markdown li, .markdown h1, .markdown h2, .markdown h3, .markdown h4, .markdown strong, .markdown td, .markdown th,
.prose, .prose p, .prose li, .prose td, .prose th, .model-response-text, .message-text-content, .katex {
  color: \${cfg.textColor} !important;
}
model-response, .markdown, .prose, .message-text-content {
  filter: contrast(\${Number(cfg.contrastBoost || 1).toFixed(2)});
}
input-container, .input-area-container, .bottom-container, .input-gradient, [class*="input-area"]::before, [class*="bottom-gradient"] {
  background: \${cfg.bgColor} !important;
  background-image: none !important;
}
.input-area, .text-input-field, rich-textarea, .ql-editor, #prompt-textarea {
  background-color: \${cfg.surfaceColor} !important;
  color: \${cfg.textColor} !important;
  border-color: \${cfg.borderColor} !important;
}
.input-area button, .input-area mat-icon, .text-input-field button, .text-input-field mat-icon {
  color: \${cfg.textColor} !important;
}\`
      : \`
model-response, .markdown, .prose, .message-text-content {
  filter: contrast(\${Number(cfg.contrastBoost || 1).toFixed(2)});
}\`;

    const customCss = cfg.customCss ? \`\\n/* User Custom CSS */\\n\${cfg.customCss}\` : '';

    return \`
:root {
  --ga-font-family: \${fontStack};
  --ga-font-size: \${cfg.fontSize}px;
  --ga-font-weight: \${cfg.fontWeight};
  --ga-letter-spacing: \${cfg.letterSpacing}em;
  --ga-line-height: \${cfg.lineHeight};
  --ga-paragraph-gap: \${cfg.paragraphSpacing}px;
  --ga-heading-scale: \${cfg.headingScale};
  --ga-content-width: \${cfg.contentWidth}%;
  --ga-content-padding: \${cfg.contentPadding}px;
  --ga-math-scale: \${cfg.mathFontSize}em;
  --ga-math-block-gap: \${cfg.mathBlockSpacing}px;
  --ga-table-min-col: \${cfg.tableMinColWidth}px;
  --ga-surface: \${cfg.surfaceColor};
  --ga-border: \${cfg.borderColor};
}
.markdown p, .markdown li, .markdown h1, .markdown h2, .markdown h3, .markdown h4, .markdown blockquote, .markdown td, .markdown th,
.prose p, .prose li, .prose h1, .prose h2, .prose h3, .prose h4, .prose blockquote, .prose td, .prose th,
.model-response-text p, .model-response-text li, .message-text-content p, .message-text-content li {
  font-family: var(--ga-font-family) !important;
  font-size: var(--ga-font-size) !important;
  font-weight: var(--ga-font-weight) !important;
  letter-spacing: var(--ga-letter-spacing) !important;
  line-height: var(--ga-line-height) !important;
}
mat-icon, .mat-icon, .google-symbols, .material-icons, .material-symbols-outlined, .material-symbols-rounded, [fonticon] {
  letter-spacing: normal !important;
  font-feature-settings: "liga" 1 !important;
}
.markdown p, .prose p, .model-response-text p, .markdown li, .prose li {
  margin-top: 0 !important;
  margin-bottom: var(--ga-paragraph-gap) !important;
  line-height: var(--ga-line-height) !important;
}
.markdown h1, .prose h1 { font-size: calc(var(--ga-font-size) * 1.55 * var(--ga-heading-scale)) !important; }
.markdown h2, .prose h2 { font-size: calc(var(--ga-font-size) * 1.32 * var(--ga-heading-scale)) !important; }
.markdown h3, .prose h3 { font-size: calc(var(--ga-font-size) * 1.15 * var(--ga-heading-scale)) !important; }
.conversation-container, .chat-history, .input-area-container, [data-testid^="conversation-turn"] > div > div, chat-panel .chat-message-pair {
  max-width: min(var(--ga-content-width), 1360px) !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: var(--ga-content-padding) !important;
  padding-right: var(--ga-content-padding) !important;
  box-sizing: border-box !important;
}
.response-container, user-query, model-response {
  max-width: 100% !important;
  box-sizing: border-box !important;
}
\${sidebarCss}
.katex { font-size: var(--ga-math-scale) !important; letter-spacing: 0 !important; }
\${preventBreakCss}
.katex-display, .math-block {
  margin-top: var(--ga-math-block-gap) !important;
  margin-bottom: var(--ga-math-block-gap) !important;
}
\${mathOverflowCss}
.math-inline[data-ga-promoted="true"],
.katex[data-ga-promoted="true"] {
  display: block !important;
  width: fit-content !important;
  max-width: 100% !important;
  margin: var(--ga-math-block-gap) auto !important;
  padding: 10px 18px !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  text-align: center !important;
  border-radius: 8px !important;
  background-color: color-mix(in srgb, var(--ga-surface) 78%, transparent) !important;
  border: 1px solid var(--ga-border) !important;
}
.table-block, table-block {
  display: block !important;
  overflow-x: \${cfg.tableOverflowMode === 'scroll' ? 'auto' : 'visible'} !important;
  width: 100% !important;
}
.markdown table, .prose table {
  width: \${cfg.tableOverflowMode === 'scroll' ? 'max-content' : '100%'} !important;
  min-width: 100% !important;
  table-layout: \${cfg.tableOverflowMode === 'wrap' ? 'fixed' : 'auto'} !important;
  border-collapse: collapse !important;
}
.markdown table th, .markdown table td, .prose table th, .prose table td {
  min-width: var(--ga-table-min-col) !important;
  padding: \${cellPadding} !important;
  white-space: \${cfg.tableCellWrap ? 'normal' : 'nowrap'} !important;
  overflow-wrap: \${cfg.tableCellWrap ? 'anywhere' : 'normal'} !important;
  word-break: \${cfg.tableCellWrap ? 'break-word' : 'normal'} !important;
  border: 1px solid var(--ga-border) !important;
  vertical-align: top !important;
}
\${themeCss}\${customCss}\`;
  }

  function clearDomEnhancements() {
    if (mutationTimer) {
      clearTimeout(mutationTimer);
      mutationTimer = null;
    }
    document.querySelectorAll('[data-ga-promoted]').forEach((el) => {
      el.removeAttribute('data-ga-promoted');
    });
    document.querySelectorAll('[data-ga-base-width]').forEach((el) => {
      delete el.dataset.gaBaseWidth;
    });
    document.querySelectorAll('.katex-display').forEach((displayEl) => {
      displayEl.style.overflowX = '';
      const katexEl = displayEl.querySelector(':scope > .katex[data-ga-scaled]');
      if (katexEl) {
        katexEl.style.transform = '';
        katexEl.removeAttribute('data-ga-scaled');
      }
    });
  }

  function enhanceMathNodes() {
    if (!currentConfig.enabled || !isCurrentSiteEnabled(currentConfig)) {
      clearDomEnhancements();
      return;
    }

    const scaleFactor = Number(currentConfig.mathFontSize || 1);

    document.querySelectorAll('.katex').forEach((node) => {
      const target = node.closest('.math-inline') || node;
      if (node.closest('.katex-display, .math-block, math-block, pre, code, td, th, h1, h2, h3')) {
        target.removeAttribute('data-ga-promoted');
        return;
      }
      if (!currentConfig.promoteComplexInlineMath) {
        target.removeAttribute('data-ga-promoted');
        return;
      }
      const annotation = node.querySelector('annotation[encoding="application/x-tex"]');
      const dataMathHost = node.closest('[data-math]');
      const tex =
        (annotation && annotation.textContent) ||
        (dataMathHost && dataMathHost.getAttribute('data-math')) ||
        '';
      const innerHtml = node.querySelector('.katex-html') || node;
      let baseW = Number(target.dataset.gaBaseWidth || 0);
      if (!baseW && innerHtml) {
        const measured = innerHtml.getBoundingClientRect().width;
        if (measured > 0) {
          baseW = measured / scaleFactor;
          target.dataset.gaBaseWidth = baseW.toFixed(1);
        }
      }
      const effectiveW = baseW * scaleFactor;
      const isComplex =
        effectiveW >= (currentConfig.promoteThresholdPx || 165) ||
        (COMPLEX_TEX_PATTERN.test(tex) && tex.length >= 16);
      if (isComplex) {
        target.setAttribute('data-ga-promoted', 'true');
      } else {
        target.removeAttribute('data-ga-promoted');
      }
    });

    document.querySelectorAll('.katex-display').forEach((displayEl) => {
      const katexEl = displayEl.querySelector(':scope > .katex');
      if (!katexEl) return;
      katexEl.style.transform = '';
      katexEl.removeAttribute('data-ga-scaled');
      displayEl.style.overflowX = '';

      if (currentConfig.mathOverflowMode === 'scale') {
        const containerW = displayEl.clientWidth - 8;
        const contentW = katexEl.scrollWidth;
        if (containerW > 120 && contentW > containerW) {
          const rawRatio = containerW / contentW;
          const ratio = Math.max(0.55, rawRatio);
          katexEl.style.transform = \`scale(\${ratio.toFixed(3)})\`;
          katexEl.setAttribute('data-ga-scaled', 'true');
          // 完整缩放到容器内时隐藏残留的幽灵滚动条；触及最小缩放下限时保留滚动避免截断
          displayEl.style.overflowX = rawRatio >= 0.55 ? 'hidden' : 'auto';
        }
      }
    });
  }

  function scheduleMathPass(debounced) {
    if (debounced) {
      if (mutationTimer) clearTimeout(mutationTimer);
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        enhanceMathNodes();
      }, 180);
      return;
    }
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      enhanceMathNodes();
    });
  }

  function applyConfig(cfg) {
    currentConfig = { ...DEFAULT_CONFIG, ...cfg };
    let styleEl = document.getElementById(STYLE_ID);

    if (!currentConfig.enabled || !isCurrentSiteEnabled(currentConfig)) {
      if (styleEl) styleEl.remove();
      clearDomEnhancements();
      return;
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = buildCss(currentConfig);
    scheduleMathPass();
  }

  function init() {
    chrome.storage.local.get([STORAGE_KEY], (res) => {
      applyConfig(res[STORAGE_KEY] || DEFAULT_CONFIG);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        applyConfig(changes[STORAGE_KEY].newValue || DEFAULT_CONFIG);
      }
    });

    observer = new MutationObserver(() => {
      if (currentConfig.enabled) scheduleMathPass(true);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', () => scheduleMathPass(true));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`;
}

function generatePopupHtml(): string {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>AI Chat Appearance Settings</title>
    <link rel="stylesheet" href="popup.css" />
  </head>
  <body>
    <header class="top">
      <div class="title">AI Chat Appearance</div>
      <label class="switch">
        <input id="enabled" type="checkbox" checked />
        <span class="label-text" id="enabledLabel">已启用</span>
      </label>
    </header>

    <main class="body">
      <section class="group">
        <div class="group-title">生效站点（统一支持）</div>
        <label class="check-row"><input id="siteChatgpt" type="checkbox" /><span>https://chatgpt.com/*</span></label>
        <label class="check-row"><input id="siteGemini" type="checkbox" /><span>https://gemini.google.com/*</span></label>
        <label class="check-row"><input id="siteNotebooklm" type="checkbox" /><span>https://notebooklm.google.com/*</span></label>
      </section>

      <section class="group">
        <div class="group-title">数学公式（MathJaxify 治理）</div>
        <label class="slider-row">
          <div class="row-head"><span>独立公式倍率</span><output id="mathFontSizeVal">1.14x</output></div>
          <input id="mathFontSize" type="range" min="0.85" max="1.55" step="0.02" />
        </label>
        <label class="field">
          <span>超长公式处理</span>
          <select id="mathOverflowMode">
            <option value="scroll">横向平滑滚动</option>
            <option value="scale">等比缩放适配</option>
            <option value="wrap">智能软换行</option>
          </select>
        </label>
        <label class="check-row">
          <input id="preventInlineMathBreak" type="checkbox" />
          <span>禁止短行内公式在行尾折断成两半</span>
        </label>
        <label class="check-row">
          <input id="promoteComplexInlineMath" type="checkbox" />
          <span>复杂行内公式自动独立成块显示</span>
        </label>
      </section>

      <section class="group">
        <div class="group-title">字体、排版与布局（ViewTuner）</div>
        <label class="field">
          <span>字体族</span>
          <select id="fontFamily">
            <option value="native">系统原生无衬线</option>
            <option value="sans-cn">苹方 / 思源黑体</option>
            <option value="serif-academic">思源宋体学术衬线</option>
            <option value="mono-tech">等宽技术笔记体</option>
          </select>
        </label>
        <label class="slider-row">
          <div class="row-head"><span>正文字号</span><output id="fontSizeVal">16px</output></div>
          <input id="fontSize" type="range" min="13" max="22" step="1" />
        </label>
        <label class="slider-row">
          <div class="row-head"><span>正文行高</span><output id="lineHeightVal">1.85</output></div>
          <input id="lineHeight" type="range" min="1.35" max="2.2" step="0.05" />
        </label>
        <label class="slider-row">
          <div class="row-head"><span>段落间距</span><output id="paragraphSpacingVal">14px</output></div>
          <input id="paragraphSpacing" type="range" min="4" max="28" step="1" />
        </label>
        <label class="slider-row">
          <div class="row-head"><span>正文宽度</span><output id="contentWidthVal">84%</output></div>
          <input id="contentWidth" type="range" min="55" max="96" step="1" />
        </label>
        <label class="slider-row">
          <div class="row-head"><span>左侧栏宽度 (0=折叠)</span><output id="sidebarWidthVal">200px</output></div>
          <input id="sidebarWidth" type="range" min="0" max="300" step="4" />
        </label>
      </section>

      <section class="group">
        <div class="group-title">表格与主题</div>
        <label class="field">
          <span>表格溢出策略</span>
          <select id="tableOverflowMode">
            <option value="scroll">横向滚动防挤压</option>
            <option value="wrap">固定列宽自动换行</option>
          </select>
        </label>
        <label class="slider-row">
          <div class="row-head"><span>表格最小列宽</span><output id="tableMinColWidthVal">135px</output></div>
          <input id="tableMinColWidth" type="range" min="80" max="220" step="5" />
        </label>
        <label class="field">
          <span>阅读背景主题</span>
          <select id="themePreset">
            <option value="follow-native">跟随网页原生主题</option>
            <option value="gemini-dark">Gemini 原生深色</option>
            <option value="charcoal">柔暗护眼石墨</option>
            <option value="native-light">原生洁净浅白</option>
            <option value="paper">暖纸学术护眼</option>
            <option value="crisp">冷灰高对比白</option>
          </select>
        </label>
      </section>
    </main>

    <footer class="foot">
      <button id="restoreDefault" class="btn-secondary" type="button">恢复导出预设</button>
      <button id="resetNative" class="btn-secondary" type="button">暂停并恢复原生</button>
    </footer>

    <script src="popup.js"></script>
  </body>
</html>
`;
}

function generatePopupCss(): string {
  return `* { box-sizing: border-box; }
body {
  width: 332px;
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif;
  font-size: 13px;
  color: #e2e8f0;
  background: #0f172a;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #131b2e;
  border-bottom: 1px solid #1e293b;
}
.title { font-weight: 600; font-size: 14px; letter-spacing: -0.01em; color: #f8fafc; }
.switch { display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px; color: #cbd5e1; }
.body {
  max-height: 456px;
  overflow-y: auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.group {
  background: #161f33;
  border: 1px solid #243047;
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.group-title { font-size: 11px; font-weight: 600; color: #94a3b8; }
.field { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
.field select {
  width: 162px;
  padding: 4px 6px;
  border: 1px solid #334155;
  border-radius: 5px;
  background: #0f172a;
  color: #f1f5f9;
  font-size: 12px;
}
.slider-row { display: flex; flex-direction: column; gap: 3px; }
.row-head { display: flex; justify-content: space-between; font-size: 12px; color: #cbd5e1; }
.row-head output { font-family: ui-monospace, SFMono-Regular, monospace; color: #60a5fa; font-weight: 600; }
input[type="range"] { width: 100%; accent-color: #3b82f6; }
.check-row { display: flex; align-items: center; gap: 7px; font-size: 12px; color: #e2e8f0; cursor: pointer; }
.foot {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 10px 14px;
  background: #131b2e;
  border-top: 1px solid #1e293b;
}
.btn-secondary {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #334155;
  border-radius: 6px;
  background: #1e293b;
  color: #f8fafc;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.btn-secondary:hover { background: #334155; }
`;
}

function generatePopupJs(defaultConfig: AppearanceConfig): string {
  return `const STORAGE_KEY = 'aiChatAppearanceConfigV1';
const DEFAULT_CONFIG = ${JSON.stringify(defaultConfig, null, 2)};
const PALETTES = ${JSON.stringify(
    Object.fromEntries(
      THEME_PALETTES.map((p) => [
        p.id,
        {
          bgColor: p.bgColor,
          surfaceColor: p.surfaceColor,
          textColor: p.textColor,
          mutedTextColor: p.mutedTextColor,
          borderColor: p.borderColor,
        },
      ])
    ),
    null,
    2
  )};

let state = { ...DEFAULT_CONFIG };

function byId(id) {
  return document.getElementById(id);
}

function renderForm() {
  byId('enabled').checked = !!state.enabled;
  byId('enabledLabel').textContent = state.enabled ? '已启用' : '原生对比';
  const sites = state.targetSites || { chatgpt: true, gemini: true, notebooklm: true };
  byId('siteChatgpt').checked = !!sites.chatgpt;
  byId('siteGemini').checked = !!sites.gemini;
  byId('siteNotebooklm').checked = !!sites.notebooklm;

  byId('fontFamily').value = state.fontFamily;
  byId('fontSize').value = state.fontSize;
  byId('fontSizeVal').textContent = state.fontSize + 'px';
  byId('lineHeight').value = state.lineHeight;
  byId('lineHeightVal').textContent = Number(state.lineHeight).toFixed(2);
  byId('paragraphSpacing').value = state.paragraphSpacing;
  byId('paragraphSpacingVal').textContent = state.paragraphSpacing + 'px';
  byId('contentWidth').value = state.contentWidth;
  byId('contentWidthVal').textContent = state.contentWidth + '%';
  byId('sidebarWidth').value = state.sidebarWidth;
  byId('sidebarWidthVal').textContent = state.sidebarWidth === 0 ? '折叠' : state.sidebarWidth + 'px';
  byId('mathFontSize').value = state.mathFontSize;
  byId('mathFontSizeVal').textContent = Number(state.mathFontSize).toFixed(2) + 'x';
  byId('mathOverflowMode').value = state.mathOverflowMode;
  byId('preventInlineMathBreak').checked = !!state.preventInlineMathBreak;
  byId('promoteComplexInlineMath').checked = !!state.promoteComplexInlineMath;
  byId('tableOverflowMode').value = state.tableOverflowMode;
  byId('tableMinColWidth').value = state.tableMinColWidth || 135;
  byId('tableMinColWidthVal').textContent = (state.tableMinColWidth || 135) + 'px';
  byId('themePreset').value = PALETTES[state.themePreset] ? state.themePreset : 'gemini-dark';
}

function saveAndBroadcast() {
  // chrome.storage.onChanged 会自动同步所有已打开的目标标签页，避免重复触发 applyConfig
  chrome.storage.local.set({ [STORAGE_KEY]: state });
}

function updateField(key, value) {
  state = { ...state, [key]: value };
  if (key === 'themePreset' && PALETTES[value]) {
    state = { ...state, ...PALETTES[value] };
  }
  renderForm();
  saveAndBroadcast();
}

function updateSite(siteKey, checked) {
  state = {
    ...state,
    targetSites: {
      ...(state.targetSites || { chatgpt: true, gemini: true, notebooklm: true }),
      [siteKey]: checked,
    },
  };
  renderForm();
  saveAndBroadcast();
}

chrome.storage.local.get([STORAGE_KEY], (res) => {
  state = { ...DEFAULT_CONFIG, ...(res[STORAGE_KEY] || {}) };
  renderForm();
});

byId('enabled').addEventListener('change', (e) => updateField('enabled', e.target.checked));
byId('siteChatgpt').addEventListener('change', (e) => updateSite('chatgpt', e.target.checked));
byId('siteGemini').addEventListener('change', (e) => updateSite('gemini', e.target.checked));
byId('siteNotebooklm').addEventListener('change', (e) => updateSite('notebooklm', e.target.checked));
byId('fontFamily').addEventListener('change', (e) => updateField('fontFamily', e.target.value));
byId('fontSize').addEventListener('input', (e) => updateField('fontSize', Number(e.target.value)));
byId('lineHeight').addEventListener('input', (e) => updateField('lineHeight', Number(e.target.value)));
byId('paragraphSpacing').addEventListener('input', (e) => updateField('paragraphSpacing', Number(e.target.value)));
byId('contentWidth').addEventListener('input', (e) => updateField('contentWidth', Number(e.target.value)));
byId('sidebarWidth').addEventListener('input', (e) => updateField('sidebarWidth', Number(e.target.value)));
byId('mathFontSize').addEventListener('input', (e) => updateField('mathFontSize', Number(e.target.value)));
byId('mathOverflowMode').addEventListener('change', (e) => updateField('mathOverflowMode', e.target.value));
byId('preventInlineMathBreak').addEventListener('change', (e) => updateField('preventInlineMathBreak', e.target.checked));
byId('promoteComplexInlineMath').addEventListener('change', (e) => updateField('promoteComplexInlineMath', e.target.checked));
byId('tableOverflowMode').addEventListener('change', (e) => updateField('tableOverflowMode', e.target.value));
byId('tableMinColWidth').addEventListener('input', (e) => updateField('tableMinColWidth', Number(e.target.value)));
byId('themePreset').addEventListener('change', (e) => updateField('themePreset', e.target.value));

byId('restoreDefault').addEventListener('click', () => {
  state = { ...DEFAULT_CONFIG, enabled: true };
  renderForm();
  saveAndBroadcast();
});

byId('resetNative').addEventListener('click', () => {
  // 仅关闭总开关，不覆盖用户已调好的参数；若需还原预设可点左侧「恢复导出预设」
  state = { ...state, enabled: false };
  renderForm();
  saveAndBroadcast();
});
`;
}

function generateReadmeTxt(): string {
  return `AI Chat Appearance Settings — 离线 Chrome 扩展安装指南（免应用商店）
===================================================================
统一支持:
  - https://chatgpt.com/*
  - https://gemini.google.com/*
  - https://notebooklm.google.com/*

安装步骤（30 秒完成，无需访问 Chrome 应用商店）：
1. 将下载的 ai-chat-appearance-extension.zip 解压到本地固定文件夹。
2. 在 Chrome 地址栏输入 chrome://extensions 并回车。
3. 打开页面右上角的「开发者模式」开关。
4. 点击左上角「加载已解压的扩展程序」，选择刚才解压出来的文件夹即可。
5. 刷新 Gemini / ChatGPT / NotebookLM 页面立即生效；点击浏览器右上角扩展图标可按站点随时开关、微调参数或一键恢复原生外观。

隐私与开源说明：
- 参考整合 ViewTuner（布局主题）、MathJaxify（公式防断行与复杂公式独立成块）、Stylebot（CSS 变量 + 自定义规则）。
- 仅请求 Chrome 本地存储权限 (storage)，零后端请求、零数据追踪。
- 可按 MIT License 自由修改与二次分发。
`;
}

async function renderIconPngBlob(size: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Blob([], { type: 'image/png' });
  }

  const radius = Math.round(size * 0.22);
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(
    Math.round(size * 0.18),
    Math.round(size * 0.78),
    Math.round(size * 0.64),
    Math.max(2, Math.round(size * 0.08))
  );

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `600 ${Math.round(size * 0.44)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Aa', size / 2, size * 0.45);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob([], { type: 'image/png' })), 'image/png');
  });
}

export function getExtensionFilePreviews(config: AppearanceConfig): ExtensionFilePreview[] {
  return [
    {
      path: 'manifest.json',
      label: 'manifest.json',
      description: 'Manifest V3 清单：仅申请 storage 权限，统一声明 ChatGPT / Gemini / NotebookLM（弹窗可随时单独开关）',
      content: generateManifestJson(),
    },
    {
      path: 'content.js',
      label: 'content.js',
      description: '核心注入脚本：CSS 变量引擎 + 禁止短公式折断 + 复杂行内公式独立化 + 长公式自适应缩放',
      content: generateContentJs(config),
    },
    {
      path: 'popup.js',
      label: 'popup.js',
      description: '扩展弹窗逻辑：按站点开关、实时调节参数、chrome.storage.local 持久化与一键还原',
      content: generatePopupJs(config),
    },
    {
      path: 'popup.html',
      label: 'popup.html',
      description: '内置深色 Obsidian 风格精简设置面板',
      content: generatePopupHtml(),
    },
  ];
}

export async function downloadExtensionZip(config: AppearanceConfig): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('ai-chat-appearance-extension');
  if (!root) {
    throw new Error('Failed to initialize ZIP folder');
  }

  root.file('manifest.json', generateManifestJson());
  root.file('content.js', generateContentJs(config));
  root.file('popup.html', generatePopupHtml());
  root.file('popup.css', generatePopupCss());
  root.file('popup.js', generatePopupJs(config));
  root.file('README.txt', generateReadmeTxt());

  const iconsFolder = root.folder('icons');
  if (iconsFolder) {
    const [icon16, icon48, icon128] = await Promise.all([
      renderIconPngBlob(16),
      renderIconPngBlob(48),
      renderIconPngBlob(128),
    ]);
    iconsFolder.file('icon16.png', icon16);
    iconsFolder.file('icon48.png', icon48);
    iconsFolder.file('icon128.png', icon128);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'ai-chat-appearance-extension.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

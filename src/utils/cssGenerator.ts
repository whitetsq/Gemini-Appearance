import { AppearanceConfig, FONT_FAMILY_OPTIONS, SITE_DEFINITIONS } from '../types/appearance';

export interface CssExportOptions {
  format: 'raw' | 'stylus';
}

export function generateUnifiedCss(
  config: AppearanceConfig,
  options: CssExportOptions = { format: 'raw' }
): string {
  const fontStack = FONT_FAMILY_OPTIONS[config.fontFamily].stack;
  const isCustomTheme = config.themePreset !== 'follow-native';
  const activeDomains = SITE_DEFINITIONS.filter((s) => config.targetSites[s.key]).map((s) => s.host);
  const domainsLabel = activeDomains.length > 0 ? activeDomains.join(', ') : 'gemini.google.com';

  const cellPadding =
    config.tableCompactness === 'compact'
      ? '6px 10px'
      : config.tableCompactness === 'relaxed'
        ? '13px 16px'
        : '9px 13px';

  const mathOverflowCss =
    config.mathOverflowMode === 'wrap'
      ? `/* 长公式智能软换行（参考 MathJaxify 自动换行思路） */
.katex-display,
.math-block {
  max-width: 100% !important;
  overflow-x: visible !important;
}
.katex-display > .katex {
  white-space: normal !important;
  text-align: left !important;
  line-height: 1.75 !important;
}
.katex-display > .katex > .katex-html {
  display: inline !important;
  white-space: normal !important;
}
.katex-display > .katex > .katex-html > .base {
  display: inline-block !important;
  margin: 0.18em 0 !important;
}`
      : config.mathOverflowMode === 'scale'
        ? `/* 长公式自适应等比缩放（由扩展 content.js 动态计算比例） */
.katex-display,
.math-block {
  max-width: 100% !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
}
.katex-display > .katex {
  transform-origin: left center !important;
  display: inline-block !important;
}`
        : `/* 长公式横向平滑滚动，避免右侧截断 */
.katex-display,
.math-block {
  max-width: 100% !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  padding: 6px 4px !important;
  scrollbar-width: thin !important;
}`;

  const preventBreakCss = config.preventInlineMathBreak
    ? `/* 禁止短行内公式（含 Gemini .math-inline 包裹层）在行尾硬拆成两半 */
.math-inline:not([data-ga-promoted="true"]),
.katex:not(.katex-display .katex):not([data-ga-promoted="true"]),
.katex:not(.katex-display .katex):not([data-ga-promoted="true"]) .katex-html {
  white-space: nowrap !important;
  display: inline-block !important;
}
.math-inline:not([data-ga-promoted="true"]),
.katex:not(.katex-display .katex):not([data-ga-promoted="true"]) {
  padding: 0 0.14em !important;
}`
    : `/* 允许短行内公式按默认流折行 */`;

  const isLightTheme =
    config.themePreset === 'native-light' ||
    config.themePreset === 'paper' ||
    config.themePreset === 'crisp' ||
    (config.themePreset === 'custom' && parseInt(config.bgColor.slice(1, 3), 16) > 128);

  const themeCss = isCustomTheme
    ? `
/* 6. 主题（参考 ViewTuner）：跨明暗主题完整覆写，避免暗底切浅白时出现白字白底或底部黑雾 */
:root {
  color-scheme: ${isLightTheme ? 'light' : 'dark'} !important;
  --gem-sys-color--surface: var(--ga-bg) !important;
  --gem-sys-color--surface-dim: var(--ga-surface) !important;
  --gem-sys-color--surface-container: var(--ga-surface) !important;
  --gem-sys-color--surface-container-low: var(--ga-surface) !important;
  --gem-sys-color--surface-container-high: var(--ga-surface) !important;
  --gem-sys-color--surface-container-highest: var(--ga-border) !important;
  --gem-sys-color--on-surface: var(--ga-text) !important;
  --gem-sys-color--on-surface-variant: var(--ga-muted) !important;
  --gem-sys-color--outline: var(--ga-border) !important;
  --gem-sys-color--outline-variant: var(--ga-border) !important;
  --bard-color-surface: var(--ga-bg) !important;
  --bard-color-surface-container: var(--ga-surface) !important;
  --bard-color-on-surface: var(--ga-text) !important;
  --bard-color-on-surface-variant: var(--ga-muted) !important;
  --main-surface-primary: var(--ga-bg) !important;
  --main-surface-secondary: var(--ga-surface) !important;
  --sidebar-surface-primary: var(--ga-surface) !important;
  --text-primary: var(--ga-text) !important;
  --text-secondary: var(--ga-muted) !important;
}

body,
chat-app,
bard-sidenav-container,
bard-sidenav-content,
main,
.conversation-container,
.response-container,
notebook-app {
  background-color: var(--ga-bg) !important;
  color: var(--ga-text) !important;
}

bard-sidenav,
side-navigation-content,
.sidenav-with-history-container,
nav[aria-label],
pre,
code,
.code-block,
table thead,
.markdown table thead,
.prose table thead {
  background-color: var(--ga-surface) !important;
  border-color: var(--ga-border) !important;
  color: var(--ga-text) !important;
}

/* 左侧边栏文字、图标与选中态对比度修复 */
bard-sidenav,
bard-sidenav a,
bard-sidenav button,
bard-sidenav span,
bard-sidenav mat-icon,
side-navigation-content,
side-navigation-content a,
side-navigation-content button,
side-navigation-content span,
side-navigation-content mat-icon,
nav[aria-label] a,
nav[aria-label] span {
  color: var(--ga-text) !important;
}

bard-sidenav .selected,
bard-sidenav [aria-current="page"],
side-navigation-content .selected {
  background-color: var(--ga-border) !important;
  color: var(--ga-text) !important;
}

/* 正文、标题、表格单元格与公式文字对比度修复 */
model-response,
.markdown,
.markdown p,
.markdown li,
.markdown h1,
.markdown h2,
.markdown h3,
.markdown h4,
.markdown strong,
.markdown td,
.markdown th,
.prose,
.prose p,
.prose li,
.prose td,
.prose th,
.model-response-text,
.message-text-content,
.katex {
  color: var(--ga-text) !important;
}

model-response,
.markdown,
.prose,
.message-text-content {
  filter: contrast(${config.contrastBoost.toFixed(2)});
}

/* 修复底部输入框容器与暗色渐变遮罩（消除浅色主题下的底部黑雾） */
input-container,
.input-area-container,
.bottom-container,
chat-window-content::after,
.input-gradient,
[class*="input-area"]::before,
[class*="bottom-gradient"] {
  background: var(--ga-bg) !important;
  background-image: none !important;
}

.input-area,
.text-input-field,
rich-textarea,
.ql-editor,
#prompt-textarea {
  background-color: var(--ga-surface) !important;
  color: var(--ga-text) !important;
  border-color: var(--ga-border) !important;
}

.input-area button,
.input-area mat-icon,
.text-input-field button,
.text-input-field mat-icon {
  color: var(--ga-text) !important;
}`
    : `
/* 6. 主题：跟随网页原生配色，仅应用对比度微调 */
model-response,
.markdown,
.prose,
.message-text-content {
  filter: contrast(${config.contrastBoost.toFixed(2)});
}`;

  const customBlock = config.customCss.trim()
    ? `\n/* Stylebot 风格自定义附加规则 */\n${config.customCss.trim()}\n`
    : '';

  const body = `/* ==========================================================================
   AI Chat Appearance — 统一支持 Gemini / ChatGPT / NotebookLM 网页对话
   适用站点: ${domainsLabel}
   参考整合: ViewTuner(布局主题) + MathJaxify(公式治理) + Stylebot(样式覆写)
   特性: 单一 CSS 变量表注入，关闭或移除后 100% 恢复原生界面
   ========================================================================== */

:root {
  --ga-font-family: ${fontStack};
  --ga-font-size: ${config.fontSize}px;
  --ga-font-weight: ${config.fontWeight};
  --ga-letter-spacing: ${config.letterSpacing}em;
  --ga-line-height: ${config.lineHeight};
  --ga-paragraph-gap: ${config.paragraphSpacing}px;
  --ga-heading-scale: ${config.headingScale};
  --ga-content-width: ${config.contentWidth}%;
  --ga-sidebar-width: ${config.sidebarWidth}px;
  --ga-content-padding: ${config.contentPadding}px;
  --ga-math-scale: ${config.mathFontSize}em;
  --ga-math-block-gap: ${config.mathBlockSpacing}px;
  --ga-table-min-col: ${config.tableMinColWidth}px;
  --ga-bg: ${config.bgColor};
  --ga-surface: ${config.surfaceColor};
  --ga-text: ${config.textColor};
  --ga-muted: ${config.mutedTextColor};
  --ga-border: ${config.borderColor};
}

/* 1. 字体 & 2. 排版：仅精准作用于正文文字标签，绝不污染 mat-icon / google-symbols 图标字体 */
.markdown p,
.markdown li,
.markdown h1,
.markdown h2,
.markdown h3,
.markdown h4,
.markdown blockquote,
.markdown td,
.markdown th,
.prose p,
.prose li,
.prose h1,
.prose h2,
.prose h3,
.prose h4,
.prose blockquote,
.prose td,
.prose th,
.model-response-text p,
.model-response-text li,
.message-text-content p,
.message-text-content li {
  font-family: var(--ga-font-family) !important;
  font-size: var(--ga-font-size) !important;
  font-weight: var(--ga-font-weight) !important;
  letter-spacing: var(--ga-letter-spacing) !important;
  line-height: var(--ga-line-height) !important;
}

/* 保护 Google Symbols / Material Icons 连字图标不被字间距或字体覆写破坏 */
mat-icon,
.mat-icon,
.google-symbols,
.material-icons,
.material-symbols-outlined,
.material-symbols-rounded,
[fonticon] {
  letter-spacing: normal !important;
  font-feature-settings: "liga" 1 !important;
}

.markdown p,
.prose p,
.model-response-text p,
.markdown li,
.prose li {
  margin-top: 0 !important;
  margin-bottom: var(--ga-paragraph-gap) !important;
  line-height: var(--ga-line-height) !important;
}

.markdown h1, .prose h1 { font-size: calc(var(--ga-font-size) * 1.55 * var(--ga-heading-scale)) !important; margin-top: 1.4em !important; margin-bottom: 0.6em !important; }
.markdown h2, .prose h2 { font-size: calc(var(--ga-font-size) * 1.32 * var(--ga-heading-scale)) !important; margin-top: 1.3em !important; margin-bottom: 0.55em !important; }
.markdown h3, .prose h3 { font-size: calc(var(--ga-font-size) * 1.15 * var(--ga-heading-scale)) !important; margin-top: 1.15em !important; margin-bottom: 0.45em !important; }

/* 3. 布局（ViewTuner 风格）：仅在外层主列容器设置百分比宽度，避免父子嵌套连乘缩窄与双倍留白 */
.conversation-container,
.chat-history,
.input-area-container,
[data-testid^="conversation-turn"] > div > div,
chat-panel .chat-message-pair {
  max-width: min(var(--ga-content-width), 1360px) !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: var(--ga-content-padding) !important;
  padding-right: var(--ga-content-padding) !important;
  box-sizing: border-box !important;
}

.response-container,
user-query,
model-response {
  max-width: 100% !important;
  box-sizing: border-box !important;
}

${
  config.sidebarWidth === 0
    ? `/* 折叠左侧边栏，最大化阅读画布 */
bard-sidenav,
side-navigation-v2,
.sidenav-with-history-container,
div[class*="sidebar"]:has(nav[aria-label]) {
  width: 0 !important;
  min-width: 0 !important;
  overflow: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}`
    : `bard-sidenav,
side-navigation-v2,
.sidenav-with-history-container {
  width: var(--ga-sidebar-width) !important;
  min-width: var(--ga-sidebar-width) !important;
  max-width: var(--ga-sidebar-width) !important;
}`
}

/* 4. 数学公式（MathJaxify + KaTeX 治理）：独立字号、防断行、溢出与独立块化 */
.katex {
  font-size: var(--ga-math-scale) !important;
  letter-spacing: 0 !important;
}

${preventBreakCss}

.katex-display,
.math-block {
  margin-top: var(--ga-math-block-gap) !important;
  margin-bottom: var(--ga-math-block-gap) !important;
}

${mathOverflowCss}

/* 复杂行内公式自动独立成块（兼容 Gemini .math-inline 与 ChatGPT .katex） */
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

/* 5. 表格：最小列宽、表头防挤压、单元格换行与横向滚动 */
.table-block,
table-block,
.markdown table,
.prose table {
  max-width: 100% !important;
  border-collapse: collapse !important;
}

.table-block,
table-block {
  display: block !important;
  overflow-x: ${config.tableOverflowMode === 'scroll' ? 'auto' : 'visible'} !important;
  width: 100% !important;
}

.markdown table,
.prose table {
  width: ${config.tableOverflowMode === 'scroll' ? 'max-content' : '100%'} !important;
  min-width: 100% !important;
  table-layout: ${config.tableOverflowMode === 'wrap' ? 'fixed' : 'auto'} !important;
}

.markdown table th,
.markdown table td,
.prose table th,
.prose table td {
  min-width: var(--ga-table-min-col) !important;
  padding: ${cellPadding} !important;
  white-space: ${config.tableCellWrap ? 'normal' : 'nowrap'} !important;
  overflow-wrap: ${config.tableCellWrap ? 'anywhere' : 'normal'} !important;
  word-break: ${config.tableCellWrap ? 'break-word' : 'normal'} !important;
  border: 1px solid var(--ga-border) !important;
  vertical-align: top !important;
}
${themeCss}${customBlock}`;

  if (options.format === 'stylus') {
    const domainsRule =
      activeDomains.length > 0
        ? activeDomains.map((d) => `domain("${d}")`).join(', ')
        : 'domain("gemini.google.com")';
    const indented = body
      .split('\n')
      .map((line) => (line.trim() ? `  ${line}` : ''))
      .join('\n');
    return `@-moz-document ${domainsRule} {\n${indented}\n}\n`;
  }

  return body;
}

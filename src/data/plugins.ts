export type SupportLevel = 'full' | 'partial' | 'none' | 'manual';

export interface ExtensionComparisonRow {
  id: string;
  name: string;
  positioning: string;
  storeDependent: string;
  fontAndType: SupportLevel;
  layoutAndSidebar: SupportLevel;
  mathSizeAndOverflow: SupportLevel;
  inlineMathPromote: SupportLevel;
  tableControl: SupportLevel;
  themeAndReset: SupportLevel;
  bloatRisk: string;
  verdict: string;
  highlight?: boolean;
}

export const EXTENSION_COMPARISON: ExtensionComparisonRow[] = [
  {
    id: 'ai-chat-appearance',
    name: 'AI Chat Appearance（本开源离线扩展）',
    positioning: '统一支持 Gemini / ChatGPT / NotebookLM 的纯外观轻量扩展',
    storeDependent: '免商店离线 .zip，解压即加载',
    fontAndType: 'full',
    layoutAndSidebar: 'full',
    mathSizeAndOverflow: 'full',
    inlineMathPromote: 'full',
    tableControl: 'full',
    themeAndReset: 'full',
    bloatRisk: '零冗余 · 仅 storage 权限 · 无后端',
    verdict: '首选：整合三类主流扩展核心能力，一次安装覆盖 8 大模块与数学推导痛点，无需依赖商店。',
    highlight: true,
  },
  {
    id: 'stylebot',
    name: 'Stylebot',
    positioning: '通用网页可视化点选 CSS 覆写工具',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'full',
    layoutAndSidebar: 'partial',
    mathSizeAndOverflow: 'manual',
    inlineMathPromote: 'none',
    tableControl: 'manual',
    themeAndReset: 'full',
    bloatRisk: '轻量开源，但需自行维护选择器',
    verdict: '点选易绑定到现代框架动态类名，长公式缩放与复杂行内公式独立化仍需额外脚本。',
  },
  {
    id: 'stylus',
    name: 'Stylus',
    positioning: '开源极简用户样式（UserCSS）管理器',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'manual',
    layoutAndSidebar: 'manual',
    mathSizeAndOverflow: 'manual',
    inlineMathPromote: 'none',
    tableControl: 'manual',
    themeAndReset: 'full',
    bloatRisk: '极轻量 · 零追踪',
    verdict: '适合配合本工具导出的纯 CSS 使用；但纯 CSS 无法按公式复杂度动态将行内公式独立化。',
  },
  {
    id: 'mathjaxify',
    name: 'Gemini MathJaxify',
    positioning: '将网页 KaTeX 重渲染为 MathJax 的公式插件',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'partial',
    layoutAndSidebar: 'none',
    mathSizeAndOverflow: 'full',
    inlineMathPromote: 'partial',
    tableControl: 'none',
    themeAndReset: 'partial',
    bloatRisk: '引入额外渲染引擎，流式输出偶发重排',
    verdict: '公式能力强，但缺少侧栏、表格与完整主题控制，往往需要叠装其他布局插件。',
  },
  {
    id: 'better-gemini',
    name: 'Better Gemini',
    positioning: '针对 Gemini 网页的界面美化与对话宽度扩展',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'full',
    layoutAndSidebar: 'partial',
    mathSizeAndOverflow: 'none',
    inlineMathPromote: 'none',
    tableControl: 'none',
    themeAndReset: 'full',
    bloatRisk: '轻量，偏重常规对话视图',
    verdict: '可改善普通聊天观感，但未针对 KaTeX 溢出、行内断行与多列宽表格专项治理。',
  },
  {
    id: 'viewtuner',
    name: 'Gemini ViewTuner',
    positioning: '提供多档宽度与背景主题的视觉调节扩展',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'partial',
    layoutAndSidebar: 'partial',
    mathSizeAndOverflow: 'none',
    inlineMathPromote: 'none',
    tableControl: 'partial',
    themeAndReset: 'full',
    bloatRisk: '较轻量，固定预设档位自由度有限',
    verdict: '开箱即用，但无法细粒度微调行高、字间距、独立公式倍率与行内公式独立化。',
  },
  {
    id: 'roomy',
    name: 'Roomy',
    positioning: '专注正文宽度与阅读密度的单功能小插件',
    storeDependent: '依赖 Chrome 应用商店',
    fontAndType: 'partial',
    layoutAndSidebar: 'partial',
    mathSizeAndOverflow: 'none',
    inlineMathPromote: 'none',
    tableControl: 'none',
    themeAndReset: 'partial',
    bloatRisk: '极轻量',
    verdict: '仅解决宽度与密度，不支持字体切换、数学公式独立排版及护眼主题。',
  },
];

export const ENGINEERING_FINDINGS = [
  {
    title: '01. 为什么点选式 CSS 工具在 AI 对话页容易失效',
    body: '主流 AI 网页应用广泛使用 Angular / React 动态编译类名与组件封装，鼠标点选生成的 CSS 路径容易在站点更新后失效。采用稳定语义容器标签（model-response、.markdown、.prose、.katex、table）配合单一 CSS 变量表注入，才能保证长期稳健。',
  },
  {
    title: '02. 为什么纯 CSS 解决不了“复杂行内公式独立化”',
    body: '当长段落中同时出现简单变量（如 $x$、$t$）与复杂期望/积分表达式时，纯 CSS 无法区分两者复杂度。通过在轻量 Content Script 中结合公式基准宽度与 LaTeX 运算符特征（\\mathbb、\\mathcal、\\int、\\sum、\\nabla、\\frac），可精准仅将复杂公式提升为独立块级显示，且不破坏原文本复制。',
  },
  {
    title: '03. 离线加载 Manifest V3 扩展的透明与安全优势',
    body: '通过浏览器本地直接打包标准 Manifest V3 源码，用户可在加载前完整审阅 manifest.json 与脚本源码（零远程代码、仅申请 storage 权限），并通过 Chrome 开发者模式离线加载，不受应用商店网络波动影响。',
  },
];

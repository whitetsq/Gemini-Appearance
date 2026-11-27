export type FontFamilyId = 'native' | 'sans-cn' | 'serif-academic' | 'mono-tech';
export type MathOverflowMode = 'scroll' | 'scale' | 'wrap';
export type TableOverflowMode = 'scroll' | 'wrap';
export type TableCompactness = 'compact' | 'normal' | 'relaxed';
export type ThemePresetId =
  | 'follow-native'
  | 'gemini-dark'
  | 'charcoal'
  | 'native-light'
  | 'paper'
  | 'crisp'
  | 'custom';

export interface TargetSitesConfig {
  chatgpt: boolean;
  gemini: boolean;
  notebooklm: boolean;
}

export interface AppearanceConfig {
  enabled: boolean;
  targetSites: TargetSitesConfig;

  // 1. 字体
  fontFamily: FontFamilyId;
  fontSize: number; // 13 - 22 px
  fontWeight: number; // 350 - 600
  letterSpacing: number; // -0.02 - 0.08 em

  // 2. 排版
  lineHeight: number; // 1.35 - 2.2
  paragraphSpacing: number; // 4 - 28 px
  headingScale: number; // 0.9 - 1.35

  // 3. 布局 (ViewTuner 风格)
  contentWidth: number; // 55 - 96 %
  sidebarWidth: number; // 0 (collapsed) or 140 - 300 px
  contentPadding: number; // 16 - 64 px

  // 4. 数学公式 (MathJaxify + KaTeX 治理)
  mathFontSize: number; // 0.85 - 1.55 em multiplier
  mathOverflowMode: MathOverflowMode;
  preventInlineMathBreak: boolean; // 禁止短行内公式在行尾硬断成两半
  promoteComplexInlineMath: boolean; // 复杂行内公式自动独立成块
  promoteThresholdPx: number; // 120 - 340 px
  mathBlockSpacing: number; // 8 - 32 px

  // 5. 表格
  tableOverflowMode: TableOverflowMode;
  tableCellWrap: boolean;
  tableMinColWidth: number; // 80 - 220 px
  tableCompactness: TableCompactness;

  // 6. 主题
  themePreset: ThemePresetId;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  contrastBoost: number; // 0.85 - 1.15

  // Stylebot 风格高级附加 CSS 扩展口
  customCss: string;
}

export interface AppearancePreset {
  id: string;
  name: string;
  summary: string;
  isCustom?: boolean;
  config: AppearanceConfig;
}

export const SITE_DEFINITIONS: Array<{
  key: keyof TargetSitesConfig;
  label: string;
  pattern: string;
  host: string;
}> = [
  { key: 'chatgpt', label: 'ChatGPT', pattern: 'https://chatgpt.com/*', host: 'chatgpt.com' },
  { key: 'gemini', label: 'Gemini', pattern: 'https://gemini.google.com/*', host: 'gemini.google.com' },
  {
    key: 'notebooklm',
    label: 'NotebookLM',
    pattern: 'https://notebooklm.google.com/*',
    host: 'notebooklm.google.com',
  },
];

export const FONT_FAMILY_OPTIONS: Record<
  FontFamilyId,
  { label: string; stack: string; note: string }
> = {
  native: {
    label: '系统原生无衬线',
    stack: '"Google Sans", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif',
    note: '贴近 Gemini / ChatGPT 默认字形',
  },
  'sans-cn': {
    label: '现代中文无衬线（苹方 / 思源）',
    stack: '"PingFang SC", "Noto Sans SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    note: '屏幕长对话与推导笔记清晰均匀',
  },
  'serif-academic': {
    label: '学术论文衬线（思源宋体 / Georgia）',
    stack: '"Noto Serif SC", "Songti SC", "Georgia", "Times New Roman", serif',
    note: '贴近论文与教材的阅读质感',
  },
  'mono-tech': {
    label: '技术笔记混合体（JetBrains + 思源黑）',
    stack: '"JetBrains Mono", "Noto Sans SC", "PingFang SC", monospace',
    note: '公式变量、代码与正文视觉一致',
  },
};

export interface ThemePalette {
  id: Exclude<ThemePresetId, 'custom'>;
  label: string;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  isDark: boolean;
}

export const THEME_PALETTES: ThemePalette[] = [
  {
    id: 'follow-native',
    label: '跟随网页原生主题（不改配色）',
    bgColor: '#131314',
    surfaceColor: '#1E1F20',
    textColor: '#E3E3E3',
    mutedTextColor: '#9AA0A6',
    borderColor: '#2D2F31',
    isDark: true,
  },
  {
    id: 'gemini-dark',
    label: 'Gemini 原生深色',
    bgColor: '#131314',
    surfaceColor: '#1E1F20',
    textColor: '#E3E3E3',
    mutedTextColor: '#9AA0A6',
    borderColor: '#2D2F31',
    isDark: true,
  },
  {
    id: 'charcoal',
    label: '柔暗护眼石墨',
    bgColor: '#181A1F',
    surfaceColor: '#21242B',
    textColor: '#D8DCE3',
    mutedTextColor: '#8E96A4',
    borderColor: '#2F343E',
    isDark: true,
  },
  {
    id: 'native-light',
    label: '原生洁净浅白',
    bgColor: '#FFFFFF',
    surfaceColor: '#F0F4F9',
    textColor: '#1F1F1F',
    mutedTextColor: '#5E5E5E',
    borderColor: '#E1E5EA',
    isDark: false,
  },
  {
    id: 'paper',
    label: '暖纸学术护眼',
    bgColor: '#FAF8F3',
    surfaceColor: '#F2EFE7',
    textColor: '#262420',
    mutedTextColor: '#666056',
    borderColor: '#E5DFD3',
    isDark: false,
  },
  {
    id: 'crisp',
    label: '冷灰高对比白',
    bgColor: '#F8FAFC',
    surfaceColor: '#EEF2F6',
    textColor: '#0F172A',
    mutedTextColor: '#475569',
    borderColor: '#DCE3EC',
    isDark: false,
  },
];

/**
 * Matches the user's real Gemini dark-mode conversation defaults:
 * narrow column, wide left sidebar, inline formulas splitting mid-line, no complex promotion.
 */
export const GEMINI_NATIVE_CONFIG: AppearanceConfig = {
  enabled: true,
  targetSites: {
    chatgpt: true,
    gemini: true,
    notebooklm: true,
  },
  fontFamily: 'native',
  fontSize: 15,
  fontWeight: 400,
  letterSpacing: 0,
  lineHeight: 1.55,
  paragraphSpacing: 8,
  headingScale: 1.0,
  contentWidth: 66,
  sidebarWidth: 268,
  contentPadding: 20,
  mathFontSize: 1.0,
  mathOverflowMode: 'scroll',
  preventInlineMathBreak: false,
  promoteComplexInlineMath: false,
  promoteThresholdPx: 175,
  mathBlockSpacing: 12,
  tableOverflowMode: 'scroll',
  tableCellWrap: true,
  tableMinColWidth: 80,
  tableCompactness: 'compact',
  themePreset: 'gemini-dark',
  bgColor: '#131314',
  surfaceColor: '#1E1F20',
  textColor: '#E3E3E3',
  mutedTextColor: '#9AA0A6',
  borderColor: '#2D2F31',
  contrastBoost: 1.0,
  customCss: '',
};

export const RECOMMENDED_MATH_CONFIG: AppearanceConfig = {
  enabled: true,
  targetSites: {
    chatgpt: true,
    gemini: true,
    notebooklm: true,
  },
  fontFamily: 'sans-cn',
  fontSize: 16,
  fontWeight: 420,
  letterSpacing: 0.015,
  lineHeight: 1.85,
  paragraphSpacing: 14,
  headingScale: 1.06,
  contentWidth: 84,
  sidebarWidth: 200,
  contentPadding: 32,
  mathFontSize: 1.14,
  mathOverflowMode: 'scroll',
  preventInlineMathBreak: true,
  promoteComplexInlineMath: true,
  promoteThresholdPx: 165,
  mathBlockSpacing: 18,
  tableOverflowMode: 'scroll',
  tableCellWrap: true,
  tableMinColWidth: 135,
  tableCompactness: 'normal',
  themePreset: 'charcoal',
  bgColor: '#181A1F',
  surfaceColor: '#21242B',
  textColor: '#D8DCE3',
  mutedTextColor: '#8E96A4',
  borderColor: '#2F343E',
  contrastBoost: 1.0,
  customCss: '',
};

export const BUILTIN_PRESETS: AppearancePreset[] = [
  {
    id: 'math-dark',
    name: '深色数学推导（推荐）',
    summary: '适配深色 AI 网页对话 · 禁止短公式断行 · 复杂期望/积分自动独立成块',
    config: RECOMMENDED_MATH_CONFIG,
  },
  {
    id: 'gemini-dark-clean',
    name: '保留原生配色仅调排版',
    summary: '不改站点原有明暗底色 · 仅放大字号、加宽版心与治理公式/表格',
    config: {
      ...RECOMMENDED_MATH_CONFIG,
      themePreset: 'follow-native',
      bgColor: '#131314',
      surfaceColor: '#1E1F20',
      textColor: '#E3E3E3',
      mutedTextColor: '#9AA0A6',
      borderColor: '#2D2F31',
    },
  },
  {
    id: 'paper-math',
    name: '浅色暖纸护眼',
    summary: '16px 暖纸底色 · 独立公式 1.15× · 白天长时阅读不易疲劳',
    config: {
      ...RECOMMENDED_MATH_CONFIG,
      fontWeight: 400,
      letterSpacing: 0.01,
      mathFontSize: 1.15,
      themePreset: 'paper',
      bgColor: '#FAF8F3',
      surfaceColor: '#F2EFE7',
      textColor: '#262420',
      mutedTextColor: '#666056',
      borderColor: '#E5DFD3',
    },
  },
  {
    id: 'wide-focus',
    name: '超宽沉浸去侧栏',
    summary: '折叠左侧栏 · 90% 宽画布 · 长公式自适应缩放适配',
    config: {
      ...RECOMMENDED_MATH_CONFIG,
      contentWidth: 90,
      sidebarWidth: 0,
      mathOverflowMode: 'scale',
      tableMinColWidth: 150,
    },
  },
  {
    id: 'gemini-native',
    name: '恢复原生默认外观',
    summary: '还原网页对话默认窄栏、行内公式混排与紧缩表头',
    config: GEMINI_NATIVE_CONFIG,
  },
];

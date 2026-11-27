import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AppearanceConfig,
  AppearancePreset,
  BUILTIN_PRESETS,
  FONT_FAMILY_OPTIONS,
  FontFamilyId,
  MathOverflowMode,
  SITE_DEFINITIONS,
  TableCompactness,
  TableOverflowMode,
  THEME_PALETTES,
  ThemePresetId,
} from '../types/appearance';

interface SettingsPanelProps {
  config: AppearanceConfig;
  customPresets: AppearancePreset[];
  activePresetId: string;
  onChange: (patch: Partial<AppearanceConfig>) => void;
  onApplyPreset: (preset: AppearancePreset) => void;
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  onResetNative: () => void;
  onImportJson: (raw: string) => void;
  onExportJson: () => void;
}

type SectionKey = 'sites' | 'math' | 'font' | 'layout' | 'table' | 'theme' | 'customCss';

interface SliderFieldProps {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
      <span className="font-mono-num font-medium text-blue-600 dark:text-blue-400">
        {valueLabel}
      </span>
    </div>
    <input
      type="range"
      className="studio-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </div>
);

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <label className="flex cursor-pointer items-start justify-between gap-3 py-1">
    <div className="min-w-0">
      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{label}</div>
      {description && (
        <div className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          {description}
        </div>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        checked ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  </label>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  config,
  customPresets,
  activePresetId,
  onChange,
  onApplyPreset,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  onResetNative,
  onImportJson,
  onExportJson,
}) => {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    sites: true,
    math: true,
    font: true,
    layout: false,
    table: false,
    theme: false,
    customCss: false,
  });

  const [savingPreset, setSavingPreset] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allPresets = [...BUILTIN_PRESETS, ...customPresets];

  const handleSavePresetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetNameInput.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed);
    setPresetNameInput('');
    setSavingPreset(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleThemeSelect = (id: ThemePresetId) => {
    const found = THEME_PALETTES.find((p) => p.id === id);
    if (found) {
      onChange({
        themePreset: found.id,
        bgColor: found.bgColor,
        surfaceColor: found.surfaceColor,
        textColor: found.textColor,
        mutedTextColor: found.mutedTextColor,
        borderColor: found.borderColor,
      });
    } else {
      onChange({ themePreset: 'custom' });
    }
  };

  const renderSectionHeader = (key: SectionKey, title: string, meta: string) => {
    const isOpen = openSections[key];
    return (
      <button
        type="button"
        onClick={() => toggleSection(key)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
      >
        <div className="flex items-center gap-2 min-w-0">
          {isOpen ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </span>
        </div>
        <span className="font-mono-num shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
          {meta}
        </span>
      </button>
    );
  };

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white lg:h-[calc(100vh-57px)] lg:w-[344px] lg:shrink-0 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-slate-900">
      {/* Presets & Persistence Header */}
      <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            外观方案预设
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSavingPreset((v) => !v)}
              title="将当前参数保存为自定义预设"
              className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Save className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onExportJson}
              title="导出 JSON 配置文件"
              className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="导入 JSON 配置文件"
              className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {allPresets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <div key={preset.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white dark:bg-blue-500'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset.name}
                </button>
                {preset.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomPreset(preset.id)}
                    title="删除此预设"
                    className="ml-0.5 rounded p-1 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {savingPreset && (
          <form onSubmit={handleSavePresetSubmit} className="mt-2.5 flex gap-1.5">
            <input
              type="text"
              value={presetNameInput}
              onChange={(e) => setPresetNameInput(e.target.value)}
              placeholder="输入方案名称，如 夜间公式精读"
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="whitespace-nowrap rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              保存
            </button>
          </form>
        )}
      </div>

      {/* Scrollable 8-Module Accordion */}
      <div className="ga-thin-scroll flex-1 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
        {/* 0. 生效站点 */}
        <div>
          {renderSectionHeader(
            'sites',
            '生效站点（统一支持）',
            `${Object.values(config.targetSites).filter(Boolean).length} / 3`
          )}
          {openSections.sites && (
            <div className="space-y-1.5 px-4 pb-3.5">
              {SITE_DEFINITIONS.map((site) => (
                <ToggleRow
                  key={site.key}
                  label={site.pattern}
                  checked={config.targetSites[site.key]}
                  onChange={(checked) =>
                    onChange({
                      targetSites: {
                        ...config.targetSites,
                        [site.key]: checked,
                      },
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* 1. 数学公式 (MathJaxify 治理) */}
        <div>
          {renderSectionHeader(
            'math',
            '数学公式（MathJaxify 治理）',
            `${config.mathFontSize.toFixed(2)}×`
          )}
          {openSections.math && (
            <div className="space-y-3.5 px-4 pb-4">
              <SliderField
                label="公式独立字号倍率"
                valueLabel={`${config.mathFontSize.toFixed(2)}×`}
                value={config.mathFontSize}
                min={0.85}
                max={1.55}
                step={0.02}
                onChange={(v) => onChange({ mathFontSize: v })}
              />

              <div className="space-y-1.5">
                <div className="text-xs text-slate-600 dark:text-slate-300">超长公式溢出处理</div>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {(
                    [
                      { id: 'scroll', label: '横向滚动' },
                      { id: 'scale', label: '等比缩放' },
                      { id: 'wrap', label: '智能断行' },
                    ] as Array<{ id: MathOverflowMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChange({ mathOverflowMode: mode.id })}
                      className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                        config.mathOverflowMode === mode.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <ToggleRow
                label="禁止短行内公式行尾折断"
                description="避免 p(x,z) = p(x|z)p(z) 等短公式被硬拆成两行"
                checked={config.preventInlineMathBreak}
                onChange={(checked) => onChange({ preventInlineMathBreak: checked })}
              />

              <ToggleRow
                label="复杂行内公式自动独立成块"
                description="将含期望、积分、梯度或超宽公式提升为居中块级显示"
                checked={config.promoteComplexInlineMath}
                onChange={(checked) => onChange({ promoteComplexInlineMath: checked })}
              />

              {config.promoteComplexInlineMath && (
                <SliderField
                  label="独立化触发宽度阈值"
                  valueLabel={`${config.promoteThresholdPx}px`}
                  value={config.promoteThresholdPx}
                  min={120}
                  max={340}
                  step={5}
                  onChange={(v) => onChange({ promoteThresholdPx: v })}
                />
              )}

              <SliderField
                label="公式块上下留白"
                valueLabel={`${config.mathBlockSpacing}px`}
                value={config.mathBlockSpacing}
                min={8}
                max={32}
                step={2}
                onChange={(v) => onChange({ mathBlockSpacing: v })}
              />
            </div>
          )}
        </div>

        {/* 2. 字体与排版 */}
        <div>
          {renderSectionHeader(
            'font',
            '字体与段落排版',
            `${config.fontSize}px · ${config.lineHeight.toFixed(2)}`
          )}
          {openSections.font && (
            <div className="space-y-3.5 px-4 pb-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-600 dark:text-slate-300">
                  正文字体族
                </label>
                <select
                  value={config.fontFamily}
                  onChange={(e) => onChange({ fontFamily: e.target.value as FontFamilyId })}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {(Object.keys(FONT_FAMILY_OPTIONS) as FontFamilyId[]).map((key) => (
                    <option key={key} value={key}>
                      {FONT_FAMILY_OPTIONS[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <SliderField
                label="正文字号"
                valueLabel={`${config.fontSize}px`}
                value={config.fontSize}
                min={13}
                max={22}
                step={1}
                onChange={(v) => onChange({ fontSize: v })}
              />
              <SliderField
                label="字重"
                valueLabel={`${config.fontWeight}`}
                value={config.fontWeight}
                min={350}
                max={600}
                step={10}
                onChange={(v) => onChange({ fontWeight: v })}
              />
              <SliderField
                label="字间距"
                valueLabel={`${config.letterSpacing.toFixed(3)}em`}
                value={config.letterSpacing}
                min={-0.02}
                max={0.08}
                step={0.005}
                onChange={(v) => onChange({ letterSpacing: v })}
              />
              <SliderField
                label="正文行高"
                valueLabel={config.lineHeight.toFixed(2)}
                value={config.lineHeight}
                min={1.35}
                max={2.2}
                step={0.05}
                onChange={(v) => onChange({ lineHeight: v })}
              />
              <SliderField
                label="段落 / 列表项间距"
                valueLabel={`${config.paragraphSpacing}px`}
                value={config.paragraphSpacing}
                min={4}
                max={28}
                step={1}
                onChange={(v) => onChange({ paragraphSpacing: v })}
              />
              <SliderField
                label="标题层级缩放"
                valueLabel={`${config.headingScale.toFixed(2)}×`}
                value={config.headingScale}
                min={0.9}
                max={1.35}
                step={0.02}
                onChange={(v) => onChange({ headingScale: v })}
              />
            </div>
          )}
        </div>

        {/* 3. 布局与侧栏 (ViewTuner 风格) */}
        <div>
          {renderSectionHeader(
            'layout',
            '布局与侧栏（ViewTuner）',
            `${config.contentWidth}% · ${config.sidebarWidth === 0 ? '折叠' : `${config.sidebarWidth}px`}`
          )}
          {openSections.layout && (
            <div className="space-y-3.5 px-4 pb-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-600 dark:text-slate-300">快捷正文宽度档位</div>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {[
                    { label: '窄', val: 66 },
                    { label: '标准', val: 76 },
                    { label: '宽', val: 84 },
                    { label: '超宽', val: 92 },
                  ].map((w) => (
                    <button
                      key={w.label}
                      type="button"
                      onClick={() => onChange({ contentWidth: w.val })}
                      className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        config.contentWidth === w.val
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <SliderField
                label="正文区域宽度"
                valueLabel={`${config.contentWidth}%`}
                value={config.contentWidth}
                min={55}
                max={96}
                step={1}
                onChange={(v) => onChange({ contentWidth: v })}
              />

              <SliderField
                label="左侧栏宽度（0 = 完全折叠）"
                valueLabel={config.sidebarWidth === 0 ? '已折叠' : `${config.sidebarWidth}px`}
                value={config.sidebarWidth}
                min={0}
                max={300}
                step={4}
                onChange={(v) => onChange({ sidebarWidth: v })}
              />

              <SliderField
                label="正文左右留白"
                valueLabel={`${config.contentPadding}px`}
                value={config.contentPadding}
                min={16}
                max={64}
                step={4}
                onChange={(v) => onChange({ contentPadding: v })}
              />
            </div>
          )}
        </div>

        {/* 4. 表格 */}
        <div>
          {renderSectionHeader(
            'table',
            '表格列宽与换行',
            `${config.tableMinColWidth}px`
          )}
          {openSections.table && (
            <div className="space-y-3.5 px-4 pb-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-600 dark:text-slate-300">宽表格溢出策略</div>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {(
                    [
                      { id: 'scroll', label: '横向滚动防挤压' },
                      { id: 'wrap', label: '固定列宽换行' },
                    ] as Array<{ id: TableOverflowMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChange({ tableOverflowMode: mode.id })}
                      className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                        config.tableOverflowMode === mode.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <ToggleRow
                label="允许单元格内文字换行"
                description="避免单行拉得过长或文字截断"
                checked={config.tableCellWrap}
                onChange={(checked) => onChange({ tableCellWrap: checked })}
              />

              <SliderField
                label="单元格最小列宽（防表头压扁）"
                valueLabel={`${config.tableMinColWidth}px`}
                value={config.tableMinColWidth}
                min={80}
                max={220}
                step={5}
                onChange={(v) => onChange({ tableMinColWidth: v })}
              />

              <div className="space-y-1.5">
                <div className="text-xs text-slate-600 dark:text-slate-300">表格内边距密度</div>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {(
                    [
                      { id: 'compact', label: '紧凑' },
                      { id: 'normal', label: '标准' },
                      { id: 'relaxed', label: '舒展' },
                    ] as Array<{ id: TableCompactness; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChange({ tableCompactness: item.id })}
                      className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        config.tableCompactness === item.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. 主题与对比度 */}
        <div>
          {renderSectionHeader(
            'theme',
            '主题底色与对比度',
            THEME_PALETTES.find((p) => p.id === config.themePreset)?.label || '自定义'
          )}
          {openSections.theme && (
            <div className="space-y-3.5 px-4 pb-4">
              <div className="grid grid-cols-1 gap-1.5">
                {THEME_PALETTES.map((palette) => {
                  const selected = config.themePreset === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => handleThemeSelect(palette.id)}
                      className={`flex items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 font-medium text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{palette.label}</span>
                      <span className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-black/15"
                          style={{ backgroundColor: palette.bgColor }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-black/15"
                          style={{ backgroundColor: palette.textColor }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <label className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span>自定义背景色</span>
                  <div className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700">
                    <input
                      type="color"
                      value={config.bgColor}
                      onChange={(e) =>
                        onChange({ themePreset: 'custom', bgColor: e.target.value })
                      }
                      className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono-num text-[11px]">{config.bgColor}</span>
                  </div>
                </label>

                <label className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span>自定义正文色</span>
                  <div className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700">
                    <input
                      type="color"
                      value={config.textColor}
                      onChange={(e) =>
                        onChange({ themePreset: 'custom', textColor: e.target.value })
                      }
                      className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono-num text-[11px]">{config.textColor}</span>
                  </div>
                </label>
              </div>

              <SliderField
                label="文字对比度微调"
                valueLabel={`${Math.round(config.contrastBoost * 100)}%`}
                value={config.contrastBoost}
                min={0.85}
                max={1.15}
                step={0.02}
                onChange={(v) => onChange({ contrastBoost: v })}
              />
            </div>
          )}
        </div>

        {/* 6. 高级自定义 CSS (Stylebot 风格扩展口) */}
        <div>
          {renderSectionHeader(
            'customCss',
            '高级自定义 CSS（Stylebot）',
            config.customCss.trim() ? '已配置' : '可选'
          )}
          {openSections.customCss && (
            <div className="space-y-2 px-4 pb-4">
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                可在此追加任意 CSS 规则，导出离线扩展时会自动合并注入目标网页。
              </p>
              <textarea
                rows={4}
                value={config.customCss}
                onChange={(e) => onChange({ customCss: e.target.value })}
                placeholder={`/* 例如隐藏页面底部免责声明 */\n.disclaimer { display: none !important; }`}
                className="font-mono-num w-full rounded-md border border-slate-300 bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer: Auto-persistence notice + One-Click Reset */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>参数已自动持久化到本地</span>
          <span>零后端 · 纯本地</span>
        </div>
        <button
          type="button"
          onClick={onResetNative}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          一键恢复网页原生默认外观
        </button>
      </div>
    </aside>
  );
};

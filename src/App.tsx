import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  AppearanceConfig,
  AppearancePreset,
  GEMINI_NATIVE_CONFIG,
  RECOMMENDED_MATH_CONFIG,
} from './types/appearance';
import { SettingsPanel } from './components/SettingsPanel';
import { NotebookPreview } from './components/NotebookPreview';
import { ExportView } from './components/ExportView';
import { ResearchView } from './components/ResearchView';
import { downloadExtensionZip } from './utils/extensionBuilder';

type AppView = 'workbench' | 'export' | 'research';

const STORAGE_CONFIG_KEY = 'aiChatAppearanceStudio_config_v2';
const STORAGE_PRESETS_KEY = 'aiChatAppearanceStudio_presets_v2';
const STORAGE_ACTIVE_PRESET_KEY = 'aiChatAppearanceStudio_activePreset_v2';
const STORAGE_SHELL_DARK_KEY = 'aiChatAppearanceStudio_shellDark_v2';

function loadStoredConfig(): AppearanceConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return RECOMMENDED_MATH_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AppearanceConfig>;
    return {
      ...RECOMMENDED_MATH_CONFIG,
      ...parsed,
      targetSites: {
        ...RECOMMENDED_MATH_CONFIG.targetSites,
        ...(parsed.targetSites || {}),
      },
    };
  } catch {
    return RECOMMENDED_MATH_CONFIG;
  }
}

function loadStoredPresets(): AppearancePreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('workbench');
  const [config, setConfig] = useState<AppearanceConfig>(() => loadStoredConfig());
  const [customPresets, setCustomPresets] = useState<AppearancePreset[]>(() => loadStoredPresets());
  const [activePresetId, setActivePresetId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_PRESET_KEY) || 'math-dark';
    } catch {
      return 'math-dark';
    }
  });
  const [shellDark, setShellDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_SHELL_DARK_KEY);
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', shellDark);
    try {
      localStorage.setItem(STORAGE_SHELL_DARK_KEY, String(shellDark));
    } catch {
      // Ignore quota errors
    }
  }, [shellDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // Ignore quota errors
    }
  }, [customPresets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_PRESET_KEY, activePresetId);
    } catch {
      // Ignore quota errors
    }
  }, [activePresetId]);

  const notify = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handlePatchConfig = (patch: Partial<AppearanceConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setActivePresetId('custom-dirty');
  };

  const handleApplyPreset = (preset: AppearancePreset) => {
    setConfig({
      ...preset.config,
      targetSites: { ...config.targetSites },
    });
    setActivePresetId(preset.id);
    notify(`已应用方案「${preset.name}」`);
  };

  const handleSaveCustomPreset = (name: string) => {
    const newPreset: AppearancePreset = {
      id: `custom-${Date.now()}`,
      name,
      summary: `${config.fontSize}px · 公式 ${config.mathFontSize.toFixed(2)}× · 宽 ${config.contentWidth}%`,
      isCustom: true,
      config: { ...config },
    };
    setCustomPresets((prev) => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
    notify(`已保存自定义方案「${name}」`);
  };

  const handleDeleteCustomPreset = (id: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
    if (activePresetId === id) setActivePresetId('custom-dirty');
    notify('已删除自定义方案');
  };

  const handleResetNative = () => {
    setConfig({
      ...GEMINI_NATIVE_CONFIG,
      targetSites: { ...config.targetSites },
    });
    setActivePresetId('gemini-native');
    notify('已恢复网页对话原生默认参数');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-chat-appearance-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('已导出 JSON 配置文件');
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        notify('无效的 JSON 配置文件');
        return;
      }

      const clampNum = (val: unknown, min: number, max: number, fallback: number) =>
        typeof val === 'number' && Number.isFinite(val)
          ? Math.min(max, Math.max(min, val))
          : fallback;

      const validHex = (val: unknown, fallback: string) =>
        typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;

      const pickEnum = <T extends string>(val: unknown, allowed: readonly T[], fallback: T): T =>
        typeof val === 'string' && (allowed as readonly string[]).includes(val)
          ? (val as T)
          : fallback;

      setConfig((prev) => {
        const sitesRaw =
          typeof parsed.targetSites === 'object' && parsed.targetSites !== null
            ? (parsed.targetSites as Record<string, unknown>)
            : {};

        return {
          ...prev,
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : prev.enabled,
          targetSites: {
            chatgpt:
              typeof sitesRaw.chatgpt === 'boolean' ? sitesRaw.chatgpt : prev.targetSites.chatgpt,
            gemini:
              typeof sitesRaw.gemini === 'boolean' ? sitesRaw.gemini : prev.targetSites.gemini,
            notebooklm:
              typeof sitesRaw.notebooklm === 'boolean'
                ? sitesRaw.notebooklm
                : prev.targetSites.notebooklm,
          },
          fontFamily: pickEnum(
            parsed.fontFamily,
            ['native', 'sans-cn', 'serif-academic', 'mono-tech'] as const,
            prev.fontFamily
          ),
          fontSize: clampNum(parsed.fontSize, 13, 22, prev.fontSize),
          fontWeight: clampNum(parsed.fontWeight, 350, 600, prev.fontWeight),
          letterSpacing: clampNum(parsed.letterSpacing, -0.02, 0.08, prev.letterSpacing),
          lineHeight: clampNum(parsed.lineHeight, 1.35, 2.2, prev.lineHeight),
          paragraphSpacing: clampNum(parsed.paragraphSpacing, 4, 28, prev.paragraphSpacing),
          headingScale: clampNum(parsed.headingScale, 0.9, 1.35, prev.headingScale),
          contentWidth: clampNum(parsed.contentWidth, 55, 96, prev.contentWidth),
          sidebarWidth: clampNum(parsed.sidebarWidth, 0, 300, prev.sidebarWidth),
          contentPadding: clampNum(parsed.contentPadding, 16, 64, prev.contentPadding),
          mathFontSize: clampNum(parsed.mathFontSize, 0.85, 1.55, prev.mathFontSize),
          mathOverflowMode: pickEnum(
            parsed.mathOverflowMode,
            ['scroll', 'scale', 'wrap'] as const,
            prev.mathOverflowMode
          ),
          preventInlineMathBreak:
            typeof parsed.preventInlineMathBreak === 'boolean'
              ? parsed.preventInlineMathBreak
              : prev.preventInlineMathBreak,
          promoteComplexInlineMath:
            typeof parsed.promoteComplexInlineMath === 'boolean'
              ? parsed.promoteComplexInlineMath
              : prev.promoteComplexInlineMath,
          promoteThresholdPx: clampNum(parsed.promoteThresholdPx, 120, 340, prev.promoteThresholdPx),
          mathBlockSpacing: clampNum(parsed.mathBlockSpacing, 8, 32, prev.mathBlockSpacing),
          tableOverflowMode: pickEnum(
            parsed.tableOverflowMode,
            ['scroll', 'wrap'] as const,
            prev.tableOverflowMode
          ),
          tableCellWrap:
            typeof parsed.tableCellWrap === 'boolean' ? parsed.tableCellWrap : prev.tableCellWrap,
          tableMinColWidth: clampNum(parsed.tableMinColWidth, 80, 220, prev.tableMinColWidth),
          tableCompactness: pickEnum(
            parsed.tableCompactness,
            ['compact', 'normal', 'relaxed'] as const,
            prev.tableCompactness
          ),
          themePreset: pickEnum(
            parsed.themePreset,
            ['follow-native', 'gemini-dark', 'charcoal', 'native-light', 'paper', 'crisp', 'custom'] as const,
            prev.themePreset
          ),
          bgColor: validHex(parsed.bgColor, prev.bgColor),
          surfaceColor: validHex(parsed.surfaceColor, prev.surfaceColor),
          textColor: validHex(parsed.textColor, prev.textColor),
          mutedTextColor: validHex(parsed.mutedTextColor, prev.mutedTextColor),
          borderColor: validHex(parsed.borderColor, prev.borderColor),
          contrastBoost: clampNum(parsed.contrastBoost, 0.85, 1.15, prev.contrastBoost),
          customCss:
            typeof parsed.customCss === 'string'
              ? parsed.customCss.slice(0, 8000)
              : prev.customCss,
        };
      });
      setActivePresetId('custom-dirty');
      notify('已校验并导入配置');
    } catch {
      notify('解析 JSON 失败，请检查文件格式');
    }
  };

  const handleDownloadZip = async () => {
    if (isExportingZip) return;
    setIsExportingZip(true);
    try {
      await downloadExtensionZip(config);
      notify('离线 Chrome 扩展包 (.zip) 已开始下载，解压后即可本地加载');
    } catch {
      notify('打包扩展失败，请重试');
    } finally {
      setIsExportingZip(false);
    }
  };

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'workbench', label: '排版工作台' },
    { id: 'export', label: '导出离线插件' },
    { id: 'research', label: '插件调研对比' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 flex h-[57px] items-center justify-between gap-8 border-b border-slate-200 bg-white px-5 dark:border-slate-800 dark:bg-slate-900">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => setActiveView('workbench')}
          className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
        >
          AI Chat Appearance
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="flex items-center gap-6 overflow-x-auto text-sm font-medium">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-4 transition-colors ${
                  active
                    ? 'border-blue-600 text-slate-900 dark:border-blue-500 dark:text-slate-100'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="shrink-0">
          <button
            type="button"
            disabled={isExportingZip}
            onClick={handleDownloadZip}
            className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Download className="h-3.5 w-3.5" />
            {isExportingZip ? '打包中...' : '下载离线插件'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      {activeView === 'workbench' && (
        <main className="flex flex-col lg:flex-row">
          <SettingsPanel
            config={config}
            customPresets={customPresets}
            activePresetId={activePresetId}
            onChange={handlePatchConfig}
            onApplyPreset={handleApplyPreset}
            onSaveCustomPreset={handleSaveCustomPreset}
            onDeleteCustomPreset={handleDeleteCustomPreset}
            onResetNative={handleResetNative}
            onImportJson={handleImportJson}
            onExportJson={handleExportJson}
          />
          <NotebookPreview
            config={config}
            shellDark={shellDark}
            onToggleShellDark={() => setShellDark((v) => !v)}
            onResetNative={handleResetNative}
          />
        </main>
      )}

      {activeView === 'export' && (
        <ExportView
          config={config}
          isExportingZip={isExportingZip}
          onDownloadZip={handleDownloadZip}
          onNotify={notify}
        />
      )}

      {activeView === 'research' && (
        <ResearchView
          onGoWorkbench={() => setActiveView('workbench')}
          onGoExport={() => setActiveView('export')}
        />
      )}

      {/* Non-blocking completion toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

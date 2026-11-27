import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, FolderArchive, ShieldCheck } from 'lucide-react';
import { AppearanceConfig, SITE_DEFINITIONS } from '../types/appearance';
import { generateUnifiedCss } from '../utils/cssGenerator';
import { getExtensionFilePreviews } from '../utils/extensionBuilder';

interface ExportViewProps {
  config: AppearanceConfig;
  isExportingZip: boolean;
  onDownloadZip: () => void;
  onNotify: (message: string) => void;
}

export const ExportView: React.FC<ExportViewProps> = ({
  config,
  isExportingZip,
  onDownloadZip,
  onNotify,
}) => {
  const [exportTab, setExportTab] = useState<'extension' | 'css'>('extension');
  const [cssFormat, setCssFormat] = useState<'raw' | 'stylus'>('raw');
  const [activeFilePath, setActiveFilePath] = useState<string>('manifest.json');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const extensionFiles = useMemo(() => getExtensionFilePreviews(config), [config]);
  const activeFile =
    extensionFiles.find((f) => f.path === activeFilePath) || extensionFiles[0];

  const compiledCss = useMemo(
    () => generateUnifiedCss(config, { format: cssFormat }),
    [config, cssFormat]
  );

  const enabledSites = SITE_DEFINITIONS.filter((s) => config.targetSites[s.key]);

  const handleCopyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`已复制${label}`);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify('复制失败，请手动选中代码复制');
    }
  };

  const handleDownloadCssFile = () => {
    const blob = new Blob([compiledCss], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cssFormat === 'stylus' ? 'ai-chat-appearance.user.css' : 'ai-chat-appearance.css';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('已下载 CSS 样式文件');
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Section Header & Mode Switch */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            导出离线扩展与样式代码
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            将当前调校好的全部参数打包为免商店离线 Chrome 扩展（Manifest V3），或导出干净的 Stylus / Stylebot CSS。
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setExportTab('extension')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              exportTab === 'extension'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FolderArchive className="h-3.5 w-3.5" />
            离线 Chrome 插件 (.zip)
          </button>
          <button
            type="button"
            onClick={() => setExportTab('css')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              exportTab === 'css'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileCode className="h-3.5 w-3.5" />
            Stylus / Stylebot 纯 CSS
          </button>
        </div>
      </div>

      {exportTab === 'extension' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Download CTA + 3-Step Offline Loading Guide */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  AI Chat Appearance (MV3 离线包)
                </h2>
                <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  ~14 KB
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>仅申请本地 storage 权限 · 无后端请求 · 零追踪</span>
              </div>

              <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">统一生效站点</dt>
                  <dd className="font-mono-num text-right text-slate-900 dark:text-slate-100">
                    {enabledSites.length > 0
                      ? enabledSites.map((s) => s.host).join(' · ')
                      : '默认全部 3 个站点'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">正文与版心</dt>
                  <dd className="font-mono-num text-slate-900 dark:text-slate-100">
                    {config.fontSize}px · 行高 {config.lineHeight.toFixed(2)} · 宽 {config.contentWidth}%
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">数学公式策略</dt>
                  <dd className="font-mono-num text-slate-900 dark:text-slate-100">
                    {config.mathFontSize.toFixed(2)}× ·{' '}
                    {config.promoteComplexInlineMath ? '复杂公式独立化' : '保持行内'} ·{' '}
                    {config.preventInlineMathBreak ? '防行尾断行' : '默认折行'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">内置弹窗调节</dt>
                  <dd className="text-slate-900 dark:text-slate-100">
                    安装后可随时微调与一键恢复原生
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={isExportingZip}
                onClick={onDownloadZip}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Download className="h-4 w-4" />
                {isExportingZip ? '正在打包 .zip...' : '下载离线 Chrome 扩展 (.zip)'}
              </button>
            </div>

            {/* 3-Step Offline Installation Guide */}
            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                30 秒免商店本地安装步骤
              </h3>
              <ol className="mt-4 space-y-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li className="flex gap-3">
                  <span className="font-mono-num shrink-0 font-semibold text-blue-600 dark:text-blue-400">
                    01.
                  </span>
                  <span>
                    点击上方按钮下载{' '}
                    <code className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                      ai-chat-appearance-extension.zip
                    </code>{' '}
                    并解压到本地固定目录（例如「文档」下，后续请勿删除该文件夹）。
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono-num shrink-0 font-semibold text-blue-600 dark:text-blue-400">
                    02.
                  </span>
                  <span>
                    在 Chrome 地址栏输入{' '}
                    <code className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                      chrome://extensions
                    </code>{' '}
                    回车，打开右上角的「开发者模式」开关。
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono-num shrink-0 font-semibold text-blue-600 dark:text-blue-400">
                    03.
                  </span>
                  <span>
                    点击左上角「加载已解压的扩展程序」，选中解压出的文件夹，刷新 Gemini / ChatGPT / NotebookLM 页面即可生效。
                  </span>
                </li>
              </ol>
            </div>
          </div>

          {/* Right: Transparent Source Inspector */}
          <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
              <div className="flex items-center gap-1 overflow-x-auto">
                {extensionFiles.map((file) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setActiveFilePath(file.path)}
                    className={`font-mono-num whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      activeFile.path === file.path
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {file.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopyText(activeFile.path, activeFile.content, activeFile.label)}
                className="flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copiedKey === activeFile.path ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    复制源码
                  </>
                )}
              </button>
            </div>

            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              {activeFile.description}
            </div>

            <pre className="ga-thin-scroll font-mono-num max-h-[540px] flex-1 overflow-auto bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      ) : (
        /* Pure CSS Export for Stylus / Stylebot */
        <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setCssFormat('raw')}
                  className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    cssFormat === 'raw'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Stylebot / 纯 CSS
                </button>
                <button
                  type="button"
                  onClick={() => setCssFormat('stylus')}
                  className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    cssFormat === 'stylus'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Stylus (@-moz-document)
                </button>
              </div>
              <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
                注：纯 CSS 无法检测复杂行内公式长度并自动独立化，完整体验推荐使用离线扩展包
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadCssFile}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                下载 .css
              </button>
              <button
                type="button"
                onClick={() => handleCopyText('css-code', compiledCss, '完整 CSS 代码')}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {copiedKey === 'css-code' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    已复制 CSS
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    一键复制 CSS
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="ga-thin-scroll font-mono-num max-h-[560px] overflow-auto bg-slate-950 p-5 text-xs leading-relaxed text-slate-200">
            <code>{compiledCss}</code>
          </pre>
        </div>
      )}
    </div>
  );
};

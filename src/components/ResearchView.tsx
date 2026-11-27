import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ENGINEERING_FINDINGS,
  EXTENSION_COMPARISON,
  SupportLevel,
} from '../data/plugins';

interface ResearchViewProps {
  onGoWorkbench: () => void;
  onGoExport: () => void;
}

const SUPPORT_LABEL: Record<SupportLevel, { text: string; className: string }> = {
  full: {
    text: '完整支持',
    className: 'font-medium text-emerald-700 dark:text-emerald-400',
  },
  partial: {
    text: '部分支持',
    className: 'text-amber-700 dark:text-amber-400',
  },
  manual: {
    text: '需手写 CSS',
    className: 'text-slate-600 dark:text-slate-400',
  },
  none: {
    text: '不支持',
    className: 'text-slate-400 dark:text-slate-500',
  },
};

export const ResearchView: React.FC<ResearchViewProps> = ({
  onGoWorkbench,
  onGoExport,
}) => {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            市场插件调研与融合架构分析
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            为什么混装 Stylebot + MathJaxify + ViewTuner 容易冲突，而将其核心能力收敛为一个统一支持 Gemini、ChatGPT 与 NotebookLM 的轻量离线扩展更干净稳定。
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoWorkbench}
            className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            回到排版工作台
          </button>
          <button
            type="button"
            onClick={onGoExport}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            直接导出离线插件
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* High-Density Comparison Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="ga-thin-scroll overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">插件 / 方案</th>
                <th className="px-3 py-3 font-semibold">安装方式</th>
                <th className="px-3 py-3 font-semibold">字体与排版</th>
                <th className="px-3 py-3 font-semibold">布局与侧栏</th>
                <th className="px-3 py-3 font-semibold">公式字号与溢出</th>
                <th className="px-3 py-3 font-semibold">复杂行内独立化</th>
                <th className="px-3 py-3 font-semibold">表格治理</th>
                <th className="px-3 py-3 font-semibold">主题与还原</th>
                <th className="px-4 py-3 font-semibold">综合结论</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {EXTENSION_COMPARISON.map((row) => {
                const renderCell = (level: SupportLevel) => {
                  const item = SUPPORT_LABEL[level];
                  return <td className={`px-3 py-3 whitespace-nowrap ${item.className}`}>{item.text}</td>;
                };

                return (
                  <tr
                    key={row.id}
                    className={
                      row.highlight
                        ? 'bg-blue-50/50 dark:bg-blue-950/25'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {row.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {row.positioning}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 align-top text-slate-600 dark:text-slate-300">
                      {row.storeDependent}
                    </td>
                    {renderCell(row.fontAndType)}
                    {renderCell(row.layoutAndSidebar)}
                    {renderCell(row.mathSizeAndOverflow)}
                    {renderCell(row.inlineMathPromote)}
                    {renderCell(row.tableControl)}
                    {renderCell(row.themeAndReset)}
                    <td className="max-w-[260px] px-4 py-3.5 align-top leading-relaxed text-slate-600 dark:text-slate-300">
                      {row.verdict}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Three-Plugin Synthesis Architecture */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-blue-600 dark:text-blue-400">
            吸收 MathJaxify 的公式治理思路
          </div>
          <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            不重渲染引擎，但彻底根治公式混乱
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            保留站点原生 KaTeX 极速渲染与复制体验，通过禁止短行内公式行尾折断（nowrap）、启发式将复杂期望/梯度行内公式提升为居中块级、以及长公式滚动/缩放/断行三种策略，直接解决数学推导阅读混乱。
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-blue-600 dark:text-blue-400">
            吸收 ViewTuner 的布局与视觉体验
          </div>
          <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            宽屏版心、侧栏宽度、多套护眼主题
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            提供窄/标准/宽/超宽快捷档位与自由滑块、侧栏一键折叠、表格最小列宽保护（防止第一列四字强行折两行），以及 Gemini 原生暗色、柔暗石墨与暖纸护眼主题。
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-blue-600 dark:text-blue-400">
            吸收 Stylebot 的自由度与可逆性
          </div>
          <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            单一样式表注入 + 自定义 CSS 扩展口
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            全部规则收敛在一个带 ID 的 CSS 变量样式表内，保留 Stylebot 风格高级附加 CSS 输入框，同时关闭总开关或点击一键恢复即可 1ms 无残留还原官方原生页面。
          </p>
        </div>
      </div>

      {/* Engineering Findings */}
      <div className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          关键技术判断说明
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ENGINEERING_FINDINGS.map((finding) => (
            <div
              key={finding.title}
              className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {finding.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {finding.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

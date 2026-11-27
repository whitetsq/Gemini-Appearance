import React, { useMemo, useState } from 'react';
import {
  FileText,
  MessageSquare,
  Moon,
  PanelLeft,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import {
  AppearanceConfig,
  FONT_FAMILY_OPTIONS,
  GEMINI_NATIVE_CONFIG,
} from '../types/appearance';
import { CHAT_SAMPLES, DEFAULT_CUSTOM_MARKDOWN, SampleId } from '../data/samples';
import { MathDisplayBlock, RichMathText } from './MathText';

interface NotebookPreviewProps {
  config: AppearanceConfig;
  shellDark: boolean;
  onToggleShellDark: () => void;
  onResetNative: () => void;
}

interface ParsedCustomBlock {
  type: 'h2' | 'h3' | 'paragraph' | 'display-math' | 'table';
  text?: string;
  latex?: string;
  headers?: string[];
  rows?: string[][];
}

function parseSimpleMarkdown(input: string): ParsedCustomBlock[] {
  const lines = input.split('\n');
  const blocks: ParsedCustomBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    // Display math block $$...$$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push({ type: 'display-math', latex: trimmed.slice(2, -2).trim() });
        i++;
        continue;
      }
      const mathLines: string[] = [trimmed.slice(2)];
      i++;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        mathLines.push(lines[i].trim().slice(0, -2));
        i++;
      }
      blocks.push({ type: 'display-math', latex: mathLines.join('\n').trim() });
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4) });
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3) });
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const splitRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = splitRow(trimmed);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Paragraph
    const para: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith('|')
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: para.join(' ') });
  }

  return blocks;
}

export const NotebookPreview: React.FC<NotebookPreviewProps> = ({
  config,
  shellDark,
  onToggleShellDark,
  onResetNative,
}) => {
  const [sampleId, setSampleId] = useState<SampleId>('math-derivation');
  const [compareNative, setCompareNative] = useState(false);
  const [customMarkdown, setCustomMarkdown] = useState(DEFAULT_CUSTOM_MARKDOWN);

  const activeConfig = compareNative ? GEMINI_NATIVE_CONFIG : config;
  const activeFontStack = FONT_FAMILY_OPTIONS[activeConfig.fontFamily].stack;

  const cellPadding =
    activeConfig.tableCompactness === 'compact'
      ? '6px 10px'
      : activeConfig.tableCompactness === 'relaxed'
        ? '13px 16px'
        : '9px 13px';

  const sample =
    sampleId === 'custom' ? CHAT_SAMPLES['math-derivation'] : CHAT_SAMPLES[sampleId];
  const parsedCustom = useMemo(() => parseSimpleMarkdown(customMarkdown), [customMarkdown]);

  const renderTable = (headers: string[], rows: string[][], key: React.Key) => (
    <div
      key={key}
      className="ga-thin-scroll my-4 w-full"
      style={{
        overflowX: activeConfig.tableOverflowMode === 'scroll' ? 'auto' : 'visible',
      }}
    >
      <table
        style={{
          width: activeConfig.tableOverflowMode === 'scroll' ? 'max-content' : '100%',
          minWidth: '100%',
          tableLayout: activeConfig.tableOverflowMode === 'wrap' ? 'fixed' : 'auto',
          borderCollapse: 'collapse',
          fontSize: `${Math.max(12, activeConfig.fontSize - 1)}px`,
          lineHeight: activeConfig.lineHeight * 0.92,
        }}
      >
        <thead>
          <tr style={{ backgroundColor: activeConfig.surfaceColor }}>
            {headers.map((h, idx) => (
              <th
                key={idx}
                className="text-left font-semibold"
                style={{
                  minWidth: `${activeConfig.tableMinColWidth}px`,
                  padding: cellPadding,
                  border: `1px solid ${activeConfig.borderColor}`,
                  color: activeConfig.textColor,
                  whiteSpace: activeConfig.tableCellWrap ? 'normal' : 'nowrap',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={cIdx === 0 ? 'font-medium' : ''}
                  style={{
                    minWidth: `${activeConfig.tableMinColWidth}px`,
                    padding: cellPadding,
                    border: `1px solid ${activeConfig.borderColor}`,
                    color: activeConfig.textColor,
                    verticalAlign: 'top',
                    whiteSpace: activeConfig.tableCellWrap ? 'normal' : 'nowrap',
                    overflowWrap: activeConfig.tableCellWrap ? 'anywhere' : 'normal',
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-slate-100/80 lg:h-[calc(100vh-57px)] dark:bg-slate-950">
      {/* Workspace Toolbar (below main Top Bar) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        {/* Sample Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              { id: 'math-derivation', label: '数学推导演示（ELBO）' },
              { id: 'optimizer-table', label: '多列宽表格演示' },
              { id: 'custom', label: '自定义粘贴试排' },
            ] as Array<{ id: SampleId; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSampleId(tab.id)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                sampleId === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Compare Native Toggle + Quick Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setCompareNative(false)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                !compareNative
                  ? 'bg-blue-600 text-white dark:bg-blue-500'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              优化后效果
            </button>
            <button
              type="button"
              onClick={() => setCompareNative(true)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                compareNative
                  ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              原生乱排版对比
            </button>
          </div>

          <button
            type="button"
            onClick={onResetNative}
            title="将全部参数重置为原生默认"
            className="flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置
          </button>

          <button
            type="button"
            onClick={onToggleShellDark}
            title={shellDark ? '切换工作台为浅色外壳' : '切换工作台为深色外壳'}
            className="flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {shellDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Live Browser Simulation Canvas */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border shadow-xs transition-colors"
          style={{
            backgroundColor: activeConfig.bgColor,
            borderColor: activeConfig.borderColor,
            color: activeConfig.textColor,
          }}
        >
          {/* Simulated AI Chat Top Strip */}
          <div
            className="flex items-center justify-between border-b px-4 py-2 text-xs"
            style={{
              backgroundColor: activeConfig.surfaceColor,
              borderColor: activeConfig.borderColor,
              color: activeConfig.mutedTextColor,
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-num truncate">gemini.google.com/app</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{sample.chatTitle}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0 font-mono-num text-[11px]">
              <span>
                {compareNative
                  ? '对比态：网页原生默认'
                  : `正文 ${activeConfig.fontSize}px · 公式 ${activeConfig.mathFontSize.toFixed(2)}× · 宽 ${activeConfig.contentWidth}%`}
              </span>
            </div>
          </div>

          {/* Simulated Split: Left Chat Sidebar + Main Reading Canvas */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* Simulated Left Sidebar */}
            {activeConfig.sidebarWidth > 0 && (
              <div
                className="hidden shrink-0 flex-col border-r md:flex"
                style={{
                  width: `${activeConfig.sidebarWidth}px`,
                  backgroundColor: activeConfig.surfaceColor,
                  borderColor: activeConfig.borderColor,
                  color: activeConfig.textColor,
                }}
              >
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span className="text-sm font-semibold tracking-tight">AI Chat</span>
                  <div
                    className="flex items-center gap-2"
                    style={{ color: activeConfig.mutedTextColor }}
                  >
                    <Search className="h-3.5 w-3.5" />
                    <PanelLeft className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="px-2.5 pb-2">
                  <div
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
                    style={{ color: activeConfig.mutedTextColor }}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">发起新对话</span>
                  </div>
                </div>

                <div
                  className="px-4 pt-2 pb-1 text-[11px]"
                  style={{ color: activeConfig.mutedTextColor }}
                >
                  最近对话与主题
                </div>

                <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
                  {sample.sidebarItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
                      style={{
                        backgroundColor: item.active ? `${activeConfig.borderColor}88` : 'transparent',
                        color: item.active ? activeConfig.textColor : activeConfig.mutedTextColor,
                        fontWeight: item.active ? 500 : 400,
                      }}
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0 opacity-75" />
                      <span className="truncate">{item.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Main Reading Canvas */}
            <div
              className="ga-preview-scope ga-thin-scroll min-w-0 flex-1 overflow-y-auto"
              style={{
                backgroundColor: activeConfig.bgColor,
              }}
            >
              {!compareNative && activeConfig.customCss.trim() && (
                <style>{`.ga-preview-scope { ${activeConfig.customCss.replace(/<\/style/gi, '')} }`}</style>
              )}
              {sampleId === 'custom' && (
                <div
                  className="border-b px-5 py-3"
                  style={{
                    backgroundColor: activeConfig.surfaceColor,
                    borderColor: activeConfig.borderColor,
                  }}
                >
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium" style={{ color: activeConfig.textColor }}>
                      粘贴 Markdown / LaTeX（支持 $行内$、$$独立$$ 与表格）
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomMarkdown(DEFAULT_CUSTOM_MARKDOWN)}
                      className="text-[11px] underline opacity-80 hover:opacity-100"
                      style={{ color: activeConfig.mutedTextColor }}
                    >
                      恢复示例文本
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={customMarkdown}
                    onChange={(e) => setCustomMarkdown(e.target.value)}
                    className="font-mono-num w-full rounded-md border p-2.5 text-xs leading-relaxed focus:outline-none"
                    style={{
                      backgroundColor: activeConfig.bgColor,
                      borderColor: activeConfig.borderColor,
                      color: activeConfig.textColor,
                    }}
                  />
                </div>
              )}

              {/* Content Article governed directly by AppearanceConfig */}
              <article
                className="markdown prose mx-auto transition-[max-width,padding] duration-150"
                style={{
                  maxWidth: `${activeConfig.contentWidth}%`,
                  paddingLeft: `${activeConfig.contentPadding}px`,
                  paddingRight: `${activeConfig.contentPadding}px`,
                  paddingTop: '28px',
                  paddingBottom: '48px',
                  fontFamily: activeFontStack,
                  fontSize: `${activeConfig.fontSize}px`,
                  fontWeight: activeConfig.fontWeight,
                  letterSpacing: `${activeConfig.letterSpacing}em`,
                  lineHeight: activeConfig.lineHeight,
                  color: activeConfig.textColor,
                  filter: `contrast(${activeConfig.contrastBoost.toFixed(2)})`,
                }}
              >
                {sampleId === 'custom' ? (
                  parsedCustom.length === 0 ? (
                    <div
                      className="py-12 text-center text-sm"
                      style={{ color: activeConfig.mutedTextColor }}
                    >
                      在上方输入或粘贴任意包含公式的对话内容，此处将实时呈现排版效果。
                    </div>
                  ) : (
                    parsedCustom.map((blk, idx) => {
                      if (blk.type === 'h2') {
                        return (
                          <h2
                            key={idx}
                            className="font-semibold tracking-tight"
                            style={{
                              fontSize: `${(activeConfig.fontSize * 1.32 * activeConfig.headingScale).toFixed(1)}px`,
                              marginTop: idx === 0 ? '0px' : '1.35em',
                              marginBottom: '0.55em',
                            }}
                          >
                            {blk.text}
                          </h2>
                        );
                      }
                      if (blk.type === 'h3') {
                        return (
                          <h3
                            key={idx}
                            className="font-semibold"
                            style={{
                              fontSize: `${(activeConfig.fontSize * 1.15 * activeConfig.headingScale).toFixed(1)}px`,
                              marginTop: '1.15em',
                              marginBottom: '0.45em',
                            }}
                          >
                            {blk.text}
                          </h3>
                        );
                      }
                      if (blk.type === 'display-math' && blk.latex) {
                        return (
                          <MathDisplayBlock
                            key={idx}
                            latex={blk.latex}
                            mathFontSize={activeConfig.mathFontSize}
                            overflowMode={activeConfig.mathOverflowMode}
                            blockSpacing={activeConfig.mathBlockSpacing}
                            isNativeCompare={compareNative}
                            mutedColor={activeConfig.mutedTextColor}
                            surfaceColor={activeConfig.surfaceColor}
                            borderColor={activeConfig.borderColor}
                          />
                        );
                      }
                      if (blk.type === 'table' && blk.headers && blk.rows) {
                        return renderTable(blk.headers, blk.rows, idx);
                      }
                      return (
                        <p
                          key={idx}
                          style={{
                            marginBottom: `${activeConfig.paragraphSpacing}px`,
                          }}
                        >
                          <RichMathText
                            text={blk.text || ''}
                            mathFontSize={activeConfig.mathFontSize}
                            preventInlineBreak={activeConfig.preventInlineMathBreak}
                            promoteComplex={activeConfig.promoteComplexInlineMath}
                            promoteThresholdPx={activeConfig.promoteThresholdPx}
                            blockSpacing={activeConfig.mathBlockSpacing}
                            surfaceColor={activeConfig.surfaceColor}
                            borderColor={activeConfig.borderColor}
                          />
                        </p>
                      );
                    })
                  )
                ) : (
                  sample.sections.map((sec, idx) => {
                    if (sec.type === 'h2') {
                      return (
                        <h2
                          key={idx}
                          className="font-semibold tracking-tight"
                          style={{
                            fontSize: `${(activeConfig.fontSize * 1.34 * activeConfig.headingScale).toFixed(1)}px`,
                            marginTop: idx === 0 ? '0px' : '1.4em',
                            marginBottom: '0.6em',
                          }}
                        >
                          {sec.text}
                        </h2>
                      );
                    }
                    if (sec.type === 'h3') {
                      return (
                        <h3
                          key={idx}
                          className="font-semibold"
                          style={{
                            fontSize: `${(activeConfig.fontSize * 1.15 * activeConfig.headingScale).toFixed(1)}px`,
                            marginTop: '1.2em',
                            marginBottom: '0.5em',
                          }}
                        >
                          {sec.text}
                        </h3>
                      );
                    }
                    if (sec.type === 'paragraph') {
                      return (
                        <p
                          key={idx}
                          style={{
                            marginBottom: `${activeConfig.paragraphSpacing}px`,
                          }}
                        >
                          <RichMathText
                            text={sec.text || ''}
                            mathFontSize={activeConfig.mathFontSize}
                            preventInlineBreak={activeConfig.preventInlineMathBreak}
                            promoteComplex={activeConfig.promoteComplexInlineMath}
                            promoteThresholdPx={activeConfig.promoteThresholdPx}
                            blockSpacing={activeConfig.mathBlockSpacing}
                            surfaceColor={activeConfig.surfaceColor}
                            borderColor={activeConfig.borderColor}
                          />
                        </p>
                      );
                    }
                    if (sec.type === 'bullet-list' && sec.items) {
                      return (
                        <ul
                          key={idx}
                          className="list-disc pl-6"
                          style={{
                            marginBottom: `${activeConfig.paragraphSpacing + 4}px`,
                          }}
                        >
                          {sec.items.map((item, itemIdx) => (
                            <li
                              key={itemIdx}
                              style={{
                                marginBottom: `${activeConfig.paragraphSpacing}px`,
                              }}
                            >
                              {item.lead && <strong className="font-semibold">{item.lead}</strong>}
                              <RichMathText
                                text={item.text}
                                mathFontSize={activeConfig.mathFontSize}
                                preventInlineBreak={activeConfig.preventInlineMathBreak}
                                promoteComplex={activeConfig.promoteComplexInlineMath}
                                promoteThresholdPx={activeConfig.promoteThresholdPx}
                                blockSpacing={activeConfig.mathBlockSpacing}
                                surfaceColor={activeConfig.surfaceColor}
                                borderColor={activeConfig.borderColor}
                              />
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (sec.type === 'display-math' && sec.latex) {
                      return (
                        <MathDisplayBlock
                          key={idx}
                          latex={sec.latex}
                          caption={sec.caption}
                          mathFontSize={activeConfig.mathFontSize}
                          overflowMode={activeConfig.mathOverflowMode}
                          blockSpacing={activeConfig.mathBlockSpacing}
                          isNativeCompare={compareNative}
                          mutedColor={activeConfig.mutedTextColor}
                          surfaceColor={activeConfig.surfaceColor}
                          borderColor={activeConfig.borderColor}
                        />
                      );
                    }
                    if (sec.type === 'table' && sec.headers && sec.rows) {
                      return renderTable(sec.headers, sec.rows, idx);
                    }
                    return null;
                  })
                )}
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

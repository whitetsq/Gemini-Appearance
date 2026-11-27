import React, { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { MathOverflowMode } from '../types/appearance';

const COMPLEX_TEX_PATTERN =
  /\\(mathbb|mathcal|nabla|int|sum|prod|frac|lim|partial|begin|left|right|langle|rangle|cdot|approx|equiv|mid|\|)/;

export interface MathDisplayProps {
  latex: string;
  mathFontSize: number;
  overflowMode: MathOverflowMode;
  blockSpacing: number;
  isNativeCompare: boolean;
  caption?: string;
  mutedColor: string;
  surfaceColor: string;
  borderColor: string;
}

export const MathDisplayBlock: React.FC<MathDisplayProps> = ({
  latex,
  mathFontSize,
  overflowMode,
  blockSpacing,
  isNativeCompare,
  caption,
  mutedColor,
  surfaceColor,
  borderColor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scaleRatio, setScaleRatio] = useState(1);

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: false,
        maxExpand: 1000,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  useEffect(() => {
    if (isNativeCompare || overflowMode !== 'scale') {
      setScaleRatio(1);
      return;
    }
    const measure = () => {
      const container = containerRef.current;
      const inner = innerRef.current;
      if (!container || !inner) return;
      const katexEl = inner.querySelector('.katex') as HTMLElement | null;
      if (!katexEl) return;
      const avail = container.clientWidth - 20;
      const actual = katexEl.scrollWidth;
      if (avail > 80 && actual > avail) {
        setScaleRatio(Math.max(0.52, avail / actual));
      } else {
        setScaleRatio(1);
      }
    };

    const id = requestAnimationFrame(measure);
    const resizeObs = new ResizeObserver(measure);
    if (containerRef.current) {
      resizeObs.observe(containerRef.current);
    }
    return () => {
      cancelAnimationFrame(id);
      resizeObs.disconnect();
    };
  }, [html, mathFontSize, overflowMode, isNativeCompare]);

  const effectiveOverflow = isNativeCompare ? 'clip' : overflowMode;

  return (
    <div
      style={{
        marginTop: `${blockSpacing}px`,
        marginBottom: `${blockSpacing}px`,
      }}
    >
      {caption && (
        <div className="mb-1.5 text-xs" style={{ color: mutedColor }}>
          {caption}
        </div>
      )}
      <div
        ref={containerRef}
        className={`relative rounded-md transition-colors ${
          effectiveOverflow === 'clip'
            ? 'ga-math-native-clip'
            : effectiveOverflow === 'wrap'
              ? 'ga-math-wrap'
              : 'ga-thin-scroll overflow-x-auto overflow-y-hidden'
        }`}
        style={{
          padding: isNativeCompare ? '4px 0' : '12px 16px',
          backgroundColor: isNativeCompare ? 'transparent' : `${surfaceColor}CC`,
          border: isNativeCompare ? 'none' : `1px solid ${borderColor}`,
        }}
      >
        <div
          ref={innerRef}
          style={{
            fontSize: `${mathFontSize}em`,
            letterSpacing: '0em',
            transform:
              effectiveOverflow === 'scale' && scaleRatio < 1 ? `scale(${scaleRatio})` : undefined,
            transformOrigin: 'left center',
            width:
              effectiveOverflow === 'scale' && scaleRatio < 1
                ? `${(100 / scaleRatio).toFixed(1)}%`
                : undefined,
          }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
};

interface InlineMathProps {
  latex: string;
  mathFontSize: number;
  preventInlineBreak: boolean;
  promoteComplex: boolean;
  promoteThresholdPx: number;
  blockSpacing: number;
  surfaceColor: string;
  borderColor: string;
}

const InlineMathToken: React.FC<InlineMathProps> = ({
  latex,
  mathFontSize,
  preventInlineBreak,
  promoteComplex,
  promoteThresholdPx,
  blockSpacing,
  surfaceColor,
  borderColor,
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(0);

  const shouldPromoteByHeuristic = useMemo(() => {
    if (!promoteComplex) return false;
    return COMPLEX_TEX_PATTERN.test(latex) && latex.length >= 20;
  }, [latex, promoteComplex]);

  const promoted =
    promoteComplex && (shouldPromoteByHeuristic || measuredWidth >= promoteThresholdPx);

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: promoted,
        throwOnError: false,
        strict: false,
        trust: false,
        maxExpand: 1000,
      });
    } catch {
      return latex;
    }
  }, [latex, promoted]);

  useEffect(() => {
    if (!promoteComplex || promoted) return;
    const el = spanRef.current;
    if (!el) return;
    const inner = (el.querySelector('.katex-html') as HTMLElement | null) || el;
    const w = inner.getBoundingClientRect().width;
    if (w > 0) setMeasuredWidth(w);
  }, [latex, mathFontSize, promoteComplex, promoted]);

  if (promoted) {
    return (
      <span
        className="ga-thin-scroll block max-w-full overflow-x-auto overflow-y-hidden rounded-lg text-center"
        style={{
          margin: `${Math.max(10, blockSpacing * 0.85)}px auto`,
          padding: '10px 18px',
          fontSize: `${mathFontSize}em`,
          letterSpacing: '0em',
          backgroundColor: `${surfaceColor}D8`,
          border: `1px solid ${borderColor}`,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      ref={spanRef}
      className={
        preventInlineBreak
          ? 'mx-0.5 inline-block whitespace-nowrap align-baseline'
          : 'ga-allow-inline-break mx-0.5 inline align-baseline'
      }
      style={{ fontSize: `${mathFontSize}em`, letterSpacing: '0em' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export interface RichMathParagraphProps {
  text: string;
  mathFontSize: number;
  preventInlineBreak: boolean;
  promoteComplex: boolean;
  promoteThresholdPx: number;
  blockSpacing: number;
  surfaceColor: string;
  borderColor: string;
}

/**
 * Splits prose containing $...$ inline LaTeX tokens and renders real KaTeX inline or promoted display blocks.
 */
export const RichMathText: React.FC<RichMathParagraphProps> = ({
  text,
  mathFontSize,
  preventInlineBreak,
  promoteComplex,
  promoteThresholdPx,
  blockSpacing,
  surfaceColor,
  borderColor,
}) => {
  const tokens = useMemo(() => {
    const parts: Array<{ type: 'text' | 'math'; value: string }> = [];
    const regex = /\$([^$]+)\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'math', value: match[1] });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      parts.push({ type: 'text', value: text.slice(lastIndex) });
    }
    return parts;
  }, [text]);

  return (
    <>
      {tokens.map((tok, idx) =>
        tok.type === 'math' ? (
          <InlineMathToken
            key={idx}
            latex={tok.value}
            mathFontSize={mathFontSize}
            preventInlineBreak={preventInlineBreak}
            promoteComplex={promoteComplex}
            promoteThresholdPx={promoteThresholdPx}
            blockSpacing={blockSpacing}
            surfaceColor={surfaceColor}
            borderColor={borderColor}
          />
        ) : (
          <React.Fragment key={idx}>{tok.value}</React.Fragment>
        )
      )}
    </>
  );
};

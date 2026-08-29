"use client";

import { createContext, useContext, useId } from "react";
import { cn } from "@/lib/utils";
import type { DiagramAccent } from "./diagram-theme";
import { DIAG } from "./diagram-theme";

/** Keep SVG attrs identical on server and client (trig floats otherwise mismatch). */
function snap(n: number) {
  return Math.round(n * 100) / 100;
}

const MarkerCtx = createContext({ arrow: "diag-arrow", accent: "diag-arrow-accent", grid: "diag-grid" });

export function DiagramFigure({
  label,
  caption,
  children,
  className,
}: {
  label: string;
  caption?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("my-7 sm:my-9 w-full min-w-0", className)}>
      <div className="rounded-xl border border-border/50 bg-muted/15 px-2 sm:px-4 py-3 sm:py-5 overflow-x-auto">
        {children}
      </div>
      <figcaption className="mt-3 text-[14px] sm:text-[15px] leading-[1.75] text-muted-foreground">
        {label ? <span className="font-medium text-foreground/80">{label}. </span> : null}
        {caption}
      </figcaption>
    </figure>
  );
}

/** Desktop SVG hidden below `md`; stacked mobile SVG below `md`. */
export function DiagramResponsive({
  desktop,
  mobile,
}: {
  desktop: React.ReactNode;
  mobile: React.ReactNode;
}) {
  return (
    <>
      <div className="hidden md:block">{desktop}</div>
      <div className="md:hidden mx-auto w-full max-w-[26rem]">{mobile}</div>
    </>
  );
}

export function DiagramSvg({
  viewBox,
  children,
  className,
}: {
  viewBox: string;
  children: React.ReactNode;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    arrow: `d-arrow-${uid}`,
    accent: `d-arrow-a-${uid}`,
    grid: `d-grid-${uid}`,
  };

  return (
    <MarkerCtx.Provider value={ids}>
      <svg
        viewBox={viewBox}
        role="img"
        preserveAspectRatio="xMidYMid meet"
        overflow="visible"
        className={cn("w-full h-auto block max-w-full text-foreground select-none", className)}
        style={{ fontFamily: "inherit" }}
        aria-hidden
      >
        <defs>
          <pattern id={ids.grid} width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1.2" cy="1.2" r="0.9" className="fill-foreground/10" />
          </pattern>
          <marker id={ids.arrow} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
            <path d="M0,0 L9,4.5 L0,9 Z" fill="currentColor" className="text-foreground/55" />
          </marker>
          <marker id={ids.accent} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
            <path d="M0,0 L9,4.5 L0,9 Z" fill="currentColor" className="text-foreground/70" />
          </marker>
        </defs>
        {children}
      </svg>
    </MarkerCtx.Provider>
  );
}

export function DiagramBackdrop({ width, height }: { width: number; height: number }) {
  const { grid } = useContext(MarkerCtx);
  return <rect x={0} y={0} width={width} height={height} fill={`url(#${grid})`} className="opacity-40" />;
}

const accentStyles: Record<DiagramAccent, string> = {
  none: "fill-muted stroke-foreground/20",
  primary: "fill-foreground/[0.10] stroke-foreground/50",
  sky: "fill-foreground/[0.07] stroke-foreground/40",
  violet: "fill-muted stroke-foreground/28",
  emerald: "fill-foreground/[0.05] stroke-foreground/35",
};

export function DiagNode({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  accent = "none",
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  accent?: DiagramAccent;
}) {
  const sx = snap(x);
  const sy = snap(y);
  const cx = sx + width / 2;
  const titleY = sublabel ? sy + height / 2 - 7 : sy + height / 2 + 6;

  return (
    <g>
      <rect x={sx} y={sy} width={width} height={height} rx={14} strokeWidth={1.5} className={accentStyles[accent]} />
      <text
        x={cx}
        y={titleY}
        textAnchor="middle"
        className="fill-foreground font-semibold"
        style={{ fontSize: DIAG.labelSize, letterSpacing: "-0.02em" }}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={cx}
          y={sy + height / 2 + 16}
          textAnchor="middle"
          className="fill-muted-foreground"
          style={{ fontSize: DIAG.sublabelSize }}
        >
          {sublabel}
        </text>
      )}
    </g>
  );
}

export function DiagArrow({
  x1,
  y1,
  x2,
  y2,
  label,
  accent = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  accent?: boolean;
}) {
  const { arrow, accent: accentId } = useContext(MarkerCtx);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const vertical = Math.abs(x2 - x1) < 8;

  return (
    <g>
      <line
        x1={snap(x1)}
        y1={snap(y1)}
        x2={snap(x2)}
        y2={snap(y2)}
        strokeWidth={1.75}
        markerEnd={`url(#${accent ? accentId : arrow})`}
        className={accent ? "stroke-foreground/60" : "stroke-foreground/45"}
      />
      {label && (
        <text
          x={vertical ? midX + 14 : midX}
          y={vertical ? midY + 4 : midY - 12}
          textAnchor={vertical ? "start" : "middle"}
          className="fill-muted-foreground"
          style={{ fontSize: DIAG.sublabelSize }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** Vertical return on the left or right of a stack (mobile loops). */
export function DiagSideReturn({
  x,
  fromY,
  toY,
  bulge = 28,
  label,
}: {
  x: number;
  fromY: number;
  toY: number;
  bulge?: number;
  label?: string;
}) {
  const { arrow } = useContext(MarkerCtx);
  const cx = x + bulge;
  const path = `M ${x} ${fromY} C ${cx} ${fromY}, ${cx} ${toY}, ${x} ${toY}`;

  return (
    <g>
      <path
        d={path}
        fill="none"
        strokeWidth={1.75}
        strokeDasharray="6 5"
        markerEnd={`url(#${arrow})`}
        className="stroke-foreground/40"
      />
      {label && (
        <text
          x={cx + 8}
          y={(fromY + toY) / 2 + 4}
          className="fill-muted-foreground"
          style={{ fontSize: 12 }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export function DiagLoopArrow({
  fromX,
  fromY,
  toX,
  toY,
  depth = 70,
  label,
}: {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  depth?: number;
  label?: string;
}) {
  const { arrow } = useContext(MarkerCtx);
  const path = `M ${fromX} ${fromY} C ${fromX} ${fromY + depth}, ${toX} ${toY + depth}, ${toX} ${toY}`;

  return (
    <g>
      <path
        d={path}
        fill="none"
        strokeWidth={1.75}
        strokeDasharray="6 5"
        markerEnd={`url(#${arrow})`}
        className="stroke-foreground/40"
      />
      {label && (
        <text
          x={(fromX + toX) / 2}
          y={fromY + depth + 22}
          textAnchor="middle"
          className="fill-muted-foreground"
          style={{ fontSize: DIAG.sublabelSize }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export function DiagStepLabel({ x, y, step }: { x: number; y: number; step: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      className="fill-muted-foreground font-mono"
      style={{ fontSize: 11, letterSpacing: "0.08em" }}
    >
      {step}
    </text>
  );
}

/** Small section title above a compare row or stacked diagram (e.g. "One completion"). */
export function DiagSectionLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} className="fill-muted-foreground" style={{ fontSize: DIAG.sectionLabelSize }}>
      {children}
    </text>
  );
}

/** Horizontal pipeline that fills [padX, width - padX]. */
export function DiagPipeline({
  width,
  y,
  labels,
  sublabels,
  accents,
  padX = DIAG.padX,
  nodeHeight = DIAG.nodeHeight,
  showSteps = true,
}: {
  width: number;
  y: number;
  labels: string[];
  sublabels?: string[];
  accents?: DiagramAccent[];
  padX?: number;
  nodeHeight?: number;
  showSteps?: boolean;
}) {
  const n = labels.length;
  const arrowGap = DIAG.arrowGap;
  const inner = width - padX * 2;
  const nodeWidth = (inner - arrowGap * (n - 1)) / n;

  return (
    <g>
      {labels.map((label, i) => {
        const x = padX + i * (nodeWidth + arrowGap);
        return (
          <g key={`${i}-${label}`}>
            {showSteps && (
              <DiagStepLabel x={x + nodeWidth / 2} y={y - 14} step={String(i + 1).padStart(2, "0")} />
            )}
            <DiagNode
              x={x}
              y={y}
              width={nodeWidth}
              height={nodeHeight}
              label={label}
              sublabel={sublabels?.[i]}
              accent={accents?.[i] ?? "none"}
            />
            {i < n - 1 && (
              <DiagArrow
                x1={x + nodeWidth}
                y1={y + nodeHeight / 2}
                x2={x + nodeWidth + arrowGap}
                y2={y + nodeHeight / 2}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Vertical stack for narrow viewports. */
export function DiagVStack({
  width,
  startY,
  labels,
  sublabels,
  accents,
  padX = 28,
  nodeHeight = 76,
  gap = 52,
  arrowLabels,
}: {
  width: number;
  startY: number;
  labels: string[];
  sublabels?: string[];
  accents?: DiagramAccent[];
  padX?: number;
  nodeHeight?: number;
  gap?: number;
  arrowLabels?: Array<string | undefined>;
}) {
  const nodeWidth = width - padX * 2;
  const cx = width / 2;

  return (
    <g>
      {labels.map((label, i) => {
        const y = startY + i * (nodeHeight + gap);
        return (
          <g key={`${i}-${label}`}>
            <DiagStepLabel x={cx} y={y - 12} step={String(i + 1).padStart(2, "0")} />
            <DiagNode
              x={padX}
              y={y}
              width={nodeWidth}
              height={nodeHeight}
              label={label}
              sublabel={sublabels?.[i]}
              accent={accents?.[i] ?? "none"}
            />
            {i < labels.length - 1 && (
              <DiagArrow
                x1={cx}
                y1={y + nodeHeight}
                x2={cx}
                y2={y + nodeHeight + gap}
                label={arrowLabels?.[i]}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Labeled region — architecture / trust-boundary diagrams. */
export function DiagZone({
  x,
  y,
  width,
  height,
  label,
  dashed = false,
  accent = false,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  dashed?: boolean;
  accent?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={18}
        strokeWidth={1.5}
        strokeDasharray={dashed ? "8 6" : undefined}
        className={
          accent
            ? "fill-foreground/[0.07] stroke-foreground/40"
            : "fill-muted/60 stroke-foreground/18"
        }
      />
      <text
        x={x + 18}
        y={y + 26}
        className="fill-muted-foreground font-medium uppercase"
        style={{ fontSize: 11, letterSpacing: "0.12em" }}
      >
        {label}
      </text>
    </g>
  );
}

/** Chat bubble for conversation diagrams. */
export function DiagBubble({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  align = "left",
  accent = "none",
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  align?: "left" | "right";
  accent?: DiagramAccent;
}) {
  const textX = align === "left" ? x + 16 : x + width - 16;
  const anchor = align === "left" ? "start" : "end";
  const titleY = sublabel ? y + height / 2 - 6 : y + height / 2 + 5;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={16}
        strokeWidth={1.5}
        className={accentStyles[accent]}
      />
      <text
        x={textX}
        y={titleY}
        textAnchor={anchor}
        className="fill-foreground font-semibold"
        style={{ fontSize: 16 }}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={textX}
          y={y + height / 2 + 14}
          textAnchor={anchor}
          className="fill-muted-foreground"
          style={{ fontSize: 12 }}
        >
          {sublabel}
        </text>
      )}
    </g>
  );
}

/** Hub-and-spoke — one API, many providers. */
export function DiagHubSpoke({
  cx,
  cy,
  hubLabel,
  hubSublabel,
  spokes,
  spokeDistance = 130,
}: {
  cx: number;
  cy: number;
  hubLabel: string;
  hubSublabel?: string;
  spokes: { label: string; sublabel?: string; angleDeg: number }[];
  spokeDistance?: number;
}) {
  const hubW = 168;
  const hubH = 88;
  const nodeW = 140;
  const nodeH = 72;

  return (
    <g>
      {spokes.map((spoke) => {
        const rad = (spoke.angleDeg * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        const tx = snap(cx + c * spokeDistance);
        const ty = snap(cy + s * spokeDistance);
        return (
          <DiagArrow
            key={spoke.label}
            x1={snap(cx + c * (hubW / 2 + 4))}
            y1={snap(cy + s * (hubH / 2 + 4))}
            x2={snap(tx - c * (nodeW / 2 + 4))}
            y2={snap(ty - s * (nodeH / 2 + 4))}
          />
        );
      })}
      <DiagNode
        x={cx - hubW / 2}
        y={cy - hubH / 2}
        width={hubW}
        height={hubH}
        label={hubLabel}
        sublabel={hubSublabel}
        accent="primary"
      />
      {spokes.map((spoke) => {
        const rad = (spoke.angleDeg * Math.PI) / 180;
        const tx = snap(cx + Math.cos(rad) * spokeDistance);
        const ty = snap(cy + Math.sin(rad) * spokeDistance);
        return (
          <DiagNode
            key={spoke.label}
            x={tx - nodeW / 2}
            y={ty - nodeH / 2}
            width={nodeW}
            height={nodeH}
            label={spoke.label}
            sublabel={spoke.sublabel}
            accent="none"
          />
        );
      })}
    </g>
  );
}

/** Two-column comparison panels. */
export function DiagComparePanels({
  width,
  y,
  leftTitle,
  rightTitle,
  leftLines,
  rightLines,
  leftBad = true,
  marks = true,
}: {
  width: number;
  y: number;
  leftTitle: string;
  rightTitle: string;
  leftLines: string[];
  rightLines: string[];
  leftBad?: boolean;
  marks?: boolean;
}) {
  const gap = 24;
  const panelW = (width - gap) / 2;
  const panelH = Math.max(176, 52 + Math.max(leftLines.length, rightLines.length) * 24 + 40);
  const lx = 0;
  const rx = panelW + gap;
  const lineStart = y + 44;

  return (
    <g>
      <rect
        x={lx}
        y={y}
        width={panelW}
        height={panelH}
        rx={16}
        strokeWidth={1.5}
        className={
          marks && leftBad ? "fill-muted/40 stroke-foreground/18" : "fill-muted/70 stroke-foreground/18"
        }
      />
      <text x={lx + 18} y={y + 28} className="fill-muted-foreground" style={{ fontSize: 12 }}>
        {leftTitle}
      </text>
      {leftLines.map((line, i) => (
        <text
          key={`l-${i}`}
          x={lx + 18}
          y={lineStart + i * 24}
          className="fill-foreground/80 font-mono"
          style={{ fontSize: 13 }}
        >
          {line}
        </text>
      ))}
      {marks && leftBad && (
        <text x={lx + panelW - 28} y={y + panelH - 16} className="fill-foreground/35" style={{ fontSize: 22 }}>
          ✕
        </text>
      )}

      <rect
        x={rx}
        y={y}
        width={panelW}
        height={panelH}
        rx={16}
        strokeWidth={1.5}
        className={marks ? "fill-foreground/[0.06] stroke-foreground/40" : "fill-foreground/[0.06] stroke-foreground/25"}
      />
      <text x={rx + 18} y={y + 28} className="fill-muted-foreground" style={{ fontSize: 12 }}>
        {rightTitle}
      </text>
      {rightLines.map((line, i) => (
        <text
          key={`r-${i}`}
          x={rx + 18}
          y={lineStart + i * 24}
          className="fill-foreground/80 font-mono"
          style={{ fontSize: 13 }}
        >
          {line}
        </text>
      ))}
      {marks && (
        <text x={rx + panelW - 28} y={y + panelH - 16} className="fill-foreground/70" style={{ fontSize: 22 }}>
          ✓
        </text>
      )}
    </g>
  );
}

/** Token pills along a line — autocomplete / streaming feel. */
export function DiagTokenStrip({
  x,
  y,
  tokens,
  filledCount,
  pillW = 52,
  gap = 8,
}: {
  x: number;
  y: number;
  tokens: string[];
  filledCount: number;
  pillW?: number;
  gap?: number;
}) {
  const pillH = 32;
  return (
    <g>
      {tokens.map((token, i) => {
        const px = x + i * (pillW + gap);
        const filled = i < filledCount;
        return (
          <g key={`${token}-${i}`}>
            <rect
              x={px}
              y={y}
              width={pillW}
              height={pillH}
              rx={8}
              strokeWidth={1}
              className={
                filled
                  ? "fill-foreground/[0.08] stroke-foreground/40"
                  : "fill-foreground/5 stroke-foreground/15"
              }
            />
            <text
              x={px + pillW / 2}
              y={y + pillH / 2 + 5}
              textAnchor="middle"
              className={filled ? "fill-foreground" : "fill-muted-foreground/40"}
              style={{ fontSize: 11, fontFamily: "var(--font-mono, monospace)" }}
            >
              {token}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Horizontal message slots — sliding window trim. */
export function DiagMessageStrip({
  x,
  y,
  width,
  labels,
  keepFromIndex,
}: {
  x: number;
  y: number;
  width: number;
  labels: string[];
  keepFromIndex: number;
}) {
  const pad = 12;
  const n = labels.length;
  const inner = width - pad * 2;
  const slotW = (inner - 8 * (n - 1)) / n;
  const slotH = 52;
  const header = 26;
  const boxH = header + slotH + 10;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={boxH}
        rx={14}
        strokeWidth={1.5}
        className="fill-muted/40 stroke-foreground/18"
      />
      <text x={x + 14} y={y + 18} className="fill-muted-foreground" style={{ fontSize: 11 }}>
        context window
      </text>
      {labels.map((label, i) => {
        const sx = x + pad + i * (slotW + 8);
        const dropped = i < keepFromIndex;
        return (
          <g key={`${i}-${label}`}>
            <rect
              x={sx}
              y={y + header}
              width={slotW}
              height={slotH}
              rx={8}
              strokeWidth={1}
              className={
                dropped
                  ? "fill-muted stroke-foreground/10"
                  : i === labels.length - 1
                    ? "fill-foreground/[0.08] stroke-foreground/40"
                    : "fill-muted stroke-foreground/20"
              }
              opacity={dropped ? 0.55 : 1}
            />
            <text
              x={sx + slotW / 2}
              y={y + header + slotH / 2 + (dropped ? 8 : 5)}
              textAnchor="middle"
              className="fill-foreground/80"
              style={{ fontSize: 11 }}
              opacity={dropped ? 0.6 : 1}
            >
              {label}
            </text>
            {dropped && (
              <text
                x={sx + slotW / 2}
                y={y + header + slotH / 2 - 8}
                textAnchor="middle"
                className="fill-muted-foreground"
                style={{ fontSize: 9 }}
              >
                drop
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Small doc tiles for RAG diagrams. */
export function DiagDocTiles({
  x,
  y,
  count = 4,
  tileW = 56,
  gap = 10,
}: {
  x: number;
  y: number;
  count?: number;
  tileW?: number;
  gap?: number;
}) {
  const tileH = 44;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => (
        <g key={i}>
          <rect
            x={x + i * (tileW + gap)}
            y={y}
            width={tileW}
            height={tileH}
            rx={8}
            strokeWidth={1}
            className="fill-muted/70 stroke-foreground/20"
          />
          <line
            x1={x + i * (tileW + gap) + 10}
            y1={y + 14}
            x2={x + i * (tileW + gap) + tileW - 10}
            y2={y + 14}
            className="stroke-foreground/25"
            strokeWidth={1.5}
          />
          <line
            x1={x + i * (tileW + gap) + 10}
            y1={y + 24}
            x2={x + i * (tileW + gap) + tileW - 18}
            y2={y + 24}
            className="stroke-foreground/15"
            strokeWidth={1.5}
          />
        </g>
      ))}
    </g>
  );
}

/** Dot grid for vector / similarity diagrams. */
export function DiagDotGrid({
  x,
  y,
  cols,
  rows,
  cell = 22,
  highlightIndex,
}: {
  x: number;
  y: number;
  cols: number;
  rows: number;
  cell?: number;
  highlightIndex?: number;
}) {
  const dots: { cx: number; cy: number; i: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      dots.push({ cx: x + c * cell + cell / 2, cy: y + r * cell + cell / 2, i });
    }
  }

  return (
    <g>
      <rect
        x={x - 8}
        y={y - 8}
        width={cols * cell + 16}
        height={rows * cell + 16}
        rx={12}
        className="fill-muted/40 stroke-foreground/15"
        strokeWidth={1}
      />
      {dots.map((d) => (
        <circle
          key={d.i}
          cx={d.cx}
          cy={d.cy}
          r={d.i === highlightIndex ? 5 : 3.5}
          className={
            d.i === highlightIndex ? "fill-foreground/80" : "fill-foreground/25"
          }
        />
      ))}
    </g>
  );
}

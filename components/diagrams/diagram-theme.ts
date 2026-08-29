/**
 * Diagram theme — monochrome-first, optional accent.
 * Lesson-scale SVGs (not card illustrations).
 */
export type DiagramAccent = "none" | "primary" | "sky" | "violet" | "emerald";

/** Desktop compositions fill this canvas; SVG scales to column width. */
export const DESKTOP = { width: 840, height: 420 } as const;
export const DESKTOP_WIDE = { width: 840, height: 460 } as const;
export const MOBILE = { width: 340, height: 560 } as const;

/** Shared sizing — every lesson diagram should use these. */
export const DIAG = {
  padX: 48,
  nodeHeight: 88,
  nodeHeightSm: 72,
  labelSize: 17,
  sublabelSize: 13,
  sectionLabelSize: 13,
  noteSize: 12,
  arrowGap: 44,
  nodeRx: 14,
} as const;

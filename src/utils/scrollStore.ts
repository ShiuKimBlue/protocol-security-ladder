import { clampScrollTop } from "./motion"

export interface ScrollState {
  top: number
  maxScroll: number
  clientHeight: number
  progress: number
  /** Smoothly eased 0..1 visibility of the closing tagline, driven directly by the closing diamond */
  closingReveal: number
  /** Current closing diamond vertical screen offset from viewport center (CSS px, downward positive) */
  closingOffsetY: number
  /** Actual rendered closing diamond girdle width in CSS px */
  closingDiamondWidthPx: number
}

/**
 * Lightweight mutable store read inside R3F useFrame loops without triggering React re-renders.
 * Replaces the legacy `createRef()` singleton pattern.
 */
export const scrollStore: ScrollState = {
  top: 0,
  maxScroll: 1,
  clientHeight: 800,
  progress: 0,
  closingReveal: 0,
  closingOffsetY: 0,
  closingDiamondWidthPx: 500
}

export function updateScrollState(scrollTop: number, scrollHeight: number, clientHeight: number): ScrollState {
  const maxScroll = Math.max(0, scrollHeight - clientHeight)
  const clampedTop = clampScrollTop(scrollTop, maxScroll)
  scrollStore.top = clampedTop
  scrollStore.maxScroll = maxScroll
  scrollStore.clientHeight = Math.max(1, clientHeight)
  scrollStore.progress = maxScroll > 0 ? clampedTop / maxScroll : 0
  return scrollStore
}

export function updateClosingState(reveal: number, offsetY: number, diamondWidthPx: number): void {
  scrollStore.closingReveal = reveal
  scrollStore.closingOffsetY = offsetY
  scrollStore.closingDiamondWidthPx = diamondWidthPx
}

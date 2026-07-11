import { clampScrollTop } from "./motion"

export interface ScrollState {
  top: number
  maxScroll: number
  progress: number
}

/**
 * Lightweight mutable store read inside R3F useFrame loops without triggering React re-renders.
 * Replaces the legacy `createRef()` singleton pattern.
 */
export const scrollStore: ScrollState = {
  top: 0,
  maxScroll: 1,
  progress: 0
}

export function updateScrollState(scrollTop: number, scrollHeight: number, clientHeight: number): ScrollState {
  const maxScroll = Math.max(0, scrollHeight - clientHeight)
  const clampedTop = clampScrollTop(scrollTop, maxScroll)
  scrollStore.top = clampedTop
  scrollStore.maxScroll = maxScroll
  scrollStore.progress = maxScroll > 0 ? clampedTop / maxScroll : 0
  return scrollStore
}

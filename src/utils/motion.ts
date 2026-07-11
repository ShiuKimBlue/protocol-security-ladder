import { useSyncExternalStore } from "react"

/** Clamp a numeric value to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Frame-rate independent exponential damping.
 * Produces identical settle curves on 30Hz, 60Hz, and 144Hz displays.
 */
export function damp(current: number, target: number, lambda: number, delta: number): number {
  const safeDelta = clamp(delta, 0, 0.05)
  const alpha = 1 - Math.exp(-lambda * safeDelta)
  return current + (target - current) * alpha
}

/** Clamp scrollTop to avoid negative iOS overscroll bounce distortion. */
export function clampScrollTop(scrollTop: number, maxScroll: number): number {
  if (!Number.isFinite(scrollTop)) return 0
  return clamp(scrollTop, 0, Math.max(0, maxScroll))
}

/** Convert legacy 60fps lerp factor k into an equivalent exponential lambda. */
export function lerpFactorToLambda(k: number, refFps = 60): number {
  const safeK = clamp(k, 0.001, 0.999)
  return -Math.log(1 - safeK) * refFps
}

export function prefersReducedMotionNow(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {}
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotionNow, () => false)
}

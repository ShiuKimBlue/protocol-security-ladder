import { describe, expect, it } from "vitest"
import { clamp, clampScrollTop, damp, lerpFactorToLambda } from "./motion"
import { scrollStore, updateScrollState } from "./scrollStore"

describe("motion utilities", () => {
  it("clamps numbers and scroll bounds safely", () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(-3, 0, 10)).toBe(0)
    expect(clamp(42, 0, 10)).toBe(10)

    expect(clampScrollTop(-120, 5000)).toBe(0)
    expect(clampScrollTop(6000, 5000)).toBe(5000)
    expect(clampScrollTop(Number.NaN, 5000)).toBe(0)
  })

  it("converges at identical rates across 30Hz, 60Hz, and 120Hz frame rates", () => {
    const lambda = lerpFactorToLambda(0.1, 60)
    const run = (steps: number, delta: number) => {
      let val = 0
      for (let i = 0; i < steps; i++) {
        val = damp(val, 100, lambda, delta)
      }
      return val
    }

    const r30 = run(15, 1 / 30)
    const r60 = run(30, 1 / 60)
    const r120 = run(60, 1 / 120)

    expect(Math.abs(r30 - r60)).toBeLessThan(1e-6)
    expect(Math.abs(r60 - r120)).toBeLessThan(1e-6)
  })

  it("updates scrollStore progress inside [0, 1]", () => {
    updateScrollState(-50, 1000, 200)
    expect(scrollStore.top).toBe(0)
    expect(scrollStore.maxScroll).toBe(800)
    expect(scrollStore.progress).toBe(0)

    updateScrollState(400, 1000, 200)
    expect(scrollStore.progress).toBeCloseTo(0.5, 6)

    updateScrollState(9999, 1000, 200)
    expect(scrollStore.top).toBe(800)
    expect(scrollStore.progress).toBe(1)
  })
})

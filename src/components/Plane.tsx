import { forwardRef, useEffect, useMemo, useRef } from "react"
import { useFrame, type ThreeElements } from "@react-three/fiber"
import type { Mesh, Texture } from "three"
import { useBlock } from "../blocks"
import { LAYOUT } from "../data/protocols"
import { clamp, damp, lerpFactorToLambda, prefersReducedMotionNow } from "../utils/motion"
import { scrollStore } from "../utils/scrollStore"
import { CustomMaterial } from "./CustomMaterial"

const DAMP_LAMBDA = lerpFactorToLambda(0.1)

export type PlaneProps = Omit<ThreeElements["mesh"], "args"> & {
  color?: string
  shift?: number
  waveStrength?: number
  opacity?: number
  segmentsX?: number
  segmentsY?: number
  map?: Texture | null
}

const Plane = forwardRef<Mesh, PlaneProps>(function Plane(
  { color = "white", shift = 75, waveStrength = 1, opacity = 1, segmentsX = 24, segmentsY = 24, map = null, ...props },
  ref
) {
  const { viewportHeight, offsetFactor } = useBlock()
  const material = useMemo(() => new CustomMaterial(), [])
  const lastTopRef = useRef<number | null>(null)

  useEffect(() => {
    material.configure({ map, color, opacity, waveStrength })
  }, [material, map, color, opacity, waveStrength])

  useEffect(() => {
    return () => {
      material.dispose()
    }
  }, [material])

  useFrame((_, delta) => {
    if (lastTopRef.current === null) {
      lastTopRef.current = scrollStore.top
    }
    const reduced = prefersReducedMotionNow()
    const scrollDelta = scrollStore.top - lastTopRef.current
    lastTopRef.current = scrollStore.top

    if (reduced) {
      material.setMotion(0, 0)
      return
    }

    const denom = Math.max(1, (LAYOUT.pages - 1) * viewportHeight)
    const targetScale = clamp(offsetFactor - scrollStore.top / denom, -0.06, 0.06)
    const safeDelta = Math.max(delta, 1 / 120)
    // Normalize scroll speed to 60fps equivalent so 144Hz monitors match 60Hz distortion.
    const normalizedScrollDelta = scrollDelta / (safeDelta * 60)
    const targetShift = clamp((normalizedScrollDelta / Math.max(1, shift)) * 0.85, -0.32, 0.32)

    material.setMotion(
      damp(material.scale, targetScale, DAMP_LAMBDA, delta),
      damp(material.shift, targetShift, DAMP_LAMBDA, delta)
    )
  })

  return (
    <mesh ref={ref} {...props} material={material}>
      <planeGeometry args={[1, 1, segmentsX, segmentsY]} />
    </mesh>
  )
})

export default Plane

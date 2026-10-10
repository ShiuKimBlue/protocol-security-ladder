import { createContext, useContext, useRef, type ReactNode } from "react"
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber"
import type { Group } from "three"
import { LAYOUT } from "./data/protocols"
import { damp, lerpFactorToLambda, prefersReducedMotionNow } from "./utils/motion"
import { scrollStore } from "./utils/scrollStore"

const OffsetContext = createContext<number>(0)
const DAMP_LAMBDA = lerpFactorToLambda(0.12)

export type BlockProps = Omit<ThreeElements["group"], "position"> & {
  children: ReactNode
  offset?: number
  factor: number
}

/**
 * Scroll-driven parallax container.
 * Uses frame-rate independent damping and safely guards refs and reduced motion.
 */
export function Block({ children, offset, factor, ...props }: BlockProps) {
  const { offset: parentOffset, sectionHeight } = useBlock()
  const ref = useRef<Group>(null)
  const resolvedOffset = offset !== undefined ? offset : parentOffset

  useFrame((_, delta) => {
    const group = ref.current
    if (!group) return
    const targetY = (scrollStore.top / LAYOUT.zoom) * factor
    if (prefersReducedMotionNow()) {
      group.position.y = targetY
      return
    }
    group.position.y = damp(group.position.y, targetY, DAMP_LAMBDA, delta)
  })

  return (
    <OffsetContext.Provider value={resolvedOffset}>
      <group {...props} position={[0, -sectionHeight * resolvedOffset * factor, 0]}>
        <group ref={ref}>{children}</group>
      </group>
    </OffsetContext.Provider>
  )
}

export function useBlock() {
  const { sections, pages, zoom } = LAYOUT
  const { size, viewport } = useThree()
  const offset = useContext(OffsetContext)
  const viewportWidth = viewport.width * zoom
  const viewportHeight = viewport.height * zoom
  const canvasWidth = viewportWidth / zoom
  const canvasHeight = viewportHeight / zoom
  const mobile = size.width < 768
  const margin = canvasWidth * (mobile ? 0.12 : 0.13)
  const contentMaxWidth = canvasWidth * (mobile ? 0.84 : 0.58)
  const sectionHeight = canvasHeight * ((pages - 1) / (sections - 1))
  const offsetFactor = (offset + 1.0) / sections

  return {
    viewport,
    offset,
    viewportWidth,
    viewportHeight,
    canvasWidth,
    canvasHeight,
    mobile,
    margin,
    contentMaxWidth,
    sectionHeight,
    offsetFactor
  }
}

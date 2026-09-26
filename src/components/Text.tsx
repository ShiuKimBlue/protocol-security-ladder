import { useEffect, useMemo, useRef } from "react"
import { useFrame, useLoader, type ThreeElements } from "@react-three/fiber"
import { Box3, Vector3 } from "three"
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js"
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js"
import { clamp, damp, lerpFactorToLambda, prefersReducedMotionNow } from "../utils/motion"
import { scrollStore } from "../utils/scrollStore"
import { CustomMaterial } from "./CustomMaterial"

const DEFAULT_FONT = "/helvetiker_bold.typeface.json"
const DAMP_LAMBDA = lerpFactorToLambda(0.1)

export function preloadFont(fontUrl = DEFAULT_FONT): void {
  useLoader.preload(FontLoader, fontUrl)
}

export type TextProps = Omit<ThreeElements["group"], "children"> & {
  children: string
  size?: number
  left?: boolean
  right?: boolean
  top?: boolean
  bottom?: boolean
  color?: string
  opacity?: number
  height?: number
  layers?: number
  font?: string
  waveStrength?: number
}

export function Text({
  children,
  size = 1,
  left = false,
  right = false,
  top = false,
  bottom = false,
  color = "white",
  opacity = 1,
  height = 0.01,
  layers = 0,
  font = DEFAULT_FONT,
  waveStrength = 0.12,
  ...props
}: TextProps) {
  const fontData = useLoader(FontLoader, font)
  const lastTopRef = useRef<number | null>(null)

  const { geometry, offset } = useMemo(() => {
    const geom = new TextGeometry(children, {
      font: fontData,
      size: 1,
      depth: height,
      curveSegments: 12
    })
    geom.computeBoundingBox()
    const box = geom.boundingBox ?? new Box3()
    const offsetVec = new Vector3(
      left ? -box.min.x : right ? -box.max.x : -(box.min.x + box.max.x) * 0.5,
      // Corrected anchor semantics: top aligns max.y to 0, bottom aligns min.y to 0.
      top ? -box.max.y : bottom ? -box.min.y : -(box.min.y + box.max.y) * 0.5,
      0
    )
    return { geometry: geom, offset: [offsetVec.x, offsetVec.y, offsetVec.z] as const }
  }, [children, fontData, height, left, right, top, bottom])

  const material = useMemo(() => new CustomMaterial(), [])

  useEffect(() => {
    material.configure({ map: null, color, opacity, waveStrength })
  }, [material, color, opacity, waveStrength])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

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
      material.setMotion(material.scale, 0)
      return
    }
    const safeDelta = Math.max(delta, 1 / 120)
    const normalized = scrollDelta / (safeDelta * 60)
    const targetShift = clamp(normalized / 160, -0.1, 0.1)
    material.setMotion(material.scale, damp(material.shift, targetShift, DAMP_LAMBDA, delta))
  })

  return (
    <group {...props} scale={[size, size, 0.1]}>
      <mesh geometry={geometry} material={material} position={offset} layers={layers} frustumCulled={false} />
    </group>
  )
}

export type MultilineTextProps = Omit<TextProps, "children"> & {
  text: string
  lineHeight?: number
  position?: [number, number, number]
}

export function MultilineText({ text, size = 1, lineHeight, position = [0, 0, 0], ...props }: MultilineTextProps) {
  const resolvedLineHeight = lineHeight ?? size * 1.18
  const lines = text.split("\n")
  return (
    <>
      {lines.map((line, index) => (
        <Text
          key={`${index}-${line}`}
          size={size}
          {...props}
          position={[position[0], position[1] - index * resolvedLineHeight, position[2]]}
        >
          {line}
        </Text>
      ))}
    </>
  )
}

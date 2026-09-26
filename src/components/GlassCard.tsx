import { useEffect, useMemo, useRef, useState } from "react"
import { useFrame, type ThreeEvent } from "@react-three/fiber"
import { Color, FrontSide, ShaderMaterial, Vector2, type Mesh } from "three"
import { damp, lerpFactorToLambda, prefersReducedMotionNow } from "../utils/motion"

const HOVER_LAMBDA = lerpFactorToLambda(0.14)

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uAccent;
  uniform float uDanger;
  varying vec2 vUv;

  void main() {
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float borderDist = min(edgeX, edgeY);
    float border = 1.0 - smoothstep(0.0, 0.012, borderDist);
    float topRim = (1.0 - smoothstep(0.0, 0.022, 1.0 - vUv.y)) * (0.45 + 0.55 * uHover);

    // Diagonal specular wipe sweeping across the pane as if polishing optical glass.
    float diag = vUv.x * 0.78 + vUv.y * 0.62;
    float sweepPos = mix(-0.4, 1.55, uHover);
    float sheenBand = exp(-pow((diag - sweepPos) * 5.2, 2.0)) * uHover;

    // Pointer-following soft specular hotspot.
    float spotDist = distance(vUv, uPointer);
    float spot = exp(-spotDist * spotDist * 7.5) * uHover * 0.28;

    vec3 rimColor = mix(vec3(0.88, 0.94, 0.96), uAccent, 0.58 + uDanger * 0.35);
    float pulse = 0.04 * sin(uTime * 2.4) * uDanger;
    float alpha = clamp(
      border * (0.34 + 0.56 * uHover + pulse) +
      topRim * 0.26 +
      sheenBand * 0.24 +
      spot +
      uHover * 0.04,
      0.0,
      0.85
    );

    vec3 col = mix(uAccent, vec3(0.95, 0.98, 1.0), 0.32 + sheenBand * 0.48 + spot * 0.6);
    col += rimColor * topRim * 0.35;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

class GlassCardMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: FrontSide,
      uniforms: {
        uHover: { value: 0 },
        uTime: { value: 0 },
        uPointer: { value: new Vector2(0.5, 0.5) },
        uAccent: { value: new Color("#2FE8C3") },
        uDanger: { value: 0 }
      }
    })
  }

  setAppearance(accent: string, isDanger: boolean): void {
    if (this.uniforms.uAccent?.value instanceof Color) {
      this.uniforms.uAccent.value.set(accent)
    }
    if (this.uniforms.uDanger) {
      this.uniforms.uDanger.value = isDanger ? 1 : 0
    }
  }

  setInteraction(hover: number, time: number, pointer: Vector2, reduced: boolean): void {
    if (this.uniforms.uHover) this.uniforms.uHover.value = hover
    if (this.uniforms.uTime) this.uniforms.uTime.value = time
    if (this.uniforms.uPointer?.value instanceof Vector2) {
      this.uniforms.uPointer.value.lerp(pointer, reduced ? 1 : 0.18)
    }
  }
}

export interface GlassCardProps {
  position?: [number, number, number]
  scale?: [number, number, number]
  accent?: string
  isDanger?: boolean
}

/**
 * Lightweight single-face optical glass sheen and border overlay.
 * Delivers responsive tactile hover polish at 60fps across desktop and mobile GPUs.
 */
export default function GlassCard({
  position = [0, 0, 0.3],
  scale = [1, 1, 1],
  accent = "#2FE8C3",
  isDanger = false
}: GlassCardProps) {
  const meshRef = useRef<Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const hoverValueRef = useRef(0)
  const pointerRef = useRef(new Vector2(0.5, 0.5))
  const timeRef = useRef(0)

  const material = useMemo(() => new GlassCardMaterial(), [])

  useEffect(() => {
    material.setAppearance(accent, isDanger)
  }, [material, accent, isDanger])

  useEffect(() => {
    return () => {
      material.dispose()
      document.body.style.cursor = "auto"
    }
  }, [material])

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return

    const reduced = prefersReducedMotionNow()
    if (!reduced) {
      timeRef.current += Math.min(delta, 0.05)
    }

    const target = hovered ? 1 : 0
    hoverValueRef.current = reduced ? target : damp(hoverValueRef.current, target, HOVER_LAMBDA, delta)

    const hoverScale = 1 + hoverValueRef.current * 0.025
    mesh.scale.set(scale[0] * hoverScale, scale[1] * hoverScale, 1)
    mesh.position.z = position[2] + hoverValueRef.current * 0.25

    material.setInteraction(hoverValueRef.current, timeRef.current, pointerRef.current, reduced)
  })

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(true)
    if (e.uv) pointerRef.current.copy(e.uv)
    document.body.style.cursor = "pointer"
  }

  const handleMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.uv) pointerRef.current.copy(e.uv)
  }

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(false)
    document.body.style.cursor = "auto"
  }

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={[scale[0], scale[1], 1]}
      material={material}
      onPointerOver={handleOver}
      onPointerMove={handleMove}
      onPointerOut={handleOut}
    >
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}

import { useEffect, useMemo, useRef } from "react"
import { useFBO } from "@react-three/drei"
import { useFrame, useLoader, useThree } from "@react-three/fiber"
import { Box3, Color, InstancedBufferAttribute, InstancedMesh, LinearFilter, Mesh, Object3D, Vector3 } from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { useBlock } from "../blocks"
import { DIAMONDS, LAYOUT, SITE_META } from "../data/protocols"
import { clamp, damp, lerpFactorToLambda, prefersReducedMotionNow } from "../utils/motion"
import { scrollStore, updateClosingState } from "../utils/scrollStore"
import BackfaceMaterial from "./BackfaceMaterial"
import { createClosingTextTexture, type ClosingTextTextureBundle } from "./closingTextTexture"
import RefractionMaterial from "./RefractionMaterial"

const DIAMOND_URL = "/diamond.glb"
const DAMP_LAMBDA = lerpFactorToLambda(0.12)
const dummy = new Object3D()
const clearColorScratch = new Color()
const ZERO_COLOR = new Color(0x000000)
const closingWorldPos = new Vector3()

// Keep D0 majestic enough to sweep across and refract "Protocol Security",
// matching the original artistic framing while preventing runaway scale errors.
const ORIGINAL_SCALE_UNIT = 1 / 35

export function preloadDiamond(): void {
  useLoader.preload(GLTFLoader, DIAMOND_URL)
}

export default function Diamonds() {
  const gltf = useLoader(GLTFLoader, DIAMOND_URL)
  const { size, gl } = useThree()
  const { contentMaxWidth, sectionHeight, canvasWidth, canvasHeight, mobile } = useBlock()

  const modelRef = useRef<InstancedMesh>(null)
  const initializedRef = useRef(false)
  const yPositionsRef = useRef<number[] | null>(null)
  const closingRevealRef = useRef(0)
  const closingTextRef = useRef<ClosingTextTextureBundle | null>(null)
  const elapsedRef = useRef(0)

  // Clone cached geometry before centering so useLoader's shared cache stays untouched.
  const { geometry, baseRadius, boxWidth, boxHeight } = useMemo(() => {
    const named = gltf.scene.getObjectByName("pCone1_lambert1_0")
    let sourceGeo = named instanceof Mesh ? named.geometry : null
    if (!sourceGeo) {
      gltf.scene.traverse((obj: Object3D) => {
        if (!sourceGeo && obj instanceof Mesh) {
          sourceGeo = obj.geometry
        }
      })
    }
    if (!sourceGeo) {
      throw new Error("diamond.glb is missing a valid mesh geometry")
    }
    const cloned = sourceGeo.clone()
    cloned.center()
    cloned.computeBoundingBox()
    const closingFlags = new Float32Array(DIAMONDS.length)
    for (let i = 0; i < DIAMONDS.length; i++) {
      closingFlags[i] = DIAMONDS[i]?.isClosing ? 1 : 0
    }
    cloned.setAttribute("aIsClosing", new InstancedBufferAttribute(closingFlags, 1))
    const box = cloned.boundingBox ?? new Box3()
    const dims = new Vector3()
    box.getSize(dims)
    return {
      geometry: cloned,
      baseRadius: Math.max(dims.x, dims.y, dims.z) * 0.5 || 5.4,
      boxWidth: dims.x || 10.8,
      boxHeight: dims.y || 7.07
    }
  }, [gltf])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  // Integer FBO backing dimensions keep fractional Windows DPR crisp and artifact-free.
  const dpr = gl.getPixelRatio()
  const rtWidth = Math.max(1, Math.floor(size.width * dpr))
  const rtHeight = Math.max(1, Math.floor(size.height * dpr))

  const envFbo = useFBO(rtWidth, rtHeight, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: true,
    stencilBuffer: false
  })

  const backfaceFbo = useFBO(rtWidth, rtHeight, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: true,
    stencilBuffer: false
  })

  const backfaceMaterial = useMemo(() => new BackfaceMaterial(), [])
  const refractionMaterial = useMemo(
    () =>
      new RefractionMaterial({
        envMap: null,
        backfaceMap: null,
        resolution: [1, 1]
      }),
    []
  )

  useEffect(() => {
    refractionMaterial.updateTargets(envFbo.texture, backfaceFbo.texture, rtWidth, rtHeight)
  }, [envFbo, backfaceFbo, rtWidth, rtHeight, refractionMaterial])

  useEffect(() => {
    const bundle = createClosingTextTexture(SITE_META.closingStatement)
    closingTextRef.current = bundle
    refractionMaterial.setClosingTexture(bundle.texture)
    return () => {
      closingTextRef.current = null
      bundle.dispose()
    }
  }, [refractionMaterial])

  useEffect(() => {
    return () => {
      backfaceMaterial.dispose()
      refractionMaterial.dispose()
    }
  }, [backfaceMaterial, refractionMaterial])

  useFrame((state, delta) => {
    const mesh = modelRef.current
    if (!mesh) return

    if (!yPositionsRef.current) {
      yPositionsRef.current = DIAMONDS.map(() => 0)
    }

    const reducedMotion = prefersReducedMotionNow()
    if (!reducedMotion) {
      elapsedRef.current += Math.min(delta, 0.05)
    }
    const t = elapsedRef.current * 0.5 + (reducedMotion ? 0.6 : 0)
    const scrollWu = scrollStore.top / LAYOUT.zoom
    const yCache = yPositionsRef.current

    for (let i = 0; i < DIAMONDS.length; i++) {
      const data = DIAMONDS[i]
      if (!data) continue
      const targetY = -sectionHeight * data.offset * data.factor + scrollWu * data.factor

      // Snap immediately on first frame so the closing diamond never flashes through y = 0 at startup.
      const nextY =
        !initializedRef.current || reducedMotion ? targetY : damp(yCache[i] ?? targetY, targetY, DAMP_LAMBDA, delta)
      yCache[i] = nextY

      let x = mobile
        ? data.isHero || data.isClosing
          ? 0
          : data.xRatio * canvasWidth * 1.15
        : data.xRatio * canvasWidth
      if (mobile && !data.isHero && !data.isClosing) {
        // Push small accent diamonds toward outer edges on narrow phones so they never obscure copy.
        x = x >= 0 ? Math.max(x, canvasWidth * 0.42) : Math.min(x, -canvasWidth * 0.42)
      }

      // Hero keeps sweeping blade scale relative to contentMaxWidth; accent diamonds stay refined.
      // Give the closing diamond a touch more width on phones and clamp by viewport height on short windows.
      const closingBoost = data.isClosing && mobile ? 1.24 : 1
      let rawScale = data.isHero
        ? contentMaxWidth * ORIGINAL_SCALE_UNIT * (mobile ? data.scale * 0.72 : data.scale * 0.92)
        : (contentMaxWidth * 0.14 * data.scale * closingBoost) / baseRadius
      if (data.isClosing) {
        const maxHeightScale = (canvasHeight * 0.62) / Math.max(0.1, boxHeight)
        rawScale = Math.min(rawScale, maxHeightScale)
      }

      dummy.position.set(x, nextY, 0)
      if (data.isClosing) {
        dummy.rotation.set(0, t, 0)

        // Gate the etched engraving tightly to the closing zone and bound exit reveal directly
        // by the diamond's damped displacement so light dissolves back into the crystal BEFORE
        // the diamond departs the viewport.
        const distFromBottomPx = Math.max(0, scrollStore.maxScroll - scrollStore.top)
        const bottomGatePx = Math.max(48, scrollStore.clientHeight * 0.14)
        const scrollFactor = 1 - clamp(distFromBottomPx / bottomGatePx, 0, 1)
        const diamondFactor = 1 - clamp(Math.abs(nextY) / Math.max(0.1, canvasHeight * 0.18), 0, 1)
        const rawReveal = scrollFactor * diamondFactor
        const targetReveal = rawReveal * rawReveal * (3 - 2 * rawReveal)

        let nextReveal: number
        if (reducedMotion) {
          nextReveal = targetReveal
        } else if (targetReveal > closingRevealRef.current) {
          nextReveal = damp(closingRevealRef.current, targetReveal, 5.4, delta)
        } else {
          const dampedOut = damp(closingRevealRef.current, targetReveal, 26.0, delta)
          const diamondCap = diamondFactor * diamondFactor * (3 - 2 * diamondFactor)
          nextReveal = Math.min(dampedOut, diamondCap)
        }
        if (nextReveal < 0.001) nextReveal = 0
        closingRevealRef.current = nextReveal

        const closingDiamondWidthPx = rawScale * boxWidth * LAYOUT.zoom
        updateClosingState(nextReveal, -nextY * LAYOUT.zoom, closingDiamondWidthPx)

        // Project the exact closing diamond world center so the engraving stays glued pixel-for-pixel
        // to the crystal silhouette on the same GPU frame across every DPR and resize.
        closingWorldPos.set(x, nextY, 50).project(state.camera)
        const texMeta = closingTextRef.current
        const aspect = texMeta ? texMeta.aspect : 4
        const inkFrac = texMeta ? texMeta.inkWidthFraction : 0.72
        const quadWidthPx = (closingDiamondWidthPx * 0.46) / inkFrac
        const quadHeightPx = quadWidthPx / aspect
        refractionMaterial.updateClosing(
          closingWorldPos.x * 0.5 + 0.5,
          closingWorldPos.y * 0.5 + 0.5,
          quadWidthPx / Math.max(1, size.width),
          quadHeightPx / Math.max(1, size.height),
          nextReveal,
          reducedMotion ? 1 : 0
        )
      } else {
        dummy.rotation.set(t * 0.85, t, t * 0.65)
      }
      dummy.scale.set(rawScale, rawScale, rawScale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    initializedRef.current = true
    mesh.instanceMatrix.needsUpdate = true

    const { gl: renderer, scene, camera } = state
    // Preserve previous clear settings across our multi-pass render.
    const prevAutoClear = renderer.autoClear
    renderer.getClearColor(clearColorScratch)
    const prevClearAlpha = renderer.getClearAlpha()

    renderer.autoClear = false

    // Pass 1: Render background scene (layer 0) into envFbo for refraction sampling.
    camera.layers.set(0)
    renderer.setRenderTarget(envFbo)
    renderer.setClearColor(clearColorScratch, prevClearAlpha)
    renderer.clear(true, true, false)
    renderer.render(scene, camera)

    // Pass 2: Render diamond backfaces (layer 1) into backfaceFbo with transparent clear (alpha = 0).
    camera.layers.set(1)
    mesh.material = backfaceMaterial
    renderer.setRenderTarget(backfaceFbo)
    renderer.setClearColor(ZERO_COLOR, 0)
    renderer.clear(true, true, false)
    renderer.render(scene, camera)

    // Pass 3: Render background scene (layer 0) to screen framebuffer.
    camera.layers.set(0)
    renderer.setRenderTarget(null)
    renderer.setClearColor(clearColorScratch, prevClearAlpha)
    renderer.clear(true, true, false)
    renderer.render(scene, camera)

    // Pass 4: Composite refractive diamonds (layer 1) over screen framebuffer.
    renderer.clearDepth()
    camera.layers.set(1)
    mesh.material = refractionMaterial
    renderer.render(scene, camera)

    // Restore clean defaults for raycasting & subsequent frames.
    camera.layers.set(0)
    renderer.setClearColor(clearColorScratch, prevClearAlpha)
    renderer.autoClear = prevAutoClear
  }, 1)

  return (
    <instancedMesh
      ref={modelRef}
      layers={1}
      args={[geometry, refractionMaterial, DIAMONDS.length]}
      position={[0, 0, 50]}
    />
  )
}

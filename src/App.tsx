import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react"
import { Html } from "@react-three/drei"
import { Canvas, useLoader } from "@react-three/fiber"
import { ACESFilmicToneMapping, LinearFilter, SRGBColorSpace, TextureLoader, type Texture } from "three"
import { Block, useBlock } from "./blocks"
import ErrorBoundary from "./components/ErrorBoundary"
import GlassCard from "./components/GlassCard"
import NavRail from "./components/NavRail"
import Plane from "./components/Plane"
import ProtocolPanel from "./components/ProtocolPanel"
import { MultilineText, preloadFont, Text } from "./components/Text"
import { GRADE_META, LAYOUT, PROTOCOLS, SITE_META, STRIPES, type ProtocolEntry } from "./data/protocols"
import Diamonds, { preloadDiamond } from "./diamonds/Diamonds"
import { clamp, usePrefersReducedMotion } from "./utils/motion"
import { scrollStore, updateScrollState } from "./utils/scrollStore"
import { isWebGLAvailable } from "./utils/webgl"

const UNIQUE_IMAGES = Array.from(new Set(PROTOCOLS.map((p) => p.image)))
const IMAGE_INDEX_MAP = new Map(UNIQUE_IMAGES.map((url, idx) => [url, idx]))

// Kick off parallel preloading immediately so textures, font, and GLB do not waterfall.
preloadDiamond()
preloadFont()
useLoader.preload(TextureLoader, UNIQUE_IMAGES)

interface ParagraphProps {
  protocol: ProtocolEntry
  index: number
  texture: Texture
  portalRef: RefObject<HTMLElement | null>
}

function Paragraph({ protocol, index, texture, portalRef }: ParagraphProps) {
  const { viewport, contentMaxWidth: w, canvasWidth, canvasHeight, margin, mobile } = useBlock()
  const gradeMeta = GRADE_META[protocol.grade]
  const left = !(index % 2)

  // Constrain portrait images gracefully so headers + visuals + panels stay balanced in desktop viewports.
  const isPortrait = protocol.aspect < 1
  const baseWidth = w * (isPortrait && !mobile ? 0.6 : 1)
  const maxImageHeight = canvasHeight * (mobile ? 0.42 : 0.54)
  const fittedHeight = Math.min(baseWidth / protocol.aspect, maxImageHeight)
  const imageWidth = fittedHeight * protocol.aspect

  // Reserve clear breathing room on desktop right edge so the floating NavRail never overlaps cards.
  const navClearance = mobile ? 0 : Math.min(canvasWidth * 0.095, 1.45)
  const alignOffset = mobile ? 0 : Math.max(0, (canvasWidth - imageWidth - margin - navClearance) * 0.5)
  const groupX = left ? -alignOffset - navClearance * 0.3 : alignOffset - navClearance * 0.65

  const cssWidth = viewport.width * LAYOUT.zoom
  const panelWidthPx = Math.round(
    mobile ? Math.min(cssWidth * 0.88, 420) : Math.max(300, Math.min(imageWidth * LAYOUT.zoom * 0.96, 540))
  )
  const titleSize = mobile ? Math.max(w * 0.068, 0.34) : Math.max(w * 0.044, 0.36)
  const gradeSize = mobile ? w * 0.34 : w * 0.44
  const gradeX = mobile
    ? left
      ? imageWidth * 0.36
      : -imageWidth * 0.36
    : left
      ? imageWidth * 0.56
      : -imageWidth * 0.56

  return (
    <Block factor={protocol.factor} offset={protocol.offset}>
      <group position={[groupX, 0, 0]}>
        <Plane
          map={texture}
          segmentsX={24}
          segmentsY={24}
          shift={85}
          scale={[imageWidth, fittedHeight, 1]}
          frustumCulled={false}
        />

        <GlassCard
          position={[0, 0, 0.3]}
          scale={[imageWidth, fittedHeight, 1]}
          accent={gradeMeta.color}
          isDanger={Boolean(protocol.isDanger)}
        />

        <Text
          left={left || mobile}
          right={!left && !mobile}
          bottom
          size={titleSize}
          color={gradeMeta.color}
          position={[left || mobile ? -imageWidth * 0.5 : imageWidth * 0.5, fittedHeight * 0.5 + 0.24, 0.2]}
        >
          {protocol.asciiName}
        </Text>

        {/* Visible high-contrast semantic grade watermark kept inside viewport bounds */}
        <Text
          opacity={0.18}
          size={gradeSize}
          color={gradeMeta.color}
          waveStrength={0}
          position={[gradeX, fittedHeight * 0.34, -8]}
        >
          {protocol.grade}
        </Text>

        <Html
          portal={portalRef as RefObject<HTMLElement>}
          transform={false}
          zIndexRange={[10, 0]}
          position={[mobile ? -panelWidthPx / (2 * LAYOUT.zoom) : -imageWidth * 0.5, -fittedHeight * 0.5 - 0.28, 1]}
        >
          <ProtocolPanel protocol={protocol} width={panelWidthPx} />
        </Html>
      </group>
    </Block>
  )
}

function SceneContent({ portalRef }: { portalRef: RefObject<HTMLElement | null> }) {
  const textures = useLoader(TextureLoader, UNIQUE_IMAGES)
  const { contentMaxWidth: w, canvasWidth, canvasHeight, mobile } = useBlock()

  useEffect(() => {
    textures.forEach((texture) => {
      texture.minFilter = LinearFilter
      texture.colorSpace = SRGBColorSpace
      texture.needsUpdate = true
    })
  }, [textures])

  const heroTitleSize = mobile ? w * 0.165 : w * 0.15
  const middleTitleSize = mobile ? w * 0.145 : w * 0.14

  return (
    <>
      {/* Hero section: giant rotating D0 diamond sweeps across and refracts this title */}
      <Block factor={1} offset={0}>
        <Block factor={1.15}>
          <MultilineText
            left
            size={heroTitleSize}
            lineHeight={heroTitleSize * 1.16}
            position={[-w * (mobile ? 0.44 : 0.32), heroTitleSize * 0.65, -1]}
            color="#d40749"
            text={SITE_META.heroLines.join("\n")}
          />
        </Block>
        <Block factor={1.0}>
          <Html
            portal={portalRef as RefObject<HTMLElement>}
            zIndexRange={[10, 0]}
            position={[-canvasWidth * 0.5, -canvasHeight * 0.5, 0]}
          >
            <div className="edge-caption">
              <span>{SITE_META.heroTaglineLines[0]}</span>
              <span className="edge-sub">{SITE_META.heroTaglineLines[1]}</span>
            </div>
          </Html>
        </Block>
      </Block>

      {/* Mid-scroll title separating B-grade and D-grade protocols */}
      <Block factor={1.15} offset={LAYOUT.middleOffset}>
        <MultilineText
          top
          left
          size={middleTitleSize}
          lineHeight={middleTitleSize * 1.2}
          position={[-w * (mobile ? 0.44 : 0.35), middleTitleSize * 1.1, -1]}
          color="#2fe8c3"
          text={SITE_META.middleLines.join("\n")}
        />
      </Block>

      {PROTOCOLS.map((protocol, index) => {
        const texIndex = IMAGE_INDEX_MAP.get(protocol.image) ?? 0
        const tex = textures[texIndex]
        if (!tex) return null
        return <Paragraph key={protocol.id} protocol={protocol} index={index} texture={tex} portalRef={portalRef} />
      })}

      {/* Diagonal architectural dark stripes */}
      {STRIPES.map((stripe) => (
        <Block key={stripe.offset} factor={-1.4} offset={stripe.offset}>
          <Plane
            segmentsX={12}
            segmentsY={12}
            shift={-4}
            waveStrength={0.18}
            color={stripe.color}
            rotation={[0, 0, Math.PI / 8]}
            scale={[56, stripe.height, 1]}
            position={[0, 0, -10]}
          />
        </Block>
      ))}

      {/* Closing footer credit (BlueShiu + GitHub on separate line below) */}
      <Block factor={1.2} offset={LAYOUT.closingOffset}>
        <Html
          portal={portalRef as RefObject<HTMLElement>}
          zIndexRange={[10, 0]}
          position={[-canvasWidth * 0.5, -canvasHeight * 0.5, 0]}
        >
          <div className="edge-caption">
            <span>{SITE_META.footerCreditLines[0]}</span>
            <span className="edge-sub">{SITE_META.footerCreditLines[1]}</span>
            <a href={SITE_META.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </Html>
      </Block>
    </>
  )
}

function StaticFallback() {
  return (
    <main className="webgl-fallback" style={{ overflowY: "auto", padding: "3rem clamp(1rem, 4vw, 3rem)" }}>
      <header style={{ maxWidth: "56rem", margin: "0 auto 2.5rem" }}>
        <h1 style={{ color: "var(--accent-s)", margin: "0 0 0.5rem", fontSize: "clamp(2rem, 5vw, 3rem)" }}>
          代理协议安全天梯图
        </h1>
        <p style={{ color: "var(--fg-muted)", margin: 0 }}>{SITE_META.threatModel}</p>
      </header>
      <div style={{ display: "grid", gap: "1.25rem", maxWidth: "56rem", margin: "0 auto" }}>
        {PROTOCOLS.map((protocol) => (
          <ProtocolPanel key={protocol.id} protocol={protocol} />
        ))}
      </div>
      <footer style={{ maxWidth: "56rem", margin: "2.5rem auto 0", color: "var(--fg-muted)", fontSize: "0.85rem" }}>
        <p>{SITE_META.disclaimer}</p>
        <p style={{ margin: "0.5rem 0 0.2rem" }}>Designed by BlueShiu.</p>
        <p style={{ margin: 0 }}>
          <a href={SITE_META.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </footer>
    </main>
  )
}

function ClosingStatement({ reducedMotion }: { reducedMotion: boolean }) {
  const spanRef = useRef<HTMLSpanElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let rafId = 0
    const tick = () => {
      const span = spanRef.current
      const wrap = wrapperRef.current
      if (span && wrap) {
        const e = scrollStore.closingReveal
        if (e < 0.002) {
          span.style.opacity = "0"
          span.style.visibility = "hidden"
          wrap.setAttribute("aria-hidden", "true")
        } else {
          span.style.visibility = "visible"
          span.style.opacity = e.toFixed(4)
          wrap.setAttribute("aria-hidden", e < 0.2 ? "true" : "false")
          // Lock font size directly to the rendered closing diamond girdle width (~9.12px text width per 1px fontSize
          // at 0.14em tracking for "安全，永恒的博弈"), targeting ~44.5% of the diamond width across all viewports.
          const fittedFontPx = clamp((scrollStore.closingDiamondWidthPx * 0.445) / 9.12, 6, 30)
          span.style.fontSize = `${fittedFontPx.toFixed(2)}px`
          if (reducedMotion) {
            span.style.transform = "none"
            span.style.filter = "none"
            span.style.letterSpacing = "0.14em"
          } else {
            const trackY = clamp(scrollStore.closingOffsetY, -140, 140)
            const liftY = (1 - e) * fittedFontPx * 0.72
            const scale = 0.93 + 0.07 * e
            const blurPx = (1 - e) * fittedFontPx * 0.4
            const trackingEm = 0.14 + (1 - e) * 0.12
            span.style.transform = `translate3d(0, ${(trackY + liftY).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
            span.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none"
            span.style.letterSpacing = `${trackingEm.toFixed(3)}em`
            span.style.textShadow = `0 0 ${Math.round(fittedFontPx * (0.35 + e * 0.85))}px rgba(47, 232, 195, ${(0.2 + e * 0.45).toFixed(2)})`
          }
        }
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [reducedMotion])

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        display: "grid",
        placeItems: "center",
        pointerEvents: "none",
        zIndex: 15
      }}
    >
      <span ref={spanRef} className="closing-statement" style={{ opacity: 0, visibility: "hidden" }}>
        {SITE_META.closingStatement}
      </span>
    </div>
  )
}

function LoadingBeacon({ onChange }: { onChange: (active: boolean) => void }) {
  useEffect(() => {
    onChange(true)
    return () => onChange(false)
  }, [onChange])
  return null
}

export default function App() {
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const portalRef = useRef<HTMLDivElement>(null)
  const [webglReady] = useState<boolean>(() => isWebGLAvailable())
  const [contextLost, setContextLost] = useState(false)
  const [sceneLoading, setSceneLoading] = useState(false)
  const [veilVisible, setVeilVisible] = useState(true)
  const [veilFading, setVeilFading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(PROTOCOLS[0]?.id ?? null)
  const reducedMotion = usePrefersReducedMotion()

  const sectionOffsets = useMemo(() => new Array<number>(LAYOUT.sections).fill(0).map((_, i) => i), [])

  useEffect(() => {
    const startTimer = window.setTimeout(() => setVeilFading(true), 60)
    const hideTimer = window.setTimeout(() => setVeilVisible(false), 680)
    return () => {
      window.clearTimeout(startTimer)
      window.clearTimeout(hideTimer)
    }
  }, [])

  useEffect(() => {
    const el = scrollAreaRef.current
    if (!el) return

    const sync = () => {
      const state = updateScrollState(el.scrollTop, el.scrollHeight, el.clientHeight)
      setProgress(state.progress)

      const currentOffset = state.progress * (LAYOUT.sections - 1)
      let closest = PROTOCOLS[0]
      let minDist = Number.POSITIVE_INFINITY
      for (const proto of PROTOCOLS) {
        const dist = Math.abs(proto.offset - currentOffset)
        if (dist < minDist) {
          minDist = dist
          closest = proto
        }
      }
      if (closest) {
        setActiveId(closest.id)
      }
    }

    el.addEventListener("scroll", sync, { passive: true })
    window.addEventListener("resize", sync, { passive: true })
    sync()
    return () => {
      el.removeEventListener("scroll", sync)
      window.removeEventListener("resize", sync)
    }
  }, [])

  // Forward wheel events originating on floating DOM panels directly to the scroll container.
  useEffect(() => {
    const portal = portalRef.current
    if (!portal) return
    const onWheel = (event: WheelEvent) => {
      const scroller = scrollAreaRef.current
      if (!scroller) return
      scroller.scrollTop += event.deltaY
    }
    portal.addEventListener("wheel", onWheel, { passive: true })
    return () => portal.removeEventListener("wheel", onWheel)
  }, [webglReady, contextLost])

  const handleJump = useCallback(
    (offset: number, id: string) => {
      const el = scrollAreaRef.current
      if (!el) return
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight)
      const targetTop = (offset / (LAYOUT.sections - 1)) * maxScroll
      el.scrollTo({ top: targetTop, behavior: reducedMotion ? "auto" : "smooth" })
      setActiveId(id)
    },
    [reducedMotion]
  )

  if (!webglReady || contextLost) {
    return <StaticFallback />
  }

  return (
    <div ref={setRootEl} style={{ position: "relative", width: "100%", height: "100%" }}>
      <a className="skip-link" href="#ladder-index">
        跳至协议索引
      </a>

      {/* Fixed WebGL canvas behind scroll stage; wait for rootEl so eventSource & portal never switch mid-flight */}
      <div className="webgl-layer" aria-hidden="true">
        {rootEl && (
          <ErrorBoundary fallback={<div className="webgl-fallback" />}>
            <Canvas
              orthographic
              dpr={[1, 2]}
              camera={{ zoom: LAYOUT.zoom, position: [0, 0, 500] }}
              eventSource={rootEl}
              eventPrefix="client"
              gl={{
                antialias: true,
                alpha: true,
                toneMapping: ACESFilmicToneMapping,
                outputColorSpace: SRGBColorSpace,
                powerPreference: "high-performance"
              }}
              onCreated={({ gl }) => {
                const canvas = gl.domElement
                canvas.addEventListener(
                  "webglcontextlost",
                  (event) => {
                    event.preventDefault()
                    setContextLost(true)
                  },
                  false
                )
                canvas.addEventListener(
                  "webglcontextrestored",
                  () => {
                    setContextLost(false)
                  },
                  false
                )
              }}
            >
              <Suspense fallback={<LoadingBeacon onChange={setSceneLoading} />}>
                <SceneContent portalRef={portalRef} />
                <Diamonds />
              </Suspense>
            </Canvas>
          </ErrorBoundary>
        )}
      </div>

      {sceneLoading && (
        <div
          aria-live="polite"
          style={{
            position: "fixed",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
            zIndex: 30
          }}
        >
          <div className="loading-indicator">Loading 3D Scene…</div>
        </div>
      )}

      {/* Scroll container drives 3D parallax and renders crisp dark scrollbar */}
      <div ref={scrollAreaRef} className="scroll-area" tabIndex={-1} aria-label="代理协议安全天梯长卷轴">
        {sectionOffsets.map((idx) => (
          <div
            key={idx}
            id={`section-${String(idx).padStart(2, "0")}`}
            style={{ height: `${(LAYOUT.pages / LAYOUT.sections) * 100}dvh` }}
          />
        ))}
      </div>

      {/* Overlay portal sits above scroll-area so text selection & links stay interactive */}
      <div ref={portalRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 5 }} />

      {/* Closing statement materializes onto the bottom diamond in lockstep with its damped settle */}
      <ClosingStatement reducedMotion={reducedMotion} />

      {/* Accessible semantic index mirror for keyboard & screen readers */}
      <div id="ladder-index" className="sr-only">
        <h1>代理协议安全天梯图</h1>
        <p>{SITE_META.threatModel}</p>
        <ul>
          {PROTOCOLS.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => handleJump(p.offset, p.id)}>
                {p.grade} 级：{p.name} — {p.tagline}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <NavRail activeId={activeId} progress={progress} onJump={handleJump} />

      {veilVisible && <div className={`startup-veil${veilFading ? " startup-veil--hidden" : ""}`} aria-hidden="true" />}
    </div>
  )
}

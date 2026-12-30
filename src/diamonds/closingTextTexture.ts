import {
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RGBAFormat
} from "three"

export interface ClosingTextTextureBundle {
  texture: DataTexture
  /** Total canvas width / height ratio */
  aspect: number
  /** Rendered glyph ink width as a fraction of the full texture width (0..1) */
  inkWidthFraction: number
  dispose: () => void
}

const TEX_WIDTH = 1024
const TEX_HEIGHT = 256
const FONT_PX = 84
const TRACKING_EM = 0.14
const FONT_FAMILY =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif'

function createEmptyTexture(): DataTexture {
  const tex = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat)
  tex.colorSpace = NoColorSpace
  tex.minFilter = LinearFilter
  tex.magFilter = LinearFilter
  tex.needsUpdate = true
  return tex
}

function drawTrackedText(ctx: CanvasRenderingContext2D, text: string, centerX: number, centerY: number): number {
  const chars = Array.from(text)
  const trackingPx = FONT_PX * TRACKING_EM
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + trackingPx * Math.max(0, chars.length - 1)

  let cursorX = centerX - totalWidth * 0.5
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i] ?? ""
    const w = widths[i] ?? 0
    ctx.fillText(ch, cursorX, centerY)
    cursorX += w + trackingPx
  }
  return totalWidth
}

/**
 * Generates a linear RGBA mask texture for laser-etched diamond engraving:
 * - R channel: crisp anti-aliased glyph alpha
 * - G channel: wide soft internal optical scatter halo
 */
export function createClosingTextTexture(text: string): ClosingTextTextureBundle {
  if (typeof document === "undefined") {
    const tex = createEmptyTexture()
    return { texture: tex, aspect: 4, inkWidthFraction: 0.72, dispose: () => tex.dispose() }
  }

  const sharpCanvas = document.createElement("canvas")
  sharpCanvas.width = TEX_WIDTH
  sharpCanvas.height = TEX_HEIGHT
  const sharpCtx = sharpCanvas.getContext("2d", { willReadFrequently: true })

  const glowCanvas = document.createElement("canvas")
  glowCanvas.width = TEX_WIDTH
  glowCanvas.height = TEX_HEIGHT
  const glowCtx = glowCanvas.getContext("2d", { willReadFrequently: true })

  if (!sharpCtx || !glowCtx) {
    const tex = createEmptyTexture()
    return { texture: tex, aspect: 4, inkWidthFraction: 0.72, dispose: () => tex.dispose() }
  }

  const fontSpec = `600 ${FONT_PX}px ${FONT_FAMILY}`
  const centerX = TEX_WIDTH * 0.5
  const centerY = TEX_HEIGHT * 0.5 + 3

  sharpCtx.clearRect(0, 0, TEX_WIDTH, TEX_HEIGHT)
  sharpCtx.font = fontSpec
  sharpCtx.textAlign = "left"
  sharpCtx.textBaseline = "middle"
  sharpCtx.fillStyle = "#ffffff"
  const totalWidth = drawTrackedText(sharpCtx, text, centerX, centerY)

  glowCtx.clearRect(0, 0, TEX_WIDTH, TEX_HEIGHT)
  glowCtx.font = fontSpec
  glowCtx.textAlign = "left"
  glowCtx.textBaseline = "middle"
  glowCtx.fillStyle = "#ffffff"
  glowCtx.shadowColor = "rgba(255, 255, 255, 1)"
  glowCtx.shadowBlur = 24
  drawTrackedText(glowCtx, text, centerX, centerY)
  glowCtx.shadowBlur = 10
  drawTrackedText(glowCtx, text, centerX, centerY)

  const sharpData = sharpCtx.getImageData(0, 0, TEX_WIDTH, TEX_HEIGHT).data
  const glowData = glowCtx.getImageData(0, 0, TEX_WIDTH, TEX_HEIGHT).data
  const packed = new Uint8Array(TEX_WIDTH * TEX_HEIGHT * 4)

  for (let i = 0; i < TEX_WIDTH * TEX_HEIGHT; i++) {
    const o = i * 4
    packed[o] = sharpData[o + 3] ?? 0
    packed[o + 1] = glowData[o + 3] ?? 0
    packed[o + 2] = 0
    packed[o + 3] = 255
  }

  const texture = new DataTexture(packed, TEX_WIDTH, TEX_HEIGHT, RGBAFormat)
  texture.flipY = true
  texture.colorSpace = NoColorSpace
  texture.generateMipmaps = true
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.wrapS = ClampToEdgeWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.needsUpdate = true

  return {
    texture,
    aspect: TEX_WIDTH / TEX_HEIGHT,
    inkWidthFraction: Math.max(0.1, Math.min(0.95, totalWidth / TEX_WIDTH)),
    dispose: () => texture.dispose()
  }
}

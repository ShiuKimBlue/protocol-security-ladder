import { Color, ShaderMaterial, type Texture } from "three"
import { extend, type ThreeElement } from "@react-three/fiber"

const VERTEX_SHADER = /* glsl */ `
  uniform float shift;
  uniform float waveStrength;
  varying vec2 vUv;

  void main() {
    vec3 pos = position;
    float clampedShift = clamp(shift, -0.35, 0.35);
    pos.y += sin(uv.x * 3.14159265358979323846) * clampedShift * 0.25 * waveStrength;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D tex;
  uniform float hasTexture;
  uniform float shift;
  uniform float scale;
  uniform vec3 color;
  uniform float opacity;
  varying vec2 vUv;

  void main() {
    if (hasTexture > 0.5) {
      float angle = 1.55;
      float clampedScale = clamp(scale, -0.08, 0.08);
      vec2 p = (vUv - vec2(0.5)) * (1.0 - clampedScale) + vec2(0.5);
      float clampedShift = clamp(shift, -0.18, 0.18);
      vec2 offset = (clampedShift * 0.18) * vec2(cos(angle), sin(angle));
      vec2 uvR = clamp(p + offset, 0.001, 0.999);
      vec2 uvG = clamp(p, 0.001, 0.999);
      vec2 uvB = clamp(p - offset, 0.001, 0.999);
      vec4 cr = texture2D(tex, uvR);
      vec4 cga = texture2D(tex, uvG);
      vec4 cb = texture2D(tex, uvB);
      gl_FragColor = vec4(cr.r, cga.g, cb.b, cga.a * opacity);
    } else {
      gl_FragColor = vec4(color, opacity);
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export class CustomMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        tex: { value: null },
        hasTexture: { value: 0.0 },
        scale: { value: 0.0 },
        shift: { value: 0.0 },
        waveStrength: { value: 1.0 },
        opacity: { value: 1.0 },
        color: { value: new Color("white") }
      }
    })
  }

  set scale(value: number) {
    if (this.uniforms.scale) this.uniforms.scale.value = value
  }

  get scale(): number {
    return (this.uniforms.scale?.value as number | undefined) ?? 0
  }

  set shift(value: number) {
    if (this.uniforms.shift) this.uniforms.shift.value = value
  }

  get shift(): number {
    return (this.uniforms.shift?.value as number | undefined) ?? 0
  }

  set waveStrength(value: number) {
    if (this.uniforms.waveStrength) this.uniforms.waveStrength.value = value
  }

  get waveStrength(): number {
    return (this.uniforms.waveStrength?.value as number | undefined) ?? 1
  }

  set map(value: Texture | null) {
    if (this.uniforms.hasTexture) this.uniforms.hasTexture.value = value ? 1.0 : 0.0
    if (this.uniforms.tex) this.uniforms.tex.value = value
  }

  get map(): Texture | null {
    return (this.uniforms.tex?.value as Texture | null | undefined) ?? null
  }

  get color(): Color {
    return this.uniforms.color?.value as Color
  }

  set color(value: Color | string | number) {
    if (!this.uniforms.color) return
    if (value instanceof Color) {
      ;(this.uniforms.color.value as Color).copy(value)
    } else {
      ;(this.uniforms.color.value as Color).set(value)
    }
  }

  override get opacity(): number {
    return (this.uniforms.opacity?.value as number | undefined) ?? 1
  }

  override set opacity(value: number) {
    if (this.uniforms?.opacity) this.uniforms.opacity.value = value
  }

  configure(options: {
    map?: Texture | null
    color: Color | string | number
    opacity: number
    waveStrength: number
  }): void {
    this.map = options.map ?? null
    this.color = options.color
    this.opacity = options.opacity
    this.waveStrength = options.waveStrength
    this.transparent = true
  }

  setMotion(scale: number, shift: number): void {
    this.scale = scale
    this.shift = shift
  }
}

extend({ CustomMaterial })

declare module "@react-three/fiber" {
  interface ThreeElements {
    customMaterial: ThreeElement<typeof CustomMaterial>
  }
}

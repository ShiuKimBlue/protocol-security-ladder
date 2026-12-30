import { DataTexture, LinearFilter, NoColorSpace, RGBAFormat, ShaderMaterial, Texture, Vector2 } from "three"

export interface RefractionMaterialOptions {
  envMap: Texture | null
  backfaceMap: Texture | null
  resolution: [number, number]
}

const VERTEX_SHADER = /* glsl */ `
  #ifdef USE_INSTANCING
    attribute float aIsClosing;
  #endif

  varying vec3 vViewPos;
  varying vec3 vViewDir;
  varying float vIsClosing;

  void main() {
    vec4 transformedPosition = vec4(position, 1.0);

    #ifdef USE_INSTANCING
      transformedPosition = instanceMatrix * transformedPosition;
      vIsClosing = aIsClosing;
    #else
      vIsClosing = 0.0;
    #endif

    vec4 mvPos = modelViewMatrix * transformedPosition;
    vViewPos = mvPos.xyz;
    // Orthographic camera ray travels strictly along -Z in view space.
    vViewDir = vec3(0.0, 0.0, -1.0);

    gl_Position = projectionMatrix * mvPos;
  }
`

/**
 * Procedural dark-studio environment with sharp architectural softbox strips.
 * Reflections of high-contrast studio light strips are what make cut glass and
 * black diamond read as razor-sharp optical crystal rather than matte plastic.
 */
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uEnvMap;
  uniform sampler2D uBackfaceMap;
  uniform sampler2D uClosingTextMap;
  uniform vec2 uResolution;
  uniform vec2 uClosingCenterUv;
  uniform vec2 uClosingTextSizeUv;
  uniform float uClosingReveal;
  uniform float uReducedMotion;
  uniform float uBackfaceWeight;
  uniform float uDispersion;

  varying vec3 vViewPos;
  varying vec3 vViewDir;
  varying float vIsClosing;

  vec3 sampleStudioEnv(vec3 dir) {
    vec3 d = normalize(dir);
    // Deep optical obsidian studio void.
    vec3 col = vec3(0.004, 0.006, 0.009);

    // Tall crisp vertical softbox strip (upper-left key light)
    float stripKey = smoothstep(0.66, 0.94, dot(d, normalize(vec3(-0.62, 0.60, 0.50))));
    float bandKey = smoothstep(0.91, 0.985, 1.0 - abs(d.x * 0.72 + d.y * 0.52 - 0.18));
    col += vec3(0.92, 0.97, 1.0) * (stripKey * 1.15 + bandKey * 0.78);

    // Secondary thin cool-cyan rim strip (right-side edge kicker)
    float rimRight = smoothstep(0.86, 0.992, dot(d, normalize(vec3(0.78, 0.34, 0.52))));
    col += vec3(0.32, 0.94, 0.86) * rimRight * 1.05;

    // Subtle crimson-magenta bounce from lower-left (echoes hero title palette)
    float rimCrimson = smoothstep(0.82, 0.985, dot(d, normalize(vec3(-0.48, -0.72, 0.50))));
    col += vec3(0.88, 0.14, 0.36) * rimCrimson * 0.55;

    // Fine horizon specular line for crisp facet-to-facet contrast jumps
    float horizonLine = exp(-pow((d.y - 0.12) * 18.0, 2.0)) * smoothstep(-0.2, 0.9, d.z);
    col += vec3(0.68, 0.82, 0.90) * horizonLine * 0.52;

    // Overhead skylight catchlight
    float topCap = smoothstep(0.72, 0.97, d.y);
    col += vec3(0.78, 0.88, 0.96) * topCap * 0.42;

    return col;
  }

  vec3 sampleBackground(vec2 uv, vec3 fallbackColor) {
    vec2 safeUv = clamp(uv, 0.001, 0.999);
    vec4 texel = texture2D(uEnvMap, safeUv);
    return mix(fallbackColor, texel.rgb, texel.a);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec3 I = normalize(vViewDir);

    // Razor-crisp flat facet normal directly from screen-space derivatives (zero smooth-plastic shading).
    vec3 dx = dFdx(vViewPos);
    vec3 dy = dFdy(vViewPos);
    vec3 crossN = cross(dx, dy);
    float cLen = length(crossN);
    vec3 frontN = cLen > 1e-6 ? crossN / cLen : vec3(0.0, 0.0, 1.0);
    if (frontN.z < 0.0) frontN = -frontN;

    // Decode valid back-facet normal for realistic two-surface crystal refraction.
    vec4 backTexel = texture2D(uBackfaceMap, uv);
    vec3 backN = backTexel.a > 0.5 ? normalize(backTexel.rgb * 2.0 - 1.0) : -frontN;

    // High-IOR diamond bending (IOR ~ 2.417) with strong chromatic dispersion ("fire").
    float iorR = 2.417 - uDispersion;
    float iorG = 2.417;
    float iorB = 2.417 + uDispersion;

    // Entry refraction through front facet, then internal bounce/exit through back facet.
    vec3 entryR = refract(I, frontN, 1.0 / iorR);
    vec3 entryG = refract(I, frontN, 1.0 / iorG);
    vec3 entryB = refract(I, frontN, 1.0 / iorB);

    vec3 exitR = refract(entryR, -backN, iorR);
    vec3 exitG = refract(entryG, -backN, iorG);
    vec3 exitB = refract(entryB, -backN, iorB);

    // Total internal reflection fallback when exit ray fails Snell's critical angle.
    bool tirR = length(exitR) < 0.001;
    bool tirG = length(exitG) < 0.001;
    bool tirB = length(exitB) < 0.001;

    vec3 rayR = tirR ? reflect(entryR, -backN) : exitR;
    vec3 rayG = tirG ? reflect(entryG, -backN) : exitG;
    vec3 rayB = tirB ? reflect(entryB, -backN) : exitB;

    // Blend front/back displacement so the hero title & photos slice cleanly with jewel fire.
    vec3 combinedN = normalize(mix(frontN, -backN, uBackfaceWeight));
    vec2 offR = refract(I, combinedN, 1.0 / (1.58 - uDispersion * 1.6)).xy * 0.125;
    vec2 offG = refract(I, combinedN, 1.0 / 1.58).xy * 0.125;
    vec2 offB = refract(I, combinedN, 1.0 / (1.58 + uDispersion * 1.6)).xy * 0.125;

    // True obsidian-void interior color (in linear space so #colorspace_fragment stays deep dark glass).
    vec3 deepVoid = vec3(0.0028, 0.0038, 0.0056);

    // Sample refracted background scene with RGB spectral offset.
    vec3 sceneRefract = vec3(
      sampleBackground(uv + offR, deepVoid).r,
      sampleBackground(uv + offG, deepVoid).g,
      sampleBackground(uv + offB, deepVoid).b
    );

    // Sample internal reflected/dispersed studio light strips (creates diamond sparkle & depth).
    vec3 internalFire = vec3(
      sampleStudioEnv(rayR).r,
      sampleStudioEnv(rayG).g,
      sampleStudioEnv(rayB).b
    );

    // Direct front-facet mirror reflection of the dark studio softboxes.
    vec3 reflDir = reflect(I, frontN);
    vec3 surfaceRefl = sampleStudioEnv(reflDir);

    // Physical Schlick Fresnel for diamond (F0 = ((2.417-1)/(2.417+1))^2 ≈ 0.17).
    float ndotv = clamp(dot(frontN, -I), 0.0, 1.0);
    float f0 = 0.17;
    float fresnel = f0 + (1.0 - f0) * pow(clamp(1.0 - ndotv, 0.0, 1.0), 4.5);

    // Mirror-crisp tight specular glints (high exponent = cut glass, NOT satin plastic).
    vec3 keyL = normalize(vec3(-0.52, 0.68, 0.52));
    vec3 fillL = normalize(vec3(0.68, 0.25, 0.69));
    vec3 backRimL = normalize(vec3(0.15, -0.78, 0.61));
    float spec1 = pow(max(dot(reflect(-keyL, frontN), -I), 0.0), 220.0);
    float spec2 = pow(max(dot(reflect(-fillL, frontN), -I), 0.0), 110.0);
    float spec3 = pow(max(dot(reflect(-backRimL, frontN), -I), 0.0), 140.0);

    vec3 sharpSpec =
      vec3(1.0, 1.0, 1.0) * spec1 * 2.1 +
      vec3(0.45, 0.96, 0.90) * spec2 * 0.95 +
      vec3(0.95, 0.35, 0.55) * spec3 * 0.55;

    // Subtle crisp edge highlight where adjacent facets break silhouette.
    float rimEdge = pow(clamp(1.0 - ndotv, 0.0, 1.0), 5.0);
    vec3 silhouetteRim = vec3(0.76, 0.90, 0.96) * rimEdge * 0.55;

    // Subtle internal chromatic tint only where TIR traps light inside the crystal.
    float tirBoost = (tirR || tirG || tirB) ? 0.52 : 0.24;

    // Compose dark optical crystal: clear refracted interior + sharp studio reflection + TIR fire + crisp glints.
    vec3 body = sceneRefract * 0.96 + internalFire * tirBoost;
    vec3 color = mix(body, surfaceRefl, clamp(fresnel * 0.72, 0.0, 0.78));

    // Laser-etched closing statement living directly inside the closing diamond's crystal silhouette.
    // Facet normals gently bend & light the strokes while outer specular glints sweep over the text.
    float engraveAlpha = 0.0;
    if (vIsClosing > 0.5 && uClosingReveal > 0.002) {
      vec2 facetParallax = uReducedMotion > 0.5 ? vec2(0.0) : frontN.xy * mix(0.018, 0.0045, uClosingReveal);
      vec2 textUv = (uv - uClosingCenterUv) / max(uClosingTextSizeUv, vec2(0.001)) + 0.5 + facetParallax;

      if (textUv.x > 0.0 && textUv.x < 1.0 && textUv.y > 0.0 && textUv.y < 1.0) {
        vec2 mask = texture2D(uClosingTextMap, textUv).rg;
        float sweepMask = 1.0;
        float waveBand = 0.0;

        if (uReducedMotion < 0.5) {
          float distX = abs(textUv.x - 0.5) * 2.0;
          float sweepEdge = mix(-0.36, 1.18, uClosingReveal);
          sweepMask = smoothstep(distX - 0.22, distX + 0.14, sweepEdge);
          float dWave = (distX - sweepEdge) * 6.5;
          waveBand =
            exp(-dWave * dWave) *
            (1.0 - smoothstep(0.88, 1.0, uClosingReveal)) *
            smoothstep(0.0, 0.15, uClosingReveal);
        }

        // Soften gently at extreme grazing silhouette edges without dimming crown facets.
        float edgeFade = smoothstep(0.03, 0.16, ndotv);
        float visibility = uClosingReveal * sweepMask * edgeFade;
        float sharp = mask.r;
        float halo = mask.g;

        // Recessed dark optical trough directly beneath the etching keeps every character crisp
        // even when a bright silver reflection facet rotates behind "博".
        float trough = clamp(halo * 1.15 + sharp * 0.72, 0.0, 1.0) * visibility * 0.90;
        color *= mix(1.0, 0.16, trough);

        // Linear RGB equivalents for #2FE8C3 core + cool crystalline highlight modulated by facet angle.
        float facetCatch = 0.85 + 0.26 * clamp(dot(frontN, normalize(vec3(-0.32, 0.52, 0.80))), 0.0, 1.0);
        vec3 emeraldLinear = vec3(0.032, 0.82, 0.56);
        vec3 crystalCoreLinear = vec3(0.58, 1.0, 0.92);
        vec3 engraveCol = mix(emeraldLinear, crystalCoreLinear, smoothstep(0.42, 0.96, sharp)) * facetCatch;

        color += emeraldLinear * halo * visibility * 0.34;
        color = mix(color, engraveCol, sharp * visibility * 0.96);
        color += crystalCoreLinear * sharp * waveBand * edgeFade * 0.55;

        engraveAlpha = (sharp * 0.98 + halo * 0.35) * visibility;
      }
    }

    // Specular glints and silhouette rim pass OVER the internal engraving so the text reads
    // as laser-etched beneath the polished outer diamond table.
    color += sharpSpec * mix(1.0, 0.62, engraveAlpha) + silhouetteRim;

    // Slight cool optical glass attenuation on thick low-luminance regions.
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float alpha = clamp(0.62 + fresnel * 0.36 + smoothstep(0.05, 0.45, luma) * 0.28 + engraveAlpha * 0.38, 0.62, 1.0);

    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function createFallbackClosingTexture(): DataTexture {
  const tex = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat)
  tex.colorSpace = NoColorSpace
  tex.minFilter = LinearFilter
  tex.magFilter = LinearFilter
  tex.needsUpdate = true
  return tex
}

export default class RefractionMaterial extends ShaderMaterial {
  private readonly fallbackClosingTex: DataTexture

  constructor(options: RefractionMaterialOptions) {
    const fallbackClosingTex = createFallbackClosingTexture()
    super({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uEnvMap: { value: options.envMap },
        uBackfaceMap: { value: options.backfaceMap },
        uClosingTextMap: { value: fallbackClosingTex },
        uResolution: { value: new Vector2(options.resolution[0], options.resolution[1]) },
        uClosingCenterUv: { value: new Vector2(0.5, 0.5) },
        uClosingTextSizeUv: { value: new Vector2(0.25, 0.1) },
        uClosingReveal: { value: 0 },
        uReducedMotion: { value: 0 },
        uBackfaceWeight: { value: 0.62 },
        uDispersion: { value: 0.085 }
      }
    })
    this.fallbackClosingTex = fallbackClosingTex
  }

  updateTargets(envMap: Texture, backfaceMap: Texture, width: number, height: number): void {
    if (this.uniforms.uEnvMap) this.uniforms.uEnvMap.value = envMap
    if (this.uniforms.uBackfaceMap) this.uniforms.uBackfaceMap.value = backfaceMap
    if (this.uniforms.uResolution && this.uniforms.uResolution.value instanceof Vector2) {
      this.uniforms.uResolution.value.set(width, height)
    }
  }

  setClosingTexture(texture: Texture): void {
    if (this.uniforms.uClosingTextMap) {
      this.uniforms.uClosingTextMap.value = texture
    }
  }

  updateClosing(
    centerUvX: number,
    centerUvY: number,
    sizeUvX: number,
    sizeUvY: number,
    reveal: number,
    reducedMotion: number
  ): void {
    if (this.uniforms.uClosingCenterUv && this.uniforms.uClosingCenterUv.value instanceof Vector2) {
      this.uniforms.uClosingCenterUv.value.set(centerUvX, centerUvY)
    }
    if (this.uniforms.uClosingTextSizeUv && this.uniforms.uClosingTextSizeUv.value instanceof Vector2) {
      this.uniforms.uClosingTextSizeUv.value.set(sizeUvX, sizeUvY)
    }
    if (this.uniforms.uClosingReveal) {
      this.uniforms.uClosingReveal.value = reveal
    }
    if (this.uniforms.uReducedMotion) {
      this.uniforms.uReducedMotion.value = reducedMotion
    }
  }

  override dispose(): void {
    this.fallbackClosingTex.dispose()
    super.dispose()
  }
}

import { ShaderMaterial, Texture, Vector2 } from "three"

export interface RefractionMaterialOptions {
  envMap: Texture | null
  backfaceMap: Texture | null
  resolution: [number, number]
}

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 transformedNormal = vec4(normal, 0.0);
    vec4 transformedPosition = vec4(position, 1.0);

    #ifdef USE_INSTANCING
      transformedNormal = instanceMatrix * transformedNormal;
      transformedPosition = instanceMatrix * transformedPosition;
    #endif

    vec3 viewN = (modelViewMatrix * transformedNormal).xyz;
    float len = length(viewN);
    vViewNormal = len > 1e-5 ? viewN / len : vec3(0.0, 0.0, 1.0);

    // Orthographic camera views strictly down -Z in view space for every instance.
    vViewDir = vec3(0.0, 0.0, -1.0);

    gl_Position = projectionMatrix * modelViewMatrix * transformedPosition;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uEnvMap;
  uniform sampler2D uBackfaceMap;
  uniform vec2 uResolution;
  uniform float uBackfaceWeight;
  uniform float uDispersion;

  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec4 backTexel = texture2D(uBackfaceMap, uv);

    // Empty backface pixels have alpha 0; only decode valid backface normals.
    vec3 frontNormal = normalize(vViewNormal);
    vec3 combined = frontNormal;
    if (backTexel.a > 0.5) {
      vec3 backNormal = backTexel.rgb * 2.0 - 1.0;
      combined = frontNormal * (1.0 - uBackfaceWeight) - backNormal * uBackfaceWeight;
    }

    float nLen = length(combined);
    vec3 n = nLen > 1e-4 ? combined / nLen : frontNormal;
    vec3 viewDir = normalize(vViewDir);

    // Gentle per-channel refraction offsets for jewel-like chromatic dispersion.
    vec2 refrR = refract(viewDir, n, 1.0 / (1.50 - uDispersion)).xy * 0.14;
    vec2 refrG = refract(viewDir, n, 1.0 / 1.50).xy * 0.14;
    vec2 refrB = refract(viewDir, n, 1.0 / (1.50 + uDispersion)).xy * 0.14;

    vec2 uvR = clamp(uv + refrR, 0.001, 0.999);
    vec2 uvG = clamp(uv + refrG, 0.001, 0.999);
    vec2 uvB = clamp(uv + refrB, 0.001, 0.999);

    vec3 refracted = vec3(
      texture2D(uEnvMap, uvR).r,
      texture2D(uEnvMap, uvG).g,
      texture2D(uEnvMap, uvB).b
    );

    // Safe Schlick-like Fresnel term (clamped base prevents NaN / FP16 Inf and whiteout bars).
    float ndotv = clamp(abs(dot(viewDir, n)), 0.0, 1.0);
    float fresnel = pow(clamp(1.0 - ndotv, 0.0, 1.0), 3.2);

    // Subtle smoked-crystal internal tint + dual studio rim light so dark-scene facets stay sculpted.
    vec3 keyLight = normalize(vec3(-0.55, 0.72, 0.42));
    vec3 rimLight = normalize(vec3(0.65, -0.45, 0.61));
    float specKey = pow(max(dot(reflect(-keyLight, frontNormal), -viewDir), 0.0), 28.0);
    float specRim = pow(max(dot(reflect(-rimLight, frontNormal), -viewDir), 0.0), 18.0);

    vec3 facetSheen = vec3(0.76, 0.88, 0.92) * specKey * 0.55 + vec3(0.18, 0.91, 0.76) * specRim * 0.24;
    vec3 crystalBase = vec3(0.055, 0.072, 0.095);
    vec3 edgeColor = mix(vec3(0.42, 0.62, 0.70), vec3(0.86, 0.95, 0.98), fresnel);

    vec3 color = mix(refracted + crystalBase * (1.0 - clamp(dot(refracted, vec3(0.333)), 0.0, 1.0)), edgeColor, fresnel * 0.52);
    color += facetSheen;

    // Subtle cool prism glint on sharp beveled planes without clipping to harsh white slabs.
    float bevel = smoothstep(0.62, 0.98, fresnel);
    color += vec3(0.28, 0.36, 0.42) * bevel * 0.22;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export default class RefractionMaterial extends ShaderMaterial {
  constructor(options: RefractionMaterialOptions) {
    super({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uEnvMap: { value: options.envMap },
        uBackfaceMap: { value: options.backfaceMap },
        uResolution: { value: new Vector2(options.resolution[0], options.resolution[1]) },
        uBackfaceWeight: { value: 0.68 },
        uDispersion: { value: 0.045 }
      }
    })
  }

  updateTargets(envMap: Texture, backfaceMap: Texture, width: number, height: number): void {
    if (this.uniforms.uEnvMap) this.uniforms.uEnvMap.value = envMap
    if (this.uniforms.uBackfaceMap) this.uniforms.uBackfaceMap.value = backfaceMap
    if (this.uniforms.uResolution && this.uniforms.uResolution.value instanceof Vector2) {
      this.uniforms.uResolution.value.set(width, height)
    }
  }
}

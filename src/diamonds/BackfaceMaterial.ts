import { BackSide, ShaderMaterial } from "three"

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vViewNormal;

  void main() {
    vec4 transformedNormal = vec4(normal, 0.0);
    vec4 transformedPosition = vec4(position, 1.0);

    #ifdef USE_INSTANCING
      transformedNormal = instanceMatrix * transformedNormal;
      transformedPosition = instanceMatrix * transformedPosition;
    #endif

    // Uniform instance scale preserves orthogonality, so mat3(modelViewMatrix) is exact here.
    vec3 viewN = (modelViewMatrix * transformedNormal).xyz;
    float len = length(viewN);
    vViewNormal = len > 1e-5 ? viewN / len : vec3(0.0, 0.0, -1.0);

    gl_Position = projectionMatrix * modelViewMatrix * transformedPosition;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vViewNormal;

  void main() {
    // Encode signed [-1, 1] normal into unsigned [0, 1] RGBA8 range to prevent negative clipping.
    gl_FragColor = vec4(normalize(vViewNormal) * 0.5 + 0.5, 1.0);
  }
`

export default class BackfaceMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: BackSide,
      depthWrite: true,
      depthTest: true,
      toneMapped: false
    })
  }
}

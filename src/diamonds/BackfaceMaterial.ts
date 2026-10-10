import { BackSide, ShaderMaterial } from "three"

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vViewPos;

  void main() {
    vec4 transformedPosition = vec4(position, 1.0);

    #ifdef USE_INSTANCING
      transformedPosition = instanceMatrix * transformedPosition;
    #endif

    vec4 mvPos = modelViewMatrix * transformedPosition;
    vViewPos = mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vViewPos;

  void main() {
    // True geometric facet normal eliminates smooth-plastic vertex interpolation across cut planes.
    vec3 dx = dFdx(vViewPos);
    vec3 dy = dFdy(vViewPos);
    vec3 faceN = cross(dx, dy);
    float len = length(faceN);
    vec3 viewN = len > 1e-6 ? faceN / len : vec3(0.0, 0.0, -1.0);
    // Backface pass: keep normals pointing inward/away from camera consistently.
    if (viewN.z > 0.0) viewN = -viewN;
    gl_FragColor = vec4(viewN * 0.5 + 0.5, 1.0);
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

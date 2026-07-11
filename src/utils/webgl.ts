/**
 * Safely probes WebGL2/WebGL1 availability and releases the temporary context
 * so browsers do not accumulate leaked WebGL contexts.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false
  }
  try {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl")
    if (!gl || !(gl instanceof WebGLRenderingContext || gl instanceof WebGL2RenderingContext)) {
      return false
    }
    const ext = gl.getExtension("WEBGL_lose_context")
    ext?.loseContext()
    return true
  } catch {
    return false
  }
}

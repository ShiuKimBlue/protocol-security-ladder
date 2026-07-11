import { Component, type ErrorInfo, type ReactNode } from "react"

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, info: ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info)
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback
      }
      return (
        <main className="webgl-fallback" style={{ display: "grid", placeItems: "center", padding: "2rem" }}>
          <div className="protocol-panel" style={{ maxWidth: "30rem", textAlign: "center" }}>
            <h1 style={{ margin: "0 0 0.5rem", fontSize: "1.25rem", color: "var(--fg-strong)" }}>页面渲染遇到异常</h1>
            <p className="protocol-panel__summary" style={{ marginBottom: "1rem" }}>
              3D 场景或资源加载失败，可能是浏览器 WebGL 受限或网络中断。请尝试刷新页面。
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "0.5rem 1.2rem",
                borderRadius: "999px",
                border: "1px solid var(--accent-s)",
                background: "rgba(47, 232, 195, 0.14)",
                color: "var(--accent-s)",
                cursor: "pointer",
                fontFamily: "inherit"
              }}
            >
              刷新重试
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}

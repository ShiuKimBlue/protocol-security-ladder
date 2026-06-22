export default function App() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        background: "#0c0f13",
        color: "#c7cbd1",
        fontFamily: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        textAlign: "center",
        padding: "2rem"
      }}
    >
      <div>
        <h1 style={{ color: "#2fe8c3", margin: "0 0 0.75rem", fontSize: "clamp(1.75rem, 4vw, 2.75rem)" }}>
          Protocol Security Ladder
        </h1>
        <p style={{ margin: 0, color: "#8b949e", lineHeight: 1.7 }}>
          Vite + React 19 + TypeScript 底座已就绪，正在按批次迁入 3D 折射场景与协议内容。
        </p>
      </div>
    </main>
  )
}

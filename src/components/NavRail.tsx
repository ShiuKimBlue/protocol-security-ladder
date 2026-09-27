import { GRADE_META, PROTOCOLS } from "../data/protocols"

export interface NavRailProps {
  activeId: string | null
  progress: number
  onJump: (offset: number, id: string) => void
}

export default function NavRail({ activeId, progress, onJump }: NavRailProps) {
  return (
    <nav className="nav-rail" aria-label="协议天梯快速导航">
      <div
        aria-hidden="true"
        style={{
          height: 2,
          margin: "0 0.35rem 0.25rem",
          borderRadius: 999,
          background: "rgba(255,255,255,0.12)",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.round(progress * 100)}%`,
            background: "var(--accent-s)",
            transition: "width 120ms ease-out"
          }}
        />
      </div>
      {PROTOCOLS.map((protocol) => {
        const meta = GRADE_META[protocol.grade]
        const active = activeId === protocol.id
        return (
          <button
            key={protocol.id}
            type="button"
            className="nav-rail__item"
            aria-current={active ? "true" : undefined}
            aria-label={`跳转至 ${protocol.name}（${meta.id} 级）`}
            onClick={() => onJump(protocol.offset, protocol.id)}
          >
            <span>{protocol.grade}</span>
            <span
              className="nav-rail__dot"
              style={{
                background: meta.color,
                opacity: active ? 1 : 0.45,
                boxShadow: active ? `0 0 8px ${meta.color}` : "none"
              }}
            />
          </button>
        )
      })}
    </nav>
  )
}

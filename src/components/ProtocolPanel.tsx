import { GRADE_META, type ProtocolEntry } from "../data/protocols"

const SCORE_LABELS = [
  { key: "camouflage", label: "伪装" },
  { key: "antiDpi", label: "抗DPI" },
  { key: "antiProbe", label: "抗探测" },
  { key: "speed", label: "速度" }
] as const

export interface ProtocolPanelProps {
  protocol: ProtocolEntry
  width?: number
}

export default function ProtocolPanel({ protocol, width }: ProtocolPanelProps) {
  const gradeMeta = GRADE_META[protocol.grade]

  return (
    <article
      className={`protocol-panel${protocol.isDanger ? " protocol-panel--danger" : ""}`}
      style={width !== undefined ? { width } : undefined}
      aria-labelledby={`heading-${protocol.id}`}
    >
      <div className="protocol-panel__meta">
        <span
          className="grade-badge"
          style={{
            color: gradeMeta.color,
            background: gradeMeta.surfaceTint
          }}
        >
          {gradeMeta.id} · {gradeMeta.label}
        </span>
        <span className="meta-pill">{protocol.transport}</span>
        <span className="meta-pill">{protocol.encryption}</span>
      </div>

      <h2 id={`heading-${protocol.id}`} className="protocol-panel__tagline" style={{ color: gradeMeta.color }}>
        {protocol.name} — {protocol.tagline}
      </h2>

      <p className="protocol-panel__summary">{protocol.summary}</p>

      <div className="score-grid" aria-label="能力评分">
        {SCORE_LABELS.map(({ key, label }) => {
          const val = protocol.scores[key]
          return (
            <div key={key} className="score-item">
              <span>{label}</span>
              <div
                className="score-track"
                role="meter"
                aria-label={`${protocol.name} ${label} 评分`}
                aria-valuemin={0}
                aria-valuemax={5}
                aria-valuenow={val}
              >
                <div
                  className="score-fill"
                  style={{
                    width: `${(val / 5) * 100}%`,
                    background: gradeMeta.color
                  }}
                />
              </div>
              <span style={{ fontFamily: "var(--font-mono)" }}>{val}/5</span>
            </div>
          )
        })}
      </div>

      <p className="protocol-panel__caveat">{protocol.caveats}</p>

      <div className="protocol-panel__refs">
        {protocol.references.map((ref) => (
          <a key={ref.url} href={ref.url} target="_blank" rel="noopener noreferrer">
            {ref.label} ↗
          </a>
        ))}
      </div>
    </article>
  )
}

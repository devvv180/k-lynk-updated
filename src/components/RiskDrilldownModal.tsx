import type { RiskDrilldown } from '../data/riskDrilldown'

function severityColor(s: number) {
  if (s >= 0.8) return '#ef4444'
  if (s >= 0.5) return '#f59e0b'
  return '#22c55e'
}
function severityLabel(s: number) {
  if (s >= 0.8) return 'High'
  if (s >= 0.5) return 'Medium'
  return 'Low'
}

export default function RiskDrilldownModal({
  drilldown,
  rank,
  score,
  onClose,
}: {
  drilldown: RiskDrilldown
  rank: number
  score: string
  onClose: () => void
}) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 10000,
        background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: '#fff', borderRadius: 18, width: '100%', maxWidth: 760,
        maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
      }}>
        {/* Header */}
        <div style={{
          padding: '22px 26px 18px',
          borderBottom: '1px solid #EFF6FF',
          background: 'linear-gradient(135deg,#F8FBFF 0%,#EFF6FF 100%)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 5 }}>
                Risk Signal #{rank} · Score {score}
              </div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#00205B', fontFamily: "'Sora',sans-serif", lineHeight: 1.3 }}>
                {drilldown.riskTitle}
              </h2>
              <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6b7280' }}>
                {drilldown.events.length} contributing events from the last 30 days
              </p>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 32, height: 32, borderRadius: '50%', border: '1px solid #e5e7eb',
                background: '#fff', cursor: 'pointer', fontSize: 18, color: '#6b7280',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
            >×</button>
          </div>
        </div>

        {/* Events list */}
        <div style={{ overflowY: 'auto', padding: '18px 26px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {drilldown.events.map((event, i) => {
            const sColor = severityColor(event.severity)
            return (
              <div key={event.id} style={{
                border: '1px solid #E5E7EB', borderRadius: 12, padding: '16px 18px',
                background: i % 2 === 0 ? '#FAFBFF' : '#fff',
                borderLeft: `4px solid ${sColor}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 14, fontWeight: 700, color: '#1E3A5F', textDecoration: 'none', lineHeight: 1.4, flex: 1 }}
                  >
                    {event.headline}
                  </a>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                    <span style={{
                      fontSize: 15, fontWeight: 800, color: sColor, fontFamily: 'monospace',
                    }}>{event.severity.toFixed(2)}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, color: sColor,
                      background: sColor + '18', borderRadius: 4, padding: '2px 7px',
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                    }}>{severityLabel(event.severity)}</span>
                  </div>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#4B5563', lineHeight: 1.6 }}>
                  {event.summary}
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 10, color: '#6B7280', background: '#F3F4F6', borderRadius: 4, padding: '2px 8px' }}>
                    {event.date}
                  </span>
                  <span style={{ fontSize: 10, color: '#3B82F6', background: '#EFF6FF', borderRadius: 4, padding: '2px 8px', fontWeight: 600 }}>
                    {event.geography}
                  </span>
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 10, color: '#1d4ed8', fontWeight: 700, textDecoration: 'none', marginLeft: 'auto' }}
                  >
                    {event.source} ↗
                  </a>
                </div>
                {/* Severity bar */}
                <div style={{ marginTop: 10, height: 4, borderRadius: 99, background: '#F3F4F6', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${event.severity * 100}%`, background: sColor, borderRadius: 99 }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

import type { ProcessedRisk } from '../data/mockProcessedRisks'
import { categoryColors } from '../data/riskCatalog'

// ── Keep your original Props pattern, just typed properly ─────────────────────
interface Props {
  risk: ProcessedRisk | null
  allRisks?: ProcessedRisk[]
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const scoreColor = (s: number) =>
  s >= 75 ? '#DC2626' : s >= 50 ? '#D97706' : '#16A34A'

const scoreBg = (s: number) =>
  s >= 75 ? '#FEF2F2' : s >= 50 ? '#FFFBEB' : '#F0FDF4'

const scoreLabel = (s: number) =>
  s >= 75 ? 'Critical' : s >= 50 ? 'High' : s >= 30 ? 'Medium' : 'Low'

const levelColor = (l: string) =>
  l === 'High' ? '#DC2626' : l === 'Medium' ? '#D97706' : '#16A34A'

const levelBg = (l: string) =>
  l === 'High' ? '#FEF2F2' : l === 'Medium' ? '#FFFBEB' : '#F0FDF4'

const trendIcon  = (t: string) => t === 'up' ? '↑' : t === 'down' ? '↓' : '→'
const trendColor = (t: string) => t === 'up' ? '#DC2626' : t === 'down' ? '#16A34A' : '#64748B'

const C = {
  primary: '#00338D',
  border:  '#E2E8F0',
  text:    '#1E293B',
  muted:   '#64748B',
  subtle:  '#94A3B8',
  bg:      '#F7F9FC',
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function RiskDetails({ risk, allRisks = [] }: Props) {

  // ── Empty state (your original fallback, styled) ──────────────────────────
  if (!risk) {
    return (
      <div style={{
        height: '100%', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        color: C.subtle, gap: 12, padding: 24,
      }}>
        <div style={{ fontSize: 40, opacity: 0.25 }}>◎</div>
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, textAlign: 'center', margin: 0 }}>
          Select a risk to view details
        </p>
      </div>
    )
  }

  const catColor = categoryColors[risk.category] ?? C.primary
  const connected = allRisks.filter(r => risk.connections?.includes(r.id))

  return (
    <div style={{ fontFamily: "'Inter',sans-serif" }}>

      {/* ── Header card ──────────────────────────────────────────────────── */}
      <div style={{
        background: `linear-gradient(135deg, ${C.primary} 0%, #005EB8 100%)`,
        borderRadius: 10, padding: '18px 18px 16px',
        marginBottom: 12, position: 'relative', overflow: 'hidden',
      }}>
        {/* decorative circle */}
        <div style={{
          position: 'absolute', top: -20, right: -20,
          width: 90, height: 90, borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
          pointerEvents: 'none',
        }} />

        {/* ID + category badges */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: 10, color: 'rgba(255,255,255,0.6)',
            background: 'rgba(255,255,255,0.1)',
            padding: '2px 8px', borderRadius: 4,
          }}>{risk.id}</span>
          <span style={{
            fontSize: 10, fontWeight: 600,
            background: catColor,
            color: '#fff',
            padding: '2px 10px', borderRadius: 20,
          }}>{risk.category}</span>
        </div>

        {/* Name */}
        <h2 style={{
          fontFamily: "'Sora',sans-serif",
          fontSize: 15, fontWeight: 700,
          color: '#FFFFFF', margin: '0 0 4px', lineHeight: 1.35,
        }}>{risk.name}</h2>

        {/* Owner + Sector */}
        <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>
          {risk.owner && <>{risk.owner} · </>}{risk.sector}
        </p>
      </div>

      {/* ── Score ring + trend ────────────────────────────────────────────── */}
      <div style={{
        background: '#fff', borderRadius: 10, padding: '14px 16px',
        marginBottom: 10, border: `1px solid ${C.border}`,
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        {/* SVG ring */}
        <div style={{ position: 'relative', width: 68, height: 68, flexShrink: 0 }}>
          <svg width="68" height="68" viewBox="0 0 68 68">
            <circle cx="34" cy="34" r="28" fill="none" stroke="#E2E8F0" strokeWidth="6" />
            <circle
              cx="34" cy="34" r="28"
              fill="none"
              stroke={scoreColor(risk.score)}
              strokeWidth="6"
              strokeDasharray={`${(risk.score / 100) * 175.9} 175.9`}
              strokeLinecap="round"
              transform="rotate(-90 34 34)"
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column',
          }}>
            <span style={{
              fontFamily: "'Sora',sans-serif",
              fontSize: 17, fontWeight: 800,
              color: C.primary, lineHeight: 1,
            }}>{risk.score}</span>
          </div>
        </div>

        {/* Score label + trend */}
        <div>
          <p style={{ margin: '0 0 3px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Risk Score
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{
              fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 700,
              color: scoreColor(risk.score),
            }}>{scoreLabel(risk.score)}</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: trendColor(risk.trend) }}>
              {trendIcon(risk.trend)}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11, color: C.muted }}>
            Trending {risk.trend} · Rank #{risk.rank}
          </p>
        </div>
      </div>

      {/* ── Impact & Likelihood ───────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        {[
          { label: 'Impact',     value: risk.impact },
          { label: 'Likelihood', value: risk.likelihood },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: '#fff', borderRadius: 10, padding: '12px 14px',
            border: `1px solid ${C.border}`,
          }}>
            <p style={{ margin: '0 0 5px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {label}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: levelColor(value), flexShrink: 0,
              }} />
              <span style={{
                fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 700,
                color: levelColor(value),
                background: levelBg(value),
                padding: '2px 9px', borderRadius: 20,
              }}>{value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Inherent vs Residual ──────────────────────────────────────────── */}
      {(risk.inherent != null || risk.residual != null) && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          marginBottom: 10, border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 10px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Risk Exposure
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Inherent', val: risk.inherent, color: '#DC2626', bg: '#FEF2F2' },
              { label: 'Residual', val: risk.residual, color: '#16A34A', bg: '#F0FDF4' },
            ].map(({ label, val, color, bg }) => (
              <div key={label} style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: C.muted, marginBottom: 5 }}>{label}</div>
                <div style={{
                  height: 6, background: C.border, borderRadius: 3, marginBottom: 5,
                }}>
                  <div style={{
                    height: '100%', width: `${(val / 10) * 100}%`,
                    background: color, borderRadius: 3,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13, fontWeight: 700,
                  color, background: bg,
                  padding: '2px 8px', borderRadius: 5,
                }}>{val}/10</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Scores breakdown ─────────────────────────────────────────────── */}
      {(risk.baseScore != null || risk.externalScore != null) && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          marginBottom: 10, border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 10px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            AI Score Breakdown
          </p>
          {[
            { label: 'Base Score',     val: risk.baseScore },
            { label: 'External Score', val: risk.externalScore },
            { label: 'Final Score',    val: risk.finalScore },
          ].map(({ label, val }) => (
            <div key={label} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 11, fontWeight: 700, color: C.primary,
                }}>{(val * 100).toFixed(0)}</span>
              </div>
              <div style={{ height: 4, background: C.border, borderRadius: 2 }}>
                <div style={{
                  height: '100%', width: `${val * 100}%`,
                  background: C.primary, borderRadius: 2,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Mitigation ───────────────────────────────────────────────────── */}
      {risk.mitigation && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          marginBottom: 10, border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 6px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Mitigation Strategy
          </p>
          <p style={{ margin: 0, fontSize: 12, color: C.text, lineHeight: 1.6 }}>
            {risk.mitigation}
          </p>
        </div>
      )}

      {/* ── Description ──────────────────────────────────────────────────── */}
      {risk.description && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          marginBottom: 10, border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 6px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Description
          </p>
          <p style={{ margin: 0, fontSize: 12, color: '#475569', lineHeight: 1.6 }}>
            {risk.description}
          </p>
        </div>
      )}

      {/* ── KRIs ─────────────────────────────────────────────────────────── */}
      {risk.kri && risk.kri.length > 0 && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          marginBottom: 10, border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 8px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Key Risk Indicators
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {risk.kri.map((k: string) => (
              <span key={k} style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 10, color: C.primary,
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                padding: '3px 9px', borderRadius: 20,
              }}>{k}</span>
            ))}
          </div>
        </div>
      )}

      {/* ── Connected risks ───────────────────────────────────────────────── */}
      {connected.length > 0 && (
        <div style={{
          background: '#fff', borderRadius: 10, padding: '12px 14px',
          border: `1px solid ${C.border}`,
        }}>
          <p style={{ margin: '0 0 8px', fontSize: 10, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Connected Risks ({connected.length})
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {connected.map(cr => (
              <div key={cr.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '7px 10px', borderRadius: 7,
                background: C.bg, border: `1px solid ${C.border}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 9, color: C.subtle,
                  }}>{cr.id}</span>
                  <span style={{ fontSize: 11, color: C.text, fontWeight: 500 }}>
                    {cr.name.length > 32 ? cr.name.slice(0, 30) + '…' : cr.name}
                  </span>
                </div>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 11, fontWeight: 700,
                  color: scoreColor(cr.score),
                  background: scoreBg(cr.score),
                  padding: '2px 7px', borderRadius: 5,
                }}>{cr.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

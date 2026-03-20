// ── DRA.tsx ──────────────────────────────────────────────────────────────────
// Runs inside MainLayout → no top nav / sidebar needed here
import { useState } from 'react'
import { mockProcessedRisks } from '../data/mockProcessedRisks'
import RiskDetails from '../components/RiskDetails'
import RiskGraph from '../components/RiskGraph'

// ─── Types ────────────────────────────────────────────────────────────────────
type Risk = (typeof mockProcessedRisks)[number]
type DecisionState = 'pending' | 'agreed' | 'disagreed'

// ─── Colour tokens (KPMG) ─────────────────────────────────────────────────────
const C = {
  primary:   '#00338D',
  secondary: '#005EB8',
  accent:    '#6B2D8B',
  bg:        '#F7F9FC',
  card:      '#FFFFFF',
  border:    '#E2E8F0',
  text:      '#1E293B',
  muted:     '#64748B',
  subtle:    '#94A3B8',
}

// ─── Small helpers ────────────────────────────────────────────────────────────
const scoreColor = (s: number) =>
  s >= 80 ? '#DC2626' : s >= 60 ? '#D97706' : '#16A34A'
const scoreBg = (s: number) =>
  s >= 80 ? '#FEF2F2' : s >= 60 ? '#FFFBEB' : '#F0FDF4'

function ScoreBadge({ score }: { score: number }) {
  return (
    <div style={{
      background: scoreBg(score), color: scoreColor(score),
      borderRadius: 6, padding: '3px 9px',
      fontFamily: "'JetBrains Mono',monospace",
      fontSize: 12, fontWeight: 700,
      minWidth: 36, textAlign: 'center', flexShrink: 0,
    }}>{score}</div>
  )
}

function ImpactDot({ level }: { level: string }) {
  const c = level === 'High' ? '#DC2626' : level === 'Medium' ? '#D97706' : '#16A34A'
  return (
    <span style={{
      width: 7, height: 7, borderRadius: '50%',
      background: c, display: 'inline-block', flexShrink: 0,
    }} />
  )
}

// ─── Risk row ─────────────────────────────────────────────────────────────────
function RiskRow({
  risk, rank, isSelected, onClick,
  onMoveUp, onMoveDown, showMove, actionBtn,
}: {
  risk: Risk; rank: number; isSelected: boolean; onClick: () => void
  onMoveUp?: () => void; onMoveDown?: () => void; showMove?: boolean
  actionBtn?: React.ReactNode
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 12px', borderRadius: 8, marginBottom: 5,
        background: isSelected ? '#EFF6FF' : C.card,
        border: `1px solid ${isSelected ? '#BFDBFE' : C.border}`,
        cursor: 'pointer', transition: 'all 0.15s',
      }}
    >
      <span style={{
        fontFamily: "'JetBrains Mono',monospace",
        fontSize: 10, color: C.subtle, width: 20, textAlign: 'center', flexShrink: 0,
      }}>#{rank}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600, fontSize: 13, color: C.text,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{risk.name}</div>
        <div style={{ fontSize: 10, color: C.muted, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
          <ImpactDot level={risk.impact} />
          {risk.category} · {risk.impact} impact
        </div>
      </div>
      <ScoreBadge score={risk.score} />
      {showMove && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {(['up', 'down'] as const).map(dir => (
            <button key={dir}
              onClick={e => { e.stopPropagation(); dir === 'up' ? onMoveUp?.() : onMoveDown?.() }}
              disabled={dir === 'up' ? !onMoveUp : !onMoveDown}
              style={{
                background: 'none', border: `1px solid ${C.border}`,
                borderRadius: 4, padding: '2px 5px',
                cursor: (dir === 'up' ? !onMoveUp : !onMoveDown) ? 'not-allowed' : 'pointer',
                opacity: (dir === 'up' ? !onMoveUp : !onMoveDown) ? 0.3 : 1,
                fontSize: 9, color: C.muted, lineHeight: 1,
              }}
            >{dir === 'up' ? '▲' : '▼'}</button>
          ))}
        </div>
      )}
      {actionBtn}
    </div>
  )
}

// ─── Feature cards for landing ────────────────────────────────────────────────
const FEATURES = [
  { icon: '⚡', title: 'Live Scoring',          desc: 'AI-driven risk scores from live data pipelines.',        color: '#005EB8' },
  { icon: '📈', title: 'Forecasting',           desc: '30/60/90-day predictive risk trajectory analytics.',     color: '#6B2D8B' },
  { icon: '🔔', title: 'Smart Alerts',          desc: 'Threshold-based notifications routed to stakeholders.',  color: '#007A5E' },
  { icon: '🎯', title: 'Custom Prioritisation', desc: 'Human-in-the-loop override of AI rankings.',             color: '#B45309' },
  { icon: '🕸️', title: 'Risk Interconnection',  desc: 'Graph visualisation of cascading risk dependencies.',    color: '#0E7490' },
  { icon: '📊', title: 'Executive Reports',     desc: 'Board-ready outputs with regulatory mapping.',           color: '#7C3AED', locked: true },
]

function LandingCard({ onEnter }: { onEnter: () => void }) {
  const [hov, setHov] = useState<number | null>(null)
  return (
    <div style={{ fontFamily: "'Inter',sans-serif" }}>

      {/* Hero */}
      <div style={{
        background: `linear-gradient(135deg, #00338D 0%, #002873 55%, #6B2D8B 100%)`,
        borderRadius: 14, padding: '44px 40px',
        marginBottom: 24, position: 'relative', overflow: 'hidden',
      }}>
        {[160, 110].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', top: i === 0 ? -30 : 10, right: i === 0 ? -30 : 20,
            width: s, height: s, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.07)', pointerEvents: 'none',
          }} />
        ))}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,255,255,0.1)', borderRadius: 20,
          padding: '5px 14px', marginBottom: 20,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80', display: 'inline-block' }} />
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontFamily: "'JetBrains Mono',monospace" }}>
            AI Engine Active · v2.4.1
          </span>
        </div>
        <h1 style={{
          fontFamily: "'Sora',sans-serif", fontSize: 36, fontWeight: 800,
          color: '#FFFFFF', margin: '0 0 10px', lineHeight: 1.15,
        }}>
          Dynamic Risk<br /><span style={{ color: '#93C5FD' }}>Assessment</span>
        </h1>
        <p style={{
          fontSize: 14, color: 'rgba(255,255,255,0.68)',
          margin: '0 0 28px', maxWidth: 460, lineHeight: 1.65,
        }}>
          AI-driven risk prioritisation with human-in-the-loop validation.
          Built for consulting-grade decision workflows.
        </p>
        <button
          onClick={onEnter}
          style={{
            background: '#FFFFFF', color: '#00338D',
            border: 'none', borderRadius: 8, padding: '11px 26px',
            fontSize: 14, fontFamily: "'Sora',sans-serif", fontWeight: 700,
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
            boxShadow: '0 6px 20px rgba(0,0,0,0.18)', transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.26)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.18)' }}
        >Enter DRA <span style={{ fontSize: 17 }}>→</span></button>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { v: '50',    l: 'Risks Catalogued' },
          { v: '94.2%', l: 'Model Accuracy' },
          { v: '1.2M+', l: 'Data Points' },
          { v: '<50ms', l: 'Score Latency' },
        ].map(({ v, l }) => (
          <div key={l} style={{
            background: C.card, borderRadius: 10, padding: '16px 18px',
            border: `1px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          }}>
            <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 24, fontWeight: 800, color: C.primary }}>{v}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 14 }}>
        Platform Capabilities
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        {FEATURES.map((f, i) => (
          <div key={i}
            onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}
            style={{
              background: C.card, borderRadius: 10, padding: '20px 18px',
              border: `1px solid ${hov === i ? f.color : C.border}`,
              boxShadow: hov === i ? '0 6px 24px rgba(0,0,0,0.08)' : '0 1px 4px rgba(0,0,0,0.04)',
              transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
            }}
          >
            {f.locked && (
              <div style={{
                position: 'absolute', top: 10, right: 10,
                background: '#F1F5F9', borderRadius: 20, padding: '2px 8px',
                fontSize: 9, fontWeight: 600, color: C.muted,
              }}>🔒 PRO</div>
            )}
            <div style={{
              width: 38, height: 38, borderRadius: 8,
              background: `${f.color}18`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, marginBottom: 10,
            }}>{f.icon}</div>
            <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 5 }}>{f.title}</div>
            <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{f.desc}</div>
            {f.locked && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(247,249,252,0.55)', borderRadius: 10 }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main DRA component
// ═══════════════════════════════════════════════════════════════════════════════
export default function DRA() {

  // ── Your original states ────────────────────────────────────────────────────
  const [isUnlocked,  setIsUnlocked]  = useState(false)
  const [selected,    setSelected]    = useState<Risk | null>(mockProcessedRisks[0])
  const [viewAll,     setViewAll]     = useState(false)
  const [risks,       setRisks]       = useState<Risk[]>([...mockProcessedRisks])
  const [agreed,      setAgreed]      = useState<null | boolean>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [customTop,   setCustomTop]   = useState<Risk[]>([])

  // ── Derived ─────────────────────────────────────────────────────────────────
  const displayedRisks = viewAll ? risks : risks.slice(0, 10)
  const decisionState: DecisionState =
    agreed === null ? 'pending' : agreed ? 'agreed' : 'disagreed'

  // ── Your original move logic ────────────────────────────────────────────────
  const moveUp = (index: number) => {
    if (index === 0 || isSubmitted) return
    const r = [...risks];
    [r[index - 1], r[index]] = [r[index], r[index - 1]]
    setRisks(r)
  }
  const moveDown = (index: number) => {
    if (index === risks.length - 1 || isSubmitted) return
    const r = [...risks];
    [r[index], r[index + 1]] = [r[index + 1], r[index]]
    setRisks(r)
  }
  const moveCustomUp = (i: number) => {
    if (i === 0) return
    const a = [...customTop];
    [a[i - 1], a[i]] = [a[i], a[i - 1]]
    setCustomTop(a)
  }
  const moveCustomDown = (i: number) => {
    if (i === customTop.length - 1) return
    const a = [...customTop];
    [a[i], a[i + 1]] = [a[i + 1], a[i]]
    setCustomTop(a)
  }

  const addToCustom  = (r: Risk) => {
    if (customTop.length >= 10 || customTop.find(x => x.id === r.id)) return
    setCustomTop([...customTop, r])
  }
  const removeCustom = (id: string) => setCustomTop(customTop.filter(x => x.id !== id))

  const handleAgree    = () => { setAgreed(true);  setIsSubmitted(false); setViewAll(false) }
  const handleDisagree = () => { setAgreed(false); setIsSubmitted(false); setCustomTop(risks.slice(0, 10)); setViewAll(true) }
  const handleSubmit   = () => setIsSubmitted(true)

  const finalRisks = agreed ? risks.slice(0, 10) : customTop

  const handleReset = () => {
    setIsUnlocked(false)
    setSelected(mockProcessedRisks[0])
    setViewAll(false)
    setRisks([...mockProcessedRisks])
    setAgreed(null)
    setIsSubmitted(false)
    setCustomTop([])
  }

  // ── PHASE 1: Landing ────────────────────────────────────────────────────────
  if (!isUnlocked) return <LandingCard onEnter={() => setIsUnlocked(true)} />

  // ── PHASE 3: Graph (post-submit) ────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <div style={{ fontFamily: "'Inter',sans-serif" }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 700, color: C.primary, margin: 0 }}>
              Risk Interconnection Map
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>
              {finalRisks.length} risks · {agreed ? 'AI ranking accepted' : 'Custom selection'} · Locked & submitted
            </p>
          </div>
          <button
            onClick={handleReset}
            style={{
              background: C.card, color: C.text,
              border: `1px solid ${C.border}`, borderRadius: 8,
              padding: '8px 16px', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', fontFamily: "'Inter',sans-serif",
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >← New Assessment</button>
        </div>

        {/* 3-col layout */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '210px 1fr 255px',
          gap: 14,
          height: 'calc(100vh - 195px)',
        }}>

          {/* Final risk list */}
          <div style={{
            background: C.card, borderRadius: 12,
            border: `1px solid ${C.border}`,
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}>
            <div style={{ padding: '12px 12px 9px', borderBottom: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.primary, fontFamily: "'Sora',sans-serif" }}>Final Selection</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{finalRisks.length} risks · locked</div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
              {finalRisks.map((r, i) => (
                <div key={r.id} onClick={() => setSelected(r)} style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '8px 9px', borderRadius: 7, marginBottom: 4,
                  background: selected?.id === r.id ? '#EFF6FF' : 'transparent',
                  border: `1px solid ${selected?.id === r.id ? '#BFDBFE' : 'transparent'}`,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: C.subtle, width: 18 }}>#{i + 1}</span>
                  <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.name}
                  </span>
                  <ScoreBadge score={r.score} />
                </div>
              ))}
            </div>
          </div>

          {/* Graph */}
          <div style={{
            background: C.card, borderRadius: 12,
            border: `1px solid ${C.border}`,
            overflow: 'hidden', position: 'relative',
          }}>
            <div style={{
              position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(255,255,255,0.95)', borderRadius: 7,
              padding: '5px 14px', border: `1px solid ${C.border}`,
              fontSize: 11, color: C.muted, zIndex: 5, whiteSpace: 'nowrap',
            }}>
              Hover nodes to explore connections
            </div>
            <RiskGraph risks={finalRisks} />
          </div>

          {/* Risk details */}
          <div style={{
            background: C.card, borderRadius: 12,
            border: `1px solid ${C.border}`,
            overflowY: 'auto', padding: 12,
          }}>
            <RiskDetails risk={selected} allRisks={mockProcessedRisks} />
          </div>
        </div>
      </div>
    )
  }

  // ── PHASE 2: Dashboard ──────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily: "'Inter',sans-serif" }}>

      {/* Page title */}
      <div style={{ marginBottom: 18 }}>
        <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 800, color: C.primary, margin: 0 }}>
          Dynamic Risk Assessment
        </h2>
        <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>
          AI-ranked risk register · {risks.length} risks catalogued
        </p>
      </div>

      {/* Main grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: decisionState === 'disagreed' ? '300px 250px 1fr' : '330px 1fr',
        gap: 14,
        height: 'calc(100vh - 185px)',
      }}>

        {/* ── Col 1: Risk list ─────────────────────────────────────────────── */}
        <div style={{
          background: C.card, borderRadius: 12,
          border: `1px solid ${C.border}`,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{ padding: '12px 12px 10px', borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: C.text }}>Risk Register</div>
                <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{displayedRisks.length} risks · AI-ranked</div>
              </div>
              {/* Toggle */}
              <div style={{ display: 'flex', borderRadius: 6, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
                {[{ label: 'Top 10', val: false }, { label: 'All 50', val: true }].map(({ label, val }) => (
                  <button key={label} onClick={() => setViewAll(val)} style={{
                    padding: '5px 10px', border: 'none',
                    background: viewAll === val ? C.primary : 'transparent',
                    color: viewAll === val ? '#fff' : C.muted,
                    fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    fontFamily: "'Inter',sans-serif", transition: 'all 0.15s',
                  }}>{label}</button>
                ))}
              </div>
            </div>

            {/* Decision prompt */}
            {decisionState === 'pending' && (
              <div style={{ background: '#F0F7FF', borderRadius: 8, border: '1px solid #BFDBFE', padding: 11 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.primary, fontFamily: "'Sora',sans-serif", marginBottom: 8 }}>
                  Do you agree with this ranking?
                </div>
                <div style={{ display: 'flex', gap: 7 }}>
                  <button onClick={handleAgree} style={{
                    flex: 1, padding: '7px 0', background: '#16A34A', color: '#fff',
                    border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', fontFamily: "'Inter',sans-serif",
                  }}>✓ Yes, Agree</button>
                  <button onClick={handleDisagree} style={{
                    flex: 1, padding: '7px 0', background: C.bg, color: C.text,
                    border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', fontFamily: "'Inter',sans-serif",
                  }}>✗ No, Customise</button>
                </div>
              </div>
            )}

            {decisionState === 'agreed' && (
              <div style={{
                background: '#F0FDF4', borderRadius: 8, border: '1px solid #BBF7D0',
                padding: '9px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#16A34A' }}>✓ AI Ranking Accepted</div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Top 10 locked for submission</div>
                </div>
                <button onClick={handleSubmit} style={{
                  background: C.primary, color: '#fff', border: 'none',
                  borderRadius: 6, padding: '7px 13px', fontSize: 12, fontWeight: 600,
                  cursor: 'pointer',
                }}>Submit →</button>
              </div>
            )}

            {decisionState === 'disagreed' && (
              <div style={{ background: '#FFF7ED', borderRadius: 8, border: '1px solid #FED7AA', padding: '9px 11px' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#B45309' }}>✎ Custom Mode Active</div>
                <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Add risks from this list → your selection panel</div>
              </div>
            )}
          </div>

          {/* List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 9 }}>
            {displayedRisks.map((risk, i) => {
              const inCustom = !!customTop.find(r => r.id === risk.id)
              return (
                <RiskRow
                  key={risk.id}
                  risk={risk}
                  rank={i + 1}
                  isSelected={selected?.id === risk.id}
                  onClick={() => setSelected(risk)}
                  showMove={viewAll && decisionState === 'pending'}
                  onMoveUp={i > 0 ? () => moveUp(i) : undefined}
                  onMoveDown={i < risks.length - 1 ? () => moveDown(i) : undefined}
                  actionBtn={
                    decisionState === 'disagreed' ? (
                      <button
                        onClick={e => { e.stopPropagation(); inCustom ? removeCustom(risk.id) : addToCustom(risk) }}
                        disabled={!inCustom && customTop.length >= 10}
                        style={{
                          background: inCustom ? '#FEF2F2' : (customTop.length >= 10 ? '#F1F5F9' : '#EFF6FF'),
                          color: inCustom ? '#DC2626' : (customTop.length >= 10 ? C.subtle : C.secondary),
                          border: `1px solid ${inCustom ? '#FECACA' : (customTop.length >= 10 ? C.border : '#BFDBFE')}`,
                          borderRadius: 5, padding: '4px 7px', fontSize: 11, fontWeight: 600,
                          cursor: (!inCustom && customTop.length >= 10) ? 'not-allowed' : 'pointer',
                          flexShrink: 0, fontFamily: "'Inter',sans-serif",
                        }}
                      >{inCustom ? '− Remove' : '+ Add'}</button>
                    ) : undefined
                  }
                />
              )
            })}
          </div>
        </div>

        {/* ── Col 2: Custom selection (disagreed only) ────────────────────── */}
        {decisionState === 'disagreed' && (
          <div style={{
            background: '#F0F7FF', borderRadius: 12,
            border: '1px solid #BFDBFE',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}>
            <div style={{ padding: '12px 12px 9px', borderBottom: '1px solid #BFDBFE', flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: C.primary }}>Selected Top 10</div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{customTop.length}/10 selected</div>
                </div>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  border: `3px solid ${customTop.length === 10 ? '#16A34A' : '#BFDBFE'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'border-color 0.2s',
                }}>
                  <span style={{ fontFamily: "'Sora',sans-serif", fontSize: 12, fontWeight: 800, color: customTop.length === 10 ? '#16A34A' : C.primary }}>
                    {customTop.length}
                  </span>
                </div>
              </div>
              <div style={{ height: 4, background: '#BFDBFE', borderRadius: 2, marginTop: 9 }}>
                <div style={{
                  height: '100%',
                  width: `${(customTop.length / 10) * 100}%`,
                  background: customTop.length === 10 ? '#16A34A' : C.primary,
                  borderRadius: 2, transition: 'width 0.3s, background 0.3s',
                }} />
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
              {customTop.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 14px', color: C.muted, fontSize: 12 }}>
                  <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.35 }}>☰</div>
                  Add risks from the list on the left
                </div>
              ) : customTop.map((r, i) => (
                <div key={r.id} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 8px', borderRadius: 7, marginBottom: 5,
                  background: C.card, border: '1px solid #BFDBFE',
                }}>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: C.subtle, width: 16, flexShrink: 0 }}>#{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.name}
                    </div>
                  </div>
                  <ScoreBadge score={r.score} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {(['up', 'down'] as const).map(dir => (
                      <button key={dir}
                        onClick={() => dir === 'up' ? moveCustomUp(i) : moveCustomDown(i)}
                        disabled={dir === 'up' ? i === 0 : i === customTop.length - 1}
                        style={{
                          background: 'none', border: '1px solid #BFDBFE', borderRadius: 3,
                          padding: '1px 4px', fontSize: 8, color: C.muted, lineHeight: 1,
                          cursor: (dir === 'up' ? i === 0 : i === customTop.length - 1) ? 'not-allowed' : 'pointer',
                          opacity: (dir === 'up' ? i === 0 : i === customTop.length - 1) ? 0.3 : 1,
                        }}
                      >{dir === 'up' ? '▲' : '▼'}</button>
                    ))}
                  </div>
                  <button
                    onClick={() => removeCustom(r.id)}
                    style={{
                      background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA',
                      borderRadius: 4, padding: '2px 5px', fontSize: 11, cursor: 'pointer', fontWeight: 600,
                    }}
                  >×</button>
                </div>
              ))}
            </div>

            <div style={{ padding: 9, borderTop: '1px solid #BFDBFE', flexShrink: 0 }}>
              <button
                onClick={handleSubmit}
                disabled={customTop.length !== 10}
                style={{
                  width: '100%', padding: '10px 0',
                  background: customTop.length === 10 ? C.primary : C.border,
                  color: customTop.length === 10 ? '#fff' : C.muted,
                  border: 'none', borderRadius: 8,
                  fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700,
                  cursor: customTop.length === 10 ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                }}
              >
                {customTop.length === 10 ? 'Submit Custom Ranking →' : `Select ${10 - customTop.length} more`}
              </button>
            </div>
          </div>
        )}

        {/* ── Col 3 (or 2): Risk details ──────────────────────────────────── */}
        <div style={{
          background: C.card, borderRadius: 12,
          border: `1px solid ${C.border}`,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{
            height: 42, flexShrink: 0,
            borderBottom: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center',
            padding: '0 14px', gap: 8,
          }}>
            <div style={{
              height: '100%', display: 'flex', alignItems: 'center',
              borderBottom: `2px solid ${C.primary}`,
              fontFamily: "'Sora',sans-serif", fontSize: 12, fontWeight: 600, color: C.primary,
            }}>Risk Details</div>
            {selected && (
              <>
                <span style={{ color: C.border, fontSize: 14 }}>›</span>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                  color: C.muted, background: '#F1F5F9', padding: '2px 6px', borderRadius: 4,
                }}>{selected.id}</span>
                <span style={{
                  fontSize: 12, fontWeight: 500, color: C.text,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>{selected.name}</span>
              </>
            )}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
            <RiskDetails risk={selected} allRisks={mockProcessedRisks} />
          </div>
        </div>

      </div>
    </div>
  )
}

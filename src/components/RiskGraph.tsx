// ── RiskGraph.tsx ─────────────────────────────────────────────────────────────
// Pure SVG + requestAnimationFrame force simulation.
// Replaces react-force-graph-2d — no extra package needed.
import { useEffect, useRef, useState } from 'react'
import type { ProcessedRisk } from '../data/mockProcessedRisks'

interface Props {
  risks: ProcessedRisk[]
}

interface Node {
  id: string; name: string; score: number; impact: string
  x: number; y: number; vx: number; vy: number
}

// ── Colour helpers (match your original logic) ────────────────────────────────
const nodeColor = (impact: string, score: number): string => {
  if (impact === 'High'   || score >= 75) return '#DC2626'
  if (impact === 'Medium' || score >= 50) return '#D97706'
  return '#16A34A'
}

const nodeRadius = (score: number): number => 10 + (score / 100) * 22

export default function RiskGraph({ risks }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const nodesRef     = useRef<Node[]>([])
  const animRef      = useRef<number>(0)

  const [dims,    setDims]    = useState({ w: 800, h: 500 })
  const [nodes,   setNodes]   = useState<Node[]>([])
  const [links,   setLinks]   = useState<{ source: string; target: string }[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; risk: ProcessedRisk } | null>(null)

  // ── Resize observer ───────────────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setDims({ w: el.offsetWidth, h: el.offsetHeight })
    })
    ro.observe(el)
    setDims({ w: el.offsetWidth, h: el.offsetHeight })
    return () => ro.disconnect()
  }, [])

  // ── Build graph + run simulation ──────────────────────────────────────────
  useEffect(() => {
    const { w, h } = dims
    const cx = w / 2, cy = h / 2

    // Initial positions — spread in a circle
    const initNodes: Node[] = risks.map((r, i) => {
      const angle  = (i / risks.length) * 2 * Math.PI
      const radius = Math.min(w, h) * 0.28
      return {
        id: r.id, name: r.name, score: r.score, impact: r.impact,
        x: cx + radius * Math.cos(angle) + (Math.random() - 0.5) * 50,
        y: cy + radius * Math.sin(angle) + (Math.random() - 0.5) * 50,
        vx: 0, vy: 0,
      }
    })

    // Deduplicated links — only include links where both ends exist
    const riskIds  = new Set(risks.map(r => r.id))
    const seen     = new Set<string>()
    const initLinks: { source: string; target: string }[] = []

    risks.forEach(r => {
      r.connections?.forEach(connId => {
        if (!riskIds.has(connId)) return
        const key = [r.id, connId].sort().join('|')
        if (seen.has(key)) return
        seen.add(key)
        initLinks.push({ source: r.id, target: connId })
      })
    })

    nodesRef.current = initNodes
    setNodes([...initNodes])
    setLinks(initLinks)

    cancelAnimationFrame(animRef.current)
    let alpha = 1

    const tick = () => {
      if (alpha < 0.002) return
      alpha *= 0.97

      const ns = nodesRef.current

      // Repulsion between all node pairs
      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const dx   = ns[j].x - ns[i].x
          const dy   = ns[j].y - ns[i].y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          const rep  = (3500 / (dist * dist)) * alpha
          const fx   = (dx / dist) * rep
          const fy   = (dy / dist) * rep
          ns[i].vx  -= fx; ns[i].vy -= fy
          ns[j].vx  += fx; ns[j].vy += fy
        }
      }

      // Attraction along links
      initLinks.forEach(({ source, target }) => {
        const s = ns.find(n => n.id === source)
        const t = ns.find(n => n.id === target)
        if (!s || !t) return
        const dx   = t.x - s.x
        const dy   = t.y - s.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const pull = (dist - 130) * 0.07 * alpha
        const fx   = (dx / dist) * pull
        const fy   = (dy / dist) * pull
        s.vx += fx; s.vy += fy
        t.vx -= fx; t.vy -= fy
      })

      // Gravity toward centre
      ns.forEach(n => {
        n.vx += (cx - n.x) * 0.006 * alpha
        n.vy += (cy - n.y) * 0.006 * alpha
        // Damping
        n.vx *= 0.72; n.vy *= 0.72
        // Clamp to bounds
        n.x = Math.max(40, Math.min(w - 40, n.x + n.vx))
        n.y = Math.max(40, Math.min(h - 40, n.y + n.vy))
      })

      nodesRef.current = [...ns]
      setNodes([...ns])
      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [risks, dims])

  // ── Lookup helpers ────────────────────────────────────────────────────────
  const getNode = (id: string) => nodesRef.current.find(n => n.id === id)
  const getRisk = (id: string) => risks.find(r => r.id === id)

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <svg width={dims.w} height={dims.h} style={{ display: 'block' }}>
        <defs>
          <filter id="glow-rg">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="shadow-rg">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* ── Links ───────────────────────────────────────────────────────── */}
        {links.map((link, i) => {
          const s = getNode(link.source)
          const t = getNode(link.target)
          if (!s || !t) return null
          const isHot = hovered === link.source || hovered === link.target
          return (
            <line key={i}
              x1={s.x} y1={s.y} x2={t.x} y2={t.y}
              stroke={isHot ? '#005EB8' : '#CBD5E1'}
              strokeWidth={isHot ? 2 : 1}
              strokeOpacity={isHot ? 0.8 : 0.35}
              strokeDasharray={isHot ? undefined : '4 4'}
            />
          )
        })}

        {/* ── Nodes ───────────────────────────────────────────────────────── */}
        {nodes.map(node => {
          const risk   = getRisk(node.id)
          if (!risk) return null

          const r      = nodeRadius(node.score)
          const color  = nodeColor(node.impact, node.score)
          const isHov  = hovered === node.id
          const isFade = hovered !== null && !isHov &&
            !links.some(l =>
              (l.source === hovered && l.target === node.id) ||
              (l.target === hovered && l.source === node.id)
            )

          return (
            <g key={node.id}
              style={{ cursor: 'pointer' }}
              opacity={isFade ? 0.15 : 1}
              onMouseEnter={() => {
                setHovered(node.id)
                setTooltip({ x: node.x, y: node.y, risk })
              }}
              onMouseLeave={() => {
                setHovered(null)
                setTooltip(null)
              }}
            >
              {/* Glow ring on hover */}
              {isHov && (
                <circle cx={node.x} cy={node.y} r={r + 7}
                  fill="none" stroke={color} strokeWidth="2" opacity="0.35" />
              )}

              {/* Main circle */}
              <circle
                cx={node.x} cy={node.y} r={isHov ? r + 2 : r}
                fill={color} fillOpacity={isHov ? 1 : 0.88}
                filter={isHov ? 'url(#glow-rg)' : 'url(#shadow-rg)'}
                style={{ transition: 'r 0.15s ease' }}
              />

              {/* Inner shine */}
              <circle cx={node.x} cy={node.y} r={r * 0.5}
                fill="rgba(255,255,255,0.18)" />

              {/* Score label */}
              <text x={node.x} y={node.y + 1}
                textAnchor="middle" dominantBaseline="middle"
                style={{
                  fontSize: r > 26 ? 11 : 9,
                  fontFamily: "'JetBrains Mono',monospace",
                  fontWeight: 700, fill: '#fff',
                  pointerEvents: 'none',
                }}
              >{node.score}</text>

              {/* Name label — always show when hovered, show for large nodes otherwise */}
              {(isHov || r > 22) && (
                <text x={node.x} y={node.y + r + 13}
                  textAnchor="middle"
                  style={{
                    fontSize: 10,
                    fontFamily: "'Inter',sans-serif",
                    fontWeight: isHov ? 600 : 400,
                    fill: isHov ? '#00338D' : '#64748B',
                    pointerEvents: 'none',
                  }}
                >
                  {node.name.length > 20 ? node.name.slice(0, 18) + '…' : node.name}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {/* ── Tooltip ───────────────────────────────────────────────────────── */}
      {tooltip && (
        <div style={{
          position: 'absolute',
          left: Math.min(tooltip.x + 14, dims.w - 210),
          top:  Math.max(tooltip.y - 70, 8),
          background: '#00338D', color: '#fff',
          borderRadius: 8, padding: '10px 14px',
          pointerEvents: 'none', zIndex: 10,
          boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
          minWidth: 160, maxWidth: 200,
        }}>
          <p style={{ margin: '0 0 3px', fontFamily: "'Sora',sans-serif", fontSize: 12, fontWeight: 700 }}>
            {tooltip.risk.name}
          </p>
          <p style={{ margin: '0 0 2px', fontFamily: "'JetBrains Mono',monospace", fontSize: 10, opacity: 0.65 }}>
            {tooltip.risk.id} · Score: {tooltip.risk.score}
          </p>
          <p style={{ margin: 0, fontSize: 11, opacity: 0.8 }}>
            {tooltip.risk.impact} impact · {tooltip.risk.likelihood} likelihood
          </p>
        </div>
      )}

      {/* ── Legend ────────────────────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 12, left: 12,
        background: 'rgba(255,255,255,0.96)',
        borderRadius: 8, padding: '8px 12px',
        border: '1px solid #E2E8F0',
        display: 'flex', gap: 14, alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        {[
          { color: '#DC2626', label: 'High' },
          { color: '#D97706', label: 'Medium' },
          { color: '#16A34A', label: 'Low' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: color }} />
            <span style={{ fontSize: 10, fontFamily: "'Inter',sans-serif", color: '#475569' }}>
              {label}
            </span>
          </div>
        ))}
        <div style={{ width: 1, height: 14, background: '#E2E8F0' }} />
        <span style={{ fontSize: 10, fontFamily: "'Inter',sans-serif", color: '#94A3B8' }}>
          Size ∝ score
        </span>
      </div>
    </div>
  )
}

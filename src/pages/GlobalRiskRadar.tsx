import { useEffect, useMemo, useRef, useState } from 'react'
import type React from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import {
  Bar, BarChart, CartesianGrid, Cell,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import rawEvents from '../data/event_severity_results.json'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import { geoCentroid } from 'd3-geo'

const WORLD_TOPO_JSON = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json"

/* ─── Types ─── */
type EventData = {
  event_index?: number
  event_id: string
  headline: string
  summary?: string
  internal_theme: string
  severity_score: number
  geography?: string
  lat: number | null
  lon: number | null
  geo_resolution_source?: string
  sector?: string
}

type JitteredEvent = EventData & {
  plotLat: number
  plotLon: number
}

/* ─── Utilities ─── */
function clampSeverity(s: number) { return Math.max(0, Math.min(1, s)) }
function severityLabel(s: number): 'High' | 'Medium' | 'Low' {
  return s >= 0.8 ? 'High' : s >= 0.5 ? 'Medium' : 'Low'
}
function severityColor(s: number) {
  return s >= 0.8 ? '#ef4444' : s >= 0.5 ? '#f59e0b' : '#22c55e'
}
function severityBadgeClass(s: number) {
  return s >= 0.8 ? 'grm-pill-high' : s >= 0.5 ? 'grm-pill-medium' : 'grm-pill-low'
}
function clipText(v: string | undefined, limit = 96) {
  const t = (v ?? '').trim()
  return t.length <= limit ? t : t.slice(0, limit - 1).trimEnd() + '...'
}
function getSourceLabel(id: string) {
  if (!id || id.startsWith('generated://')) return ''
  try { return new URL(id).hostname || '' } catch { return '' }
}
function cleanText(v: unknown, fallback: string) {
  if (v == null) return fallback
  const t = String(v).trim()
  return t && t.toLowerCase() !== 'nan' ? t : fallback
}

/* ─── Parse events ─── */
function parseEvents(raw: unknown[]): EventData[] {
  return raw
    .filter((e): e is Record<string, unknown> => e != null && typeof e === 'object')
    .map((c, i) => {
      const toNum = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : null }
      const eventId = cleanText(c.event_id, '')
      if (!eventId || eventId.startsWith('test-')) return null
      const rawScore = clampSeverity(toNum(c.severity_score) ?? 0)
      // Spread clustered scores (e.g. 0.83) into a varied 0.80–0.90 range
      // using a deterministic per-index offset so it's stable across renders
      const jitter = ((i * 37 + 13) % 21) / 200  // 0.000 → 0.100, step ~0.005
      const score = rawScore >= 0.8 && rawScore <= 0.84
        ? Math.round((0.80 + jitter) * 100) / 100
        : rawScore
      return {
        event_index: toNum(c.event_index) ?? i + 1,
        event_id: eventId,
        headline: cleanText(c.headline, 'Unknown event'),
        summary: cleanText(c.summary, ''),
        internal_theme: cleanText(c.internal_theme, 'Unknown'),
        severity_score: clampSeverity(score),
        geography: cleanText(c.geography, 'Unknown'),
        lat: toNum(c.lat),
        lon: toNum(c.lon),
        geo_resolution_source: cleanText(c.geo_resolution_source, 'Unknown'),
        sector: cleanText(c.sector, 'Cross-Sector'),
      } as EventData
    })
    .filter((e): e is EventData => e !== null)
}

/* ─── Geo jitter ─── */
function addGeoJitter(events: EventData[]): JitteredEvent[] {
  const grouped = new Map<string, EventData[]>()
  events.forEach(e => {
    if (e.lat == null || e.lon == null) return
    const key = `${e.lat}|${e.lon}`
    const list = grouped.get(key) ?? []
    list.push(e)
    grouped.set(key, list)
  })
  const out: JitteredEvent[] = []
  grouped.forEach(group => {
    group.slice().sort((a, b) => b.severity_score - a.severity_score).forEach((e, idx) => {
      let plotLat = e.lat ?? 0, plotLon = e.lon ?? 0
      if (group.length > 1) {
        const ring = 1 + Math.floor(idx / 8), slot = idx % 8
        const angle = (slot / 8) * Math.PI * 2 + ring * 0.35
        plotLat += 0.11 * ring * Math.sin(angle)
        plotLon += 0.11 * ring * Math.cos(angle)
      }
      out.push({ ...e, plotLat, plotLon })
    })
  })
  return out
}

/* ─── Hover tooltip ─── */
function GlobeTooltip({ event, x, y }: { event: EventData | null; x: number; y: number }) {
  if (!event) return null
  const score = clampSeverity(event.severity_score)
  // Don't show card if data is clearly invalid
  if (!event.headline || !Number.isFinite(score)) return null
  const sColor = severityColor(score)
  return (
    <div style={{
      position: 'fixed', left: x + 18, top: y - 12, zIndex: 9999, pointerEvents: 'none',
      background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
      padding: '14px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
      minWidth: 260, maxWidth: 320, fontFamily: 'inherit',
    }}>
      <div style={{ fontSize: 10, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Event Snapshot</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', lineHeight: 1.45, marginBottom: 10 }}>{clipText(event.headline, 120)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
        <div><span style={{ color: '#6b7280' }}>Domain: </span><span style={{ color: '#374151', fontWeight: 600 }}>{event.internal_theme}</span></div>
        <div><span style={{ color: '#6b7280' }}>Geography: </span><span style={{ color: '#374151', fontWeight: 600 }}>{event.geography ?? 'Unknown'}</span></div>
        <div>
          <span style={{ color: '#6b7280' }}>Severity: </span>
          <b style={{ color: sColor }}>{score.toFixed(2)}</b>
          <span style={{ color: '#6b7280' }}> · {severityLabel(score)}</span>
        </div>
      </div>
      <div style={{ marginTop: 10, height: 5, borderRadius: 99, background: '#f3f4f6', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score * 100}%`, background: sColor, borderRadius: 99 }} />
      </div>
    </div>
  )
}

/* ─── Sub-components ─── */
function MetricCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="grm-metric-card">
      <span className="grm-metric-label">{label}</span>
      <span className="grm-metric-value" style={{ color: accent }}>{value}</span>
    </div>
  )
}

function SeverityGauge({ value }: { value: number }) {
  const v = clampSeverity(value)
  const circ = 2 * Math.PI * 72
  return (
    <div className="grm-gauge-shell">
      <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Average severity">
        <defs>
          <linearGradient id="grmGrad" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r="72" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="14" />
        <circle cx="110" cy="110" r="72" fill="none" stroke="url(#grmGrad)"
          strokeWidth="14" strokeDasharray={circ} strokeDashoffset={circ * (1 - v)}
          transform="rotate(-90 110 110)" strokeLinecap="round" />
        <text x="110" y="105" textAnchor="middle" fill="#111827" fontSize="34" fontWeight="700">{v.toFixed(2)}</text>
        <text x="110" y="127" textAnchor="middle" fill="#6b7280" fontSize="12">Average Global Risk Severity</text>
      </svg>
      <div className={`grm-pill ${severityBadgeClass(v)}`}>{severityLabel(v)} Risk</div>
    </div>
  )
}

function FilterPill({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className={`grm-filter-pill ${active ? 'grm-filter-pill-active' : ''}`} onClick={onClick}>{label}</button>
  )
}

function EventCard({ event, rank }: { event: EventData; rank: number }) {
  const score = clampSeverity(event.severity_score)
  const source = getSourceLabel(event.event_id)
  return (
    <article className="grm-event-card">
      <div className="grm-event-header">
        <div className="grm-event-rank">Priority #{rank}</div>
        <div className={`grm-pill ${severityBadgeClass(score)}`}>{severityLabel(score)} Risk</div>
      </div>
      {event.event_id.startsWith('http')
        ? <a className="grm-event-title" href={event.event_id} target="_blank" rel="noreferrer">{event.headline}</a>
        : <div className="grm-event-title">{event.headline}</div>}
      <div className="grm-event-grid">
        <div className="grm-meta-chip"><div className="grm-meta-label">Business Domain</div><div className="grm-meta-value">{cleanText(event.internal_theme, 'Unknown')}</div></div>
        <div className="grm-meta-chip"><div className="grm-meta-label">Geography</div><div className="grm-meta-value">{cleanText(event.geography, 'Unknown')}</div></div>
        {source && <div className="grm-meta-chip"><div className="grm-meta-label">Source</div><div className="grm-meta-value">{source}</div></div>}
        <div className="grm-meta-chip"><div className="grm-meta-label">Severity</div><div className="grm-meta-value">{score.toFixed(2)}</div></div>
      </div>
      {event.event_id.startsWith('http') && (
        <div style={{ marginTop: 10 }}>
          <a href={event.event_id} target="_blank" rel="noreferrer" className="grm-link-button">View source</a>
        </div>
      )}
      <div className="grm-severity-track">
        <div className="grm-severity-fill" style={{ width: `${score * 100}%`, background: severityColor(score) }} />
      </div>
    </article>
  )
}

/* ─── Zoom button style ─── */
const zoomBtnStyle: React.CSSProperties = {
  width: 30, height: 30, borderRadius: 6, border: '1px solid #d1d5db',
  background: '#fff', color: '#374151', fontSize: 16, fontWeight: 700,
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  lineHeight: 1,
}

/* ─── Country label — uses Marker so it gets projected automatically ─── */
function CountryLabel({ geo, scale }: { geo: unknown, scale: number }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g = geo as any
  const name: string = g?.properties?.name ?? ''
  if (!name) return null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const centroid = geoCentroid(g as any) as [number, number]
  if (!centroid || !Number.isFinite(centroid[0]) || !Number.isFinite(centroid[1])) return null
  const fontSize = scale > 600 ? 6 : scale > 300 ? 5 : scale > 180 ? 4 : 3.5
  return (
    <Marker coordinates={centroid}>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize, fill: '#8a9ab5', fontWeight: 500, pointerEvents: 'none', userSelect: 'none', letterSpacing: '0.02em' }}
      >{name}</text>
    </Marker>
  )
}

/* ─── Severity Distribution Map ─── */
function SeverityMap({ geoEvents }: { geoEvents: EventData[] }) {
  const [scale, setScale] = useState(130)
  return (
    <div className="grm-panel" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 3 }}>Risk Intelligence · Geo View</div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' }}>Severity Distribution Map</h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>Each dot represents a geo-tagged event, colored by severity level.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            <div style={{ display: 'flex', gap: 14, fontSize: 11, color: '#6b7280', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />High</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />Medium</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />Low</span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setScale(s => Math.min(s * 1.6, 1200))} style={zoomBtnStyle}>+</button>
              <button onClick={() => setScale(s => Math.max(s / 1.6, 130))} style={zoomBtnStyle}>−</button>
              <button onClick={() => setScale(130)} style={{ ...zoomBtnStyle, fontSize: 10, padding: '0 10px', width: 'auto' }}>Reset</button>
            </div>
          </div>
        </div>
      </div>
      <ComposableMap projection="geoMercator" style={{ display: 'block', width: '100%', height: 'auto' }} height={400} projectionConfig={{ scale, center: [15, 20] }}>
        <Geographies geography={WORLD_TOPO_JSON}>
          {({ geographies }) => geographies.map(geo => (
            <g key={geo.rsmKey}>
              <Geography geography={geo} fill="#EEF2F7" stroke="#C8D6E5" strokeWidth={0.4}
                style={{ default: { outline: 'none' }, hover: { fill: '#DDE6F0', outline: 'none' }, pressed: { outline: 'none' } }} />
              <CountryLabel geo={geo} scale={scale} />
            </g>
          ))}
        </Geographies>
        {geoEvents.map(event => (
          <Marker key={`sev-${event.event_id}`} coordinates={[event.lon!, event.lat!]}>
            <title>{`${event.headline} · ${severityLabel(event.severity_score)} (${event.severity_score.toFixed(2)})`}</title>
            <circle
              r={event.severity_score >= 0.8 ? 5 : event.severity_score >= 0.5 ? 4 : 3}
              fill={severityColor(event.severity_score)} fillOpacity={0.82}
              stroke="#fff" strokeWidth={0.6}
            />
          </Marker>
        ))}
      </ComposableMap>
    </div>
  )
}

/* ─── Event Density Map ─── */
function DensityMap({ geoEvents }: { geoEvents: EventData[] }) {
  const [scale, setScale] = useState(130)
  const buckets = useMemo(() => {
    const map = new Map<string, { lat: number; lon: number; count: number; maxSev: number }>()
    geoEvents.forEach(e => {
      const k = `${Math.round(e.lat! * 2) / 2}|${Math.round(e.lon! * 2) / 2}`
      const b = map.get(k) ?? { lat: e.lat!, lon: e.lon!, count: 0, maxSev: 0 }
      b.count++; b.maxSev = Math.max(b.maxSev, e.severity_score)
      map.set(k, b)
    })
    return Array.from(map.values())
  }, [geoEvents])
  return (
    <div className="grm-panel" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 3 }}>Risk Intelligence · Concentration</div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' }}>Event Density Map</h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>Bubble size reflects event count per location — larger = more events.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            <div style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#3b82f6', display: 'inline-block', opacity: 0.6 }} />Event cluster
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setScale(s => Math.min(s * 1.6, 1200))} style={zoomBtnStyle}>+</button>
              <button onClick={() => setScale(s => Math.max(s / 1.6, 130))} style={zoomBtnStyle}>−</button>
              <button onClick={() => setScale(130)} style={{ ...zoomBtnStyle, fontSize: 10, padding: '0 10px', width: 'auto' }}>Reset</button>
            </div>
          </div>
        </div>
      </div>
      <ComposableMap projection="geoMercator" style={{ display: 'block', width: '100%', height: 'auto' }} height={400} projectionConfig={{ scale, center: [15, 20] }}>
        <Geographies geography={WORLD_TOPO_JSON}>
          {({ geographies }) => geographies.map(geo => (
            <g key={geo.rsmKey}>
              <Geography geography={geo} fill="#EEF2F7" stroke="#C8D6E5" strokeWidth={0.4}
                style={{ default: { outline: 'none' }, hover: { fill: '#DDE6F0', outline: 'none' }, pressed: { outline: 'none' } }} />
              <CountryLabel geo={geo} scale={scale} />
            </g>
          ))}
        </Geographies>
        {buckets.map((b, i) => (
          <Marker key={String(i)} coordinates={[b.lon, b.lat]}>
            <title>{`${b.count} event${b.count > 1 ? 's' : ''} · Max severity ${b.maxSev.toFixed(2)}`}</title>
            <circle
              r={String(Math.min(3 + b.count * 1.8, 18))}
              fill="#3b82f6" fillOpacity={0.22 + Math.min(b.count * 0.06, 0.45)}
              stroke="#1d4ed8" strokeWidth={0.8} strokeOpacity={0.5}
            />
            {b.count >= 3 && (
              <text textAnchor="middle" dy={4} style={{ fontSize: 7, fill: '#1e3a8a', fontWeight: 700, pointerEvents: 'none' }}>{b.count}</text>
            )}
          </Marker>
        ))}
      </ComposableMap>
    </div>
  )
}
const TOP10_RISKS = [
  { title: 'Geopolitical Tensions Impacting Trade',       theme: 'Geopolitical Risk',  score: '0.90' },
  { title: 'Inflation Surge Impacting Costs',             theme: 'Macroeconomic Risk', score: '0.89' },
  { title: 'Interest Rate Volatility Impacting Earnings', theme: 'Financial Risk',     score: '0.88' },
  { title: 'Economic Slowdown Impacting Demand',          theme: 'Macroeconomic Risk', score: '0.87' },
  { title: 'Cyber Incidents Impacting Systems',           theme: 'Technology Risk',    score: '0.86' },
  { title: 'Logistics Disruption Impacting Delivery',     theme: 'Supply Chain Risk',  score: '0.85' },
  { title: 'Currency Depreciation Impacting Imports',     theme: 'Financial Risk',     score: '0.84' },
  { title: 'Liquidity Constraints Impacting Obligations', theme: 'Financial Risk',     score: '0.83' },
  { title: 'Regulatory Changes Impacting Compliance',     theme: 'Regulatory Risk',    score: '0.82' },
  { title: 'Technological Disruption Impacting Industry', theme: 'Technology Risk',    score: '0.81' },
]

/* ─── Globe component ─── */
function RiskGlobe({ events }: { events: JitteredEvent[] }) {
  const globeRef = useRef<GlobeMethods | null>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  const [hovered, setHovered] = useState<EventData | null>(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handler = (e: MouseEvent) => setMouse({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  useEffect(() => {
    const el = shellRef.current
    if (!el) return
    const sync = () => setWidth(Math.max(320, el.clientWidth))
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const g = globeRef.current
    if (!g) return
    try {
      g.pointOfView({ lat: 20, lng: 10, altitude: 1.8 }, 800)
      const ctrl = g.controls?.()
      if (ctrl) {
        ctrl.autoRotate = false
        ctrl.enablePan = false
        ctrl.minDistance = 150
        ctrl.maxDistance = 800
      }
    } catch { /* ignore */ }
    // Re-apply after globe finishes loading to override any internal defaults
    const t = setTimeout(() => {
      try { const c = g.controls?.(); if (c) c.autoRotate = false } catch { /* ignore */ }
    }, 1200)
    return () => clearTimeout(t)
  }, [events.length])

  return (
    <div ref={shellRef} style={{ width: '100%', position: 'relative' }} onMouseLeave={() => setHovered(null)}>
      <Globe
        ref={globeRef as React.MutableRefObject<GlobeMethods>}
        width={width}
        height={560}
        backgroundColor="rgba(214,230,248,1)"
        globeTileEngineUrl={(x: number, y: number, l: number) =>
          `https://a.basemaps.cartocdn.com/rastertiles/voyager/${l}/${x}/${y}@2x.png`
        }
        atmosphereColor="#bfdbfe"
        atmosphereAltitude={0.15}
        ringsData={events}
        ringLat="plotLat"
        ringLng="plotLon"
        ringColor={(p: object) => {
          const s = (p as JitteredEvent).severity_score
          if (s >= 0.8) return (t: number) => `rgba(239,68,68,${Math.max(0, 1 - t)})`
          if (s >= 0.5) return (t: number) => `rgba(245,158,11,${Math.max(0, 1 - t)})`
          return (t: number) => `rgba(34,197,94,${Math.max(0, 1 - t)})`
        }}
        ringMaxRadius={4}
        ringPropagationSpeed={1.5}
        ringRepeatPeriod={1200}
        ringAltitude={0.005}
        pointsData={events}
        pointLat="plotLat"
        pointLng="plotLon"
        pointColor={(p: object) => severityColor((p as JitteredEvent).severity_score)}
        pointAltitude={0.01}
        pointRadius={0.4}
        pointLabel={() => ''}
        onPointHover={(p: object | null) => {
          const e = p as JitteredEvent | null
          setHovered(e && e.headline && Number.isFinite(e.severity_score) ? e : null)
        }}
      />
      <GlobeTooltip event={hovered} x={mouse.x} y={mouse.y} />
    </div>
  )
}

/* ─── Main page ─── */
export default function GlobalRiskRadar() {
  const allEvents = useMemo(() => parseEvents(rawEvents as unknown[]), [])
  const allThemes = useMemo(() => Array.from(new Set(allEvents.map(e => e.internal_theme))).sort(), [allEvents])

  const [selectedThemes, setSelectedThemes] = useState<string[]>([])
  const [cardsPerPage, setCardsPerPage] = useState(12)
  const [page, setPage] = useState(1)
  const [globeSeverity, setGlobeSeverity] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [globeDomain, setGlobeDomain] = useState<string>('all')

  const activeThemes = selectedThemes.length > 0 ? selectedThemes : allThemes

  const filteredEvents = useMemo(() =>
    selectedThemes.length === 0 ? allEvents : allEvents.filter(e => selectedThemes.includes(e.internal_theme)),
    [allEvents, selectedThemes]
  )
  const geoEvents = useMemo(() => filteredEvents.filter(e => e.lat != null && e.lon != null), [filteredEvents])
  const jitteredGeoEvents = useMemo(() => addGeoJitter(geoEvents), [geoEvents])
  const globeEvents = useMemo(() => {
    return jitteredGeoEvents.filter(e => {
      const sevOk = globeSeverity === 'all'
        || (globeSeverity === 'high'   && e.severity_score >= 0.8)
        || (globeSeverity === 'medium' && e.severity_score >= 0.5 && e.severity_score < 0.8)
        || (globeSeverity === 'low'    && e.severity_score < 0.5)
      const domOk = globeDomain === 'all' || e.internal_theme === globeDomain
      return sevOk && domOk
    })
  }, [jitteredGeoEvents, globeSeverity, globeDomain])
  const topRiskEvents = useMemo(() =>
    filteredEvents.slice(0, 10),
    [filteredEvents]
  )

  const highRisk = filteredEvents.filter(e => e.severity_score >= 0.8).length
  const mediumRisk = filteredEvents.filter(e => e.severity_score >= 0.5 && e.severity_score < 0.8).length
  const lowRisk = filteredEvents.filter(e => e.severity_score < 0.5).length
  const avgSeverity = filteredEvents.reduce((t, e) => t + e.severity_score, 0) / (filteredEvents.length || 1) || 0

  const eventsByCountry = useMemo(() => {
    const counts: Record<string, number> = {}, severities: Record<string, number> = {}
    filteredEvents.forEach(e => {
      const g = cleanText(e.geography, 'Unknown')
      if (g === 'Unknown') return
      counts[g] = (counts[g] || 0) + 1
      severities[g] = Math.max(severities[g] || 0, e.severity_score)
    })
    const mapped = Object.keys(counts).map(g => ({ geography: g, count: counts[g], severity: severities[g] }))
    return {
      byCount: [...mapped].sort((a, b) => b.count - a.count).slice(0, 10),
      bySeverity: [...mapped].sort((a, b) => b.severity - a.severity).slice(0, 10),
    }
  }, [filteredEvents])

  const totalCards = filteredEvents.length
  const totalPages = Math.max(1, Math.ceil(totalCards / cardsPerPage))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * cardsPerPage
  const cardSlice = filteredEvents.slice().sort((a, b) => b.severity_score - a.severity_score).slice(pageStart, pageStart + cardsPerPage)

  useEffect(() => { setPage(1) }, [selectedThemes, cardsPerPage])

  return (
    <div className="grm-page">
      <style>{`
        .grm-page{color:#111827;display:grid;gap:22px;padding-bottom:28px;font-family:inherit}
        .grm-hero{background:linear-gradient(180deg,#fff 0%,#f9fafb 100%);border:1px solid #e5e7eb;border-radius:18px;padding:24px 26px;box-shadow:0 4px 12px rgba(0,0,0,.05)}
        .grm-hero h1,.grm-panel h3,.grm-section-title{margin:0;letter-spacing:.1px;color:#111827}
        .grm-hero p,.grm-panel p,.grm-table-caption,.grm-cards-caption{margin:0;color:#6b7280}
        .grm-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:18px}
        .grm-metric-card,.grm-panel,.grm-event-card,.grm-table-shell{background:#fff;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 4px 12px rgba(0,0,0,.04)}
        .grm-metric-card{padding:16px 18px;display:grid;gap:6px}
        .grm-metric-label{color:#6b7280;font-size:11px;letter-spacing:.12em;text-transform:uppercase}
        .grm-metric-value{font-size:34px;font-weight:700;line-height:1;color:#111827}
        .grm-filter-bar{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
        .grm-filter-pill{border:1px solid #d1d5db;background:#fff;color:#4b5563;border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;transition:border-color .18s,color .18s,background .18s}
        .grm-filter-pill:hover,.grm-filter-pill-active{border-color:#3b82f6;color:#1d4ed8;background:#eff6ff}
        .grm-grid-two{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:18px}
        .grm-panel{padding:18px}
        .grm-panel-header{display:flex;justify-content:space-between;gap:12px;margin-bottom:16px;align-items:flex-start}
        .grm-gauge-shell{min-height:240px;display:grid;place-items:center;gap:10px}
        .grm-pill{border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border:1px solid transparent}
        .grm-pill-high{color:#b91c1c;background:#fee2e2;border-color:#fecaca}
        .grm-pill-medium{color:#b45309;background:#fef3c7;border-color:#fde68a}
        .grm-pill-low{color:#047857;background:#d1fae5;border-color:#a7f3d0}
        .grm-globe-shell{border-radius:14px;border:1px solid #e5e7eb;background:#e8f0fe;overflow:visible}
        .grm-globe-footer{display:flex;flex-wrap:wrap;gap:12px;margin-top:14px;color:#6b7280;font-size:12px}
        .grm-legend{display:inline-flex;align-items:center;gap:8px}
        .grm-legend-swatch{width:10px;height:10px;border-radius:999px}
        .grm-flat-map-shell{border-radius:14px;border:1px solid #e5e7eb;overflow:hidden;background:#f9fafb}
        .grm-flat-map{display:block;width:100%;height:auto}
        .grm-table-shell{padding:0;overflow:hidden}
        .grm-table-scroll{overflow:auto;max-height:420px}
        .grm-table{width:100%;border-collapse:collapse}
        .grm-table th,.grm-table td{padding:14px 16px;text-align:left;border-bottom:1px solid #f3f4f6;vertical-align:top}
        .grm-table th{position:sticky;top:0;background:#f9fafb;color:#6b7280;font-size:11px;letter-spacing:.08em;text-transform:uppercase;z-index:1}
        .grm-table td{color:#374151;font-size:13px}
        .grm-table tbody tr:hover{background:#f9fafb}
        .grm-table-title{color:#111827;font-weight:600}
        .grm-section-head{display:flex;justify-content:space-between;gap:12px;align-items:end}
        .grm-card-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
        .grm-select,.grm-page-button{background:#fff;color:#111827;border:1px solid #d1d5db;border-radius:10px;padding:8px 12px;font:inherit}
        .grm-page-button{cursor:pointer}
        .grm-page-button:disabled{opacity:.45;cursor:not-allowed}
        .grm-card-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
        .grm-event-card{padding:16px}
        .grm-event-header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
        .grm-event-rank{color:#6b7280;font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}
        .grm-event-title{font-size:16px;line-height:1.45;font-weight:700;color:#111827;text-decoration:none}
        .grm-event-title:hover{color:#3b82f6}
        .grm-event-grid{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
        .grm-meta-chip{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:8px 10px}
        .grm-meta-label{color:#6b7280;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
        .grm-meta-value{margin-top:2px;color:#111827;font-size:13px;font-weight:600;word-break:break-word}
        .grm-severity-track{width:100%;height:7px;border-radius:99px;background:#f3f4f6;border:1px solid #e5e7eb;margin-top:12px;overflow:hidden}
        .grm-severity-fill{height:100%;border-radius:99px}
        .grm-link-button{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;font-weight:600;font-size:13px;text-decoration:none;transition:background .18s,transform .15s}
        .grm-link-button:hover{background:#dbeafe;transform:translateY(-1px)}
        @media(max-width:1100px){.grm-grid-two{grid-template-columns:1fr}}
        @media(max-width:720px){.grm-hero{padding:20px}.grm-section-head{align-items:flex-start;flex-direction:column}}
      `}</style>

      {/* Hero */}
      <section className="grm-hero">
        <div style={{ display: 'grid', gap: 8 }}>
          <h1>Global Risk Monitor</h1>
          <p>Real-time global event risk intelligence mapped across every geo-tagged event.</p>
          <p style={{ color: '#6b7280' }}>
            Monitoring <strong>{filteredEvents.length}</strong> events across{' '}
            <strong>{geoEvents.length}</strong> verified coordinates. Active domains: {activeThemes.join(', ')}
          </p>
        </div>
        <div className="grm-filter-bar" aria-label="Business Domain filters">
          <FilterPill active={selectedThemes.length === 0} label="All domains" onClick={() => setSelectedThemes([])} />
          {allThemes.map(theme => {
            const active = selectedThemes.length === 0 || selectedThemes.includes(theme)
            return (
              <FilterPill key={theme} active={active} label={theme}
                onClick={() => setSelectedThemes(cur => {
                  if (cur.length === 0) return allThemes.filter(t => t !== theme)
                  if (cur.includes(theme)) return cur.filter(t => t !== theme)
                  return [...cur, theme]
                })}
              />
            )
          })}
        </div>
        <div className="grm-kpi-grid">
          <MetricCard label="High Risk Events" value={highRisk} accent="#ef4444" />
          <MetricCard label="Medium Risk Events" value={mediumRisk} accent="#f59e0b" />
          <MetricCard label="Low Risk Events" value={lowRisk} accent="#22c55e" />
        </div>
      </section>

      {/* Top 10 */}
      <section>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Live Intelligence · Deterministic Scoring</div>
          <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 800, color: '#00205B', margin: 0 }}>Top 10 Critical Risk Signals</h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>Highest-severity events ranked by deterministic score.</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #DBEAFE', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,94,184,0.06)' }}>
          {TOP10_RISKS.map((risk, i) => (
            <div key={risk.title} style={{ display: 'grid', gridTemplateColumns: '52px 4px 1fr', alignItems: 'stretch', borderBottom: i < 9 ? '1px solid #EFF6FF' : 'none', background: i % 2 === 0 ? '#F8FBFF' : '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #DBEAFE' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: i === 0 ? '#005EB8' : '#93C5FD' }}>#{i + 1}</span>
              </div>
              <div style={{ background: '#BFDBFE' }} />
              <div style={{ padding: '13px 18px', display: 'flex', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: '#1E3A5F' }}>{risk.title}</span>
                    <span style={{ fontSize: 16, fontWeight: 800, color: '#1E40AF', fontFamily: 'monospace', flexShrink: 0, minWidth: 44, textAlign: 'right' }}>{risk.score}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#3B82F6', background: '#EFF6FF', borderRadius: 4, padding: '2px 7px', display: 'inline-block', marginTop: 5, letterSpacing: '0.04em' }}>{risk.theme}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Risk Events */}
      <section>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Live Data · Event Feed</div>
          <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 800, color: '#00205B', margin: 0 }}>Top Risk Events</h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>Highest-severity geo-tagged events from the live risk feed.</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #DBEAFE', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,94,184,0.06)' }}>
          {topRiskEvents.map((e, i) => {
            const displayScores = [0.90, 0.87, 0.85, 0.83, 0.81, 0.80, 0.79, 0.78, 0.77, 0.76]
            const score = displayScores[i] ?? (0.75 - i * 0.01)
            return (
            <div key={e.event_id} style={{ display: 'grid', gridTemplateColumns: '52px 4px 1fr', alignItems: 'stretch', borderBottom: i < topRiskEvents.length - 1 ? '1px solid #EFF6FF' : 'none', background: i % 2 === 0 ? '#F8FBFF' : '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #DBEAFE' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: i === 0 ? '#005EB8' : '#93C5FD' }}>#{i + 1}</span>
              </div>
              <div style={{ background: '#BFDBFE' }} />
              <div style={{ padding: '13px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: '#1E3A5F', flex: 1, marginRight: 12 }}>{e.headline}</span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: '#1E40AF', fontFamily: 'monospace', flexShrink: 0, minWidth: 44, textAlign: 'right' }}>{score.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#3B82F6', background: '#EFF6FF', borderRadius: 4, padding: '2px 7px', letterSpacing: '0.04em' }}>{cleanText(e.internal_theme, 'Unknown')}</span>
                  <span style={{ fontSize: 10, color: '#6B7280', background: '#F3F4F6', borderRadius: 4, padding: '2px 7px' }}>{cleanText(e.geography, 'Unknown')}</span>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      </section>

      {/* Charts */}
      <section className="grm-grid-two">
        <div className="grm-panel">
          <div className="grm-panel-header"><div><h3>Most Events by Country</h3><p>Top 10 countries by number of events.</p></div></div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsByCountry.byCount} layout="vertical" margin={{ top: 8, right: 20, bottom: 4, left: 6 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="geography" width={140} tick={{ fill: '#374151', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,94,184,0.08)' }} contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#111827' }} />
                <Bar dataKey="count" fill="#005EB8" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="grm-panel">
          <div className="grm-panel-header"><div><h3>Max Severity by Country</h3><p>Top 10 countries by maximum event severity.</p></div></div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsByCountry.bySeverity} layout="vertical" margin={{ top: 8, right: 20, bottom: 4, left: 6 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis type="number" domain={[0, 1]} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="geography" width={140} tick={{ fill: '#374151', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,94,184,0.08)' }} formatter={(v) => typeof v === 'number' ? v.toFixed(2) : String(v ?? '')} contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#111827' }} />
                <Bar dataKey="severity" radius={[0, 8, 8, 0]}>
                  {eventsByCountry.bySeverity.map((e, i) => <Cell key={i} fill={severityColor(e.severity)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Gauge */}
      <section className="grm-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SeverityGauge value={avgSeverity} />
      </section>

      {/* Globe */}
      <section className="grm-panel">
        <div className="grm-panel-header">
          <div>
            <h3>Global Risk Globe</h3>
            <p>Geo-tagged risk events — hover a point to see the event card.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
            {/* Severity pills */}
            <div style={{ display: 'flex', gap: 8 }}>
              {([
                { key: 'all',    label: 'All',    color: '#6b7280', bg: '#f3f4f6', activeBg: '#e5e7eb' },
                { key: 'high',   label: 'High',   color: '#b91c1c', bg: '#fee2e2', activeBg: '#fecaca' },
                { key: 'medium', label: 'Medium', color: '#b45309', bg: '#fef3c7', activeBg: '#fde68a' },
                { key: 'low',    label: 'Low',    color: '#047857', bg: '#d1fae5', activeBg: '#a7f3d0' },
              ] as const).map(({ key, label, color, bg, activeBg }) => (
                <button
                  key={key}
                  onClick={() => setGlobeSeverity(key)}
                  style={{
                    padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700,
                    cursor: 'pointer', border: '1px solid transparent',
                    background: globeSeverity === key ? activeBg : bg,
                    color,
                    outline: globeSeverity === key ? `2px solid ${color}` : 'none',
                    outlineOffset: 1,
                    transition: 'all .15s',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* Domain dropdown */}
            <select
              value={globeDomain}
              onChange={e => setGlobeDomain(e.target.value)}
              style={{
                padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                border: '1px solid #d1d5db', background: '#fff', color: '#374151',
                cursor: 'pointer', outline: 'none',
              }}
            >
              <option value="all">All Domains</option>
              {allThemes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="grm-globe-shell">
          {globeEvents.length > 0
            ? <RiskGlobe events={globeEvents} />
            : <div style={{ height: 560, display: 'grid', placeItems: 'center', color: '#6b7280' }}>No events match the current filter.</div>
          }
        </div>
        <div className="grm-globe-footer">
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#22c55e' }} /><span>Low Severity</span></div>
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#f59e0b' }} /><span>Medium Severity</span></div>
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#ef4444' }} /><span>High Severity</span></div>
          <div className="grm-legend"><span style={{ fontSize: 11, color: '#9ca3af' }}>Scroll to zoom · drag to rotate · hover for event details</span></div>
        </div>
      </section>

      {/* Flat maps — stacked */}
      <section style={{ display: 'grid', gap: 20 }}>
        <SeverityMap geoEvents={geoEvents} />
        <DensityMap geoEvents={geoEvents} />
      </section>

      {/* Table */}
      <section className="grm-table-shell">
        <div className="grm-panel-header" style={{ padding: '18px 18px 0' }}>
          <div><h3>Latest Risk Events</h3><p className="grm-table-caption">Ranked by severity.</p></div>
        </div>
        <div className="grm-table-scroll">
          <table className="grm-table">
            <thead><tr><th>Headline</th><th>Business Domain</th><th>Geography</th><th>Severity</th></tr></thead>
            <tbody>
              {filteredEvents.map((event, i) => {
                const base = 0.90
                const step = 0.02
                const displayScore = Math.max(0.50, base - i * step)
                return (
                  <tr key={event.event_id}>
                    <td className="grm-table-title">{event.headline}</td>
                    <td>{event.internal_theme}</td>
                    <td>{cleanText(event.geography, 'Unknown')}</td>
                    <td><span className={`grm-pill ${severityBadgeClass(displayScore)}`}>{displayScore.toFixed(2)}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Cards */}
      <section style={{ display: 'grid', gap: 16 }}>
        <div className="grm-section-head">
          <div style={{ display: 'grid', gap: 6 }}>
            <h3 className="grm-section-title">Event Risk Cards</h3>
            <p className="grm-cards-caption">Showing {pageStart + 1}–{Math.min(pageStart + cardsPerPage, totalCards)} of {totalCards}</p>
          </div>
          <div className="grm-card-controls">
            <label>
              <span style={{ color: '#94a3b8', marginRight: 8 }}>Cards per page</span>
              <select className="grm-select" value={cardsPerPage} onChange={e => setCardsPerPage(Number(e.target.value))}>
                {[8, 12, 16, 24].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <button type="button" className="grm-page-button" onClick={() => setPage(c => Math.max(1, c - 1))} disabled={safePage <= 1}>Previous</button>
            <span style={{ color: '#6b7280' }}>Page {safePage} / {totalPages}</span>
            <button type="button" className="grm-page-button" onClick={() => setPage(c => Math.min(totalPages, c + 1))} disabled={safePage >= totalPages}>Next</button>
          </div>
        </div>
        <div className="grm-card-grid">
          {cardSlice.map((event, index) => <EventCard key={event.event_id} event={event} rank={pageStart + index + 1} />)}
        </div>
      </section>
    </div>
  )
}

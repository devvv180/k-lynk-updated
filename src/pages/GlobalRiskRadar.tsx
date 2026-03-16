import React, { useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import {
  Bar, BarChart, CartesianGrid, Cell,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import rawEvents from '../data/event_severity_results.json'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'

const WORLD_TOPO_JSON = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json"

/* ─── Error boundary for WebGL globe ─── */
class GlobeErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Globe component error:', error, errorInfo)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          width: '100%', height: '500px',
          background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
          borderRadius: '12px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          color: '#005EB8', fontSize: '18px', fontWeight: 'bold',
          textAlign: 'center', padding: '20px',
        }}>
          🌍 Interactive Globe Unavailable
          <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '10px' }}>
            WebGL may not be supported in this browser or environment.
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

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
  markerSize: number
  hoverLabel: string
}

/* ─── Utility functions ─── */
function clampSeverity(score: number): number {
  return Math.max(0, Math.min(1, score))
}

function severityLabel(score: number): 'High' | 'Medium' | 'Low' {
  if (score >= 0.8) return 'High'
  if (score >= 0.5) return 'Medium'
  return 'Low'
}

function severityColor(score: number): string {
  if (score >= 0.8) return '#ff5d5d'
  if (score >= 0.5) return '#f9b44d'
  return '#3ecf8e'
}

function severityBadgeClass(score: number): string {
  if (score >= 0.8) return 'grm-pill-high'
  if (score >= 0.5) return 'grm-pill-medium'
  return 'grm-pill-low'
}

function clipText(value: string | undefined, limit = 96): string {
  const text = (value ?? '').trim()
  if (text.length <= limit) return text
  return `${text.slice(0, limit - 1).trimEnd()}...`
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function getSourceLabel(eventId: string): string {
  if (!eventId) return 'Unknown source'
  if (eventId.startsWith('generated://')) return ''
  try { return new URL(eventId).hostname || 'Unknown source' }
  catch { return 'Unknown source' }
}

function cleanText(value: unknown, fallback: string): string {
  if (value == null) return fallback
  const text = String(value).trim()
  return text && text.toLowerCase() !== 'nan' ? text : fallback
}

/* ─── Parse events from JSON ─── */
function parseEvents(raw: unknown[]): EventData[] {
  return raw
    .filter((entry): entry is Record<string, unknown> => entry != null && typeof entry === 'object')
    .map((c, i) => {
      const toNum = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : null }
      const eventId = cleanText(c.event_id, '')
      if (!eventId || eventId.startsWith('test-')) return null
      return {
        event_index: toNum(c.event_index) ?? i + 1,
        event_id: eventId,
        headline: cleanText(c.headline, 'Unknown event'),
        summary: cleanText(c.summary, ''),
        internal_theme: cleanText(c.internal_theme, 'Unknown'),
        severity_score: clampSeverity(toNum(c.severity_score) ?? 0),
        geography: cleanText(c.geography, 'Unknown'),
        lat: toNum(c.lat),
        lon: toNum(c.lon),
        geo_resolution_source: cleanText(c.geo_resolution_source, 'Unknown'),
        sector: cleanText(c.sector, 'Cross-Sector / Multi-Industry'),
      } as EventData
    })
    .filter((e): e is EventData => e !== null)
}

/* ─── Geo jitter for overlapping points ─── */
function addGeoJitter(events: EventData[]): JitteredEvent[] {
  const grouped = new Map<string, EventData[]>()
  events.forEach((event) => {
    if (event.lat == null || event.lon == null) return
    const key = `${event.lat}|${event.lon}`
    const list = grouped.get(key) ?? []
    list.push(event)
    grouped.set(key, list)
  })

  const jittered: JitteredEvent[] = []
  grouped.forEach((group) => {
    group.slice().sort((a, b) => b.severity_score - a.severity_score)
      .forEach((event, index) => {
        const total = group.length
        let plotLat = event.lat ?? 0
        let plotLon = event.lon ?? 0
        if (total > 1) {
          const ring = 1 + Math.floor(index / 8)
          const slot = index % 8
          const angle = (slot / 8) * Math.PI * 2 + ring * 0.35
          const offset = 0.11 * ring
          plotLat += offset * Math.sin(angle)
          plotLon += offset * Math.cos(angle)
        }
        jittered.push({
          ...event, plotLat, plotLon,
          markerSize: 10 + clampSeverity(event.severity_score) * 22,
          hoverLabel: buildEventHoverLabel(event),
        })
      })
  })
  return jittered
}

function buildEventHoverLabel(event: EventData): string {
  const sColor = severityColor(event.severity_score)
  const source = getSourceLabel(event.event_id)
  return `<div style="min-width:260px;max-width:320px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,0.14);font-family:sans-serif;">
    <div style="color:#9ca3af;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">Event Snapshot</div>
    <div style="color:#111827;font-size:13px;font-weight:700;line-height:1.45;margin-bottom:10px;">${escapeHtml(clipText(event.headline, 120))}</div>
    <div style="display:flex;flex-direction:column;gap:4px;font-size:12px;">
      <div><span style="color:#6b7280;">Domain: </span><span style="color:#374151;font-weight:500;">${escapeHtml(cleanText(event.internal_theme, 'Unknown'))}</span></div>
      <div><span style="color:#6b7280;">Geography: </span><span style="color:#374151;font-weight:500;">${escapeHtml(cleanText(event.geography, 'Unknown'))}</span></div>
      <div><span style="color:#6b7280;">Severity: </span><b style="color:${sColor}">${event.severity_score.toFixed(2)}</b><span style="color:#6b7280;"> · ${severityLabel(event.severity_score)}</span></div>
      ${source ? `<div><span style="color:#6b7280;">Source: </span><span style="color:#374151;font-weight:500;">${escapeHtml(source)}</span></div>` : ''}
    </div>
  </div>`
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
  const safeValue = clampSeverity(value)
  const circumference = 2 * Math.PI * 72
  const dashOffset = circumference * (1 - safeValue)
  return (
    <div className="grm-gauge-shell">
      <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Average severity">
        <defs>
          <linearGradient id="grmGaugeGradient" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#3ecf8e" />
            <stop offset="50%" stopColor="#f9b44d" />
            <stop offset="100%" stopColor="#ff5d5d" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r="72" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="14" />
        <circle cx="110" cy="110" r="72" fill="none" stroke="url(#grmGaugeGradient)"
          strokeWidth="14" strokeDasharray={circumference} strokeDashoffset={dashOffset}
          transform="rotate(-90 110 110)" strokeLinecap="round" />
        <text x="110" y="105" textAnchor="middle" fill="#111827" fontSize="34" fontWeight="700">
          {safeValue.toFixed(2)}
        </text>
        <text x="110" y="127" textAnchor="middle" fill="#6b7280" fontSize="12">
          Average Global Risk Severity
        </text>
      </svg>
      <div className={`grm-pill ${severityBadgeClass(safeValue)}`}>
        {severityLabel(safeValue)} Risk
      </div>
    </div>
  )
}

function FilterPill({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className={`grm-filter-pill ${active ? 'grm-filter-pill-active' : ''}`} onClick={onClick}>
      {label}
    </button>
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
      {event.event_id.startsWith('http') ? (
        <a className="grm-event-title" href={event.event_id} target="_blank" rel="noreferrer">{event.headline}</a>
      ) : (
        <div className="grm-event-title">{event.headline}</div>
      )}
      <div className="grm-event-grid">
        <div className="grm-meta-chip">
          <div className="grm-meta-label">Business Domain</div>
          <div className="grm-meta-value">{cleanText(event.internal_theme, 'Unknown')}</div>
        </div>
        <div className="grm-meta-chip">
          <div className="grm-meta-label">Geography</div>
          <div className="grm-meta-value">{cleanText(event.geography, 'Unknown')}</div>
        </div>
        {source && (
          <div className="grm-meta-chip">
            <div className="grm-meta-label">Source</div>
            <div className="grm-meta-value">{source}</div>
          </div>
        )}
        <div className="grm-meta-chip">
          <div className="grm-meta-label">Severity</div>
          <div className="grm-meta-value">{score.toFixed(2)}</div>
        </div>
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

/* ─── Main Component ─── */
export default function GlobalRiskRadar() {
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const globeShellRef = useRef<HTMLDivElement | null>(null)

  const allEvents = useMemo(() => parseEvents(rawEvents as unknown[]), [])
  const allThemes = useMemo(
    () => Array.from(new Set(allEvents.map((e) => e.internal_theme))).sort(),
    [allEvents]
  )

  const [selectedThemes, setSelectedThemes] = useState<string[]>([])
  const [cardsPerPage, setCardsPerPage] = useState(12)
  const [page, setPage] = useState(1)
  const [globeWidth, setGlobeWidth] = useState(1200)
  const [globeAltitude, setGlobeAltitude] = useState(1.6)

  const zoomGlobeIn = () => setGlobeAltitude((a) => Math.max(1.2, a - 0.18))
  const zoomGlobeOut = () => setGlobeAltitude((a) => Math.min(3.5, a + 0.18))

  const activeThemes = selectedThemes.length > 0 ? selectedThemes : allThemes

  const filteredEvents = useMemo(() => {
    if (selectedThemes.length === 0) return allEvents
    return allEvents.filter((e) => selectedThemes.includes(e.internal_theme))
  }, [allEvents, selectedThemes])

  const geoEvents = useMemo(
    () => filteredEvents.filter((e) => e.lat != null && e.lon != null),
    [filteredEvents]
  )
  const jitteredGeoEvents = useMemo(() => addGeoJitter(geoEvents), [geoEvents])

  const topRiskEvents = useMemo(
    () => filteredEvents.slice().sort((a, b) => b.severity_score - a.severity_score).slice(0, 10),
    [filteredEvents]
  )

  const highRisk = filteredEvents.filter((e) => e.severity_score >= 0.8).length
  const mediumRisk = filteredEvents.filter((e) => e.severity_score >= 0.5 && e.severity_score < 0.8).length
  const lowRisk = filteredEvents.filter((e) => e.severity_score < 0.5).length
  const avgSeverity = filteredEvents.reduce((t, e) => t + e.severity_score, 0) / (filteredEvents.length || 1) || 0

  const eventsByCountry = useMemo(() => {
    const counts: Record<string, number> = {}
    const severities: Record<string, number> = {}
    filteredEvents.forEach((e) => {
      const geog = cleanText(e.geography, 'Unknown')
      if (geog === 'Unknown') return
      counts[geog] = (counts[geog] || 0) + 1
      severities[geog] = Math.max(severities[geog] || 0, e.severity_score)
    })
    const mapped = Object.keys(counts).map((geog) => ({
      geography: geog, count: counts[geog], severity: severities[geog],
    }))
    return {
      byCount: [...mapped].sort((a, b) => b.count - a.count).slice(0, 10),
      bySeverity: [...mapped].sort((a, b) => b.severity - a.severity).slice(0, 10),
    }
  }, [filteredEvents])

  const totalCards = filteredEvents.length
  const totalPages = Math.max(1, Math.ceil(totalCards / cardsPerPage))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * cardsPerPage
  const cardSlice = filteredEvents.slice()
    .sort((a, b) => b.severity_score - a.severity_score)
    .slice(pageStart, pageStart + cardsPerPage)

  useEffect(() => { setPage(1) }, [selectedThemes, cardsPerPage])

  useEffect(() => {
    const el = globeShellRef.current
    if (!el) return
    const syncWidth = () => setGlobeWidth(Math.max(320, Math.floor(el.clientWidth)))
    syncWidth()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncWidth)
      return () => window.removeEventListener('resize', syncWidth)
    }
    const observer = new ResizeObserver(syncWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const globe = globeRef.current
    if (!globe) return
    try {
      globe.pointOfView({ lat: 20, lng: 15, altitude: globeAltitude }, 400)
      const controls = globe.controls?.()
      if (controls) {
        controls.autoRotate = false
        controls.autoRotateSpeed = 0.45
        controls.enablePan = false
        controls.minDistance = 140
        controls.maxDistance = 400
      }
    } catch { /* ignore */ }
  }, [jitteredGeoEvents.length, globeAltitude])

  return (
    <div className="grm-page">
      <style>{`
        .grm-page { color: #111827; display: grid; gap: 22px; padding-bottom: 28px; font-family: inherit; }
        .grm-hero { background: linear-gradient(180deg, #ffffff 0%, #f9fafb 100%); border: 1px solid #e5e7eb; border-radius: 18px; padding: 24px 26px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .grm-hero h1, .grm-panel h3, .grm-section-title { margin: 0; letter-spacing: 0.1px; color: #111827; }
        .grm-hero p, .grm-panel p, .grm-table-caption, .grm-cards-caption { margin: 0; color: #6b7280; }
        .grm-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 18px; }
        .grm-metric-card, .grm-panel, .grm-event-card, .grm-table-shell { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.04); }
        .grm-metric-card { padding: 16px 18px; display: grid; gap: 6px; }
        .grm-metric-label { color: #6b7280; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; }
        .grm-metric-value { font-size: 34px; font-weight: 700; line-height: 1; color: #111827; }
        .grm-filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
        .grm-filter-pill { border: 1px solid #d1d5db; background: #ffffff; color: #4b5563; border-radius: 999px; padding: 8px 14px; font: inherit; cursor: pointer; transition: border-color 0.18s, color 0.18s, background 0.18s; }
        .grm-filter-pill:hover, .grm-filter-pill-active { border-color: #3b82f6; color: #1d4ed8; background: #eff6ff; }
        .grm-map-controls { display: flex; gap: 8px; }
        .grm-map-control { width: 34px; height: 34px; border-radius: 999px; border: 1px solid #d1d5db; background: #ffffff; color: #374151; font-weight: 700; cursor: pointer; transition: background 0.18s; }
        .grm-map-control:hover { background: #f3f4f6; }
        .grm-grid-two { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr); gap: 18px; }
        .grm-stack { display: flex; flex-direction: column; gap: 24px; }
        .grm-panel { padding: 18px; }
        .grm-panel-header { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 16px; align-items: flex-start; }
        .grm-gauge-shell { min-height: 240px; display: grid; place-items: center; gap: 10px; }
        .grm-pill { border-radius: 999px; padding: 4px 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid transparent; }
        .grm-pill-high { color: #b91c1c; background: #fee2e2; border-color: #fecaca; }
        .grm-pill-medium { color: #b45309; background: #fef3c7; border-color: #fde68a; }
        .grm-pill-low { color: #047857; background: #d1fae5; border-color: #a7f3d0; }
        .grm-globe-shell { height: 500px; overflow: hidden; border-radius: 14px; border: 1px solid #e5e7eb; background: radial-gradient(circle at 50% 50%, #f9fafb, #f3f4f6); display: flex; align-items: center; justify-content: center; }
        .grm-globe-footer { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; color: #6b7280; font-size: 12px; }
        .grm-legend { display: inline-flex; align-items: center; gap: 8px; }
        .grm-legend-swatch { width: 10px; height: 10px; border-radius: 999px; }
        .grm-flat-map-shell { border-radius: 14px; border: 1px solid #e5e7eb; overflow: hidden; background: #f9fafb; }
        .grm-flat-map { display: block; width: 100%; height: auto; }
        .grm-table-shell { padding: 0; overflow: hidden; }
        .grm-table-scroll { overflow: auto; max-height: 420px; }
        .grm-table { width: 100%; border-collapse: collapse; }
        .grm-table th, .grm-table td { padding: 14px 16px; text-align: left; border-bottom: 1px solid #f3f4f6; vertical-align: top; }
        .grm-table th { position: sticky; top: 0; background: #f9fafb; color: #6b7280; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; z-index: 1; }
        .grm-table td { color: #374151; font-size: 13px; }
        .grm-table tbody tr:hover { background: #f9fafb; }
        .grm-table-title { color: #111827; font-weight: 600; }
        .grm-section-head { display: flex; justify-content: space-between; gap: 12px; align-items: end; }
        .grm-card-controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
        .grm-select, .grm-page-button { background: #ffffff; color: #111827; border: 1px solid #d1d5db; border-radius: 10px; padding: 8px 12px; font: inherit; }
        .grm-page-button { cursor: pointer; }
        .grm-page-button:disabled { opacity: 0.45; cursor: not-allowed; }
        .grm-card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
        .grm-event-card { padding: 16px; }
        .grm-event-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; }
        .grm-event-rank { color: #6b7280; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 700; }
        .grm-event-title { font-size: 16px; line-height: 1.45; font-weight: 700; color: #111827; text-decoration: none; }
        .grm-event-title:hover { color: #3b82f6; }
        .grm-event-grid { margin-top: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
        .grm-meta-chip { background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 10px; }
        .grm-meta-label { color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
        .grm-meta-value { margin-top: 2px; color: #111827; font-size: 13px; font-weight: 600; word-break: break-word; }
        .grm-severity-track { width: 100%; height: 7px; border-radius: 99px; background: #f3f4f6; border: 1px solid #e5e7eb; margin-top: 12px; overflow: hidden; }
        .grm-severity-fill { height: 100%; border-radius: 99px; }
        .grm-link-button { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 10px; border: 1px solid #bfdbfe; background: #eff6ff; color: #1d4ed8; font-weight: 600; font-size: 13px; text-decoration: none; transition: background 0.18s, transform 0.15s; }
        .grm-link-button:hover { background: #dbeafe; transform: translateY(-1px); }
        @media (max-width: 1100px) { .grm-grid-two { grid-template-columns: 1fr; } }
        @media (max-width: 720px) { .grm-hero { padding: 20px; } .grm-globe-shell { height: 380px; } .grm-section-head { align-items: flex-start; flex-direction: column; } }
      `}</style>

      {/* Hero + Filters + KPIs */}
      <section className="grm-hero">
        <div style={{ display: 'grid', gap: 8 }}>
          <h1>Global Risk Monitor</h1>
          <p>Real-time global event risk intelligence mapped across every geo-tagged event.</p>
          <p style={{ color: '#6b7280' }}>
            Monitoring <strong>{filteredEvents.length}</strong> critical risk events across{' '}
            <strong>{geoEvents.length}</strong> verified geographic coordinates. Active domains:{' '}
            {activeThemes.join(', ')}
          </p>
        </div>
        <div className="grm-filter-bar" aria-label="Business Domain filters">
          <FilterPill active={selectedThemes.length === 0} label="All domains" onClick={() => setSelectedThemes([])} />
          {allThemes.map((theme) => {
            const active = selectedThemes.length === 0 || selectedThemes.includes(theme)
            return (
              <FilterPill key={theme} active={active} label={theme}
                onClick={() => setSelectedThemes((cur) => {
                  if (cur.length === 0) return allThemes.filter((t) => t !== theme)
                  if (cur.includes(theme)) return cur.filter((t) => t !== theme)
                  return [...cur, theme]
                })}
              />
            )
          })}
        </div>
        <div className="grm-kpi-grid">
          <MetricCard label="High Risk Events" value={highRisk} accent="#ff5d5d" />
          <MetricCard label="Medium Risk Events" value={mediumRisk} accent="#f9b44d" />
          <MetricCard label="Low Risk Events" value={lowRisk} accent="#3ecf8e" />
        </div>
      </section>

      {/* Top 10 list — full width */}
      <section className="grm-panel">
        <div className="grm-panel-header">
          <div>
            <h3>Risk Intelligence Overview</h3>
            <p>Top 10 highest-risk events within the current business domain selection.</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {topRiskEvents.map((e, i) => (
            <div key={e.event_id} style={{
              display: 'grid', gridTemplateColumns: '28px 1fr auto auto',
              gap: 12, alignItems: 'center',
              padding: '11px 14px', borderRadius: 9,
              background: i % 2 === 0 ? '#f9fafb' : '#fff',
              borderLeft: `3px solid ${severityColor(e.severity_score)}`,
            }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', lineHeight: 1.4 }}>{e.headline}</div>
                <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                  {cleanText(e.internal_theme, 'Unknown')} · {cleanText(e.geography, 'Unknown')}
                </div>
              </div>
              <span className={`grm-pill ${severityBadgeClass(e.severity_score)}`}>
                {severityLabel(e.severity_score)}
              </span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color: severityColor(e.severity_score), minWidth: 36, textAlign: 'right' }}>
                {e.severity_score.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Events by country + Severity by country — side by side */}
      <section className="grm-grid-two">
        <div className="grm-panel">
          <div className="grm-panel-header">
            <div><h3>Most Events by Country</h3><p>Top 10 countries by number of events.</p></div>
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsByCountry.byCount} layout="vertical" margin={{ top: 8, right: 20, bottom: 4, left: 6 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="geography" width={140} tick={{ fill: '#374151', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,94,184,0.08)' }}
                  contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#111827' }} />
                <Bar dataKey="count" fill="#005EB8" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="grm-panel">
          <div className="grm-panel-header">
            <div><h3>Max Severity by Country</h3><p>Top 10 countries by maximum event severity.</p></div>
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsByCountry.bySeverity} layout="vertical" margin={{ top: 8, right: 20, bottom: 4, left: 6 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis type="number" domain={[0, 1]} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="geography" width={140} tick={{ fill: '#374151', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,94,184,0.08)' }}
                  formatter={(v) => typeof v === 'number' ? v.toFixed(2) : String(v ?? '')}
                  contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#111827' }} />
                <Bar dataKey="severity" radius={[0, 8, 8, 0]}>
                  {eventsByCountry.bySeverity.map((e, i) => <Cell key={i} fill={severityColor(e.severity)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Severity gauge — compact */}
      <section className="grm-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SeverityGauge value={avgSeverity} />
      </section>

      {/* 3D Globe */}
      <section className="grm-panel">
        <div className="grm-panel-header">
          <div><h3>Global Risk Globe</h3><p>Every geo-tagged event plotted on an interactive orthographic globe.</p></div>
          <div className="grm-map-controls">
            <button type="button" className="grm-map-control" onClick={zoomGlobeOut}>−</button>
            <button type="button" className="grm-map-control" onClick={zoomGlobeIn}>+</button>
          </div>
        </div>
        <div className="grm-globe-shell" ref={globeShellRef}>
          {jitteredGeoEvents.length > 0 ? (
            <GlobeErrorBoundary>
              <Globe
                ref={globeRef}
                width={globeWidth} height={500}
                backgroundColor="rgba(0,0,0,0)"
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-day.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                pointsData={jitteredGeoEvents}
                pointLat="plotLat" pointLng="plotLon"
                pointColor={(point) => severityColor((point as JitteredEvent).severity_score)}
                pointAltitude={(point) => 0.02 + (point as JitteredEvent).severity_score * 0.12}
                pointRadius={(point) => 0.18 + (point as JitteredEvent).severity_score * 0.22}
                pointLabel={(point) => (point as JitteredEvent).hoverLabel}
                atmosphereColor="#8ca3bd" atmosphereAltitude={0.16}
              />
            </GlobeErrorBoundary>
          ) : (
            <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#6b7280' }}>
              No geo-tagged events available for the current filter.
            </div>
          )}
        </div>
        <div className="grm-globe-footer">
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#ff5d5d' }} /><span>High Risk (&gt;= 0.8)</span></div>
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#f9b44d' }} /><span>Medium Risk (0.5 - 0.79)</span></div>
          <div className="grm-legend"><span className="grm-legend-swatch" style={{ background: '#3ecf8e' }} /><span>Low Risk (&lt; 0.5)</span></div>
        </div>
      </section>

      {/* Flat maps — side by side */}
      <section className="grm-grid-two">
        <div className="grm-panel">
          <div className="grm-panel-header">
            <div><h3>Severity Clusters</h3><p>Events colored by risk level.</p></div>
          </div>
          <div className="grm-flat-map-shell">
            <ComposableMap projection="geoMercator" className="grm-flat-map" height={340} projectionConfig={{ scale: 120 }}>
              <Geographies geography={WORLD_TOPO_JSON}>
                {({ geographies }) => geographies.map((geo) => (
                  <Geography key={geo.rsmKey} geography={geo} fill="#f3f4f6" stroke="#d1d5db" strokeWidth={0.5} />
                ))}
              </Geographies>
              {geoEvents.map((event) => (
                <Marker key={`sev-${event.event_id}`} coordinates={[event.lon!, event.lat!]}>
                  <title>{`Severity: ${severityLabel(event.severity_score)} - ${event.headline}`}</title>
                  <circle r={4} fill={severityColor(event.severity_score)} opacity={0.8} />
                </Marker>
              ))}
            </ComposableMap>
          </div>
        </div>
        <div className="grm-panel">
          <div className="grm-panel-header">
            <div><h3>Event Concentration</h3><p>Regions with high event density.</p></div>
          </div>
          <div className="grm-flat-map-shell">
            <ComposableMap projection="geoMercator" className="grm-flat-map" height={340} projectionConfig={{ scale: 120 }}>
              <Geographies geography={WORLD_TOPO_JSON}>
                {({ geographies }) => geographies.map((geo) => (
                  <Geography key={geo.rsmKey} geography={geo} fill="#f3f4f6" stroke="#d1d5db" strokeWidth={0.5} />
                ))}
              </Geographies>
              {geoEvents.map((event) => (
                <Marker key={`conc-${event.event_id}`} coordinates={[event.lon!, event.lat!]}>
                  <title>{`Concentration mapping: ${event.geography} - ${event.headline}`}</title>
                  <circle r={5} fill="#00A3E0" opacity={0.4} />
                </Marker>
              ))}
            </ComposableMap>
          </div>
        </div>
      </section>

      {/* Events table */}
      <section className="grm-table-shell">
        <div className="grm-panel-header" style={{ padding: '18px 18px 0' }}>
          <div>
            <h3>Latest Risk Events</h3>
            <p className="grm-table-caption">Ranked by severity, limited to the active business domain selection.</p>
          </div>
        </div>
        <div className="grm-table-scroll">
          <table className="grm-table">
            <thead>
              <tr><th>Headline</th><th>Business Domain</th><th>Geography</th><th>Severity</th></tr>
            </thead>
            <tbody>
              {filteredEvents.slice().sort((a, b) => b.severity_score - a.severity_score).map((event) => (
                <tr key={event.event_id}>
                  <td className="grm-table-title">{event.headline}</td>
                  <td>{event.internal_theme}</td>
                  <td>{cleanText(event.geography, 'Unknown')}</td>
                  <td><span className={`grm-pill ${severityBadgeClass(event.severity_score)}`}>{event.severity_score.toFixed(2)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Event cards with pagination */}
      <section style={{ display: 'grid', gap: 16 }}>
        <div className="grm-section-head">
          <div style={{ display: 'grid', gap: 6 }}>
            <h3 className="grm-section-title">Event Risk Cards</h3>
            <p className="grm-cards-caption">
              Showing events {pageStart + 1}-{Math.min(pageStart + cardsPerPage, totalCards)} of {totalCards}
            </p>
          </div>
          <div className="grm-card-controls">
            <label>
              <span style={{ color: '#94a3b8', marginRight: 8 }}>Cards per page</span>
              <select className="grm-select" value={cardsPerPage} onChange={(e) => setCardsPerPage(Number(e.target.value))}>
                {[8, 12, 16, 24].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <button type="button" className="grm-page-button" onClick={() => setPage((c) => Math.max(1, c - 1))} disabled={safePage <= 1}>Previous</button>
            <span style={{ color: '#6b7280' }}>Page {safePage} / {totalPages}</span>
            <button type="button" className="grm-page-button" onClick={() => setPage((c) => Math.min(totalPages, c + 1))} disabled={safePage >= totalPages}>Next</button>
          </div>
        </div>
        <div className="grm-card-grid">
          {cardSlice.map((event, index) => (
            <EventCard key={event.event_id} event={event} rank={pageStart + index + 1} />
          ))}
        </div>
      </section>
    </div>
  )
}

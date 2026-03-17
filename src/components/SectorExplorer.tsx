import { useState } from "react"
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, Legend,
} from "recharts"
import {
  Landmark, Cpu, FlaskConical, Car, Clapperboard, RadioTower,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
  sectors,
  type Sector, type SectorRisk, type DroppedRisk, type EmergingSignal,
} from "../data/sectorData"

/* ─── sector icon map ─── */
const sectorIcons: Record<string, LucideIcon> = {
  bfsi: Landmark,
  technology: Cpu,
  pharma: FlaskConical,
  automotive: Car,
  media: Clapperboard,
  telecom: RadioTower,
}

/* ─── helpers ─── */
const velIcon = (v: string) => v === "high" ? "▲" : v === "medium" ? "●" : "▽"

const trend = (curr: number, prev: number) => {
  const diff = curr - prev
  if (diff > 0.03) return { arrow: "↑", color: "#C53030", label: "Rising" }
  if (diff < -0.03) return { arrow: "↓", color: "#276749", label: "Declining" }
  return { arrow: "→", color: "#718096", label: "Stable" }
}

const cardBase: React.CSSProperties = {
  background: "#fff", border: "1px solid var(--border)",
  borderRadius: 13, padding: "16px 18px", position: "relative",
  boxShadow: "var(--shadow)",
}
const monoLabel: React.CSSProperties = {
  fontSize: 9, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase" as const,
  color: "var(--k-light)", fontFamily: "var(--mono)",
}
const driverBadge = (_code: string): React.CSSProperties => ({
  background: "#F1F5F9", color: "#475569",
  padding: "1px 6px", borderRadius: 4, fontSize: 9,
  fontFamily: "var(--mono)", fontWeight: 600,
})

/* ─── Sector Tile ─── */
function SectorTile({ sector, onClick }: { sector: Sector; onClick: () => void }) {
  const top3 = sector.risks.slice(0, 3)
  const avgCurr = sector.risks.reduce((s, r) => s + r.current_score, 0) / sector.risks.length
  const avgPrev = sector.risks.reduce((s, r) => s + r.previous_score, 0) / sector.risks.length
  const t = trend(avgCurr, avgPrev)
  const newCount = sector.risks.filter((r) => r.is_new).length

  return (
    <button onClick={onClick} style={{
      background: "#fff", border: `1px solid var(--border)`,
      borderRadius: 13, padding: "22px 20px", cursor: "pointer", textAlign: "left",
      transition: "all 0.25s", position: "relative", overflow: "hidden", width: "100%",
      boxShadow: "var(--shadow)",
    }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = sector.color; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)" }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "var(--shadow)" }}
    >
      <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: 2, background: `linear-gradient(90deg, transparent, ${sector.color}40, transparent)` }} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <span style={{
          background: sector.color, color: "#fff",
          width: 36, height: 36, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          {(() => { const Icon = sectorIcons[sector.id]; return Icon ? <Icon size={18} strokeWidth={2} /> : null })()}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{sector.name}</div>
          <div style={{ fontSize: 10, color: "var(--text-3)", fontFamily: "var(--mono)" }}>
            TOP 10 OF {sector.total_catalog_size} RISKS
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: 20, color: t.color }}>{t.arrow}</span>
          <div style={{ fontSize: 9, color: t.color, fontFamily: "var(--mono)" }}>{t.label}</div>
        </div>
      </div>

      {newCount > 0 && (
        <div style={{ marginBottom: 10, display: "inline-flex", alignItems: "center", gap: 4, background: "#F1F5F9", border: "1px solid #E2E8F0", borderRadius: 20, padding: "2px 8px", fontSize: 9, fontWeight: 600, color: "#64748B", fontFamily: "var(--mono)" }}>
          ⚡ {newCount} NEW RISK{newCount > 1 ? "S" : ""} IN TOP 10
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {top3.map((r) => (
          <div key={r.risk_id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
            <span style={driverBadge(r.driver_code)}>{r.driver_code}</span>
            <span style={{ color: "var(--text-2)", flex: 1 }}>{r.risk_name}</span>
            {r.is_new && <span style={{ fontSize: 8, color: "#94A3B8", fontWeight: 700, fontFamily: "var(--mono)" }}>NEW</span>}
            <span style={{ color: "#94A3B8", fontSize: 10 }}>{velIcon(r.velocity)}</span>
          </div>
        ))}
      </div>

      {sector.emerging_signals.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 10, color: "#94A3B8", fontFamily: "var(--mono)" }}>
          ⚠ {sector.emerging_signals.length} emerging signal{sector.emerging_signals.length > 1 ? "s" : ""} detected
        </div>
      )}
    </button>
  )
}

/* ─── Risk Card ─── */
function RiskCard({ risk }: { risk: SectorRisk }) {
  const t = trend(risk.current_score, risk.previous_score)
  const [expanded, setExpanded] = useState(false)

  return (
    <div style={cardBase}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span style={{
          background: "var(--k-light-blue)", color: "var(--k-blue)",
          width: 28, height: 28, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700, fontFamily: "var(--mono)",
        }}>
          {risk.rank}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{risk.risk_name}</span>
            {risk.is_new && (
              <span style={{ background: "#FFF5F5", color: "#C53030", padding: "1px 6px", borderRadius: 4, fontSize: 8, fontWeight: 700, fontFamily: "var(--mono)", border: "1px solid #FED7D7" }}>
                NEW
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 3 }}>
            <span style={driverBadge(risk.driver_code)}>{risk.driver_code}</span>
            <span style={{ background: "#F1F5F9", color: "#64748B", padding: "1px 6px", borderRadius: 4, fontSize: 9, fontFamily: "var(--mono)", fontWeight: 600 }}>
              {velIcon(risk.velocity)} {risk.velocity.toUpperCase()}
            </span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text)" }}>{risk.current_score.toFixed(2)}</div>
          <div style={{ fontSize: 10, color: t.color, fontFamily: "var(--mono)" }}>
            {t.arrow} {risk.previous_score.toFixed(2)}
          </div>
        </div>
      </div>

      <div style={{ background: "var(--bg)", borderRadius: 4, height: 3, marginBottom: 10 }}>
        <div style={{ height: 3, borderRadius: 4, width: `${risk.current_score * 100}%`, background: "var(--k-medium)", opacity: 0.55, transition: "width 0.5s ease" }} />
      </div>

      <button onClick={() => setExpanded(!expanded)} style={{ background: "none", border: "none", color: "var(--k-blue)", fontSize: 11, cursor: "pointer", padding: 0, fontFamily: "var(--font)" }}>
        {expanded ? "▾ Hide events" : "▸ Show supporting events"}
      </button>

      {expanded && (
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          {risk.supporting_events.map((ev, i) => (
            <div key={i} style={{ fontSize: 11, color: "var(--text-2)", paddingLeft: 12, borderLeft: "2px solid var(--border)" }}>
              {ev}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Dropped Risk Row ─── */
function DroppedRiskRow({ risk }: { risk: DroppedRisk }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "var(--bg)", borderRadius: 8, border: "1px solid var(--border)" }}>
      <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "var(--mono)", fontWeight: 600, minWidth: 50 }}>
        #{risk.previous_rank} → #{risk.current_catalog_rank}
      </span>
      <span style={driverBadge(risk.driver_code)}>{risk.driver_code}</span>
      <span style={{ fontSize: 12, color: "var(--text-2)", flex: 1 }}>{risk.risk_name}</span>
      <span style={{ fontSize: 10, color: "var(--text-3)", fontStyle: "italic" }}>{risk.reason}</span>
    </div>
  )
}

/* ─── Emerging Signal Row ─── */
function EmergingSignalRow({ signal }: { signal: EmergingSignal }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#FFFFF0", borderRadius: 8, border: "1px solid #FEFCBF" }}>
      <span style={{ fontSize: 14 }}>⚠</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: "var(--text-2)" }}>{signal.headline}</div>
        <div style={{ fontSize: 10, color: "var(--text-3)", fontFamily: "var(--mono)", marginTop: 2 }}>
          {signal.source} · {signal.date}
        </div>
      </div>
      <span style={{ fontSize: 9, color: "#B7791F", fontFamily: "var(--mono)", fontWeight: 600, background: "#FFFFF0", padding: "2px 8px", borderRadius: 4, border: "1px solid #FEFCBF" }}>
        UNMATCHED
      </span>
    </div>
  )
}

/* ─── Sector Detail View ─── */
function SectorDetail({ sector, onBack }: { sector: Sector; onBack: () => void }) {
  const [showPrevious, setShowPrevious] = useState(false)

  const radarData = sector.risks.map((r) => ({
    risk: r.risk_name.length > 18 ? r.risk_name.slice(0, 16) + "…" : r.risk_name,
    current: +(r.current_score * 100).toFixed(0),
    previous: +(r.previous_score * 100).toFixed(0),
    fullName: r.risk_name,
  }))

  const avgScore = sector.risks.reduce((s, r) => s + r.current_score, 0) / sector.risks.length
  const highVel = sector.risks.filter((r) => r.velocity === "high").length
  const rising = sector.risks.filter((r) => r.current_score - r.previous_score > 0.03).length
  const newEntries = sector.risks.filter((r) => r.is_new).length

  return (
    <div style={{ animation: "fadeUp 0.4s ease" }}>
      {/* Back + Header */}
      <button onClick={onBack} className="k-btn k-btn-outline" style={{ padding: "6px 14px", fontSize: 12, marginBottom: 20 }}>
        ← All Sectors
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
        <span style={{
          background: sector.color, color: "#fff",
          width: 42, height: 42, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          {(() => { const Icon = sectorIcons[sector.id]; return Icon ? <Icon size={22} strokeWidth={2} /> : null })()}
        </span>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "var(--text)" }}>
            {sector.name} Risk Radar
          </h2>
          <div style={{ ...monoLabel, color: "var(--text-3)", marginTop: 2 }}>
            TOP 10 OF {sector.total_catalog_size} RISKS · RANKED BY LIVE NEWS VELOCITY
          </div>
        </div>
      </div>

      {/* Narrative */}
      <div style={{ ...cardBase, marginBottom: 24, borderLeft: `3px solid ${sector.color}` }}>
        <div style={{ ...monoLabel, marginBottom: 6 }}>WEEKLY SECTOR INTELLIGENCE</div>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text-2)", margin: 0 }}>
          {sector.narrative}
        </p>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "AVG RISK SCORE", value: avgScore.toFixed(2), color: "var(--k-blue)" },
          { label: "HIGH VELOCITY", value: highVel, color: "#C53030" },
          { label: "RISKS RISING", value: rising, color: "#C05621" },
          { label: "NEW IN TOP 10", value: newEntries, color: "#005EB8" },
          { label: "CATALOG SIZE", value: sector.total_catalog_size, color: "#00338D" },
        ].map((kpi) => (
          <div key={kpi.label} style={{ borderTop: `3px solid ${kpi.color}`, padding: 16, background: "#fff", borderRadius: 10, boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 9, color: "var(--text-3)", fontFamily: "var(--mono)", letterSpacing: ".1em" }}>{kpi.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Radar Chart */}
      <div style={{ ...cardBase, marginBottom: 24, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={monoLabel}>RISK RADAR — DYNAMIC TOP 10</div>
          <button onClick={() => setShowPrevious(!showPrevious)} className="k-btn k-btn-outline" style={{
            padding: "5px 12px", fontSize: 11,
            background: showPrevious ? "var(--k-light-blue)" : "#fff",
          }}>
            {showPrevious ? "◉ Today vs Last Quarter" : "○ Show Last Quarter"}
          </button>
        </div>

        <ResponsiveContainer width="100%" height={420}>
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis dataKey="risk" tick={{ fill: "var(--text-3)", fontSize: 10 }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "var(--text-3)", fontSize: 9 }} axisLine={false} />
            {showPrevious && (
              <Radar name="Last Quarter" dataKey="previous" stroke="#CBD5E0" fill="rgba(203,213,224,0.15)" strokeWidth={1.5} strokeDasharray="4 4" />
            )}
            <Radar name="Current" dataKey="current" stroke={sector.color} fill={`${sector.color}25`} strokeWidth={2} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 9, fontSize: 12, boxShadow: "var(--shadow-md)" }} formatter={(value, name) => [`${value}%`, name]} />
            {showPrevious && <Legend wrapperStyle={{ fontSize: 11, color: "var(--text-3)" }} />}
          </RadarChart>
        </ResponsiveContainer>

        {showPrevious && (
          <div style={{ marginTop: 12, padding: "10px 14px", background: "var(--k-light-blue)", borderRadius: 8, fontSize: 11, color: "var(--text-2)" }}>
            ℹ The radar shape may differ from last quarter — risks enter and exit the Top 10 based on live news velocity.
            {newEntries > 0 && ` ${newEntries} risk${newEntries > 1 ? "s" : ""} entered the Top 10 this quarter.`}
            {sector.dropped.length > 0 && ` ${sector.dropped.length} risk${sector.dropped.length > 1 ? "s" : ""} dropped out.`}
          </div>
        )}
      </div>

      {/* Risk Cards */}
      <div style={{ ...monoLabel, marginBottom: 12 }}>ALL TOP 10 RISKS — RANKED BY COMPOSITE SCORE</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 24 }}>
        {sector.risks.map((r) => <RiskCard key={r.risk_id} risk={r} />)}
      </div>

      {/* Recently Dropped */}
      {sector.dropped.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ ...monoLabel, marginBottom: 10, color: "var(--text-3)" }}>
            RECENTLY DROPPED FROM TOP 10
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sector.dropped.map((d) => <DroppedRiskRow key={d.risk_id} risk={d} />)}
          </div>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 8, fontFamily: "var(--mono)" }}>
            These risks remain in the {sector.total_catalog_size}-risk catalog and will re-enter the Top 10 if velocity increases.
          </div>
        </div>
      )}

      {/* Emerging Signals */}
      {sector.emerging_signals.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ ...monoLabel, marginBottom: 4, color: "#B7791F" }}>
            ⚠ EMERGING SIGNALS — UNMATCHED ARTICLES
          </div>
          <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 10 }}>
            These high-confidence articles from Tier-1 sources could not be matched to any existing risk in the {sector.name} catalog.
            They may indicate a new risk category that KPMG analysts should review.
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sector.emerging_signals.map((s) => <EmergingSignalRow key={s.id} signal={s} />)}
          </div>
        </div>
      )}

      {/* CTA */}
      <div style={{
        background: "linear-gradient(135deg, var(--k-light-blue), var(--k-light-blue-2))",
        border: "1px solid var(--border)", borderRadius: 13, padding: "28px 24px", textAlign: "center",
      }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>
          See how your enterprise compares
        </div>
        <div style={{ fontSize: 12, color: "var(--text-2)", marginBottom: 16 }}>
          Start your risk assessment to get a personalized register with a dynamic Watch List that surfaces risks you're not tracking
        </div>
        <button className="k-btn k-btn-primary" style={{ padding: "10px 28px", fontSize: 13 }}>
          Start Risk Assessment →
        </button>
      </div>
    </div>
  )
}

/* ─── Main Component ─── */
export default function SectorExplorer() {
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null)

  if (selectedSector) {
    return <SectorDetail sector={selectedSector} onBack={() => setSelectedSector(null)} />
  }

  return (
    <div style={{ animation: "fadeUp 0.4s ease" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 4px", color: "var(--text)" }}>
        Sector Risk Radar
      </h2>
      <p style={{ fontSize: 13, color: "var(--text-2)", margin: "0 0 6px" }}>
        Dynamic Top 10 risks per sector, ranked by live news velocity from a catalog of {sectors.reduce((s, sec) => s + sec.total_catalog_size, 0)}+ risks
      </p>
      <p style={{ fontSize: 11, color: "var(--text-3)", margin: "0 0 24px", fontFamily: "var(--mono)" }}>
        Risks enter and exit the Top 10 as the world changes. New entrants are marked with ⚡
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {sectors.map((s) => (
          <SectorTile key={s.id} sector={s} onClick={() => setSelectedSector(s)} />
        ))}
      </div>

      <div style={{ marginTop: 28, textAlign: "center", fontSize: 11, color: "var(--text-3)", fontFamily: "var(--mono)" }}>
        Radar refreshed daily at 06:00 UTC · Velocity updated every 4 hours · {sectors.reduce((s, sec) => s + sec.total_catalog_size, 0)} risks scored across {sectors.length} sectors
      </div>
    </div>
  )
}

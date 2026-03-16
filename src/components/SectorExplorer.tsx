import { useState, useMemo } from "react"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts"

import { riskEvents } from "../data/riskData"

/* LOCAL TYPE (fixes Vite export error) */
type RiskEvent = {
    event_index: number
    event_id: string
    headline: string
    structural_domain: string
    internal_theme: string
    severity_score: number
    lat: number
    lon: number
}

/* ───────────────── helpers ───────────────── */

const sevColor = (s: number) =>
    s >= 0.8 ? "#E53E3E" : s >= 0.6 ? "#DD6B20" : s >= 0.4 ? "#D69E2E" : "#38A169"

const sevLabel = (s: number) =>
    s >= 0.8 ? "CRITICAL" : s >= 0.6 ? "HIGH" : s >= 0.4 ? "MEDIUM" : "LOW"

const sevCls = (s: number) =>
    s >= 0.8 ? "kb-c" : s >= 0.6 ? "kb-h" : s >= 0.4 ? "kb-m" : "kb-l"

const ALL_THEMES = ["All", ...new Set(riskEvents.map((e) => e.internal_theme))]
const ALL_DOMAINS = [
    "All",
    ...new Set(riskEvents.map((e) => e.structural_domain)),
]

/* ───────────────── Gauge ───────────────── */

function Gauge({ value }: { value: number }) {
    return (
        <div style={{ textAlign: "center" }}>
            <div
                style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: sevColor(value),
                }}
            >
                {value.toFixed(2)}
            </div>

            <div
                style={{
                    marginTop: 6,
                    padding: "4px 14px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    display: "inline-block",
                    background: `${sevColor(value)}20`,
                    color: sevColor(value),
                }}
            >
                {sevLabel(value)}
            </div>

            <div
                style={{
                    marginTop: 6,
                    fontSize: 10,
                    color: "#94a3b8",
                }}
            >
                AVG SEVERITY
            </div>
        </div>
    )
}

/* ───────────────── Geo Map ───────────────── */

function GeoMap({ events }: { events: RiskEvent[] }) {
    const project = (lat: number, lon: number) => ({
        x: ((lon + 180) / 360) * 560,
        y: ((90 - lat) / 180) * 280,
    })

    return (
        <svg viewBox="0 0 560 280" style={{ width: "100%" }}>
            <rect width={560} height={280} fill="#07101E" />

            {events.map((ev) => {
                const { x, y } = project(ev.lat, ev.lon)

                return (
                    <circle
                        key={ev.event_index}
                        cx={x}
                        cy={y}
                        r={3 + ev.severity_score * 4}
                        fill={sevColor(ev.severity_score)}
                        opacity={0.8}
                    />
                )
            })}
        </svg>
    )
}

/* ───────────────── KPI Card ───────────────── */

function KPICard({
    label,
    value,
    sub,
    color,
}: {
    label: string
    value: number | string
    sub: string
    color: string
}) {
    return (
        <div
            style={{
                borderTop: `3px solid ${color}`,
                padding: 16,
                background: "#0B1626",
                borderRadius: 10,
            }}
        >
            <div style={{ fontSize: 10, color: "#94a3b8" }}>{label}</div>

            <div
                style={{
                    fontSize: 36,
                    fontWeight: 700,
                    color,
                }}
            >
                {value}
            </div>

            <div style={{ fontSize: 11, color: "#64748b" }}>{sub}</div>
        </div>
    )
}

/* ───────────────── MAIN ───────────────── */

export default function SectorExplorer() {
    const [theme, setTheme] = useState("All")
    const [domain, setDomain] = useState("All")
    const [sevMin, setSevMin] = useState(0)

    const filtered = useMemo(
        () =>
            riskEvents.filter(
                (e) =>
                    (theme === "All" || e.internal_theme === theme) &&
                    (domain === "All" || e.structural_domain === domain) &&
                    e.severity_score >= sevMin
            ),
        [theme, domain, sevMin]
    )

    const total = filtered.length

    const critical = filtered.filter((e) => e.severity_score >= 0.8).length
    const high = filtered.filter(
        (e) => e.severity_score >= 0.6 && e.severity_score < 0.8
    ).length
    const medium = filtered.filter(
        (e) => e.severity_score >= 0.4 && e.severity_score < 0.6
    ).length

    const avgSev =
        total > 0
            ? filtered.reduce((s, e) => s + e.severity_score, 0) / total
            : 0

    const top10 = [...filtered]
        .sort((a, b) => b.severity_score - a.severity_score)
        .slice(0, 10)

    const domainData = ALL_DOMAINS.slice(1)
        .map((d) => ({
            name: d,
            count: filtered.filter((e) => e.structural_domain === d).length,
        }))
        .filter((d) => d.count > 0)

    return (
        <div style={{ padding: 30 }}>
            <h2 style={{ marginBottom: 10 }}>Sector Risk Explorer</h2>

            <p style={{ marginBottom: 20 }}>
                {total} events · filter by theme, domain, severity
            </p>

            {/* KPI ROW */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4,1fr)",
                    gap: 12,
                    marginBottom: 20,
                }}
            >
                <KPICard
                    label="Critical Risks"
                    value={critical}
                    sub="Severity ≥ 0.8"
                    color="#E53E3E"
                />

                <KPICard
                    label="High Risks"
                    value={high}
                    sub="0.6 – 0.8"
                    color="#DD6B20"
                />

                <KPICard
                    label="Medium Risks"
                    value={medium}
                    sub="0.4 – 0.6"
                    color="#D69E2E"
                />

                <KPICard
                    label="Total Tracked"
                    value={total}
                    sub="Filtered events"
                    color="#3182CE"
                />
            </div>

            {/* GAUGE */}

            <div style={{ marginBottom: 30 }}>
                <Gauge value={avgSev} />
            </div>

            {/* DOMAIN BAR */}

            <ResponsiveContainer width="100%" height={220}>
                <BarChart data={domainData}>
                    <XAxis dataKey="name" hide />
                    <YAxis />
                    <Tooltip />

                    <Bar dataKey="count">
                        {domainData.map((_, i) => (
                            <Cell key={i} fill={`hsl(${210 - i * 12},60%,55%)`} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>

            {/* MAP */}

            <div style={{ marginTop: 30 }}>
                <GeoMap events={filtered} />
            </div>

            {/* TOP EVENTS */}

            <div style={{ marginTop: 30 }}>
                <h3>Top Risk Events</h3>

                {top10.map((ev) => (
                    <div
                        key={ev.event_index}
                        style={{
                            padding: 10,
                            borderBottom: "1px solid #1e293b",
                        }}
                    >
                        <b>{ev.headline}</b>

                        <div style={{ fontSize: 12, color: "#64748b" }}>
                            {ev.structural_domain}
                        </div>

                        <div style={{ color: sevColor(ev.severity_score) }}>
                            Severity {ev.severity_score.toFixed(2)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
import { useState, useMemo } from 'react'
import { mockData } from '../data/mockData'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { riskEvents } from "../data/riskData"
import RiskWorldMap from "./RiskWorldMap"

const { globalStats, riskByPillar, topRiskEvents } = mockData

function severityColor(s: number) {
    if (s >= 0.8) return "#ff3b3b"
    if (s >= 0.6) return "#ff8c00"
    return "#ffd000"
}

export default function GlobalRiskMap() {

    const [sector, setSector] = useState("All")

    const sectors = ["All", ...new Set(riskEvents.map(e => e.structural_domain))]

    const filteredEvents = useMemo(() => {
        if (sector === "All") return riskEvents
        return riskEvents.filter(e => e.structural_domain === sector)
    }, [sector])

    return (

        <div>

            {/* HEADER */}

            <div style={{ marginBottom: 24 }}>

                <div style={{
                    fontSize: 10,
                    letterSpacing: 3,
                    color: 'var(--primary)',
                    textTransform: 'uppercase',
                    fontFamily: 'var(--font-display)',
                    marginBottom: 6
                }}>
                    Live Intelligence Feed
                </div>

                <h1 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 32,
                    fontWeight: 700,
                    marginBottom: 4
                }}>
                    Global Risk Monitor
                </h1>

                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    Real-time global event risk intelligence
                </p>

            </div>



            {/* STATS */}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4,1fr)',
                gap: 16,
                marginBottom: 24
            }}>

                {[
                    {
                        label: 'Total Events',
                        val: globalStats.totalEvents,
                        sub: 'Active in filter scope',
                        color: 'var(--text)'
                    },
                    {
                        label: 'High Risk Events',
                        val: globalStats.highRisk,
                        sub: '40.4% of filtered portfolio',
                        color: '#ff3b3b'
                    },
                    {
                        label: 'Medium Risk Events',
                        val: globalStats.mediumRisk,
                        sub: 'Watchlist exposures',
                        color: '#ff8c00'
                    },
                    {
                        label: 'Low Risk Events',
                        val: globalStats.lowRisk,
                        sub: 'Background baseline activity',
                        color: '#00cc66'
                    }
                ].map((s, i) => (

                    <div key={i} className="card">

                        <div style={{
                            fontSize: 11,
                            color: 'var(--text-muted)',
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                            marginBottom: 8
                        }}>
                            {s.label}
                        </div>

                        <div style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 40,
                            fontWeight: 700,
                            color: s.color,
                            lineHeight: 1
                        }}>
                            {s.val}
                        </div>

                        <div style={{
                            fontSize: 11,
                            color: 'var(--text-muted)',
                            marginTop: 6
                        }}>
                            {s.sub}
                        </div>

                    </div>

                ))}

            </div>



            {/* MAP + PILLAR */}

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr',
                gap: 20,
                marginBottom: 20
            }}>



                {/* MAP */}

                <div className="card">

                    <div style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        letterSpacing: 1,
                        textTransform: 'uppercase',
                        marginBottom: 16
                    }}>
                        Geographic Risk Distribution
                    </div>



                    {/* FILTER */}

                    <div style={{ marginBottom: 12 }}>

                        <select
                            value={sector}
                            onChange={e => setSector(e.target.value)}
                            style={{
                                background: "#07101E",
                                color: "#fff",
                                padding: "7px 10px",
                                border: "1px solid #1c355a",
                                borderRadius: 6
                            }}
                        >

                            {sectors.map(s => (
                                <option key={s}>{s}</option>
                            ))}

                        </select>

                    </div>



                    {/* MAP */}

                    <RiskWorldMap events={filteredEvents} />



                    <div style={{
                        display: 'flex',
                        gap: 16,
                        marginTop: 12
                    }}>

                        {[
                            ['#ff3b3b', 'High (≥0.8)'],
                            ['#ff8c00', 'Medium (0.6–0.8)'],
                            ['#ffd000', 'Low (<0.6)']
                        ].map(([c, l]) => (

                            <div key={l} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 11,
                                color: 'var(--text-muted)'
                            }}>

                                <div style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: c as string
                                }} />

                                {l}

                            </div>

                        ))}

                    </div>

                </div>



                {/* PILLAR CHART */}

                <div className="card">

                    <div style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        letterSpacing: 1,
                        textTransform: 'uppercase',
                        marginBottom: 16
                    }}>
                        Risk Signal Volume by Pillar
                    </div>

                    <ResponsiveContainer width="100%" height={260}>

                        <BarChart data={riskByPillar} layout="vertical" margin={{ left: 0, right: 20 }}>

                            <XAxis
                                type="number"
                                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                type="category"
                                dataKey="pillar"
                                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                width={90}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    background: '#0a1628',
                                    border: '1px solid var(--border)',
                                    borderRadius: 8,
                                    fontSize: 12
                                }}
                            />

                            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                                {riskByPillar.map((e, i) => (
                                    <Cell key={i} fill={e.color} />
                                ))}
                            </Bar>

                        </BarChart>

                    </ResponsiveContainer>

                </div>

            </div>



            {/* LATEST EVENTS */}

            <div className="card">

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16
                }}>

                    <div>

                        <div style={{
                            fontSize: 11,
                            color: 'var(--text-muted)',
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                            marginBottom: 4
                        }}>
                            Latest Risk Events
                        </div>

                        <div style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 18,
                            fontWeight: 600
                        }}>
                            Dynamic risk feed
                        </div>

                    </div>

                    <span className="stat-badge badge-red">
                        {globalStats.highRisk} HIGH
                    </span>

                </div>



                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1
                }}>

                    {topRiskEvents.slice(0, 6).map((ev, i) => (

                        <div key={ev.id}

                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr auto auto auto',
                                gap: 16,
                                alignItems: 'center',
                                padding: '12px 16px',
                                borderRadius: 8,
                                background: i % 2 === 0
                                    ? 'rgba(255,255,255,0.02)'
                                    : 'transparent',
                                borderLeft: '2px solid ' + (
                                    ev.risk === 'High'
                                        ? '#ff3b3b'
                                        : ev.risk === 'Medium'
                                            ? '#ff8c00'
                                            : '#00cc66'
                                )
                            }}>

                            <div style={{ minWidth: 0 }}>

                                <div style={{
                                    fontSize: 13,
                                    fontWeight: 500,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {ev.title}
                                </div>

                                <div style={{
                                    fontSize: 11,
                                    color: 'var(--text-muted)',
                                    marginTop: 2
                                }}>
                                    {ev.theme} · {ev.location}
                                </div>

                            </div>

                            <div style={{
                                fontSize: 11,
                                color: 'var(--text-muted)'
                            }}>
                                {ev.domain}
                            </div>

                            <span className={`stat-badge badge-${ev.risk === 'High'
                                ? 'red'
                                : ev.risk === 'Medium'
                                    ? 'orange'
                                    : 'green'}`}>
                                {ev.risk}
                            </span>

                            <div style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 16,
                                fontWeight: 700,
                                color: severityColor(ev.severity)
                            }}>
                                {ev.severity}
                            </div>

                        </div>

                    ))}

                </div>

            </div>



        </div>

    )
}
import { mockData } from '../data/mockData'

const { globalStats, topRiskEvents, clientRisk } = mockData

export default function OverviewReport() {
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    return (
        <div>
            <div style={{ marginBottom: 28 }}>
                <div style={{ fontSize: 10, letterSpacing: 3, color: 'var(--primary)', textTransform: 'uppercase', fontFamily: 'var(--font-display)', marginBottom: 6 }}>Executive Briefing</div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700 }}>Overview Risk Report</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Generated: {date} · K-LYNX Risk Intelligence Platform</p>
            </div>

            {/* Executive summary */}
            <div className="card" style={{ marginBottom: 20, borderColor: 'rgba(0,180,255,0.3)' }}>
                <div style={{ fontSize: 11, color: 'var(--primary)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12, fontFamily: 'var(--font-display)' }}>Executive Summary</div>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: 14 }}>
                    As of {date}, K-LYNX has detected <strong style={{ color: 'var(--text)' }}>{globalStats.totalEvents} active risk events</strong> across your monitored portfolio. Of these, <strong style={{ color: '#ff4444' }}>{globalStats.highRisk} are classified High Risk</strong>, with the dominant threat concentration in Geopolitical and Technology pillars.
                </p>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>
                    The current average global severity score is <strong style={{ color: '#ff8800' }}>{globalStats.avgSeverity}</strong> (scale 0–1), indicating an elevated threat environment. Middle East escalation (Iran-Israel corridor) and US regulatory posture constitute the primary near-term enterprise risk vectors.
                </p>
            </div>

            {/* Risk level summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
                {[
                    { color: '#ff4444', label: 'Critical / High', count: globalStats.highRisk, desc: 'Require immediate attention and executive escalation' },
                    { color: '#ff8800', label: 'Medium', count: globalStats.mediumRisk, desc: 'Ongoing monitoring with quarterly review cycle' },
                    { color: '#00cc66', label: 'Low / Background', count: globalStats.lowRisk, desc: 'Baseline tracking, no immediate action required' },
                ].map((r, i) => (
                    <div key={i} className="card" style={{ borderColor: r.color + '44', textAlign: 'center' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, fontWeight: 700, color: r.color, lineHeight: 1 }}>{r.count}</div>
                        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8, marginBottom: 6 }}>{r.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.desc}</div>
                    </div>
                ))}
            </div>

            {/* Key findings */}
            <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>Key Risk Findings</div>
                {[
                    { n: '01', title: 'Middle East Escalation', body: 'Iran-Israel conflict has intensified, with direct strike events detected. This creates active disruption risk across energy, shipping, and aerospace corridors relevant to your supply chain.' },
                    { n: '02', title: 'US Regulatory Environment', body: 'Continued semiconductor export restrictions and data localisation requirements are creating compliance complexity for cross-border operations in your portfolio.' },
                    { n: '03', title: 'AI & Technology Disruption', body: 'Rapid developments in autonomous systems and edge AI (34 signals this month) signal a strategic inflection point for competitive positioning.' },
                    { n: '04', title: 'Saudi Arabia Policy Shift', body: 'Legislative and institutional restructuring in Saudi Arabia presents both compliance obligations and market access opportunities for GCC-facing operations.' },
                ].map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--primary)', opacity: 0.4, flexShrink: 0, width: 40 }}>{f.n}</div>
                        <div>
                            <div style={{ fontWeight: 600, marginBottom: 6 }}>{f.title}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7 }}>{f.body}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Top events table */}
            <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>Priority Risk Events (Top 8)</div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                {['#', 'Event', 'Theme', 'Location', 'Risk', 'Score'].map(h => (
                                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--text-muted)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {topRiskEvents.map((ev, i) => (
                                <tr key={ev.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{String(i + 1).padStart(2, '0')}</td>
                                    <td style={{ padding: '10px 12px', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</td>
                                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{ev.theme}</td>
                                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{ev.location}</td>
                                    <td style={{ padding: '10px 12px' }}>
                                        <span className={`stat-badge ${ev.risk === 'High' ? 'badge-red' : 'badge-orange'}`}>{ev.risk}</span>
                                    </td>
                                    <td style={{ padding: '10px 12px', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#ff8800' }}>{ev.severity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer */}
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 11, padding: '20px 0' }}>
                K-LYNX Risk Intelligence Platform · KPMG · {date} · Confidential
            </div>
        </div>
    )
}
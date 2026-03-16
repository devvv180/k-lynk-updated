import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom'
import GlobalRiskMap from '../components/GlobalRiskMap'
import SectorExplorer from '../components/SectorExplorer'
import ClientRiskAnalysis from '../components/ClientRiskAnalysis'
import OverviewReport from '../components/OverviewReport'


const NAV = [
    { to: 'overview', label: 'Global Risk Monitor', icon: '◉' },
    { to: 'sector', label: 'Sector Risk Explorer', icon: '◈' },
    { to: 'client', label: 'Client Risk Analysis', icon: '◎' },
    { to: 'report', label: 'Overview Report', icon: '▤' },
]

export default function Dashboard() {
    const nav = useNavigate()
    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#07101E;color:#E2EBF6;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;}
        ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-thumb{background:rgba(0,94,184,0.35);border-radius:3px;}

        /* shared card */
        .kc{background:rgba(11,22,38,0.65);border:1px solid rgba(0,94,184,0.15);border-radius:13px;padding:18px 20px;position:relative;backdrop-filter:blur(8px);transition:border-color .25s;}
        .kc:hover{border-color:rgba(0,163,224,0.28);}
        .kc::after{content:'';position:absolute;top:0;left:20%;right:20%;height:1px;background:linear-gradient(90deg,transparent,rgba(0,163,224,0.18),transparent);}

        /* label */
        .kl{font-size:9px;font-weight:500;letter-spacing:.13em;text-transform:uppercase;color:#00A3E0;font-family:'JetBrains Mono',monospace;margin-bottom:4px;}

        /* badge */
        .kb{display:inline-flex;align-items:center;padding:2px 8px;border-radius:20px;font-size:9px;font-weight:600;letter-spacing:.05em;font-family:'JetBrains Mono',monospace;}
        .kb-c{background:rgba(229,62,62,.1);color:#E53E3E;border:1px solid rgba(229,62,62,.22);}
        .kb-h{background:rgba(221,107,32,.1);color:#DD6B20;border:1px solid rgba(221,107,32,.22);}
        .kb-m{background:rgba(214,158,46,.1);color:#D69E2E;border:1px solid rgba(214,158,46,.22);}
        .kb-l{background:rgba(56,161,105,.1);color:#38A169;border:1px solid rgba(56,161,105,.22);}

        /* buttons */
        .kbtn{display:inline-flex;align-items:center;gap:7px;border-radius:8px;font-family:'Sora',sans-serif;cursor:pointer;border:none;font-weight:500;transition:all .2s ease;letter-spacing:.01em;}
        .kbtn-p{background:#005EB8;color:#fff;box-shadow:0 3px 12px rgba(0,94,184,.25);}
        .kbtn-p:hover{background:#00A3E0;transform:translateY(-1px);}
        .kbtn-g{background:transparent;color:#00A3E0;border:1px solid rgba(0,163,224,.28);}
        .kbtn-g:hover{background:rgba(0,163,224,.07);transform:translateY(-1px);}

        /* recharts overrides */
        .recharts-tooltip-wrapper .recharts-default-tooltip{background:#0B1626!important;border:1px solid rgba(0,94,184,.25)!important;border-radius:9px!important;font-family:'Sora',sans-serif!important;font-size:12px!important;}
        .recharts-cartesian-axis-tick-value{fill:rgba(140,170,200,.5)!important;font-size:10px!important;}

        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:.5;}50%{opacity:1;}}
      `}</style>

            <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
                {/* Sidebar */}
                <aside style={{
                    width: 216, flexShrink: 0,
                    background: 'rgba(7,16,30,0.97)',
                    borderRight: '1px solid rgba(0,94,184,0.13)',
                    display: 'flex', flexDirection: 'column',
                    padding: '20px 0', overflowY: 'auto',
                }}>
                    {/* Logo */}
                    <div style={{ padding: '0 18px 20px', borderBottom: '1px solid rgba(0,94,184,0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
                            <div style={{ background: '#005EB8', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontWeight: 500, fontSize: 9, padding: '2px 7px', borderRadius: 3, letterSpacing: 2 }}>KPMG</div>
                        </div>
                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 3, color: '#E2EBF6' }}>K-LYNX</div>
                        <div style={{ fontSize: 7, color: 'rgba(140,170,200,0.3)', letterSpacing: 3, fontFamily: "'JetBrains Mono',monospace", marginTop: 1 }}>RISK INTELLIGENCE</div>
                    </div>

                    {/* Nav */}
                    <nav style={{ flex: 1, padding: '16px 10px' }}>
                        <div style={{ fontSize: 8, color: 'rgba(140,170,200,0.3)', letterSpacing: '.12em', textTransform: 'uppercase', fontFamily: "'JetBrains Mono',monospace", padding: '0 8px 10px' }}>Navigation</div>
                        {NAV.map(item => (
                            <NavLink key={item.to} to={`/dashboard/${item.to}`}
                                style={({ isActive }) => ({
                                    display: 'flex', alignItems: 'center', gap: 9,
                                    padding: '9px 10px', borderRadius: 8, marginBottom: 2,
                                    color: isActive ? '#00A3E0' : 'rgba(180,204,230,0.5)',
                                    background: isActive ? 'rgba(0,94,184,0.12)' : 'transparent',
                                    borderLeft: `2px solid ${isActive ? '#005EB8' : 'transparent'}`,
                                    fontSize: 12, fontWeight: isActive ? 600 : 400,
                                    textDecoration: 'none', transition: 'all .18s',
                                    letterSpacing: '.01em',
                                })}>
                                <span style={{ fontSize: 13, opacity: 0.8 }}>{item.icon}</span>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Footer */}
                    <div style={{ padding: '14px 18px', borderTop: '1px solid rgba(0,94,184,0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38A169', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                            <span style={{ fontSize: 10, color: 'rgba(140,170,200,0.4)', fontFamily: "'JetBrains Mono',monospace" }}>Live · 70 events</span>
                        </div>
                        <button onClick={() => nav('/')} style={{ background: 'none', border: '1px solid rgba(0,94,184,0.2)', color: 'rgba(180,204,230,0.4)', borderRadius: 7, padding: '7px 12px', fontSize: 11, cursor: 'pointer', width: '100%', fontFamily: "'Sora',sans-serif", transition: 'all .2s' }}>← Sign Out</button>
                    </div>
                </aside>

                {/* Main content */}
                <main style={{ flex: 1, overflow: 'auto', padding: '24px 28px', background: '#07101E' }}>
                    <Routes>
                        <Route path="/" element={<Navigate to="overview" />} />
                        <Route path="overview" element={<GlobalRiskMap />} />
                        <Route path="sector" element={<SectorExplorer />} />
                        <Route path="client" element={<ClientRiskAnalysis />} />
                        <Route path="report" element={<OverviewReport />} />
                    </Routes>
                </main>
            </div>
        </>
    )
}

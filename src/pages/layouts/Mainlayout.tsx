import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'

const NAV_ITEMS = [
    {
        path: '/global-risk-radar',
        id: 'Global_Risk_Radar',
        label: 'Global Risk Radar',
        full: 'Global Risk Intelligence',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
        ),
        free: true,
        tag: 'Free',
    },
    {
        path: '/sector-risk-radar',
        id: 'Sector_Risk_Radar',
        label: 'Sector Risk Radar',
        full: 'Sector-Specific Risk Intelligence',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
        ),
        free: true,
        tag: 'Free',
    },
    {
        path: '/erm',
        id: 'ERM',
        label: 'ERM',
        full: 'Enterprise Risk Management',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
        ),
        free: false,
        tag: 'Pro',
    },
    {
        path: '/dra',
        id: 'DRA',
        label: 'DRA',
        full: 'Dynamic Risk Assessment',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" />
            </svg>
        ),
        free: false,
        tag: 'Pro',
    },
    {
        path: '/asset-registry',
        id: 'Asset_Registry',
        label: 'Asset Registry',
        full: 'Enterprise Asset Registry',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
            </svg>
        ),
        free: false,
        tag: 'Pro',
    },
]

export default function MainLayout() {
    const navigate = useNavigate()
    const location = useLocation()
    const [collapsed, setCollapsed] = useState(false)
    const isLoggedIn = localStorage.getItem('klynx_auth') === 'true'

    const currentNav = NAV_ITEMS.find(n => location.pathname.startsWith(n.path))

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F7F9FC' }}>

            {/* ── Sidebar ─────────────────────────────────────────────────────── */}
            <aside style={{
                width: collapsed ? 68 : 260,
                flexShrink: 0,
                background: '#FFFFFF',
                borderRight: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.25s cubic-bezier(.4,0,.2,1)',
                overflow: 'hidden',
                boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
                zIndex: 10,
            }}>

                {/* Logo area */}
                <div style={{
                    padding: collapsed ? '20px 0' : '20px 20px',
                    borderBottom: '1px solid #F0F4F8',
                    display: 'flex', alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    minHeight: 72,
                }}>
                    {!collapsed && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                            {/* KPMG logo block */}
                            <div style={{
                                width: 36, height: 36, borderRadius: 8,
                                background: '#00338D',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                                boxShadow: '0 2px 8px rgba(0,51,141,0.3)',
                            }}>
                                <span style={{ color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>KPMG</span>
                            </div>
                            <div>
                                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, color: '#00205B', letterSpacing: 2, lineHeight: 1.1 }}>K-LYNX</div>
                                <div style={{ fontSize: 8, color: '#8A96A8', letterSpacing: 2.5, fontFamily: "'JetBrains Mono',monospace" }}>RISK INTELLIGENCE</div>
                            </div>
                        </div>
                    )}
                    {collapsed && (
                        <div style={{
                            width: 32, height: 32, borderRadius: 7,
                            background: '#00338D',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <span style={{ color: '#fff', fontSize: 8, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>K</span>
                        </div>
                    )}
                    {!collapsed && (
                        <button onClick={() => setCollapsed(true)} style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: '#8A96A8', padding: 4, borderRadius: 6,
                            display: 'flex', alignItems: 'center',
                            transition: 'color 0.15s',
                        }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                    )}
                    {collapsed && (
                        <button onClick={() => setCollapsed(false)} style={{
                            position: 'absolute', left: 68, top: 24,
                            background: '#fff', border: '1px solid #E2E8F0',
                            borderRadius: '0 6px 6px 0', cursor: 'pointer',
                            color: '#8A96A8', padding: '4px 3px',
                            boxShadow: '2px 0 4px rgba(0,0,0,0.06)',
                            display: 'flex', alignItems: 'center',
                        }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Nav section label */}
                {!collapsed && (
                    <div style={{ padding: '16px 20px 8px', fontSize: 9, color: '#A0AEC0', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: "'JetBrains Mono',monospace" }}>
                        Modules
                    </div>
                )}

                {/* Nav items */}
                <nav style={{ flex: 1, padding: collapsed ? '12px 8px' : '4px 10px', overflowY: 'auto' }}>
                    {NAV_ITEMS.map(item => {
                        const isActive = location.pathname.startsWith(item.path)
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                title={collapsed ? `${item.label} — ${item.full}` : undefined}
                                style={{
                                    display: 'flex', alignItems: 'center',
                                    gap: collapsed ? 0 : 10,
                                    padding: collapsed ? '10px' : '10px 12px',
                                    borderRadius: 9, marginBottom: 3,
                                    justifyContent: collapsed ? 'center' : 'flex-start',
                                    color: isActive ? '#00338D' : '#4A5568',
                                    background: isActive ? '#EBF4FD' : 'transparent',
                                    borderLeft: isActive && !collapsed ? '2px solid #00338D' : '2px solid transparent',
                                    fontWeight: isActive ? 600 : 400,
                                    fontSize: 13,
                                    textDecoration: 'none',
                                    transition: 'all 0.18s',
                                    cursor: 'pointer',
                                    position: 'relative',
                                }}
                                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = '#F7F9FC' }}
                                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                            >
                                <span style={{ flexShrink: 0, opacity: isActive ? 1 : 0.6 }}>{item.icon}</span>
                                {!collapsed && (
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {item.label}
                                            </span>
                                            <span style={{
                                                fontSize: 8, fontWeight: 600, padding: '1px 6px', borderRadius: 20,
                                                fontFamily: "'JetBrains Mono',monospace", letterSpacing: '0.05em',
                                                background: item.free ? '#EBF8FF' : '#E8F4FB',
                                                color: item.free ? '#005EB8' : '#00338D',
                                                border: `1px solid ${item.free ? '#BEE3F8' : '#B3D4FC'}`,
                                                flexShrink: 0, marginLeft: 6,
                                            }}>{item.tag}</span>
                                        </div>
                                        <div style={{ fontSize: 10, color: isActive ? '#00338D' : '#8A96A8', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 400, opacity: 0.8 }}>
                                            {item.full}
                                        </div>
                                    </div>
                                )}
                            </NavLink>
                        )
                    })}
                </nav>

                {/* Bottom — auth */}
                <div style={{ padding: collapsed ? '12px 8px' : '12px 14px', borderTop: '1px solid #F0F4F8' }}>
                    {isLoggedIn ? (
                        <button
                            onClick={() => { localStorage.removeItem('klynx_auth'); navigate('/global-risk-radar') }}
                            className="k-btn k-btn-ghost"
                            style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '9px' : '8px 12px', fontSize: 12 }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                            {!collapsed && 'Sign Out'}
                        </button>
                    ) : (
                        <button
                            onClick={() => navigate('/signin')}
                            className="k-btn k-btn-primary"
                            style={{ width: '100%', justifyContent: collapsed ? 'center' : 'center', padding: collapsed ? '9px' : '9px 12px', fontSize: 12 }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
                            {!collapsed && 'Sign In'}
                        </button>
                    )}
                    {!collapsed && (
                        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38A169', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                            <span style={{ fontSize: 9, color: '#8A96A8', fontFamily: "'JetBrains Mono',monospace" }}>Live · 70 events</span>
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main area ───────────────────────────────────────────────────── */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                {/* Top bar */}
                <header style={{
                    height: 56, background: '#fff',
                    borderBottom: '1px solid #E2E8F0',
                    display: 'flex', alignItems: 'center',
                    padding: '0 28px',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    flexShrink: 0,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                            onClick={() => navigate('/')}
                            title="Back to Home"
                            style={{
                                background: 'none', border: '1px solid #E2E8F0', borderRadius: 7,
                                cursor: 'pointer', color: '#4A5568', padding: '5px 10px',
                                display: 'flex', alignItems: 'center', gap: 5,
                                fontSize: 11, fontWeight: 500, fontFamily: "'Sora',sans-serif",
                                transition: 'all 0.18s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#F7F9FC'; e.currentTarget.style.borderColor = '#CBD5E0' }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.borderColor = '#E2E8F0' }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                            </svg>
                            Home
                        </button>
                        {currentNav && (
                            <>
                                <span style={{ color: '#CBD5E0' }}>›</span>
                                <span style={{ fontSize: 13, fontWeight: 600, color: '#00205B' }}>{currentNav.label}</span>
                                <span style={{
                                    fontSize: 8, padding: '1px 6px', borderRadius: 20,
                                    fontFamily: "'JetBrains Mono',monospace",
                                    background: currentNav.free ? '#EBF8FF' : '#E8F4FB',
                                    color: currentNav.free ? '#005EB8' : '#00338D',
                                    border: `1px solid ${currentNav.free ? '#BEE3F8' : '#B3D4FC'}`,
                                    fontWeight: 600,
                                }}>{currentNav.tag}</span>
                            </>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', background: '#F0FFF4', borderRadius: 20, border: '1px solid #C6F6D5' }}>
                            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#38A169', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                            <span style={{ fontSize: 10, color: '#276749', fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>Live Data</span>
                        </div>
                        {!isLoggedIn && (
                            <button className="k-btn k-btn-primary" style={{ padding: '7px 18px', fontSize: 12 }} onClick={() => navigate('/signin')}>
                                Sign In
                            </button>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <main style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

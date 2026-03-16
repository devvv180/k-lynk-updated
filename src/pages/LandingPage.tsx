import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

/* ─── Connected morphing graph — ALL nodes linked, moves as one shape ─────── */
function MorphingGraph() {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const cv = ref.current!
        const ctx = cv.getContext('2d')!
        let raf: number

        const resize = () => {
            cv.width = cv.offsetWidth
            cv.height = cv.offsetHeight
        }
        resize()
        window.addEventListener('resize', resize)

        // 12 nodes — all connected to each other (full mesh)
        // They drift slowly, and because ALL are connected you see a morphing polygon/web
        const N = 12
        const nodes = Array.from({ length: N }, (_, i) => {
            const angle = (i / N) * Math.PI * 2
            const radius = 0.28 * Math.min(cv.width, cv.height)
            const cx = cv.width * 0.5
            const cy = cv.height * 0.5
            return {
                x: cx + radius * Math.cos(angle),
                y: cy + radius * Math.sin(angle),
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                r: Math.random() * 2.5 + 2.5,
                phase: (i / N) * Math.PI * 2,
                // Each node gently orbits around its own slow-moving centre
                orbitAngle: (i / N) * Math.PI * 2,
                orbitSpeed: 0.003 + Math.random() * 0.002,
                orbitRadius: 60 + Math.random() * 80,
                baseCx: cx + (Math.random() - 0.5) * cv.width * 0.3,
                baseCy: cy + (Math.random() - 0.5) * cv.height * 0.35,
            }
        })

        const draw = () => {
            ctx.clearRect(0, 0, cv.width, cv.height)

            // Update — each node gently orbits its base centre
            nodes.forEach(n => {
                n.orbitAngle += n.orbitSpeed
                n.phase += 0.012
                // Target position = orbit around base
                const tx = n.baseCx + n.orbitRadius * Math.cos(n.orbitAngle)
                const ty = n.baseCy + n.orbitRadius * Math.sin(n.orbitAngle)
                // Smoothly move toward target
                n.x += (tx - n.x) * 0.012
                n.y += (ty - n.y) * 0.012
            })

            // Draw ALL edges between ALL nodes (full mesh — every node connected to every other)
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i], b = nodes[j]
                    const d = Math.hypot(a.x - b.x, a.y - b.y)
                    // Fade based on distance — far edges are very faint
                    const maxDist = 380
                    if (d < maxDist) {
                        const alpha = (1 - d / maxDist) * 0.28
                        ctx.beginPath()
                        ctx.moveTo(a.x, a.y)
                        ctx.lineTo(b.x, b.y)
                        ctx.strokeStyle = `rgba(0, 51, 141, ${alpha})`
                        ctx.lineWidth = 0.75
                        ctx.stroke()
                    }
                }
            }

            // Draw nodes on top of edges
            nodes.forEach(n => {
                const pulse = 1 + 0.18 * Math.sin(n.phase)

                // Soft glow ring
                const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5 * pulse)
                glow.addColorStop(0, 'rgba(0, 51, 141, 0.28)')
                glow.addColorStop(0.5, 'rgba(0, 51, 141, 0.08)')
                glow.addColorStop(1, 'rgba(0, 51, 141, 0)')
                ctx.beginPath()
                ctx.arc(n.x, n.y, n.r * 5 * pulse, 0, Math.PI * 2)
                ctx.fillStyle = glow
                ctx.fill()

                // Solid core dot
                ctx.beginPath()
                ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2)
                ctx.fillStyle = 'rgba(0, 51, 141, 0.75)'
                ctx.fill()
            })

            raf = requestAnimationFrame(draw)
        }

        draw()
        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <canvas
            ref={ref}
            style={{
                position: 'absolute',
                top: 0, right: 0, bottom: 0,
                width: '52%',
                height: '100%',
                zIndex: 1,
                pointerEvents: 'none',
            }}
        />
    )
}

/* ─── Feature card ─────────────────────────────────────────────────────────── */
function FeatureCard({ icon, title, desc, accent, delay }: {
    icon: string; title: string; desc: string; accent: string; delay: number
}) {
    const [hov, setHov] = useState(false)
    return (
        <div
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                background: '#fff',
                border: `1px solid ${hov ? accent + '45' : '#E2E8F0'}`,
                borderTop: `3px solid ${hov ? accent : '#E2E8F0'}`,
                borderRadius: '0 0 12px 12px',
                padding: '24px 22px',
                boxShadow: hov ? `0 10px 32px rgba(0,0,0,0.08)` : '0 1px 4px rgba(0,0,0,0.04)',
                transform: hov ? 'translateY(-4px)' : 'translateY(0)',
                transition: 'all 0.25s ease',
                cursor: 'default',
                animationDelay: `${delay}s`,
                animation: 'fadeUp .5s ease both',
            }}
        >
            <div style={{ fontSize: 22, marginBottom: 14 }}>{icon}</div>
            <h3 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 17, fontWeight: 700, color: '#00205B', marginBottom: 9, letterSpacing: '0.02em', textTransform: 'uppercase' as const }}>{title}</h3>
            <p style={{ color: '#64748B', lineHeight: 1.72, fontSize: 13, fontFamily: "'Sora',sans-serif" }}>{desc}</p>
        </div>
    )
}

/* ─── Module tile ─────────────────────────────────────────────────────────── */
function ModuleTile({ label, id, tag, path, accent, nav }: {
    label: string; id: string; tag: string; path: string; accent: string; nav: (p: string) => void
}) {
    const [hov, setHov] = useState(false)
    const isFree = tag === 'Free'
    return (
        <button onClick={() => nav(path)} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
            background: hov ? '#fff' : '#F8FAFC',
            border: `1px solid ${hov ? accent + '55' : '#E2E8F0'}`,
            borderRadius: 12, padding: '18px 16px',
            cursor: 'pointer', textAlign: 'left' as const,
            boxShadow: hov ? '0 6px 20px rgba(0,0,0,0.07)' : '0 1px 3px rgba(0,0,0,0.04)',
            transform: hov ? 'translateY(-3px)' : 'translateY(0)',
            transition: 'all 0.22s ease', fontFamily: "'Rajdhani',sans-serif",
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: accent, opacity: 0.85 }} />
                <span style={{ fontSize: 8, padding: '2px 8px', borderRadius: 20, fontWeight: 700, fontFamily: "'Sora',sans-serif", letterSpacing: '0.05em', background: isFree ? '#EBF8FF' : '#E8F0FB', color: isFree ? '#005EB8' : '#00338D', border: `1px solid ${isFree ? '#BEE3F8' : '#B3CDE8'}` }}>{tag}</span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#00205B', marginBottom: 4, letterSpacing: '0.04em', textTransform: 'uppercase' as const }}>{label}</div>
            <div style={{ fontSize: 9, color: '#94A3B8', fontFamily: "'Sora',sans-serif", letterSpacing: '0.06em' }}>{id}</div>
        </button>
    )
}

/* ─── Main ─────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
    const nav = useNavigate()
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 30)
        window.addEventListener('scroll', fn)
        return () => window.removeEventListener('scroll', fn)
    }, [])

    const navLinks = [
        { label: 'Home', path: '/' },
        { label: 'Global Risk Radar', path: '/global-risk-radar' },
        { label: 'Sector Risk Radar', path: '/sector-risk-radar' },
        { label: 'ERM', path: '/erm' },
        { label: 'DRA', path: '/dra' },
        { label: 'Asset Registry', path: '/asset-registry' },
    ]

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Sora:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        html{scroll-behavior:smooth;}
        body{background:#F4F7FB;color:#00205B;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:.3;}50%{opacity:1;}}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:#CBD5E0;border-radius:4px;}
        .nlink{background:none;border:none;cursor:pointer;color:#475569;font-size:13px;font-weight:500;padding:7px 14px;border-radius:8px;font-family:'Sora',sans-serif;transition:all .18s;letter-spacing:.01em;}
        .nlink:hover{color:#00338D;background:#EBF4FD;}
      `}</style>

            {/* ── NAVBAR ── */}
            <nav style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 300,
                height: 76, padding: '0 56px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: scrolled ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(20px)',
                borderBottom: scrolled ? '1px solid #E2E8F0' : '1px solid rgba(226,232,240,0.6)',
                boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.07)' : 'none',
                transition: 'all 0.3s',
            }}>
                {/* KPMG logo — navy blue, taller */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexShrink: 0 }}>
                    <img
                        src="/KPMG.svg"
                        alt="KPMG"
                        style={{
                            height: 33,
                            width: 'auto',
                            filter: 'none'
                        }}
                    />
                    <div style={{ width: 1, height: 38, background: '#E2E8F0' }} />

                </div>

                {/* Nav links */}
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    {navLinks.map(l => (
                        <button key={l.path} className="nlink" onClick={() => nav(l.path)}>{l.label}</button>
                    ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <button onClick={() => nav('/signin')} style={{ background: 'transparent', color: '#00338D', border: '1.5px solid #00338D', borderRadius: 8, padding: '9px 22px', fontSize: 13, fontWeight: 600, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', transition: 'all 0.2s', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#EBF4FD'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                        Sign In
                    </button>
                    <button onClick={() => nav('/global-risk-radar')} style={{ background: '#00338D', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 3px 14px rgba(0,51,141,0.3)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#002870'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#00338D'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                        Request Demo
                    </button>
                </div>
            </nav>

            {/* ── HERO ── */}
            <section style={{
                minHeight: '100vh', position: 'relative',
                display: 'flex', alignItems: 'center', overflow: 'hidden',
                background: 'linear-gradient(155deg, #FFFFFF 0%, #F0F6FF 45%, #EBF4FD 75%, #F5F0FF 100%)',
            }}>
                {/* Top accent stripe */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #00338D 0%, #005EB8 50%, #0091DA 100%)', zIndex: 10 }} />

                {/* Faint dot grid — left side only */}
                <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '50%', zIndex: 0, pointerEvents: 'none', backgroundImage: 'radial-gradient(circle, rgba(0,94,184,0.08) 1px, transparent 1px)', backgroundSize: '36px 36px', opacity: 0.5 }} />

                {/* Morphing connected graph — RIGHT SIDE ONLY */}
                <MorphingGraph />

                {/* Left content */}
                <div style={{ position: 'relative', zIndex: 10, padding: '110px 56px 80px', maxWidth: '52%' }}>

                    {/* Eyebrow */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 4, background: 'rgba(0,94,184,0.06)', border: '1px solid rgba(0,94,184,0.18)', marginBottom: 28, animation: 'fadeUp 0.5s ease both' }}>
                        <span style={{ fontSize: 10, color: '#00338D', letterSpacing: '0.16em', fontFamily: "'JetBrains Mono',monospace", fontWeight: 500, textTransform: 'uppercase' as const }}>
                            KPMG · AI-Powered Risk Intelligence
                        </span>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#38A169', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                    </div>

                    {/* Headline */}
                    <h1 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 'clamp(48px,6vw,84px)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '0.02em', marginBottom: 24, textTransform: 'uppercase' as const, animation: 'fadeUp 0.6s 0.08s ease both' }}>
                        <span style={{ color: '#00205B' }}>K-LYNX</span>
                        <br />
                        <span style={{ background: 'linear-gradient(110deg, #00338D 0%, #0091DA 60%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Risk Radar</span>
                    </h1>

                    {/* Subtitle */}
                    <p style={{ color: '#475569', fontSize: 17, lineHeight: 1.82, maxWidth: 500, marginBottom: 44, fontWeight: 300, fontFamily: "'Sora',sans-serif", animation: 'fadeUp 0.6s 0.16s ease both' }}>
                        AI-powered interconnected risk intelligence transforming global signals into
                        prioritised, actionable foresight for enterprise decision-making.
                    </p>

                    {/* CTAs */}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'fadeUp 0.6s 0.24s ease both' }}>
                        <button onClick={() => nav('/global-risk-radar')} style={{ background: '#00338D', color: '#fff', border: 'none', borderRadius: 8, padding: '14px 32px', fontSize: 15, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', boxShadow: '0 4px 18px rgba(0,51,141,0.32)', transition: 'all 0.22s', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#002870'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#00338D'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                            Explore Platform →
                        </button>
                        <button onClick={() => nav('/signin')} style={{ background: '#fff', color: '#00338D', border: '1.5px solid #00338D', borderRadius: 8, padding: '13px 32px', fontSize: 15, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,51,141,0.1)', transition: 'all 0.22s', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#EBF4FD'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#fff'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                            Sign In
                        </button>
                    </div>

                    {/* Stats inline — no "trusted" line */}
                    <div style={{ marginTop: 52, display: 'flex', alignItems: 'center', gap: 28, animation: 'fadeUp 0.6s 0.32s ease both', flexWrap: 'wrap' }}>
                        {[['70+', 'Events'], ['14', 'Domains'], ['Live', 'Feed'], ['40+', 'Clients']].map(([v, l], i, arr) => (
                            <>
                                <div key={v} style={{ textAlign: 'center' as const }}>
                                    <div style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 26, fontWeight: 700, color: '#00338D', lineHeight: 1 }}>{v}</div>
                                    <div style={{ fontSize: 9, color: '#94A3B8', marginTop: 3, letterSpacing: '0.1em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace" }}>{l}</div>
                                </div>
                                {i < arr.length - 1 && <div key={`d${i}`} style={{ width: 1, height: 28, background: '#E2E8F0' }} />}
                            </>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── ABOUT THE PROJECT ── */}
            <section style={{ background: '#fff', borderTop: '1px solid #E8EDF5', borderBottom: '1px solid #E8EDF5', padding: '48px 56px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
                    <div>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.16em', color: '#0091DA', textTransform: 'uppercase' as const, marginBottom: 10 }}>About K-LYNX</div>
                        <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 28, fontWeight: 700, color: '#00205B', letterSpacing: '0.04em', textTransform: 'uppercase' as const, marginBottom: 14 }}>Interconnected Risk Intelligence</h2>
                        <p style={{ color: '#64748B', fontSize: 14, lineHeight: 1.82, fontFamily: "'Sora',sans-serif" }}>
                            K-LYNX is KPMG's AI-powered risk intelligence platform that ingests global news signals via LexisNexis, maps them to structured risk taxonomies using embedding-based matching, and surfaces the risks that matter most — dynamically ranked by real-time velocity.
                        </p>
                        <p style={{ color: '#64748B', fontSize: 14, lineHeight: 1.82, fontFamily: "'Sora',sans-serif", marginTop: 12 }}>
                            From sector-level radar views to enterprise risk registers with watch lists and emerging signal detection — K-LYNX turns noise into actionable foresight.
                        </p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                        {[
                            { icon: '🌐', label: 'Global Coverage', desc: 'LexisNexis news ingestion across 10,000+ sources' },
                            { icon: '🤖', label: 'AI-Powered', desc: 'Embedding-based risk matching with minimal LLM' },
                            { icon: '📊', label: 'Dynamic Ranking', desc: 'Top 10 risks rotate by live news velocity' },
                            { icon: '⚠', label: 'Emerging Signals', desc: 'Detects unmatched articles indicating new risks' },
                        ].map(item => (
                            <div key={item.label} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '16px 14px' }}>
                                <div style={{ fontSize: 20, marginBottom: 8 }}>{item.icon}</div>
                                <div style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 14, fontWeight: 700, color: '#00205B', letterSpacing: '0.04em', textTransform: 'uppercase' as const, marginBottom: 4 }}>{item.label}</div>
                                <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.5, fontFamily: "'Sora',sans-serif" }}>{item.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FEATURES ── */}
            <section style={{ padding: '90px 56px', background: '#F8FAFC' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                    <div style={{ marginBottom: 56 }}>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.16em', color: '#0091DA', textTransform: 'uppercase' as const, marginBottom: 12 }}>Platform Capabilities</div>
                        <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 'clamp(28px,4vw,46px)', fontWeight: 700, color: '#00205B', letterSpacing: '0.04em', textTransform: 'uppercase' as const, marginBottom: 14 }}>Intelligence at every layer</h2>
                        <p style={{ color: '#64748B', maxWidth: 500, fontSize: 15, lineHeight: 1.78, fontWeight: 300, fontFamily: "'Sora',sans-serif" }}>From macro geopolitical signals to client-specific exposure — K-LYNX connects the dots.</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 18 }}>
                        {[
                            { icon: '⚡', title: 'Real-Life Interconnected Risk', accent: '#005EB8', delay: 0.00, desc: 'Signal ingestion across 10,000+ global sources mapped to your portfolio in real time.' },
                            { icon: '◎', title: 'Dynamic Risk Assessment', accent: '#0091DA', delay: 0.08, desc: 'Events scored across 14 structural domains, refreshed as geopolitical landscapes shift.' },
                            { icon: '◈', title: 'Client-Specific Risk Radar', accent: '#00338D', delay: 0.16, desc: 'Upload a transcript — the engine maps global events to your operations and finance instantly.' },
                            { icon: '▤', title: 'Enterprise Risk Management', accent: '#005EB8', delay: 0.24, desc: 'Centralised risk register, heat maps, board-ready reporting, and control testing.' },
                            { icon: '◉', title: 'Dynamic Risk Assessment Engine', accent: '#C05621', delay: 0.32, desc: 'Adaptive AI thresholds, real-time trigger alerts, and 90-day probabilistic forecast.' },
                            { icon: '📁', title: 'Asset Registry', accent: '#276749', delay: 0.40, desc: 'Complete enterprise asset inventory mapped to live risk exposure and audit trail.' },
                        ].map((f, i) => <FeatureCard key={i} {...f} />)}
                    </div>
                    <div style={{ marginTop: 60, display: 'flex', alignItems: 'center', gap: 14 }}>
                        <button onClick={() => nav('/global-risk-radar')} style={{ background: '#00338D', color: '#fff', border: 'none', borderRadius: 8, padding: '14px 40px', fontSize: 15, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', boxShadow: '0 4px 18px rgba(0,51,141,0.3)', transition: 'all 0.22s', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#002870'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#00338D'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                            Access Free Platform →
                        </button>
                        <span style={{ fontSize: 12, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>Global Risk Radar & Sector Risk Radar — free · no sign-in required</span>
                    </div>
                </div>
            </section>

            {/* ── MODULES ── */}
            <section style={{ padding: '68px 56px', background: '#fff' }}>
                <div style={{ maxWidth: 1040, margin: '0 auto' }}>
                    <div style={{ marginBottom: 40 }}>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.16em', color: '#0091DA', textTransform: 'uppercase' as const, marginBottom: 10 }}>Platform Modules</div>
                        <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 32, fontWeight: 700, color: '#00205B', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}>Jump to any module</h2>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: 12 }}>
                        {[
                            { label: 'Global Risk Radar', path: '/global-risk-radar', tag: 'Free', accent: '#00338D', id: 'Global_Risk_Radar' },
                            { label: 'Sector Risk Radar', path: '/sector-risk-radar', tag: 'Free', accent: '#0091DA', id: 'Sector_Risk_Radar' },
                            { label: 'ERM', path: '/erm', tag: 'Pro', accent: '#00338D', id: 'Enterprise Risk Management' },
                            { label: 'DRA', path: '/dra', tag: 'Pro', accent: '#00338D', id: 'Dynamic Risk Assessment' },
                            { label: 'Asset Registry', path: '/asset-registry', tag: 'Pro', accent: '#00338D', id: 'Enterprise Asset Registry' },
                        ].map(m => <ModuleTile key={m.path} {...m} nav={nav} />)}
                    </div>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer style={{ padding: '28px 56px', background: '#00205B', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <img src="/kpmg-logo.png" alt="KPMG" style={{ height: 28, filter: 'brightness(0) invert(1)', opacity: 0.65 }} />
                    <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.2)' }} />
                    <span style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.2em' }}>K-LYNX</span>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: "'Sora',sans-serif" }}>Risk Intelligence Radar</span>
                </div>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontFamily: "'Sora',sans-serif" }}>© 2026 KPMG. Confidential.</span>
                    <button onClick={() => nav('/signin')} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.22)', borderRadius: 7, padding: '5px 14px', color: 'rgba(255,255,255,0.5)', fontSize: 12, cursor: 'pointer', fontFamily: "'Rajdhani',sans-serif", transition: 'all 0.2s', letterSpacing: '0.06em' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.55)'; (e.currentTarget as HTMLElement).style.color = '#fff' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.22)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)' }}>
                        Sign In →
                    </button>
                </div>
            </footer>
        </>
    )
}

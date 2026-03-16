import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

function SoftField() {
    const ref = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const cv = ref.current!; const ctx = cv.getContext('2d')!
        let raf: number; const mouse = { x: -999, y: -999 }
        const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight }
        resize(); window.addEventListener('resize', resize)
        const nodes = Array.from({ length: 32 }, () => ({
            x: Math.random() * cv.width, y: Math.random() * cv.height,
            vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
            r: Math.random() * 1.6 + 0.6, p: Math.random() * Math.PI * 2,
        }))
        cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top })
        const draw = () => {
            ctx.clearRect(0, 0, cv.width, cv.height)
            nodes.forEach(n => {
                n.x += n.vx; n.y += n.vy; n.p += 0.015
                if (n.x < 0 || n.x > cv.width) n.vx *= -1
                if (n.y < 0 || n.y > cv.height) n.vy *= -1
                const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy)
                if (d < 100) { n.x += dx / d * 0.4; n.y += dy / d * 0.4 }
            })
            for (let i = 0; i < nodes.length; i++)
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y)
                    if (d < 110) {
                        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
                        ctx.strokeStyle = `rgba(0,163,224,${(1 - d / 110) * 0.11})`
                        ctx.lineWidth = 0.5; ctx.stroke()
                    }
                }
            nodes.forEach(n => {
                const g = 1 + 0.18 * Math.sin(n.p)
                const gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5 * g)
                gr.addColorStop(0, 'rgba(0,163,224,0.65)'); gr.addColorStop(0.5, 'rgba(0,94,184,0.18)'); gr.addColorStop(1, 'rgba(0,94,184,0)')
                ctx.beginPath(); ctx.arc(n.x, n.y, n.r * g, 0, Math.PI * 2)
                ctx.fillStyle = gr; ctx.fill()
            })
            raf = requestAnimationFrame(draw)
        }
        draw()
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }, [])
    return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0 }} />
}

function CubeCluster() {
    const ref = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const cv = ref.current!; const ctx = cv.getContext('2d')!
        let raf: number, t = 0
        const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight }
        resize(); window.addEventListener('resize', resize)
        const verts: [number, number, number][] = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]
        const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
        const cubes = [
            { s: 62, ox: 0, oy: 0, ph: 0, sx: 0.005, sy: 0.007, op: 0.5 },
            { s: 36, ox: 76, oy: -46, ph: 1.1, sx: 0.008, sy: 0.005, op: 0.24 },
            { s: 20, ox: -38, oy: 65, ph: 2.3, sx: 0.011, sy: 0.009, op: 0.15 },
        ]
        const rx = (v: [number, number, number], a: number): [number, number, number] => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]
        const ry = (v: [number, number, number], a: number): [number, number, number] => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)]
        const proj = (v: [number, number, number], cx: number, cy: number, s: number) => { const z = v[2] + 4, f = s * 3.2 / z; return [cx + v[0] * f, cy + v[1] * f, z] as [number, number, number] }
        const draw = () => {
            ctx.clearRect(0, 0, cv.width, cv.height)
            const CX = cv.width * 0.62, CY = cv.height * 0.5
            cubes.forEach(c => {
                const ax = t * c.sx + c.ph, ay = t * c.sy + c.ph * 1.3
                const p = verts.map(v => proj(ry(rx(v, ax), ay), CX + c.ox, CY + c.oy, c.s))
                edges.forEach(([a, b]) => {
                    const pa = p[a], pb = p[b], alpha = c.op * Math.min(1, (pa[2] + pb[2]) / 6)
                    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1])
                    ctx.strokeStyle = `rgba(0,163,224,${alpha})`; ctx.lineWidth = c.s > 50 ? 1 : 0.6; ctx.stroke()
                })
                p.forEach(([px, py]) => {
                    ctx.beginPath(); ctx.arc(px, py, c.s > 50 ? 2.2 : 1.4, 0, Math.PI * 2)
                    ctx.fillStyle = `rgba(99,195,208,${c.op * 0.75})`; ctx.fill()
                })
            })
            t++; raf = requestAnimationFrame(draw)
        }
        draw()
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }, [])
    return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }} />
}

function FCard({ icon, title, desc, i }: { icon: string; title: string; desc: string; i: number }) {
    const [hov, setHov] = useState(false)
    return (
        <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
            background: hov ? 'rgba(0,94,184,0.09)' : 'rgba(11,22,38,0.55)',
            border: `1px solid ${hov ? 'rgba(0,163,224,0.3)' : 'rgba(0,94,184,0.16)'}`,
            borderRadius: 14, padding: '30px 26px', backdropFilter: 'blur(12px)',
            transform: hov ? 'translateY(-4px)' : 'translateY(0)',
            transition: 'all 0.3s cubic-bezier(.4,0,.2,1)',
            boxShadow: hov ? '0 14px 40px rgba(0,32,91,0.25)' : 'none',
            animationDelay: `${i * 0.11}s`, animation: 'fadeUp 0.6s ease both', cursor: 'default',
        }}>
            <div style={{ width: 42, height: 42, borderRadius: 9, background: 'rgba(0,94,184,0.16)', border: '1px solid rgba(0,163,224,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, marginBottom: 18 }}>{icon}</div>
            <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: 15, fontWeight: 600, marginBottom: 9, color: hov ? '#E2EBF6' : '#A8C4E0', transition: 'color 0.3s', letterSpacing: -0.2 }}>{title}</h3>
            <p style={{ color: 'rgba(140,170,200,0.55)', lineHeight: 1.75, fontSize: 13 }}>{desc}</p>
        </div>
    )
}

export default function LandingPage() {
    const nav = useNavigate()
    const [scrolled, setScrolled] = useState(false)
    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 30)
        window.addEventListener('scroll', fn)
        return () => window.removeEventListener('scroll', fn)
    }, [])

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#07101E;color:#E2EBF6;font-family:'Sora',sans-serif;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:0.5;}50%{opacity:1;}}
        ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-thumb{background:rgba(0,94,184,0.4);border-radius:3px;}
        .nb{display:inline-flex;align-items:center;gap:8px;border-radius:9px;font-family:'Sora',sans-serif;cursor:pointer;transition:all .22s ease;border:none;font-weight:600;letter-spacing:.02em;}
        .nbp{background:#005EB8;color:#fff;box-shadow:0 4px 14px rgba(0,94,184,0.28);}
        .nbp:hover{background:#00A3E0;box-shadow:0 6px 20px rgba(0,163,224,0.3);transform:translateY(-1px);}
        .nbg{background:transparent;color:#00A3E0;border:1px solid rgba(0,163,224,0.3);}
        .nbg:hover{background:rgba(0,163,224,0.07);transform:translateY(-1px);}
      `}</style>

            {/* Nav */}
            <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, height: 58, padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: scrolled ? 'rgba(7,16,30,0.9)' : 'transparent', backdropFilter: scrolled ? 'blur(14px)' : 'none', borderBottom: scrolled ? '1px solid rgba(0,94,184,0.13)' : '1px solid transparent', transition: 'all 0.3s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <div style={{ background: '#005EB8', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontWeight: 500, fontSize: 9, padding: '3px 7px', borderRadius: 3, letterSpacing: 2 }}>KPMG</div>
                    <div>
                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 3, lineHeight: 1.1 }}>K-LYNX</div>
                        <div style={{ fontSize: 7, color: 'rgba(140,170,200,0.35)', letterSpacing: 3, lineHeight: 1, fontFamily: "'JetBrains Mono',monospace" }}>RISK RADAR</div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'rgba(180,204,230,0.55)', cursor: 'pointer', padding: '5px 12px' }}>Home</span>
                    <button className="nb nbg" style={{ padding: '6px 16px', fontSize: 12 }} onClick={() => nav('/signin')}>Sign In</button>
                    <button className="nb nbp" style={{ padding: '6px 16px', fontSize: 12 }}>Request Demo</button>
                </div>
            </nav>

            {/* Hero */}
            <section style={{ minHeight: '100vh', position: 'relative', display: 'flex', alignItems: 'center', overflow: 'hidden', background: 'linear-gradient(160deg,#07101E 0%,#0A1628 55%,#070F1B 100%)' }}>
                <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 50% 65% at 65% 50%,rgba(0,94,184,0.07) 0%,transparent 65%)' }} />
                <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.2, backgroundImage: `linear-gradient(rgba(0,94,184,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,94,184,0.08) 1px,transparent 1px)`, backgroundSize: '52px 52px' }} />
                <SoftField />
                <CubeCluster />

                <div style={{ position: 'relative', zIndex: 10, padding: '100px 56px 80px', maxWidth: 580 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 13px', borderRadius: 40, background: 'rgba(0,94,184,0.09)', border: '1px solid rgba(0,163,224,0.2)', fontSize: 10, letterSpacing: '0.12em', color: '#63C3D0', fontFamily: "'JetBrains Mono',monospace", marginBottom: 26, animation: 'fadeUp 0.6s ease both' }}>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#00A3E0', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                        AI-Powered Risk Intelligence
                    </div>

                    <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 'clamp(38px,5vw,68px)', fontWeight: 700, lineHeight: 1.08, marginBottom: 20, letterSpacing: '-0.03em', animation: 'fadeUp 0.7s 0.08s ease both' }}>
                        <span style={{ color: '#E2EBF6' }}>K-LYNX</span><br />
                        <span style={{ background: 'linear-gradient(120deg,#005EB8 0%,#00A3E0 50%,#63C3D0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Risk Radar</span>
                    </h1>

                    <p style={{ color: 'rgba(180,204,230,0.55)', fontSize: 15, lineHeight: 1.82, maxWidth: 460, marginBottom: 38, fontWeight: 300, animation: 'fadeUp 0.7s 0.16s ease both' }}>
                        Transform global risk signals into prioritised, actionable intelligence — tailored to your enterprise portfolio in real time.
                    </p>

                    <div style={{ display: 'flex', gap: 11, animation: 'fadeUp 0.7s 0.24s ease both' }}>
                        <button className="nb nbp" style={{ fontSize: 13, padding: '11px 26px' }} onClick={() => nav('/signin')}>Sign In →</button>
                        <button className="nb nbg" style={{ fontSize: 13, padding: '11px 26px' }}>Request Demo</button>
                    </div>

                    <div style={{ marginTop: 44, display: 'flex', alignItems: 'center', gap: 9, animation: 'fadeUp 0.7s 0.32s ease both' }}>
                        <div style={{ width: 20, height: 1, background: 'rgba(0,163,224,0.25)' }} />
                        <span style={{ fontSize: 10, color: 'rgba(140,170,200,0.35)', letterSpacing: '0.05em', fontFamily: "'JetBrains Mono',monospace" }}>Trusted across 40+ enterprise deployments</span>
                    </div>
                </div>
            </section>

            {/* Stats ribbon */}
            <section style={{ background: 'rgba(0,32,91,0.18)', borderTop: '1px solid rgba(0,94,184,0.15)', borderBottom: '1px solid rgba(0,94,184,0.15)', padding: '32px 56px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
                    {[['70+', 'Risk Events'], ['14', 'Structural Domains'], ['0.453', 'Avg Severity'], ['Live', 'Signal Updates'], ['3', 'Business Themes']].map(([v, l], i, arr) => (
                        <>
                            <div key={v} style={{ textAlign: 'center' }}>
                                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 32, fontWeight: 700, color: '#E2EBF6', lineHeight: 1 }}>{v}</div>
                                <div style={{ fontSize: 10, color: 'rgba(140,170,200,0.4)', marginTop: 5, letterSpacing: '0.1em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace" }}>{l}</div>
                            </div>
                            {i < arr.length - 1 && <div key={`d${i}`} style={{ width: 1, height: 32, background: 'rgba(0,94,184,0.18)' }} />}
                        </>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section style={{ padding: '88px 56px', background: '#0B1626' }}>
                <div style={{ textAlign: 'center', marginBottom: 56 }}>
                    <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.14em', color: '#00A3E0', textTransform: 'uppercase' as const, marginBottom: 11 }}>Platform Capabilities</div>
                    <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 'clamp(24px,3.5vw,40px)', fontWeight: 700, letterSpacing: '-0.025em', color: '#E2EBF6', marginBottom: 12 }}>Intelligence at every layer</h2>
                    <p style={{ color: 'rgba(140,170,200,0.5)', maxWidth: 440, margin: '0 auto', fontSize: 13, lineHeight: 1.82, fontWeight: 300 }}>From macro signals to client-specific exposure — K-LYNX connects the dots.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 18, maxWidth: 1040, margin: '0 auto' }}>
                    {[
                        { icon: '⚡', title: 'Real-Life Interconnected Risk', desc: 'Live ingestion across 10,000+ global sources — mapped to your business context with AI precision.' },
                        { icon: '◎', title: 'Dynamic Risk Assessment', desc: 'AI-scored events across 14 structural domains, refreshed continuously as geopolitical landscapes shift.' },
                        { icon: '◈', title: 'Client-Specific Radar', desc: 'Upload a transcript and watch the engine surface which global events impact your operations and finance.' },
                    ].map((f, i) => <FCard key={i} {...f} i={i} />)}
                </div>
                <div style={{ textAlign: 'center', marginTop: 56 }}>
                    <button className="nb nbp" style={{ fontSize: 13, padding: '12px 32px' }} onClick={() => nav('/signin')}>Access Dashboard →</button>
                    <div style={{ marginTop: 10, fontSize: 10, color: 'rgba(140,170,200,0.3)', fontFamily: "'JetBrains Mono',monospace" }}>No setup required · Enterprise SSO supported</div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '22px 40px', borderTop: '1px solid rgba(0,94,184,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#07101E' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{ background: '#005EB8', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: 8, padding: '2px 6px', borderRadius: 3, letterSpacing: 2 }}>KPMG</div>
                    <span style={{ fontSize: 11, color: 'rgba(140,170,200,0.3)', letterSpacing: '0.05em' }}>K-LYNX Risk Intelligence Radar</span>
                </div>
                <div style={{ fontSize: 10, color: 'rgba(140,170,200,0.25)' }}>© 2026 KPMG. Confidential.</div>
            </footer>
        </>
    )
}

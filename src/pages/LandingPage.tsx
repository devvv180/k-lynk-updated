import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Globe, BrainCircuit, TrendingUp, Radar } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import lexisLogo from '../assets/LexisNexis_logo.svg.png'

/* ─── Connected morphing graph ─────────────────────────────────────────────── */
function MorphingGraph() {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const cv = ref.current!
        const ctx = cv.getContext('2d')!
        let raf: number

        const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight }
        resize()
        window.addEventListener('resize', resize)

        const N = 12
        const nodes = Array.from({ length: N }, (_, i) => {
            const angle = (i / N) * Math.PI * 2
            const radius = 0.28 * Math.min(cv.width, cv.height)
            const cx = cv.width * 0.5, cy = cv.height * 0.5
            return {
                x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle),
                vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
                r: Math.random() * 2.5 + 2.5, phase: (i / N) * Math.PI * 2,
                orbitAngle: (i / N) * Math.PI * 2, orbitSpeed: 0.003 + Math.random() * 0.002,
                orbitRadius: 60 + Math.random() * 80,
                baseCx: cx + (Math.random() - 0.5) * cv.width * 0.3,
                baseCy: cy + (Math.random() - 0.5) * cv.height * 0.35,
            }
        })

        const draw = () => {
            ctx.clearRect(0, 0, cv.width, cv.height)
            nodes.forEach(n => {
                n.orbitAngle += n.orbitSpeed; n.phase += 0.012
                const tx = n.baseCx + n.orbitRadius * Math.cos(n.orbitAngle)
                const ty = n.baseCy + n.orbitRadius * Math.sin(n.orbitAngle)
                n.x += (tx - n.x) * 0.012; n.y += (ty - n.y) * 0.012
            })
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i], b = nodes[j]
                    const d = Math.hypot(a.x - b.x, a.y - b.y)
                    if (d < 380) {
                        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
                        ctx.strokeStyle = `rgba(0, 51, 141, ${(1 - d / 380) * 0.28})`
                        ctx.lineWidth = 0.75; ctx.stroke()
                    }
                }
            }
            nodes.forEach(n => {
                const pulse = 1 + 0.18 * Math.sin(n.phase)
                const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5 * pulse)
                glow.addColorStop(0, 'rgba(0, 51, 141, 0.28)')
                glow.addColorStop(0.5, 'rgba(0, 51, 141, 0.08)')
                glow.addColorStop(1, 'rgba(0, 51, 141, 0)')
                ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 5 * pulse, 0, Math.PI * 2)
                ctx.fillStyle = glow; ctx.fill()
                ctx.beginPath(); ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2)
                ctx.fillStyle = 'rgba(0, 51, 141, 0.75)'; ctx.fill()
            })
            raf = requestAnimationFrame(draw)
        }
        draw()
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }, [])

    return <canvas ref={ref} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '52%', height: '100%', zIndex: 1, pointerEvents: 'none' }} />
}

/* ─── Capability card ──────────────────────────────────────────────────────── */
function CapabilityCard({ Icon, title, desc }: { Icon: LucideIcon; title: string; desc: string }) {
    const [hov, setHov] = useState(false)
    return (
        <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
            background: '#fff', border: '1px solid #E8EDF5',
            borderRadius: 16, padding: '32px 28px',
            boxShadow: hov ? '0 12px 40px rgba(0,51,141,0.12)' : '0 2px 8px rgba(0,0,0,0.04)',
            transform: hov ? 'translateY(-4px)' : 'translateY(0)',
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', cursor: 'default',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Gradient accent line */}
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                background: 'linear-gradient(90deg, #00338D 0%, #005EB8 100%)',
                opacity: hov ? 1 : 0.3,
                transition: 'opacity 0.3s ease',
            }} />
            
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #00338D 0%, #005EB8 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <Icon size={24} strokeWidth={1.5} />
            </div>
            <h3 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 16, fontWeight: 700, color: '#00205B', marginBottom: 12, letterSpacing: '0.03em', textTransform: 'uppercase' as const, lineHeight: 1.3 }}>{title}</h3>
            <p style={{ color: '#64748B', lineHeight: 1.65, fontSize: 13, fontFamily: "'Sora',sans-serif", margin: 0 }}>{desc}</p>
        </div>
    )
}

/* ─── Main ─────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
    const nav = useNavigate()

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
      `}</style>

            {/* ── HERO ── */}
            <section style={{
                minHeight: '100vh', position: 'relative',
                display: 'flex', alignItems: 'center', overflow: 'hidden',
                background: 'linear-gradient(155deg, #FFFFFF 0%, #F0F6FF 45%, #EBF4FD 75%, #F5F0FF 100%)',
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #00338D 0%, #005EB8 50%, #0091DA 100%)', zIndex: 10 }} />
                <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '50%', zIndex: 0, pointerEvents: 'none', backgroundImage: 'radial-gradient(circle, rgba(0,94,184,0.08) 1px, transparent 1px)', backgroundSize: '36px 36px', opacity: 0.5 }} />
                <MorphingGraph />

                <div style={{ position: 'relative', zIndex: 10, padding: '70px 56px 80px', maxWidth: '52%' }}>
                    {/* Logo */}
                    <div style={{ marginBottom: 32, animation: 'fadeUp 0.5s ease both' }}>
                        <img src="/KPMG.svg" alt="KPMG" style={{ height: 30, width: 'auto' }} />
                    </div>

                    {/* Eyebrow */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 4, background: 'rgba(0,94,184,0.06)', border: '1px solid rgba(0,94,184,0.18)', marginBottom: 28, animation: 'fadeUp 0.5s ease both' }}>
                        <span style={{ fontSize: 10, color: '#00338D', letterSpacing: '0.16em', fontFamily: "'JetBrains Mono',monospace", fontWeight: 500, textTransform: 'uppercase' as const }}>
                            AI-Powered Risk Intelligence
                        </span>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#38A169', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                    </div>

                    {/* Headline */}
                    <h1 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 'clamp(48px,6vw,84px)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '0.02em', marginBottom: 24, textTransform: 'uppercase' as const, animation: 'fadeUp 0.6s 0.08s ease both' }}>
                        <span style={{ color: '#00205B' }}>K-LYNX</span><br />
                        <span style={{ background: 'linear-gradient(110deg, #00338D 0%, #0091DA 60%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Risk Radar</span>
                    </h1>

                    {/* Subtitle */}
                    <p style={{ color: '#475569', fontSize: 17, lineHeight: 1.82, maxWidth: 500, marginBottom: 44, fontWeight: 300, fontFamily: "'Sora',sans-serif", animation: 'fadeUp 0.6s 0.16s ease both', textAlign: 'justify' }}>
                        AI-powered interconnected risk intelligence — ingesting global signals via LexisNexis
                        and transforming them into prioritised, actionable foresight for enterprise decision-making.
                    </p>

                    {/* Single CTA */}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'fadeUp 0.6s 0.24s ease both' }}>
                        <button onClick={() => nav('/global-risk-radar')} style={{ background: '#00338D', color: '#fff', border: 'none', borderRadius: 8, padding: '14px 36px', fontSize: 15, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', boxShadow: '0 4px 18px rgba(0,51,141,0.32)', transition: 'all 0.22s', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#002870'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#00338D'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                            Explore Platform →
                        </button>
                        <button onClick={() => nav('/signin')} style={{ background: '#fff', color: '#00338D', border: '1.5px solid #00338D', borderRadius: 8, padding: '13px 36px', fontSize: 15, fontWeight: 700, fontFamily: "'Rajdhani',sans-serif", cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,51,141,0.1)', transition: 'all 0.22s', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#EBF4FD'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#fff'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}>
                            Sign In
                        </button>
                    </div>

                    {/* Stats */}
                    <div style={{ marginTop: 52, display: 'flex', alignItems: 'center', gap: 28, animation: 'fadeUp 0.6s 0.32s ease both', flexWrap: 'wrap' }}>
                        {[['70+', 'Events'], ['14', 'Domains'], ['Live', 'Feed'], ['6', 'Sectors']].map(([v, l], i, arr) => (
                            <div key={v + l} style={{ display: 'contents' }}>
                                <div style={{ textAlign: 'center' as const }}>
                                    <div style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 26, fontWeight: 700, color: '#00338D', lineHeight: 1 }}>{v}</div>
                                    <div style={{ fontSize: 9, color: '#94A3B8', marginTop: 3, letterSpacing: '0.1em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace" }}>{l}</div>
                                </div>
                                {i < arr.length - 1 && <div style={{ width: 1, height: 28, background: '#E2E8F0' }} />}
                            </div>
                        ))}
                    </div>

                    {/* Data source badge */}
                    <div style={{ marginTop: 24, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 6, background: 'rgba(0,51,141,0.04)', border: '1px solid rgba(0,51,141,0.1)', animation: 'fadeUp 0.6s 0.4s ease both' }}>
                        <span style={{ fontSize: 9, color: '#64748B', fontFamily: "'JetBrains Mono',monospace", letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>Data powered by</span>
                        <img src={lexisLogo} alt="LexisNexis" style={{ height: 16, width: 'auto', opacity: 0.85 }} />
                    </div>
                </div>
            </section>

            {/* ── ABOUT K-LYNX ── */}
            <section style={{ background: '#fff', borderTop: '1px solid #E8EDF5', borderBottom: '1px solid #E8EDF5', padding: '64px 56px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
                    <div>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.16em', color: '#0091DA', textTransform: 'uppercase' as const, marginBottom: 10 }}>About K-LYNX</div>
                        <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 28, fontWeight: 700, color: '#00205B', letterSpacing: '0.04em', textTransform: 'uppercase' as const, marginBottom: 14 }}>Interconnected Risk Intelligence</h2>
                        <p style={{ color: '#64748B', fontSize: 14, lineHeight: 1.82, fontFamily: "'Sora',sans-serif", textAlign: 'justify' }}>
                            Traditional risk assessment treats risks in isolation. In reality, all risks are interconnected. K-LYNX reveals how risks amplify each other across your enterprise — turning siloed thinking into systemic insight. Every risk is scored not just on severity, but on how it cascades through supply chains, markets, and regulatory landscapes.
                        </p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                        {[
                            { Icon: Globe, label: 'Global Coverage', desc: 'LexisNexis news ingestion across 10,000+ sources worldwide' },
                            { Icon: BrainCircuit, label: 'AI-Powered', desc: 'Embedding-based risk matching with minimal LLM usage' },
                            { Icon: TrendingUp, label: 'Dynamic Ranking', desc: 'Top 10 risks rotate by live news velocity every 4 hours' },
                            { Icon: Radar, label: 'Emerging Signals', desc: 'Detects unmatched articles indicating new risk categories' },
                        ].map(item => (
                            <div key={item.label} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '16px 14px' }}>
                                <div style={{ width: 32, height: 32, borderRadius: 7, background: '#00338D', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                                    <item.Icon size={16} strokeWidth={2} />
                                </div>
                                <div style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 14, fontWeight: 700, color: '#00205B', letterSpacing: '0.04em', textTransform: 'uppercase' as const, marginBottom: 4 }}>{item.label}</div>
                                <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.5, fontFamily: "'Sora',sans-serif" }}>{item.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CAPABILITIES ── */}
            <section style={{ padding: '96px 56px', background: '#FFFFFF', borderTop: '1px solid #E8EDF5' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                    <div style={{ marginBottom: 56, maxWidth: 620 }}>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.16em', color: '#0091DA', textTransform: 'uppercase' as const, marginBottom: 14, fontWeight: 600 }}>Platform Capabilities</div>
                        <h2 style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 'clamp(32px,5vw,48px)', fontWeight: 700, color: '#00205B', letterSpacing: '0.02em', marginBottom: 18, lineHeight: 1.15 }}>Intelligence at Every Layer</h2>
                        <p style={{ color: '#64748B', fontSize: 15, lineHeight: 1.8, fontWeight: 400, fontFamily: "'Sora',sans-serif", margin: 0 }}>From breaking news to board-ready insights in hours, not weeks. K-LYNX turns information overload into strategic clarity.</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
                        <CapabilityCard Icon={Globe} title="Real-Time Risk Intelligence" desc="Continuous ingestion of global news signals, scored and mapped to structured risk taxonomies across 6 sectors and 14 structural domains." />
                        <CapabilityCard Icon={BrainCircuit} title="AI-Powered Analysis" desc="Intelligent systems automatically connect global events to enterprise risks. Continuous learning from market signals ensures your risk register stays ahead of emerging threats." />
                        <CapabilityCard Icon={TrendingUp} title="Sector-Specific Insights" desc="Each sector has a dynamic Top 10 risk radar that rotates based on live news velocity. Risks rise and fall as the world changes." />
                        <CapabilityCard Icon={Radar} title="Enterprise-Grade Governance" desc="Governed risk registers with audit trails, Watch List alerts for emerging threats, and client-specific profiling that personalises every score." />
                    </div>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer style={{ padding: '28px 56px', background: '#00205B', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <img src="/KPMG.svg" alt="KPMG" style={{ height: 22, width: 'auto', filter: 'brightness(0) invert(1)', opacity: 0.65 }} />
                    <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.2)' }} />
                    <span style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.2em' }}>K-LYNX</span>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: "'Sora',sans-serif" }}>Risk Intelligence Radar</span>
                </div>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontFamily: "'Sora',sans-serif" }}>© 2026 KPMG. Confidential.</span>
            </footer>
        </>
    )
}

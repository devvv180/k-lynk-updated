
// ── AssetRegistry.tsx ─────────────────────────────────────────────────────────
import { useNavigate } from 'react-router-dom'
export default function AssetRegistry() {
    return (
        <div style={{ animation: 'fadeUp .35s ease both' }}>
            <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 9, color: '#6B2D8B', letterSpacing: '.14em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>Asset_Registry · Pro · Subscription Only</div>
                <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 22, fontWeight: 700, color: '#00205B', letterSpacing: '-0.02em', marginBottom: 3 }}>Enterprise Asset Registry</h1>
                <p style={{ color: '#8A96A8', fontSize: 12 }}>Complete inventory of enterprise assets mapped to risk exposure and control status</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
                {[
                    { label: 'Asset Inventory', desc: 'Centralised registry of physical, digital, and financial assets with metadata', icon: '📁', color: '#005EB8' },
                    { label: 'Risk Mapping', desc: 'Each asset mapped to relevant risk events, domains, and severity levels', icon: '◎', color: '#C53030' },
                    { label: 'Control Status', desc: 'Live control effectiveness ratings and gap analysis per asset class', icon: '✓', color: '#38A169' },
                    { label: 'Ownership Tracking', desc: 'Asset owner assignment with accountability trails and review cadences', icon: '👤', color: '#6B2D8B' },
                    { label: 'Valuation Engine', desc: 'Financial impact modelling for asset loss or impairment scenarios', icon: '💰', color: '#B7791F' },
                    { label: 'Audit Trail', desc: 'Immutable log of all asset changes, risk assignments, and sign-offs', icon: '🔍', color: '#00A3E0' },
                ].map((c, i) => (
                    <div key={i} className="k-card" style={{ borderLeft: `3px solid ${c.color}` }}>
                        <div style={{ fontSize: 22, marginBottom: 12 }}>{c.icon}</div>
                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 600, color: '#00205B', marginBottom: 7 }}>{c.label}</div>
                        <div style={{ fontSize: 12, color: '#8A96A8', lineHeight: 1.65 }}>{c.desc}</div>
                    </div>
                ))}
            </div>
            <div className="k-card" style={{ background: 'linear-gradient(135deg,#EEF2FF,#F5F3FF)', border: '1px solid #C4B5FD', textAlign: 'center' as const, padding: '36px 24px' }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>🔒</div>
                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, color: '#00205B', marginBottom: 8 }}>Asset Registry is subscription-only</div>
                <div style={{ fontSize: 13, color: '#4A5568', marginBottom: 20, maxWidth: 440, margin: '0 auto 20px' }}>This module requires an active K-LYNX Pro subscription. Contact your KPMG engagement partner to get access, or sign in if you already have credentials.</div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' as const }}>
                    <button className="k-btn k-btn-primary" style={{ padding: '10px 28px', fontSize: 13 }}>Sign In to Access →</button>
                    <button className="k-btn k-btn-outline" style={{ padding: '10px 28px', fontSize: 13, border: '1.5px solid #005EB8' }}>Contact KPMG</button>
                </div>
            </div>
        </div>
    )
}

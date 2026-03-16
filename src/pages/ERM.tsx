// ── ERM.tsx ──────────────────────────────────────────────────────────────────
import { useNavigate } from 'react-router-dom'

export default function ERM() {
    return (
        <div style={{ animation: 'fadeUp .35s ease both' }}>
            <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 9, color: '#6B2D8B', letterSpacing: '.14em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>ERM · Pro · Subscription</div>
                <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 22, fontWeight: 700, color: '#00205B', letterSpacing: '-0.02em', marginBottom: 3 }}>Enterprise Risk Management</h1>
                <p style={{ color: '#8A96A8', fontSize: 12 }}>Holistic enterprise-wide risk register, heat maps, and board reporting</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
                {[
                    { label: 'Risk Register', desc: 'Centralised log of all identified enterprise risks with owners and status', icon: '📋', color: '#005EB8' },
                    { label: 'Heat Map', desc: 'Two-dimensional likelihood vs impact matrix across all risk categories', icon: '🗺', color: '#6B2D8B' },
                    { label: 'Board Reporting', desc: 'Auto-generated executive dashboards and committee-ready risk summaries', icon: '📊', color: '#00A3E0' },
                    { label: 'Control Testing', desc: 'Evidence-based testing of risk controls with audit trail', icon: '✓', color: '#38A169' },
                    { label: 'Risk Appetite', desc: 'Define and monitor risk appetite thresholds with real-time breach alerts', icon: '◎', color: '#C05621' },
                    { label: 'Scenario Planning', desc: 'Monte Carlo simulations and stress-test scenarios across risk portfolios', icon: '⚡', color: '#C53030' },
                ].map((c, i) => (
                    <div key={i} className="k-card" style={{ borderLeft: `3px solid ${c.color}` }}>
                        <div style={{ fontSize: 22, marginBottom: 12 }}>{c.icon}</div>
                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 14, fontWeight: 600, color: '#00205B', marginBottom: 7 }}>{c.label}</div>
                        <div style={{ fontSize: 12, color: '#8A96A8', lineHeight: 1.65 }}>{c.desc}</div>
                    </div>
                ))}
            </div>
            <div className="k-card" style={{ background: 'linear-gradient(135deg,#EBF4FD,#EEF2FF)', border: '1px solid #BEE3F8', textAlign: 'center' as const, padding: '36px 24px' }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>🔒</div>
                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, color: '#00205B', marginBottom: 8 }}>Full ERM module available in Pro</div>
                <div style={{ fontSize: 13, color: '#4A5568', marginBottom: 20, maxWidth: 440, margin: '0 auto 20px' }}>This module is live in production. Contact your KPMG engagement partner or sign in with your subscription credentials to access the full risk register and reporting suite.</div>
                <button className="k-btn k-btn-primary" style={{ padding: '10px 28px', fontSize: 13 }}>Sign In to Access →</button>
            </div>
        </div>
    )
}
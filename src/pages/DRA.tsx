// ── DRA.tsx ──────────────────────────────────────────────────────────────────
import { useNavigate } from 'react-router-dom'
export default function DRA() {
    return (
        <div style={{ animation: 'fadeUp .35s ease both' }}>
            <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 9, color: '#6B2D8B', letterSpacing: '.14em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>DRA · Pro · Subscription</div>
                <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 22, fontWeight: 700, color: '#00205B', letterSpacing: '-0.02em', marginBottom: 3 }}>Dynamic Risk Assessment</h1>
                <p style={{ color: '#8A96A8', fontSize: 12 }}>Real-time AI-driven risk scoring with live signal ingestion and adaptive thresholds</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
                {[
                    { label: 'Live Signal Scoring', desc: 'Continuous AI scoring of incoming global events against your risk framework', icon: '⚡', color: '#C53030' },
                    { label: 'Adaptive Thresholds', desc: 'Machine learning models that adapt risk thresholds based on historic patterns', icon: '◈', color: '#005EB8' },
                    { label: 'Trigger Alerts', desc: 'Configurable real-time alerts when risk scores breach defined levels', icon: '🔔', color: '#6B2D8B' },
                    { label: 'Trend Analysis', desc: '30/60/90-day risk velocity tracking across all structural domains', icon: '📈', color: '#00A3E0' },
                    { label: 'Correlation Engine', desc: 'Cross-domain risk correlation to identify compounding threat clusters', icon: '⬡', color: '#38A169' },
                    { label: 'Forecast Model', desc: 'Probabilistic 90-day risk outlook using historical event and severity data', icon: '🎯', color: '#C05621' },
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
                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, color: '#00205B', marginBottom: 8 }}>Full DRA module available in Pro</div>
                <div style={{ fontSize: 13, color: '#4A5568', marginBottom: 20, maxWidth: 440, margin: '0 auto 20px' }}>Sign in with your subscription credentials to access live adaptive risk scoring, alert configuration, and the 90-day forecast model.</div>
                <button className="k-btn k-btn-primary" style={{ padding: '10px 28px', fontSize: 13 }}>Sign In to Access →</button>
            </div>
        </div>
    )
}
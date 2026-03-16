import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SignInPage() {
    const nav = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        if (!email || !password) { setError('Please enter your email and password.'); return }
        setLoading(true)
        setTimeout(() => {
            localStorage.setItem('klynx_auth', 'true')
            nav('/erm')
        }, 800)
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #F7F9FC 0%, #EBF4FD 50%, #F0F4FF 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Sora', sans-serif",
            position: 'relative',
        }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#F7F9FC;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;}
        .si-input{width:100%;background:#fff;border:1.5px solid #E2E8F0;border-radius:9px;padding:11px 14px;color:#1A2340;font-family:'Sora',sans-serif;font-size:13px;outline:none;transition:border-color .2s,box-shadow .2s;}
        .si-input:focus{border-color:#005EB8;box-shadow:0 0 0 3px rgba(0,94,184,.09);}
        .si-input::placeholder{color:#A0AEC0;}
      `}</style>

            {/* Back link */}
            <div style={{ position: 'absolute', top: 24, left: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => nav('/global-risk-radar')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8A96A8" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
                <span style={{ fontSize: 12, color: '#8A96A8' }}>Back to Global Risk Radar</span>
            </div>

            {/* Card */}
            <div style={{
                width: '100%', maxWidth: 440,
                background: '#fff', borderRadius: 20,
                border: '1px solid #E2E8F0',
                padding: '40px 40px',
                boxShadow: '0 8px 32px rgba(0,32,91,0.08), 0 1px 3px rgba(0,0,0,0.04)',
                animation: 'fadeUp .5s ease both',
            }}>

                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                    <div style={{
                        width: 44, height: 44, borderRadius: 11,
                        background: 'linear-gradient(135deg, #005EB8 0%, #00A3E0 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(0,94,184,0.3)',
                    }}>
                        <span style={{ color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>KPMG</span>
                    </div>
                    <div>
                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 17, fontWeight: 700, color: '#00205B', letterSpacing: 2.5, lineHeight: 1.1 }}>K-LYNX</div>
                        <div style={{ fontSize: 8, color: '#A0AEC0', letterSpacing: 3, fontFamily: "'JetBrains Mono',monospace" }}>RISK INTELLIGENCE</div>
                    </div>
                </div>

                <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 22, fontWeight: 700, color: '#00205B', marginBottom: 6, letterSpacing: '-0.02em' }}>
                    Welcome back
                </h1>
                <p style={{ color: '#8A96A8', fontSize: 13, marginBottom: 28, lineHeight: 1.6 }}>
                    Sign in to access ERM, DRA, and Asset Registry modules
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div>
                        <label style={{ fontSize: 10, color: '#005EB8', letterSpacing: '.1em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 7, fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                            Email
                        </label>
                        <input className="si-input" type="email" placeholder="you@kpmg.com"
                            value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                            <label style={{ fontSize: 10, color: '#005EB8', letterSpacing: '.1em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>Password</label>
                            <span style={{ fontSize: 11, color: '#00A3E0', cursor: 'pointer' }}>Forgot password?</span>
                        </div>
                        <input className="si-input" type="password" placeholder="••••••••"
                            value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>

                    {error && (
                        <div style={{ padding: '9px 13px', background: '#FFF5F5', border: '1px solid #FED7D7', borderRadius: 8, fontSize: 12, color: '#C53030' }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', background: loading ? '#90CDF4' : '#005EB8',
                            color: '#fff', border: 'none', borderRadius: 10,
                            padding: '12px', fontSize: 13, fontWeight: 600,
                            fontFamily: "'Sora',sans-serif", cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            transition: 'all .2s',
                            boxShadow: loading ? 'none' : '0 4px 14px rgba(0,94,184,0.3)',
                            marginTop: 4,
                        }}
                    >
                        {loading ? (
                            <>
                                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                                Signing in…
                            </>
                        ) : 'Access Dashboard →'}
                    </button>
                </form>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
                    <div style={{ flex: 1, height: 1, background: '#EDF2F7' }} />
                    <span style={{ fontSize: 11, color: '#A0AEC0' }}>or</span>
                    <div style={{ flex: 1, height: 1, background: '#EDF2F7' }} />
                </div>

                {/* SSO */}
                <button
                    onClick={() => { localStorage.setItem('klynx_auth', 'true'); nav('/erm') }}
                    style={{
                        width: '100%', background: '#fff', border: '1.5px solid #E2E8F0',
                        borderRadius: 10, padding: '11px', fontSize: 13, fontWeight: 500,
                        fontFamily: "'Sora',sans-serif", cursor: 'pointer', color: '#4A5568',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        transition: 'all .2s',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#005EB8'; (e.currentTarget as HTMLElement).style.color = '#005EB8' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; (e.currentTarget as HTMLElement).style.color = '#4A5568' }}
                >
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, background: '#005EB8', color: '#fff', padding: '2px 6px', borderRadius: 3, letterSpacing: 1 }}>KPMG</span>
                    Continue with KPMG SSO
                </button>

                <p style={{ textAlign: 'center' as const, marginTop: 22, color: '#8A96A8', fontSize: 12 }}>
                    Don't have access?{' '}
                    <span style={{ color: '#005EB8', cursor: 'pointer', fontWeight: 500 }} onClick={() => nav('/global-risk-radar')}>
                        Use Free Tier →
                    </span>
                </p>

                {/* Free tier note */}
                <div style={{ marginTop: 20, padding: '12px 14px', background: '#F0FFF4', border: '1px solid #C6F6D5', borderRadius: 9 }}>
                    <div style={{ fontSize: 11, color: '#276749', lineHeight: 1.6 }}>
                        <strong>Free access:</strong> Global Risk Radar and Sector Risk Radar are available without sign-in. Pro modules (ERM, DRA, Asset Registry) require subscription.
                    </div>
                </div>
            </div>
        </div>
    )
}

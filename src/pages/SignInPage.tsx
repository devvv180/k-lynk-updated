import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SignInPage() {
    const nav = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setTimeout(() => nav('/dashboard'), 800)
    }

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        :root{
          --kpmg-blue:#00308F;
          --kpmg-light:#005EB8;
          --kpmg-sky:#00A2E4;
          --kpmg-cyan:#4BD2FF;
          --bg:#020B18;
          --bg2:#040F1E;
          --text:#E8F4FF;
          --muted:rgba(200,225,255,0.55);
          --border:rgba(0,94,184,0.22);
        }
        body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
        @keyframes shimmer{0%{background-position:-200% center;}100%{background-position:200% center;}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}

        .signin-input{
          width:100%;
          background:rgba(0,94,184,0.08);
          border:1px solid rgba(0,94,184,0.25);
          border-radius:10px;
          padding:13px 16px;
          color:#E8F4FF;
          font-family:'DM Sans',sans-serif;
          font-size:14px;
          outline:none;
          transition:all 0.25s;
        }
        .signin-input:focus{
          border-color:rgba(0,162,228,0.7);
          background:rgba(0,94,184,0.14);
          box-shadow:0 0 0 3px rgba(0,162,228,0.12);
        }
        .signin-input::placeholder{color:rgba(200,225,255,0.3);}

        .btn-kpmg{
          position:relative;overflow:hidden;width:100%;
          background:linear-gradient(135deg,#005EB8 0%,#00A2E4 100%);
          color:#fff;border:none;padding:14px;border-radius:10px;
          font-family:'Rajdhani',sans-serif;font-size:16px;font-weight:700;
          letter-spacing:2px;text-transform:uppercase;cursor:pointer;
          transition:all 0.3s;
          box-shadow:0 8px 32px rgba(0,94,184,0.4),inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .btn-kpmg::before{
          content:'';position:absolute;inset:0;
          background:linear-gradient(135deg,transparent 40%,rgba(255,255,255,0.15) 50%,transparent 60%);
          background-size:200% 100%;animation:shimmer 3s infinite;
        }
        .btn-kpmg:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 16px 48px rgba(0,94,184,0.55);}
        .btn-kpmg:disabled{opacity:0.7;cursor:not-allowed;}
      `}</style>

            {/* Background */}
            <div style={{
                minHeight: '100vh', position: 'relative',
                background: 'linear-gradient(135deg,#020B18 0%,#030E1C 60%,#020A16 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
            }}>

                {/* Grid */}
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.35,
                    backgroundImage: `linear-gradient(rgba(0,94,184,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(0,94,184,0.07) 1px,transparent 1px)`,
                    backgroundSize: '48px 48px',
                }} />

                {/* Glow orbs */}
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none',
                    background: `
            radial-gradient(ellipse 50% 60% at 80% 50%,rgba(0,94,184,0.1) 0%,transparent 70%),
            radial-gradient(ellipse 30% 40% at 10% 30%,rgba(0,162,228,0.07) 0%,transparent 60%)
          `,
                }} />

                {/* Back to home */}
                <div
                    onClick={() => nav('/')}
                    style={{
                        position: 'absolute', top: 24, left: 32,
                        display: 'flex', alignItems: 'center', gap: 12,
                        cursor: 'pointer', opacity: 0.8, transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
                >
                    <span style={{ color: 'rgba(0,162,228,0.7)', fontSize: 18 }}>←</span>
                    <div style={{
                        background: 'linear-gradient(135deg,#005EB8,#00A2E4)',
                        color: '#fff', fontFamily: 'Rajdhani,sans-serif',
                        fontWeight: 700, fontSize: 11, padding: '3px 9px',
                        borderRadius: 4, letterSpacing: 1.5,
                    }}>KPMG</div>
                    <span style={{
                        fontFamily: 'Rajdhani,sans-serif', fontSize: 18,
                        fontWeight: 700, letterSpacing: 3, color: '#E8F4FF',
                    }}>K-LYNX</span>
                </div>

                {/* Card */}
                <div style={{
                    width: '100%', maxWidth: 460,
                    background: 'linear-gradient(135deg,rgba(0,94,184,0.1) 0%,rgba(2,11,24,0.95) 100%)',
                    border: '1px solid rgba(0,94,184,0.28)',
                    borderRadius: 20, padding: '48px 44px',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,162,228,0.08), inset 0 1px 0 rgba(0,162,228,0.15)',
                    position: 'relative', overflow: 'hidden',
                    animation: 'fadeUp 0.6s ease both',
                    zIndex: 1,
                }}>

                    {/* Top shimmer line */}
                    <div style={{
                        position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
                        background: 'linear-gradient(90deg,transparent,rgba(0,162,228,0.6),transparent)',
                    }} />

                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
                        <div style={{
                            width: 40, height: 40, borderRadius: 10,
                            background: 'linear-gradient(135deg,#005EB8,#00A2E4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'Rajdhani,sans-serif', fontWeight: 700, fontSize: 11,
                            color: '#fff', letterSpacing: 1,
                            boxShadow: '0 4px 16px rgba(0,94,184,0.4)',
                        }}>KPMG</div>
                        <div>
                            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 16, fontWeight: 700, letterSpacing: 3, lineHeight: 1.1 }}>K-LYNX</div>
                            <div style={{ fontSize: 8, color: 'var(--muted)', letterSpacing: 2 }}>RISK INTELLIGENCE RADAR</div>
                        </div>
                    </div>

                    <h1 style={{
                        fontFamily: 'Rajdhani,sans-serif', fontSize: 34, fontWeight: 700,
                        marginBottom: 8, letterSpacing: 1,
                        background: 'linear-gradient(135deg,#E8F4FF,#4BD2FF)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>Welcome back</h1>
                    <p style={{ color: 'var(--muted)', marginBottom: 36, fontSize: 14, lineHeight: 1.6 }}>
                        Sign in to your Risk Intelligence Radar
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div>
                            <label style={{
                                fontSize: 11, color: 'rgba(0,162,228,0.8)', letterSpacing: 2,
                                textTransform: 'uppercase' as const, display: 'block', marginBottom: 8,
                                fontFamily: 'Rajdhani,sans-serif', fontWeight: 600,
                            }}>Email</label>
                            <input
                                className="signin-input"
                                type="email"
                                placeholder="you@kpmg.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <label style={{
                                    fontSize: 11, color: 'rgba(0,162,228,0.8)', letterSpacing: 2,
                                    textTransform: 'uppercase' as const,
                                    fontFamily: 'Rajdhani,sans-serif', fontWeight: 600,
                                }}>Password</label>
                                <span style={{ fontSize: 12, color: 'var(--kpmg-cyan)', cursor: 'pointer', opacity: 0.8 }}>
                                    Forgot password?
                                </span>
                            </div>
                            <input
                                className="signin-input"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button className="btn-kpmg" type="submit" disabled={loading} style={{ marginTop: 8 }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                                    <span style={{
                                        width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: '#fff', borderRadius: '50%',
                                        animation: 'spin 0.7s linear infinite', display: 'inline-block',
                                    }} />
                                    Signing in...
                                </span>
                            ) : 'Access Dashboard →'}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '28px 0' }}>
                        <div style={{ flex: 1, height: 1, background: 'rgba(0,94,184,0.2)' }} />
                        <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1 }}>OR</span>
                        <div style={{ flex: 1, height: 1, background: 'rgba(0,94,184,0.2)' }} />
                    </div>

                    {/* SSO button */}
                    <button
                        type="button"
                        onClick={() => nav('/dashboard')}
                        style={{
                            width: '100%', background: 'transparent',
                            border: '1px solid rgba(0,94,184,0.35)',
                            borderRadius: 10, padding: '12px',
                            color: '#4BD2FF', fontFamily: 'Rajdhani,sans-serif',
                            fontSize: 14, fontWeight: 600, letterSpacing: 1.5,
                            textTransform: 'uppercase' as const, cursor: 'pointer',
                            transition: 'all 0.3s',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.background = 'rgba(0,94,184,0.12)'
                            e.currentTarget.style.borderColor = 'rgba(0,162,228,0.6)'
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.background = 'transparent'
                            e.currentTarget.style.borderColor = 'rgba(0,94,184,0.35)'
                        }}
                    >
                        Continue with KPMG SSO
                    </button>

                    <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--muted)', fontSize: 13 }}>
                        Don't have access?{' '}
                        <span style={{ color: 'var(--kpmg-cyan)', cursor: 'pointer', fontWeight: 500 }}>
                            Request Demo
                        </span>
                    </p>

                    {/* Bottom shimmer */}
                    <div style={{
                        position: 'absolute', bottom: 0, left: '15%', right: '15%', height: 1,
                        background: 'linear-gradient(90deg,transparent,rgba(0,94,184,0.4),transparent)',
                    }} />
                </div>
            </div>
        </>
    )
}
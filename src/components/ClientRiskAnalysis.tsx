import { useState } from 'react'
import { riskEvents } from '../data/riskData'

/* ── Types ──────────────────────────────────────────────────────────────── */
interface MappedRisk {
    headline: string
    domain: string
    theme: string
    severity: number
    function_impacted: string
    sub_function: string
    mechanism: string
    urgency: 'Critical' | 'High' | 'Medium' | 'Low'
}

interface AnalysisResult {
    client_name: string
    industry: string
    summary: string
    total_relevant: number
    critical: number
    high: number
    medium: number
    mapped_risks: MappedRisk[]
    geo_exposure: string
    financial_exposure: string
    operational_exposure: string
}

/* ── helpers ─────────────────────────────────────────────────────────────── */
const sevColor = (s: number) =>
    s >= 0.8 ? '#E53E3E' : s >= 0.6 ? '#DD6B20' : s >= 0.4 ? '#D69E2E' : '#38A169'
const urgClass = (u: string) =>
    u === 'Critical' ? 'kb-c' : u === 'High' ? 'kb-h' : u === 'Medium' ? 'kb-m' : 'kb-l'

/* ── Call Anthropic API to map transcript → risk events ───────────────────
   The model receives:
   1. The client transcript
   2. All 70 risk events as JSON
   It returns a structured JSON analysis mapping which events affect which
   client function (Operations / Finance / Strategy / Compliance) and why.
────────────────────────────────────────────────────────────────────────── */
async function analyseTranscript(transcript: string): Promise<AnalysisResult> {
    const eventsJson = JSON.stringify(
        riskEvents.map(e => ({
            index: e.event_index,
            headline: e.headline,
            domain: e.structural_domain,
            theme: e.internal_theme,
            severity: e.severity_score,
        })),
        null, 2
    )

    const systemPrompt = `You are a KPMG enterprise risk analyst. Your job is to analyse a client business transcript and map global risk events to the client's specific business functions.

You will receive:
1. A client transcript describing their business
2. A list of global risk events with severity scores

You must return ONLY valid JSON with this exact structure (no markdown, no preamble):
{
  "client_name": "extracted client/company name or 'Unknown Client'",
  "industry": "inferred industry sector",
  "summary": "2-sentence executive summary of client risk profile",
  "total_relevant": <number of relevant events>,
  "critical": <count of critical severity mapped risks>,
  "high": <count of high severity mapped risks>,
  "medium": <count of medium severity mapped risks>,
  "geo_exposure": "1-line description of geographic risk exposure",
  "financial_exposure": "1-line description of financial risk exposure",
  "operational_exposure": "1-line description of operational risk exposure",
  "mapped_risks": [
    {
      "headline": "<event headline>",
      "domain": "<structural domain>",
      "theme": "<internal theme>",
      "severity": <0.0-1.0>,
      "function_impacted": "Operations | Finance | Strategy | Compliance | HR",
      "sub_function": "e.g. Supply Chain | FX/Treasury | Market Access | Regulatory | Talent",
      "mechanism": "1-sentence: exactly how this event impacts the client based on their transcript",
      "urgency": "Critical | High | Medium | Low"
    }
  ]
}

Rules:
- Only include events that are genuinely relevant to the client's described business
- Map each risk to the most affected business function
- The mechanism must be specific to the client's context from the transcript
- Return 5-15 mapped risks maximum
- Sort by urgency (Critical first) then severity descending`

    const userPrompt = `CLIENT TRANSCRIPT:
${transcript}

GLOBAL RISK EVENTS DATABASE:
${eventsJson}

Analyse the transcript and return the JSON mapping.`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1000,
            system: systemPrompt,
            messages: [{ role: 'user', content: userPrompt }],
        }),
    })

    const data = await response.json()
    const text = data.content?.map((c: { type: string; text?: string }) => c.type === 'text' ? c.text : '').join('') || ''
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean) as AnalysisResult
}

/* ── Sample transcripts ───────────────────────────────────────────────────── */
const SAMPLES = [
    {
        label: 'Pharma MNC',
        text: `Company: GlobalPharma Ltd.
We are a multinational pharmaceutical company with manufacturing operations in India and China, primarily selling into US and European markets. Our API sourcing is 60% from Chinese suppliers. We have significant cross-border payment flows in EUR and USD, and our logistics rely heavily on air freight from Eastern Europe. We are currently expanding our GCC clinical trial operations in UAE and Saudi Arabia. Key concerns are our regulatory approval timelines with the FDA and EMA, and our exposure to Russian-linked raw material suppliers for certain excipients.`,
    },
    {
        label: 'Energy Firm',
        text: `Company: EastEnergy Corp
We are an energy trading company operating across Eastern Europe and the Middle East. We source natural gas from Russian pipelines and resell to industrial clients in Germany, Poland and Turkey. We have EUR-denominated contracts and USD-settled spot trades. Our treasury is exposed to ruble-linked settlement risk. We have a small office in Kyiv which we are trying to evacuate staff from. Compliance with EU sanctions is a top priority for our board.`,
    },
    {
        label: 'Tech Company',
        text: `Company: TechNova Systems
We are a B2B software company selling cybersecurity solutions to financial institutions across US, UK, UAE and India. Our cloud infrastructure runs on US data centres. We have seen a significant spike in inbound attack attempts on our client base in the last 3 months. Our sales pipeline in Russia has gone to zero. We have a development team in Ukraine. Our key concern is supply chain security and being compliant with new US export controls on encryption software.`,
    },
]

/* ── Risk card ───────────────────────────────────────────────────────────── */
function RiskCard({ r, i }: { r: MappedRisk; i: number }) {
    const col = sevColor(r.severity)
    const cls = urgClass(r.urgency)
    const fnColor: Record<string, string> = {
        Operations: '#3182CE', Finance: '#D69E2E', Strategy: '#805AD5',
        Compliance: '#DD6B20', HR: '#38A169',
    }
    return (
        <div style={{ background: 'rgba(0,94,184,0.05)', border: `1px solid ${col}22`, borderLeft: `3px solid ${col}`, borderRadius: 10, padding: '14px 16px', animation: `fadeUp .35s ${i * 0.06}s ease both` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
                    <span className={`kb ${cls}`}>{r.urgency}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 20, fontSize: 9, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace", background: `${fnColor[r.function_impacted] || '#3182CE'}18`, color: fnColor[r.function_impacted] || '#3182CE', border: `1px solid ${fnColor[r.function_impacted] || '#3182CE'}28` }}>
                        {r.function_impacted}
                    </span>
                    <span style={{ fontSize: 9, color: 'rgba(140,170,200,0.4)', background: 'rgba(0,94,184,0.08)', padding: '2px 7px', borderRadius: 4, fontFamily: "'JetBrains Mono',monospace" }}>{r.sub_function}</span>
                </div>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600, color: col, flexShrink: 0 }}>{r.severity.toFixed(2)}</span>
            </div>

            <div style={{ fontSize: 12, fontWeight: 500, color: '#E2EBF6', lineHeight: 1.55, marginBottom: 7 }}>{r.headline}</div>
            <div style={{ fontSize: 11, color: 'rgba(0,163,224,0.7)', lineHeight: 1.6, fontStyle: 'italic', marginBottom: 8 }}>"{r.mechanism}"</div>
            <div style={{ fontSize: 10, color: 'rgba(140,170,200,0.4)' }}>{r.domain}</div>
            <div style={{ marginTop: 8, height: 2, borderRadius: 2, background: 'rgba(255,255,255,0.04)' }}>
                <div style={{ height: '100%', width: `${r.severity * 100}%`, background: col, borderRadius: 2 }} />
            </div>
        </div>
    )
}

/* ── Main ───────────────────────────────────────────────────────────────── */
export default function ClientRiskAnalysis() {
    const [transcript, setTranscript] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [filter, setFilter] = useState('All')

    async function run() {
        if (!transcript.trim()) { setError('Please paste a client transcript first.'); return }
        setLoading(true); setError(''); setResult(null)
        try {
            const r = await analyseTranscript(transcript)
            setResult(r)
        } catch (e) {
            setError(`Analysis failed: ${e instanceof Error ? e.message : String(e)}`)
        } finally {
            setLoading(false)
        }
    }

    const functions = result ? ['All', ...new Set(result.mapped_risks.map(r => r.function_impacted))] : []
    const shown = result ? (filter === 'All' ? result.mapped_risks : result.mapped_risks.filter(r => r.function_impacted === filter)) : []

    return (
        <div style={{ animation: 'fadeUp .4s ease both' }}>
            {/* Header */}
            <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 9, color: '#00A3E0', letterSpacing: '.14em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>AI-Powered · Client-Specific</div>
                <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 24, fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 4 }}>Client Risk Analysis</h1>
                <p style={{ color: 'rgba(140,170,200,0.5)', fontSize: 12 }}>Paste a client business transcript and the AI will map global risk events to their specific business functions</p>
            </div>

            {/* How it works */}
            <div className="kc" style={{ marginBottom: 16, padding: '14px 18px', background: 'rgba(0,32,91,0.2)' }}>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' as const }}>
                    {[
                        { n: '1', t: 'Paste Transcript', d: 'Describe the client — industry, geography, supply chain, financials' },
                        { n: '2', t: 'AI Mapping', d: 'Claude reads 70 risk events and maps relevant ones to business functions' },
                        { n: '3', t: 'Function Breakdown', d: 'See which of Operations, Finance, Strategy, Compliance are exposed' },
                    ].map(s => (
                        <div key={s.n} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', minWidth: 180 }}>
                            <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,94,184,0.2)', border: '1px solid rgba(0,163,224,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 10, color: '#00A3E0', fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>{s.n}</div>
                            <div>
                                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{s.t}</div>
                                <div style={{ fontSize: 11, color: 'rgba(140,170,200,0.45)', lineHeight: 1.5 }}>{s.d}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Transcript input */}
            <div className="kc" style={{ marginBottom: 16 }}>
                <div className="kl" style={{ marginBottom: 8 }}>Client Business Transcript</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' as const }}>
                    {SAMPLES.map(s => (
                        <button key={s.label} onClick={() => setTranscript(s.text)}
                            style={{ background: 'rgba(0,94,184,0.1)', border: '1px solid rgba(0,94,184,0.22)', borderRadius: 6, padding: '5px 11px', color: '#00A3E0', fontSize: 11, cursor: 'pointer', fontFamily: "'Sora',sans-serif", transition: 'all .18s' }}>
                            Use sample: {s.label}
                        </button>
                    ))}
                </div>
                <textarea
                    value={transcript}
                    onChange={e => setTranscript(e.target.value)}
                    placeholder="Paste the client business transcript here...

Example: 'We are a pharmaceutical company with manufacturing in India, selling to US and EU markets. Our API supply chain is 70% China-sourced. We have EUR-denominated contracts...'

The AI will extract the client's business context and map relevant global risk events to their specific functions."
                    style={{ width: '100%', minHeight: 140, background: 'rgba(0,94,184,0.06)', border: '1px solid rgba(0,94,184,0.18)', borderRadius: 9, padding: '12px 14px', color: '#E2EBF6', fontSize: 12, fontFamily: "'Sora',sans-serif", outline: 'none', resize: 'vertical', lineHeight: 1.65, transition: 'border-color .2s' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,163,224,0.45)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(0,94,184,0.18)'}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                    <div style={{ fontSize: 10, color: 'rgba(140,170,200,0.35)', fontFamily: "'JetBrains Mono',monospace" }}>{transcript.length} chars · {riskEvents.length} events in database</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {transcript && <button onClick={() => { setTranscript(''); setResult(null) }} style={{ background: 'none', border: '1px solid rgba(0,94,184,0.2)', borderRadius: 7, padding: '7px 14px', color: 'rgba(180,204,230,0.4)', fontSize: 11, cursor: 'pointer', fontFamily: "'Sora',sans-serif" }}>Clear</button>}
                        <button onClick={run} disabled={loading || !transcript.trim()} style={{ background: loading || !transcript.trim() ? 'rgba(0,94,184,0.3)' : '#005EB8', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 22px', fontSize: 12, fontWeight: 600, cursor: loading || !transcript.trim() ? 'not-allowed' : 'pointer', fontFamily: "'Sora',sans-serif", display: 'flex', alignItems: 'center', gap: 8, transition: 'all .2s', boxShadow: loading || !transcript.trim() ? 'none' : '0 3px 12px rgba(0,94,184,.28)' }}>
                            {loading ? (
                                <>
                                    <span style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                                    Analysing…
                                </>
                            ) : '▶ Analyse Risks'}
                        </button>
                    </div>
                </div>
                {error && <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(229,62,62,0.08)', border: '1px solid rgba(229,62,62,0.2)', borderRadius: 8, fontSize: 12, color: '#FC8181' }}>{error}</div>}
            </div>

            {/* Results */}
            {result && (
                <div style={{ animation: 'fadeUp .4s ease both' }}>
                    {/* Client summary card */}
                    <div className="kc" style={{ marginBottom: 14, background: 'rgba(0,32,91,0.25)', borderColor: 'rgba(0,163,224,0.22)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap' as const, gap: 10 }}>
                            <div>
                                <div className="kl">Client Profile</div>
                                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 3 }}>{result.client_name}</div>
                                <div style={{ fontSize: 11, color: 'rgba(0,163,224,0.7)', fontFamily: "'JetBrains Mono',monospace" }}>{result.industry}</div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {[['Critical', result.critical, 'kb-c'], ['High', result.high, 'kb-h'], ['Medium', result.medium, 'kb-m']].map(([l, v, c]) => (
                                    <div key={l as string} style={{ textAlign: 'center' as const }}>
                                        <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 24, fontWeight: 700, color: l === 'Critical' ? '#E53E3E' : l === 'High' ? '#DD6B20' : '#D69E2E' }}>{v}</div>
                                        <span className={`kb ${c}`}>{l as string}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <p style={{ color: 'rgba(180,204,230,0.65)', fontSize: 13, lineHeight: 1.75, marginBottom: 12 }}>{result.summary}</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                            {[
                                { label: 'Geographic', val: result.geo_exposure },
                                { label: 'Financial', val: result.financial_exposure },
                                { label: 'Operational', val: result.operational_exposure },
                            ].map(x => (
                                <div key={x.label} style={{ background: 'rgba(0,94,184,0.08)', borderRadius: 8, padding: '10px 12px', border: '1px solid rgba(0,94,184,0.15)' }}>
                                    <div style={{ fontSize: 9, color: 'rgba(0,163,224,0.65)', letterSpacing: '.12em', textTransform: 'uppercase' as const, fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>{x.label} Exposure</div>
                                    <div style={{ fontSize: 11, color: 'rgba(180,204,230,0.7)', lineHeight: 1.55 }}>{x.val}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Function filter + mapped risks */}
                    <div className="kc">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' as const, gap: 10 }}>
                            <div>
                                <div className="kl">Mapped Risk Events</div>
                                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 600 }}>{result.total_relevant} events mapped to client functions</div>
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
                                {functions.map(f => (
                                    <button key={f} onClick={() => setFilter(f)} style={{
                                        padding: '4px 12px', borderRadius: 20, fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora',sans-serif", transition: 'all .18s', border: 'none',
                                        background: filter === f ? '#005EB8' : 'rgba(0,94,184,0.1)',
                                        color: filter === f ? '#fff' : 'rgba(180,204,230,0.55)',
                                    }}>{f}</button>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 12 }}>
                            {shown.map((r, i) => <RiskCard key={i} r={r} i={i} />)}
                        </div>
                        {shown.length === 0 && (
                            <div style={{ textAlign: 'center' as const, padding: '32px', color: 'rgba(140,170,200,0.35)', fontSize: 13 }}>No risks match the selected filter.</div>
                        )}
                    </div>
                </div>
            )}

            {/* Placeholder if no result */}
            {!result && !loading && (
                <div className="kc" style={{ textAlign: 'center' as const, padding: '48px 24px', borderStyle: 'dashed' }}>
                    <div style={{ fontSize: 32, marginBottom: 14 }}>◎</div>
                    <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No analysis yet</div>
                    <div style={{ fontSize: 12, color: 'rgba(140,170,200,0.4)', lineHeight: 1.7, maxWidth: 400, margin: '0 auto' }}>
                        Paste a client transcript above and click <strong style={{ color: '#00A3E0' }}>Analyse Risks</strong> to see which global events are affecting their specific business functions — Operations, Finance, Strategy, and Compliance.
                    </div>
                </div>
            )}

            <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
        </div>
    )
}

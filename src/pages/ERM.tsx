import { useState } from 'react';
import { ClipboardList, MessageSquare, Upload, ChevronLeft, FileText, Mic, X, Download } from 'lucide-react';
import AssessmentTool from '../components/AssessmentTool';
import { downloadQuestionnaire } from '../lib/questionnaireDownload';

type Mode = null | 'questionnaire' | 'transcript';

export default function ERM() {
  const [mode, setMode] = useState<Mode>(null);
  const [transcript, setTranscript] = useState('');
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = e => setTranscript(e.target?.result as string ?? '');
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div style={{ animation: 'fadeUp .35s ease both' }}>
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, color: '#6B2D8B', letterSpacing: '.14em', textTransform: 'uppercase', fontFamily: "'JetBrains Mono',monospace", marginBottom: 5 }}>
          ERM · Strategic Exposure Assessment
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {mode && (
            <button
              onClick={() => { setMode(null); setTranscript(''); setFileName(''); }}
              style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: '1px solid #E2E8F0', borderRadius: 7, padding: '5px 12px', fontSize: 12, color: '#4A5568', cursor: 'pointer', fontWeight: 600 }}
            >
              <ChevronLeft size={13} /> Back
            </button>
          )}
          <div>
            <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 22, fontWeight: 700, color: '#00205B', letterSpacing: '-0.02em', margin: 0 }}>
              Enterprise Risk Management
            </h1>
            <p style={{ color: '#8A96A8', fontSize: 12, margin: '3px 0 0' }}>
              {mode === 'questionnaire' && 'Structured exposure assessment across 6 risk dimensions'}
              {mode === 'transcript' && 'Upload or paste a conversation transcript for analysis'}
              {!mode && 'Choose how you want to assess your enterprise exposure'}
            </p>
          </div>
        </div>
      </div>

      {/* Entry cards — shown when no mode selected */}
      {!mode && (
        <div style={{ maxWidth: 860 }}>
          {/* Download questionnaire banner */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg,#EBF4FD,#EEF2FF)', border: '1px solid #BEE3F8', borderRadius: 12, padding: '14px 20px', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 13, fontWeight: 700, color: '#00205B', marginBottom: 2 }}>Download Full Questionnaire</div>
              <div style={{ fontSize: 12, color: '#4A5568' }}>All 7 sections · 40+ questions · structured with options and scoring notes</div>
            </div>
            <button
              onClick={downloadQuestionnaire}
              style={{ display: 'flex', alignItems: 'center', gap: 7, height: 38, padding: '0 18px', background: '#005EB8', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
            >
              <Download size={14} /> Download Word (.docx)
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Questionnaire card */}
          <button
            onClick={() => setMode('questionnaire')}
            style={{
              background: 'var(--bg-white)', border: '1px solid #E2E8F0', borderRadius: 14,
              padding: '32px 28px', textAlign: 'left', cursor: 'pointer',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'all .2s',
              display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'space-between'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 28px rgba(0,94,184,0.13)'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#005EB8'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0'; }}
          >
            <div>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg,#005EB8,#00A3E0)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <ClipboardList size={26} color="#fff" />
              </div>
              <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 17, fontWeight: 700, color: '#00205B', marginBottom: 6 }}>
                Structured Questionnaire
              </div>
              <div style={{ fontSize: 13, color: '#718096', lineHeight: 1.6 }}>
                Step-by-step guided assessment across 6 risk dimensions — geography, workforce, financial, sourcing, technology, and regulatory.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
              {['7 Sections', '40+ Questions', 'Spider Chart Output'].map(tag => (
                <span key={tag} style={{ fontSize: 10, fontWeight: 700, background: '#EBF4FD', color: '#005EB8', borderRadius: 4, padding: '3px 8px' }}>{tag}</span>
              ))}
            </div>
          </button>

          {/* Transcript card */}
          <button
            onClick={() => setMode('transcript')}
            style={{
              background: 'var(--bg-white)', border: '1px solid #E2E8F0', borderRadius: 14,
              padding: '32px 28px', textAlign: 'left', cursor: 'pointer',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'all .2s',
              display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'space-between'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 28px rgba(107,45,139,0.13)'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#6B2D8B'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0'; }}
          >
            <div>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg,#6B2D8B,#9B59B6)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <MessageSquare size={26} color="#fff" />
              </div>
              <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 17, fontWeight: 700, color: '#00205B', marginBottom: 6 }}>
                Conversation / Transcript
              </div>
              <div style={{ fontSize: 13, color: '#718096', lineHeight: 1.6 }}>
                Upload a call recording transcript or paste conversation text to extract and map risk exposure signals automatically.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
              {['Upload .txt / .pdf', 'Paste Text', 'Auto-Extract'].map(tag => (
                <span key={tag} style={{ fontSize: 10, fontWeight: 700, background: '#F3E8FF', color: '#6B2D8B', borderRadius: 4, padding: '3px 8px' }}>{tag}</span>
              ))}
            </div>
          </button>
          </div>
        </div>
      )}

      {/* Questionnaire view */}
      {mode === 'questionnaire' && <AssessmentTool />}

      {/* Transcript view */}
      {mode === 'transcript' && (
        <div style={{ maxWidth: 860 }}>
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0' }}>
              <TranscriptTab icon={<Upload size={14} />} label="Upload File" active />
              <TranscriptTab icon={<Mic size={14} />} label="Paste Text" active={false} />
            </div>

            <div style={{ padding: 28 }}>
              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${dragOver ? '#005EB8' : '#CBD5E0'}`,
                  borderRadius: 12, padding: '40px 24px', textAlign: 'center',
                  background: dragOver ? '#EBF4FD' : '#F7FAFC',
                  transition: 'all .2s', marginBottom: 20, cursor: 'pointer'
                }}
                onClick={() => document.getElementById('transcript-file-input')?.click()}
              >
                <input
                  id="transcript-file-input"
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
                  style={{ display: 'none' }}
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
                <FileText size={36} color={dragOver ? '#005EB8' : '#A0AEC0'} style={{ margin: '0 auto 12px' }} />
                <div style={{ fontSize: 14, fontWeight: 700, color: '#4A5568', marginBottom: 4 }}>
                  {fileName ? fileName : 'Drop your transcript here'}
                </div>
                <div style={{ fontSize: 12, color: '#A0AEC0' }}>
                  Supports .txt, .pdf, .doc, .docx — or click to browse
                </div>
              </div>

              {/* Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
                <span style={{ fontSize: 11, color: '#A0AEC0', fontWeight: 600 }}>OR PASTE TEXT</span>
                <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
              </div>

              {/* Text area */}
              <div style={{ position: 'relative' }}>
                <textarea
                  value={transcript}
                  onChange={e => setTranscript(e.target.value)}
                  placeholder="Paste your conversation transcript, meeting notes, or call summary here..."
                  style={{
                    width: '100%', minHeight: 200, padding: '14px 16px', border: '1px solid #E2E8F0',
                    borderRadius: 10, fontSize: 13, color: '#1A202C', resize: 'vertical',
                    fontFamily: 'inherit', lineHeight: 1.6, boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
                {transcript && (
                  <button
                    onClick={() => { setTranscript(''); setFileName(''); }}
                    style={{ position: 'absolute', top: 10, right: 10, background: '#EDF2F7', border: 'none', borderRadius: 4, padding: 4, cursor: 'pointer', display: 'flex' }}
                  >
                    <X size={13} color="#718096" />
                  </button>
                )}
              </div>

              {/* Word count */}
              {transcript && (
                <div style={{ fontSize: 11, color: '#A0AEC0', marginTop: 6, textAlign: 'right' }}>
                  {transcript.trim().split(/\s+/).filter(Boolean).length} words
                </div>
              )}

              {/* Analyse button */}
              <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  disabled={!transcript.trim()}
                  style={{
                    height: 44, padding: '0 28px', background: transcript.trim() ? '#6B2D8B' : '#E2E8F0',
                    color: transcript.trim() ? '#fff' : '#A0AEC0', border: 'none', borderRadius: 9,
                    fontSize: 13, fontWeight: 700, cursor: transcript.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', gap: 8, transition: 'all .2s'
                  }}
                >
                  <MessageSquare size={15} /> Analyse Transcript
                </button>
              </div>
            </div>
          </div>

          {/* Coming soon note */}
          <div style={{ marginTop: 14, padding: '12px 18px', background: '#FFFBEB', border: '1px solid #F6E05E', borderRadius: 9, fontSize: 12, color: '#744210', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 14 }}>⚡</span>
            AI-powered transcript analysis will automatically map conversation signals to the 6 risk dimensions and pre-fill the assessment.
          </div>
        </div>
      )}
    </div>
  );
}

function TranscriptTab({ icon, label, active }: { icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7, padding: '13px 20px',
      fontSize: 13, fontWeight: 600, cursor: 'pointer',
      color: active ? '#005EB8' : '#718096',
      borderBottom: active ? '2px solid #005EB8' : '2px solid transparent',
      background: 'none'
    }}>
      {icon}{label}
    </div>
  );
}

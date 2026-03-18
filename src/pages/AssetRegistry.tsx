import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { riskCatalog } from '../data/riskCatalog'

const SECTORS = ['All', 'BFSI', 'Pharma', 'Automotive', 'Telecom', 'Tech']

export default function AssetRegistry() {
  const [activeSector, setActiveSector] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  // Sector-specific risks + General risks mapped to this sector
  const sectorRisks = useMemo(() => {
    if (activeSector === 'All') return riskCatalog
    const specific = riskCatalog.filter(r => r.sector === activeSector)
    const general = riskCatalog.filter(r =>
      r.sector === 'General' && r.sectorMapping?.includes(activeSector)
    )
    return [...specific, ...general]
  }, [activeSector])

  // Search filter
  const filteredRisks = useMemo(() => {
    if (!searchTerm) return sectorRisks
    const q = searchTerm.toLowerCase()
    return sectorRisks.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q)
    )
  }, [sectorRisks, searchTerm])

  const totalRisks = riskCatalog.length
  const specificCount = filteredRisks.filter(r => r.sector !== 'General').length
  const generalCount = filteredRisks.filter(r => r.sector === 'General').length

  return (
    <div style={{ animation: 'fadeUp .35s ease both' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 9, color: '#005EB8', letterSpacing: '.14em', textTransform: 'uppercase', fontFamily: "var(--mono)", marginBottom: 6, fontWeight: 600 }}>
          Risk Catalog · {totalRisks} Risks Tracked
        </div>
        <h1 style={{ fontFamily: "var(--font)", fontSize: 22, fontWeight: 700, color: '#00205B', margin: '0 0 6px' }}>
          Risk Inventory
        </h1>
        <p style={{ color: '#8A96A8', fontSize: 12, margin: 0 }}>
          Sector-specific and cross-sector risks tracked by K-LYNX. Select a sector to view its risk universe.
        </p>
      </div>

      {/* Sector tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {SECTORS.map(sector => (
          <button
            key={sector}
            onClick={() => { setActiveSector(sector); setSearchTerm('') }}
            style={{
              padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 12, fontWeight: 600,
              background: activeSector === sector ? '#005EB8' : '#F0F4F8',
              color: activeSector === sector ? '#fff' : '#4A5568',
              transition: 'all .2s',
            }}
          >
            {sector}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 400, marginBottom: 16 }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#A0AEC0', pointerEvents: 'none' }} />
        <input
          type="text"
          placeholder="Search risks..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{
            width: '100%', paddingLeft: 36, paddingRight: 12, height: 38,
            border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 13,
            outline: 'none', fontFamily: 'inherit',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = '#005EB8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,94,184,0.1)' }}
          onBlur={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.boxShadow = 'none' }}
        />
      </div>

      {/* Count */}
      <div style={{ fontSize: 11, color: '#8A96A8', marginBottom: 12, fontFamily: "var(--mono)" }}>
        {filteredRisks.length} risks{activeSector !== 'All' ? ` · ${specificCount} ${activeSector}-specific · ${generalCount} cross-sector` : ''}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-white)', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#F7FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>ID</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Risk Name</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Description</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredRisks.map((risk, idx) => (
                <tr key={risk.id} style={{ borderBottom: idx < filteredRisks.length - 1 ? '1px solid #F0F4F8' : 'none', transition: 'background .15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background = '#F8FAFC' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent' }}
                >
                  <td style={{ padding: '11px 16px', color: '#005EB8', fontWeight: 600, fontFamily: "var(--mono)", fontSize: 11, whiteSpace: 'nowrap' }}>{risk.id}</td>
                  <td style={{ padding: '11px 16px', color: '#00205B', fontWeight: 500 }}>{risk.name}</td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{ background: '#EBF4FD', color: '#005EB8', padding: '3px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {risk.category}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px', color: '#64748B', maxWidth: 320 }}>{risk.description}</td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      padding: '3px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap',
                      background: risk.sector === 'General' ? '#FFF7ED' : '#F0FFF4',
                      color: risk.sector === 'General' ? '#C05621' : '#276749',
                    }}>
                      {risk.sector === 'General' ? 'Cross-Sector' : 'Sector'}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredRisks.length === 0 && (
                <tr><td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: '#A0AEC0' }}>No risks found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

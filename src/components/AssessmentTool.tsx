import { useState, useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  LayoutDashboard, ChevronRight, Truck, Scale,
  Users, TrendingUp, Monitor, Radar, ChevronLeft, FileJson, ChevronDown
} from 'lucide-react';
import { MultiSelect } from './MultiSelect';
import {
  Radar as RechartsRadar, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  INDUSTRIES, REGIONS, CROSS_BORDER_DEPENDENCY, FINANCIAL_LEVERAGE, REVENUE_DIVERSIFICATION,
  WORKFORCE_CONCENTRATION, TALENT_DEPENDENCY, LABOR_STRUCTURE, WORKFORCE_FLEXIBILITY, COST_RIGIDITY,
  CAPITAL_STRUCTURE, LIQUIDITY_BUFFER, REVENUE_STABILITY, COST_STRUCTURE_FLEXIBILITY, FX_SENSITIVITY,
  PRICING_POWER, CAPITAL_ACCESS, INPUT_CONCENTRATION, SOURCING_SPREAD, LOGISTICS_DEPENDENCY,
  SUPPLIER_REPLACEMENT, ENERGY_SENSITIVITY, GLOBAL_DEPENDENCY_LEVELS, INVENTORY_BUFFER, DIGITAL_DEPENDENCY,
  CLOUD_CONCENTRATION, CYBER_EXPOSURE, DATA_REGULATION_COMPLEXITY, DIGITAL_REDUNDANCY, AI_DEPENDENCY,
  REGULATORY_INTENSITY, JURISDICTION_COMPLEXITY, LICENSING_DEPENDENCY, ENFORCEMENT_SENSITIVITY,
  POLICY_EXPOSURE, GOV_REVENUE_DEPENDENCE,
  EXPOSURE_CHANNELS, STRATEGIC_CRITICALITY, REVENUE_CONTRIBUTION, CUSTOMER_CONCENTRATION,
  OPERATIONAL_DEPENDENCY, SUBSTITUTABILITY_TIMELINE, ENERGY_DEPENDENCE,
  SUPPLIER_CONCENTRATION, ALTERNATIVE_SUPPLY, CRITICAL_SYSTEMS, SYSTEM_REDUNDANCY, LICENSING_DEPENDENCY_REGION
} from '../lib/constants';
import { getScoreForLevelValue, getLevelFromValue, calculateThemeScores } from '../lib/scales';

// ── Styles ────────────────────────────────────────────────────────────────────
const S: Record<string, React.CSSProperties> = {
  card: { background: '#fff', borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' },
  cardHeader: { background: '#F7FAFC', padding: '18px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 10 },
  cardBody: { padding: '24px' },
  label: { display: 'block', fontSize: 11, fontWeight: 700, color: '#4A5568', marginBottom: 5, letterSpacing: '0.05em', textTransform: 'uppercase' as const },
  superText: { display: 'block', fontSize: 11, color: '#8A96A8', marginBottom: 6, lineHeight: 1.5 },
  select: { width: '100%', height: 42, padding: '0 10px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 13, color: '#1A202C', background: '#fff', cursor: 'pointer' },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 18 },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18 },
  navRow: { display: 'flex', justifyContent: 'space-between', paddingTop: 20, marginTop: 20, borderTop: '1px solid #EDF2F7' },
  btnPrimary: { height: 42, padding: '0 22px', background: '#005EB8', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 },
  btnOutline: { height: 42, padding: '0 22px', background: '#fff', color: '#4A5568', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 },
  sectionTitle: { fontFamily: "'Sora',sans-serif", fontSize: 15, fontWeight: 700, color: '#00205B' },
  iconBox: { width: 34, height: 34, borderRadius: 8, background: '#005EB8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  divider: { borderTop: '1px solid #EDF2F7', margin: '20px 0' },
  blockLabel: { fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: '#fff', padding: '3px 10px', borderRadius: 4, display: 'inline-block', marginBottom: 14 },
};

// ── Zod Schema ────────────────────────────────────────────────────────────────
const regionSchema = z.object({
  exposureChannels: z.array(z.string()).default([]),
  strategicCriticality: z.string().optional(),
  // Revenue
  revenueContribution: z.string().optional(),
  customerConcentration: z.string().optional(),
  // Operations
  operationalDependency: z.string().optional(),
  substitutabilityTimeline: z.string().optional(),
  energyDependence: z.string().optional(),
  // Sourcing
  supplierConcentration: z.string().optional(),
  alternativeSupply: z.string().optional(),
  // Technology
  criticalSystems: z.string().optional(),
  systemRedundancy: z.string().optional(),
  // Regulatory
  licensingDependency: z.string().optional(),
});

const formSchema = z.object({
  primaryIndustry: z.string().optional(),
  secondaryIndustry: z.string().optional(),
  selectedRegions: z.array(z.string()).default([]),
  regionData: z.record(z.string(), regionSchema).default({}),
  crossBorderDependency: z.string().optional(),
  financialLeverage: z.string().optional(),
  revenueDiversification: z.string().optional(),
  workforceExposure: z.object({
    geographicConcentration: z.string().optional(),
    criticalTalentDependency: z.string().optional(),
    laborStructureExposure: z.string().optional(),
    operationalWorkforceFlexibility: z.string().optional(),
    workforceCostRigidity: z.string().optional(),
  }).default({}),
  financialExposure: z.object({
    capitalStructure: z.string().optional(),
    liquidityResilience: z.string().optional(),
    revenuePredictability: z.string().optional(),
    costStructureFlexibility: z.string().optional(),
    fxExposure: z.string().optional(),
    pricingPower: z.string().optional(),
    capitalMarketAccess: z.string().optional(),
  }).default({}),
  supplyChainExposure: z.object({
    inputConcentration: z.string().optional(),
    sourcingSpread: z.string().optional(),
    logisticsDependency: z.string().optional(),
    supplierSubstitutability: z.string().optional(),
    energyDependency: z.string().optional(),
    serviceDependencyLevel: z.string().optional(),
    inventoryBuffer: z.string().optional(),
  }).default({}),
  technologyExposure: z.object({
    digitalDependency: z.string().optional(),
    cloudConcentration: z.string().optional(),
    cyberExposure: z.string().optional(),
    dataRegulationComplexity: z.string().optional(),
    digitalRedundancy: z.string().optional(),
    aiDependency: z.string().optional(),
  }).default({}),
  regulatoryExposure: z.object({
    regulatoryIntensity: z.string().optional(),
    jurisdictionComplexity: z.string().optional(),
    licensingDependency: z.string().optional(),
    enforcementSensitivity: z.string().optional(),
    policyExposure: z.string().optional(),
    govRevenueDependence: z.string().optional(),
  }).default({}),
});

type FormData = z.infer<typeof formSchema>;

// ── Nav sections ──────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'overview', title: '1. Strategic', icon: LayoutDashboard },
  { id: 'workforce', title: '2. Workforce', icon: Users },
  { id: 'financial', title: '3. Financial', icon: TrendingUp },
  { id: 'supplychain', title: '4. Sourcing', icon: Truck },
  { id: 'technology', title: '5. Technology', icon: Monitor },
  { id: 'regulatory', title: '6. Regulatory', icon: Scale },
  { id: 'finalize', title: '7. Result', icon: Radar },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function FSelect({ label, superText, options, field }: { label: string; superText?: string; options: string[]; field: any }) {
  return (
    <div>
      <label style={S.label}>{label}</label>
      {superText && <span style={S.superText}>{superText}</span>}
      <select style={S.select} value={field.value || ''} onChange={field.onChange}>
        <option value="">— Select —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function NavButtons({ onBack, onNext, isSubmit }: { onBack?: () => void; onNext?: () => void; isSubmit?: boolean }) {
  return (
    <div style={S.navRow}>
      {onBack ? <button type="button" style={S.btnOutline} onClick={onBack}><ChevronLeft size={15} /> Back</button> : <div />}
      {isSubmit
        ? <button type="submit" style={{ ...S.btnPrimary, height: 50, padding: '0 28px', fontSize: 14 }}><Radar size={17} /> Generate Spider Chart</button>
        : onNext ? <button type="button" style={S.btnPrimary} onClick={onNext}>Next <ChevronRight size={15} /></button> : <div />}
    </div>
  );
}

function Block({ color, label, children }: { color: string; label: string; children: React.ReactNode }) {
  return (
    <div style={{ background: `${color}10`, border: `1px solid ${color}30`, borderRadius: 10, padding: 18, marginTop: 14 }}>
      <span style={{ ...S.blockLabel, background: color }}>{label}</span>
      <div style={S.grid2}>{children}</div>
    </div>
  );
}

// ── Region Card ───────────────────────────────────────────────────────────────
function RegionCard({ region, control, index }: { region: string; control: any; index: number }) {
  const [open, setOpen] = useState(true);
  const channels: string[] = useWatch({ control, name: `regionData.${region}.exposureChannels`, defaultValue: [] });

  const hasRevenue = channels.includes('Revenue Market');
  const hasOps = channels.includes('Operational / Production Activity');
  const hasSourcing = channels.includes('Strategic Sourcing / Procurement');
  const hasTech = channels.includes('Technology / Data Infrastructure');
  const hasReg = channels.includes('Regulatory Licensing Presence');

  return (
    <div style={{ border: '1px solid #BEE3F8', borderRadius: 12, overflow: 'hidden', marginBottom: 14 }}>
      {/* Region header */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{ background: 'linear-gradient(135deg,#EBF4FD,#EEF2FF)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: '#005EB8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: 800 }}>{index + 1}</div>
          <span style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, color: '#00205B', fontSize: 14 }}>{region}</span>
        </div>
        <ChevronDown size={16} color="#4A5568" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
      </div>

      {open && (
        <div style={{ padding: 20, background: '#fff' }}>
          {/* 1.4.A Exposure Channels */}
          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>1.4.A Nature of Exposure in {region}</label>
            <span style={S.superText}>Select all exposure types that apply to your organization in this region.</span>
            <Controller
              name={`regionData.${region}.exposureChannels`}
              control={control}
              render={({ field }) => (
                <MultiSelect
                  label=""
                  options={EXPOSURE_CHANNELS}
                  selectedValues={field.value || []}
                  onChange={field.onChange}
                  placeholder="Select exposure channels"
                />
              )}
            />
          </div>

          {/* 1.4.B Strategic Criticality */}
          <Controller
            name={`regionData.${region}.strategicCriticality`}
            control={control}
            render={({ field }) => (
              <FSelect
                label="1.4.B Strategic Importance of This Region"
                superText="Assess how critical this region is to enterprise continuity and performance."
                options={STRATEGIC_CRITICALITY}
                field={field}
              />
            )}
          />

          {/* REVENUE BLOCK */}
          {hasRevenue && (
            <Block color="#38A169" label="Revenue Market">
              <Controller name={`regionData.${region}.revenueContribution`} control={control} render={({ field }) => (
                <FSelect label="1.4.C Revenue Contribution" superText="Estimate % of total enterprise revenue from this region." options={REVENUE_CONTRIBUTION} field={field} />
              )} />
              <Controller name={`regionData.${region}.customerConcentration`} control={control} render={({ field }) => (
                <FSelect label="1.4.D Customer Concentration" superText="Assess degree of customer revenue concentration." options={CUSTOMER_CONCENTRATION} field={field} />
              )} />
            </Block>
          )}

          {/* OPERATIONS BLOCK */}
          {hasOps && (
            <Block color="#C05621" label="Operations">
              <Controller name={`regionData.${region}.operationalDependency`} control={control} render={({ field }) => (
                <FSelect label="1.4.E Operational Dependency Level" superText="Assess operational impact if this region were disrupted." options={OPERATIONAL_DEPENDENCY} field={field} />
              )} />
              <Controller name={`regionData.${region}.substitutabilityTimeline`} control={control} render={({ field }) => (
                <FSelect label="1.4.F Time to Replace Regional Operations" superText="Estimate how quickly operations could be relocated." options={SUBSTITUTABILITY_TIMELINE} field={field} />
              )} />
              <Controller name={`regionData.${region}.energyDependence`} control={control} render={({ field }) => (
                <FSelect label="1.4.G Energy Dependency Intensity" superText="Assess dependency on stable energy supply in this region." options={ENERGY_DEPENDENCE} field={field} />
              )} />
            </Block>
          )}

          {/* SOURCING BLOCK */}
          {hasSourcing && (
            <Block color="#6B2D8B" label="Strategic Sourcing">
              <Controller name={`regionData.${region}.supplierConcentration`} control={control} render={({ field }) => (
                <FSelect label="1.4.H Supplier Concentration Level" superText="Assess concentration of key suppliers in this region." options={SUPPLIER_CONCENTRATION} field={field} />
              )} />
              <Controller name={`regionData.${region}.alternativeSupply`} control={control} render={({ field }) => (
                <FSelect label="1.4.I Alternative Supply Availability" superText="Assess availability of substitute suppliers outside this region." options={ALTERNATIVE_SUPPLY} field={field} />
              )} />
            </Block>
          )}

          {/* TECHNOLOGY BLOCK */}
          {hasTech && (
            <Block color="#00A3E0" label="Technology / Data">
              <Controller name={`regionData.${region}.criticalSystems`} control={control} render={({ field }) => (
                <FSelect label="1.4.J Critical Systems Presence" superText="Identify level of business system dependency hosted here." options={CRITICAL_SYSTEMS} field={field} />
              )} />
              <Controller name={`regionData.${region}.systemRedundancy`} control={control} render={({ field }) => (
                <FSelect label="1.4.K System Redundancy Level" superText="Assess system redundancy outside this region." options={SYSTEM_REDUNDANCY} field={field} />
              )} />
            </Block>
          )}

          {/* REGULATORY BLOCK */}
          {hasReg && (
            <Block color="#C53030" label="Regulatory">
              <Controller name={`regionData.${region}.licensingDependency`} control={control} render={({ field }) => (
                <FSelect label="1.4.L Regulatory Licensing Dependency" superText="Assess reliance on regulatory permissions in this region." options={LICENSING_DEPENDENCY_REGION} field={field} />
              )} />
            </Block>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AssessmentTool() {
  const [activeSection, setActiveSection] = useState('overview');
  const [result, setResult] = useState<any | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { control, handleSubmit } = useForm<FormData>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      selectedRegions: [],
      regionData: {},
      crossBorderDependency: 'Level 1: Low',
      financialLeverage: 'Level 1: Low leverage',
      revenueDiversification: 'Level 1: Highly diversified across markets and customers',
    }
  });

  const selectedRegions: string[] = useWatch({ control, name: 'selectedRegions', defaultValue: [] });

  const buildScoring = (v: FormData) => {
    const scoring: Record<string, any> = {};
    const map = (id: string, val: any) => {
      scoring[id] = { selected_answer: val || 'Not specified', level: getLevelFromValue(val), numeric_score: getScoreForLevelValue(id, val) };
    };
    map("1.5", v.crossBorderDependency);
    map("1.6", v.financialLeverage);
    map("1.7", v.revenueDiversification);
    map("2.2", v.workforceExposure.geographicConcentration);
    map("2.3", v.workforceExposure.criticalTalentDependency);
    map("2.4", v.workforceExposure.laborStructureExposure);
    map("2.5", v.workforceExposure.operationalWorkforceFlexibility);
    map("2.6", v.workforceExposure.workforceCostRigidity);
    map("3.1", v.financialExposure.capitalStructure);
    map("3.2", v.financialExposure.liquidityResilience);
    map("3.3", v.financialExposure.revenuePredictability);
    map("3.4", v.financialExposure.costStructureFlexibility);
    map("3.5", v.financialExposure.fxExposure);
    map("3.6", v.financialExposure.pricingPower);
    map("3.7", v.financialExposure.capitalMarketAccess);
    map("4.1", v.supplyChainExposure.inputConcentration);
    map("4.2", v.supplyChainExposure.sourcingSpread);
    map("4.3", v.supplyChainExposure.logisticsDependency);
    map("4.4", v.supplyChainExposure.supplierSubstitutability);
    map("4.5", v.supplyChainExposure.energyDependency);
    map("4.6", v.supplyChainExposure.serviceDependencyLevel);
    map("4.7", v.supplyChainExposure.inventoryBuffer);
    map("5.1", v.technologyExposure.digitalDependency);
    map("5.2", v.technologyExposure.cloudConcentration);
    map("5.3", v.technologyExposure.cyberExposure);
    map("5.4", v.technologyExposure.dataRegulationComplexity);
    map("5.5", v.technologyExposure.digitalRedundancy);
    map("5.6", v.technologyExposure.aiDependency);
    map("6.1", v.regulatoryExposure.regulatoryIntensity);
    map("6.2", v.regulatoryExposure.jurisdictionComplexity);
    map("6.3", v.regulatoryExposure.licensingDependency);
    map("6.4", v.regulatoryExposure.enforcementSensitivity);
    map("6.5", v.regulatoryExposure.policyExposure);
    map("6.6", v.regulatoryExposure.govRevenueDependence);
    return scoring;
  };

  const onSubmit = (data: FormData) => {
    const detailedScoring = buildScoring(data);
    const themeScores = calculateThemeScores(detailedScoring);
    setResult({ data, detailedScoring, themeScores });
    setActiveSection('finalize');
  };

  const downloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'KLYNX-Exposure-Report.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Nav tabs */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #E2E8F0', padding: '10px 14px', marginBottom: 22, overflowX: 'auto' }}>
        <div style={{ display: 'flex', gap: 6, minWidth: 'max-content' }}>
          {SECTIONS.map(sec => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button key={sec.id} type="button" onClick={() => setActiveSection(sec.id)} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 8,
                border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700,
                background: active ? '#005EB8' : '#F7FAFC', color: active ? '#fff' : '#718096', transition: 'all .2s'
              }}>
                <Icon size={13} />{sec.title}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>

        {/* ── SECTION 1: STRATEGIC ── */}
        {activeSection === 'overview' && (
          <div style={S.card}>
            <div style={S.cardHeader}>
              <div style={S.iconBox}><LayoutDashboard size={17} color="#fff" /></div>
              <span style={S.sectionTitle}>1. Strategic Operating Context & Geographic Exposure</span>
            </div>
            <div style={S.cardBody}>

              {/* 1.1 + 1.2 */}
              <div style={S.grid2}>
                <Controller name="primaryIndustry" control={control} render={({ field }) => (
                  <FSelect label="1.1 Primary Industry Classification" superText="Select the industry that best represents your core revenue-generating activity." options={INDUSTRIES} field={field} />
                )} />
                <Controller name="secondaryIndustry" control={control} render={({ field }) => (
                  <FSelect label="1.2 Secondary Industry Exposure (Optional)" superText="Select if your enterprise generates material revenue from a secondary industry segment." options={INDUSTRIES} field={field} />
                )} />
              </div>

              <div style={S.divider} />

              {/* 1.3 Region selector */}
              <div style={{ marginBottom: 20 }}>
                <label style={S.label}>1.3 Global Operating Footprint</label>
                <span style={S.superText}>Select regions where your organization maintains operational, revenue, sourcing, or regulatory exposure.</span>
                <Controller name="selectedRegions" control={control} render={({ field }) => (
                  <MultiSelect label="" options={REGIONS} selectedValues={field.value || []} onChange={field.onChange} placeholder="Select regions of strategic presence" />
                )} />
              </div>

              {/* 1.4 Dynamic region cards */}
              {selectedRegions.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#00205B', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ background: '#005EB8', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: 11 }}>{selectedRegions.length}</span>
                    Regional Exposure Module{selectedRegions.length > 1 ? 's' : ''}
                  </div>
                  {selectedRegions.map((region, i) => (
                    <RegionCard key={region} region={region} control={control} index={i} />
                  ))}
                </div>
              )}

              <div style={S.divider} />

              {/* 1.5 / 1.6 / 1.7 */}
              <div style={{ fontSize: 12, fontWeight: 700, color: '#00205B', marginBottom: 14 }}>Enterprise Multipliers</div>
              <div style={S.grid3}>
                <Controller name="crossBorderDependency" control={control} render={({ field }) => (
                  <FSelect label="1.5 Cross-Border Operational Dependency" superText="Assess reliance on cross-border flows of capital, trade, data, or personnel." options={CROSS_BORDER_DEPENDENCY} field={field} />
                )} />
                <Controller name="financialLeverage" control={control} render={({ field }) => (
                  <FSelect label="1.6 Financial Leverage Sensitivity" superText="Assess sensitivity to capital market and interest rate fluctuations." options={FINANCIAL_LEVERAGE} field={field} />
                )} />
                <Controller name="revenueDiversification" control={control} render={({ field }) => (
                  <FSelect label="1.7 Enterprise Revenue Diversification" superText="Assess overall diversification of enterprise revenue streams." options={REVENUE_DIVERSIFICATION} field={field} />
                )} />
              </div>

              <NavButtons onNext={() => setActiveSection('workforce')} />
            </div>
          </div>
        )}

        {/* ── SECTION 2: WORKFORCE ── */}
        {activeSection === 'workforce' && (
          <div style={S.card}>
            <div style={S.cardHeader}><div style={S.iconBox}><Users size={17} color="#fff" /></div><span style={S.sectionTitle}>2. Workforce Exposure</span></div>
            <div style={S.cardBody}>
              <div style={S.grid2}>
                <Controller name="workforceExposure.geographicConcentration" control={control} render={({ field }) => <FSelect label="2.2 Geographic Concentration" options={WORKFORCE_CONCENTRATION} field={field} />} />
                <Controller name="workforceExposure.criticalTalentDependency" control={control} render={({ field }) => <FSelect label="2.3 Critical Talent Dependency" options={TALENT_DEPENDENCY} field={field} />} />
                <Controller name="workforceExposure.laborStructureExposure" control={control} render={({ field }) => <FSelect label="2.4 Labor Structure Exposure" options={LABOR_STRUCTURE} field={field} />} />
                <Controller name="workforceExposure.operationalWorkforceFlexibility" control={control} render={({ field }) => <FSelect label="2.5 Workforce Flexibility" options={WORKFORCE_FLEXIBILITY} field={field} />} />
                <Controller name="workforceExposure.workforceCostRigidity" control={control} render={({ field }) => <FSelect label="2.6 Cost Rigidity" options={COST_RIGIDITY} field={field} />} />
              </div>
              <NavButtons onBack={() => setActiveSection('overview')} onNext={() => setActiveSection('financial')} />
            </div>
          </div>
        )}

        {/* ── SECTION 3: FINANCIAL ── */}
        {activeSection === 'financial' && (
          <div style={S.card}>
            <div style={S.cardHeader}><div style={S.iconBox}><TrendingUp size={17} color="#fff" /></div><span style={S.sectionTitle}>3. Financial Sensitivity</span></div>
            <div style={S.cardBody}>
              <div style={S.grid2}>
                <Controller name="financialExposure.capitalStructure" control={control} render={({ field }) => <FSelect label="3.1 Capital Structure" options={CAPITAL_STRUCTURE} field={field} />} />
                <Controller name="financialExposure.liquidityResilience" control={control} render={({ field }) => <FSelect label="3.2 Liquidity Resilience" options={LIQUIDITY_BUFFER} field={field} />} />
                <Controller name="financialExposure.revenuePredictability" control={control} render={({ field }) => <FSelect label="3.3 Revenue Predictability" options={REVENUE_STABILITY} field={field} />} />
                <Controller name="financialExposure.costStructureFlexibility" control={control} render={({ field }) => <FSelect label="3.4 Cost Flexibility" options={COST_STRUCTURE_FLEXIBILITY} field={field} />} />
                <Controller name="financialExposure.fxExposure" control={control} render={({ field }) => <FSelect label="3.5 FX Exposure" options={FX_SENSITIVITY} field={field} />} />
                <Controller name="financialExposure.pricingPower" control={control} render={({ field }) => <FSelect label="3.6 Pricing Power" options={PRICING_POWER} field={field} />} />
                <Controller name="financialExposure.capitalMarketAccess" control={control} render={({ field }) => <FSelect label="3.7 Capital Market Access" options={CAPITAL_ACCESS} field={field} />} />
              </div>
              <NavButtons onBack={() => setActiveSection('workforce')} onNext={() => setActiveSection('supplychain')} />
            </div>
          </div>
        )}

        {/* ── SECTION 4: SUPPLY CHAIN ── */}
        {activeSection === 'supplychain' && (
          <div style={S.card}>
            <div style={S.cardHeader}><div style={S.iconBox}><Truck size={17} color="#fff" /></div><span style={S.sectionTitle}>4. Sourcing & Logistics</span></div>
            <div style={S.cardBody}>
              <div style={S.grid2}>
                <Controller name="supplyChainExposure.inputConcentration" control={control} render={({ field }) => <FSelect label="4.1 Input Concentration" options={INPUT_CONCENTRATION} field={field} />} />
                <Controller name="supplyChainExposure.sourcingSpread" control={control} render={({ field }) => <FSelect label="4.2 Sourcing Spread" options={SOURCING_SPREAD} field={field} />} />
                <Controller name="supplyChainExposure.logisticsDependency" control={control} render={({ field }) => <FSelect label="4.3 Logistics Dependency" options={LOGISTICS_DEPENDENCY} field={field} />} />
                <Controller name="supplyChainExposure.supplierSubstitutability" control={control} render={({ field }) => <FSelect label="4.4 Supplier Replacement" options={SUPPLIER_REPLACEMENT} field={field} />} />
                <Controller name="supplyChainExposure.energyDependency" control={control} render={({ field }) => <FSelect label="4.5 Energy Dependency" options={ENERGY_SENSITIVITY} field={field} />} />
                <Controller name="supplyChainExposure.serviceDependencyLevel" control={control} render={({ field }) => <FSelect label="4.6 Service Dependency" options={GLOBAL_DEPENDENCY_LEVELS} field={field} />} />
                <Controller name="supplyChainExposure.inventoryBuffer" control={control} render={({ field }) => <FSelect label="4.7 Inventory Buffer" options={INVENTORY_BUFFER} field={field} />} />
              </div>
              <NavButtons onBack={() => setActiveSection('financial')} onNext={() => setActiveSection('technology')} />
            </div>
          </div>
        )}

        {/* ── SECTION 5: TECHNOLOGY ── */}
        {activeSection === 'technology' && (
          <div style={S.card}>
            <div style={S.cardHeader}><div style={S.iconBox}><Monitor size={17} color="#fff" /></div><span style={S.sectionTitle}>5. Technology Exposure</span></div>
            <div style={S.cardBody}>
              <div style={S.grid2}>
                <Controller name="technologyExposure.digitalDependency" control={control} render={({ field }) => <FSelect label="5.1 Digital Dependency" options={DIGITAL_DEPENDENCY} field={field} />} />
                <Controller name="technologyExposure.cloudConcentration" control={control} render={({ field }) => <FSelect label="5.2 Cloud Concentration" options={CLOUD_CONCENTRATION} field={field} />} />
                <Controller name="technologyExposure.cyberExposure" control={control} render={({ field }) => <FSelect label="5.3 Cyber Exposure" options={CYBER_EXPOSURE} field={field} />} />
                <Controller name="technologyExposure.dataRegulationComplexity" control={control} render={({ field }) => <FSelect label="5.4 Regulation Complexity" options={DATA_REGULATION_COMPLEXITY} field={field} />} />
                <Controller name="technologyExposure.digitalRedundancy" control={control} render={({ field }) => <FSelect label="5.5 Digital Redundancy" options={DIGITAL_REDUNDANCY} field={field} />} />
                <Controller name="technologyExposure.aiDependency" control={control} render={({ field }) => <FSelect label="5.6 AI Dependency" options={AI_DEPENDENCY} field={field} />} />
              </div>
              <NavButtons onBack={() => setActiveSection('supplychain')} onNext={() => setActiveSection('regulatory')} />
            </div>
          </div>
        )}

        {/* ── SECTION 6: REGULATORY ── */}
        {activeSection === 'regulatory' && (
          <div style={S.card}>
            <div style={S.cardHeader}><div style={S.iconBox}><Scale size={17} color="#fff" /></div><span style={S.sectionTitle}>6. Regulatory & Governance</span></div>
            <div style={S.cardBody}>
              <div style={S.grid2}>
                <Controller name="regulatoryExposure.regulatoryIntensity" control={control} render={({ field }) => <FSelect label="6.1 Regulatory Intensity" options={REGULATORY_INTENSITY} field={field} />} />
                <Controller name="regulatoryExposure.jurisdictionComplexity" control={control} render={({ field }) => <FSelect label="6.2 Jurisdiction Complexity" options={JURISDICTION_COMPLEXITY} field={field} />} />
                <Controller name="regulatoryExposure.licensingDependency" control={control} render={({ field }) => <FSelect label="6.3 Licensing Dependency" options={LICENSING_DEPENDENCY} field={field} />} />
                <Controller name="regulatoryExposure.enforcementSensitivity" control={control} render={({ field }) => <FSelect label="6.4 Enforcement Sensitivity" options={ENFORCEMENT_SENSITIVITY} field={field} />} />
                <Controller name="regulatoryExposure.policyExposure" control={control} render={({ field }) => <FSelect label="6.5 Policy Exposure" options={POLICY_EXPOSURE} field={field} />} />
                <Controller name="regulatoryExposure.govRevenueDependence" control={control} render={({ field }) => <FSelect label="6.6 Gov. Revenue Dependence" options={GOV_REVENUE_DEPENDENCE} field={field} />} />
              </div>
              <NavButtons onBack={() => setActiveSection('technology')} isSubmit />
            </div>
          </div>
        )}

        {/* ── SECTION 7: RESULTS ── */}
        {activeSection === 'finalize' && result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Header */}
            <div style={{ ...S.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px' }}>
              <div>
                <div style={{ fontSize: 9, color: '#38A169', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 4 }}>Deterministic Scoring v1.0</div>
                <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 20, fontWeight: 800, color: '#00205B' }}>Structural Exposure Report</div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" style={S.btnPrimary} onClick={downloadJson}><FileJson size={15} /> Save JSON</button>
                <button type="button" style={S.btnOutline} onClick={() => { setResult(null); setActiveSection('overview'); }}><ChevronLeft size={15} /> Edit Form</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
              {/* Spider Chart */}
              <div style={S.card}>
                <div style={{ ...S.cardHeader }}><Radar size={17} color="#005EB8" /><span style={{ fontWeight: 700, color: '#00205B', fontSize: 14 }}>Enterprise Theme Spider Chart</span></div>
                <div style={{ padding: 20, height: 400 }}>
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={result.themeScores}>
                        <PolarGrid stroke="#E2E8F0" />
                        <PolarAngleAxis dataKey="theme" tick={{ fontSize: 9, fontWeight: 700, fill: '#4A5568' }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                        <Tooltip formatter={(v: any) => [`${v}`, 'Score']} />
                        <RechartsRadar dataKey="score" stroke="#005EB8" fill="#005EB8" fillOpacity={0.35} />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Theme scores */}
              <div style={S.card}>
                <div style={S.cardHeader}><span style={{ fontWeight: 700, color: '#00205B', fontSize: 14 }}>Theme Scores</span></div>
                <div style={{ padding: '8px 0' }}>
                  {result.themeScores.map((t: any) => (
                    <div key={t.theme} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 20px', borderBottom: '1px solid #F7FAFC' }}>
                      <span style={{ flex: 1, fontSize: 12, color: '#4A5568', fontWeight: 600 }}>{t.theme}</span>
                      <div style={{ width: 110, height: 5, background: '#EDF2F7', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${t.score}%`, height: '100%', background: t.score > 70 ? '#C53030' : t.score > 40 ? '#C05621' : '#38A169', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#00205B', width: 32, textAlign: 'right' }}>{t.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Audit table */}
            <div style={S.card}>
              <div style={S.cardHeader}><span style={{ fontWeight: 700, color: '#00205B', fontSize: 14 }}>Scoring Audit Table</span></div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: '#F7FAFC' }}>
                      {['ID', 'Response', 'Level', 'Score'].map(h => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 700, color: '#4A5568', borderBottom: '1px solid #E2E8F0' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(result.detailedScoring).map(([id, s]: [string, any]) => (
                      <tr key={id} style={{ borderBottom: '1px solid #F7FAFC' }}>
                        <td style={{ padding: '8px 16px', fontWeight: 700, color: '#005EB8' }}>{id}</td>
                        <td style={{ padding: '8px 16px', color: '#4A5568' }}>{s.selected_answer}</td>
                        <td style={{ padding: '8px 16px' }}>
                          <span style={{ background: '#EBF4FD', color: '#005EB8', borderRadius: 4, padding: '2px 8px', fontWeight: 700, fontSize: 11 }}>L{s.level}</span>
                        </td>
                        <td style={{ padding: '8px 16px', fontFamily: 'monospace', color: '#00205B', fontWeight: 700 }}>{s.numeric_score?.toFixed(2) ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </form>
    </div>
  );
}

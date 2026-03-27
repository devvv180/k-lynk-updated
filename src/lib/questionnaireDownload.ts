import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, ShadingType, convertInchesToTwip
} from 'docx';
import { saveAs } from 'file-saver';

const BRAND_BLUE = '00205B';
const ACCENT_BLUE = '005EB8';
const LIGHT_BLUE = 'EBF4FD';
const PURPLE = '6B2D8B';
const GREY_TEXT = '4A5568';
const LIGHT_GREY = 'F7FAFC';
const WHITE = 'FFFFFF';

const sections = [
  {
    id: 1, color: ACCENT_BLUE,
    title: 'Strategic Operating Context & Geographic Exposure',
    purpose: 'To understand where your enterprise is structurally exposed across geography, revenue, operations, regulation, capital and cross-border dependencies.',
    questions: [
      { id: '1.1', label: 'Primary Industry Classification', required: true, superText: 'Select the industry that best represents your core revenue-generating activity.', options: ['Banking & Capital Markets','Insurance','Asset & Wealth Management','Healthcare & Life Sciences','Energy & Utilities','Industrial Manufacturing','Consumer & Retail','Technology & Digital Platforms','Telecommunications','Infrastructure & Transportation','Real Estate & Construction','Media & Communications','Public Sector / Government','Education','Diversified / Multi-Sector','Other'] },
      { id: '1.2', label: 'Secondary Industry Exposure', required: false, superText: 'Select if your enterprise generates material revenue from a secondary industry segment.', options: ['(Same options as 1.1 — Optional)'] },
      { id: '1.3', label: 'Global Operating Footprint', required: true, superText: 'Select regions where your organization maintains operational, revenue, sourcing, or regulatory exposure.', options: ['North America','Latin America','Western Europe','Eastern Europe','Middle East','Sub-Saharan Africa','South Asia','Southeast Asia','East Asia','Oceania'] },
      { id: '1.4.A', label: 'Nature of Exposure [Per Selected Region]', required: true, superText: 'Select all exposure types that apply to your organization in each selected region. This block repeats for every region selected in 1.3.', options: ['Revenue Market','Operational / Production Activity','Strategic Sourcing / Procurement','Distribution / Logistics Hub','Technology / Data Infrastructure','Regulatory Licensing Presence'] },
      { id: '1.4.B', label: 'Strategic Importance of This Region [Per Region]', required: true, superText: 'Assess how critical this region is to enterprise continuity and performance.', options: ['Core (Enterprise continuity dependent)','Significant (Important but replaceable with disruption)','Peripheral (Limited strategic dependency)'] },
      { id: '1.4.C', label: 'Revenue Contribution [If Revenue Market selected]', required: true, superText: 'Estimate the percentage of total enterprise revenue generated from this region.', options: ['Less than 10%','10–25%','25–50%','More than 50%'] },
      { id: '1.4.D', label: 'Customer Concentration [If Revenue Market selected]', required: true, superText: 'Assess the degree of customer revenue concentration in this region.', options: ['Highly diversified customer base','Moderately diversified','Concentrated (Top 3 customers significant)','Highly concentrated (Single major customer dependent)'] },
      { id: '1.4.E', label: 'Operational Dependency Level [If Operations selected]', required: true, superText: 'Assess the operational impact if activities in this region were disrupted.', options: ['Minimal impact','Manageable slowdown','Severe operational disruption','Enterprise-threatening disruption'] },
      { id: '1.4.F', label: 'Time to Replace Regional Operations [If Operations selected]', required: true, superText: 'Estimate how quickly operations could be relocated or replaced elsewhere.', options: ['Less than 3 months','3–12 months','More than 12 months','Not realistically replaceable'] },
      { id: '1.4.G', label: 'Energy Dependency Intensity [If Operations selected]', required: false, superText: 'Assess dependency on stable energy supply in this region.', options: ['Low','Moderate','High','Critical'] },
      { id: '1.4.H', label: 'Supplier Concentration Level [If Sourcing selected]', required: false, superText: 'Assess concentration of key suppliers in this region.', options: ['Low concentration','Moderate concentration','High concentration','Single-source dependency'] },
      { id: '1.4.I', label: 'Alternative Supply Availability [If Sourcing selected]', required: false, superText: 'Assess availability of substitute suppliers outside this region.', options: ['Easily substitutable','Partially substitutable','Limited alternatives','No viable alternatives'] },
      { id: '1.4.J', label: 'Critical Systems Presence [If Technology selected]', required: false, superText: 'Identify the level of business system dependency hosted in this region.', options: ['Non-critical systems','Important support systems','Core business systems','Mission-critical infrastructure'] },
      { id: '1.4.K', label: 'System Redundancy Level [If Technology selected]', required: false, superText: 'Assess system redundancy outside this region.', options: ['Fully redundant','Partially redundant','Minimal redundancy','No redundancy'] },
      { id: '1.4.L', label: 'Regulatory Licensing Dependency [If Regulatory selected]', required: false, superText: 'Assess reliance on regulatory permissions or supervisory oversight in this region.', options: ['Low regulatory oversight','Moderate oversight','Material licensing dependency','Highly regulated / capital dependent'] },
      { id: '1.5', label: 'Cross-Border Operational Dependency', required: true, superText: 'Assess reliance on cross-border flows of capital, trade, data, or personnel.', options: ['Level 1: Low','Level 2: Moderate','Level 3: High','Level 4: Critical'] },
      { id: '1.6', label: 'Financial Leverage Sensitivity', required: true, superText: "Assess your enterprise's sensitivity to capital market and interest rate fluctuations.", options: ['Level 1: Low leverage','Level 2: Moderate leverage','Level 3: High leverage','Level 4: Highly leveraged / capital intensive'] },
      { id: '1.7', label: 'Enterprise Revenue Diversification', required: true, superText: 'Assess overall diversification of enterprise revenue streams.', options: ['Level 1: Highly diversified across markets and customers','Level 2: Moderately diversified','Level 3: Concentrated in limited markets','Level 4: Highly concentrated'] },
    ]
  },
  {
    id: 2, color: '38A169',
    title: 'Workforce Exposure',
    purpose: 'Assess the structural fragility of your workforce across geography, talent dependency, labor structure, flexibility, and cost rigidity.',
    questions: [
      { id: '2.2', label: 'Geographic Concentration', required: true, superText: 'Assess the geographic distribution of your workforce.', options: ['Level 1: Highly distributed across multiple regions','Level 2: Moderately distributed','Level 3: Concentrated in 1–2 regions','Level 4: Highly concentrated in a single region'] },
      { id: '2.3', label: 'Critical Talent Dependency', required: true, superText: 'Assess dependency on critical or hard-to-replace talent.', options: ['Level 1: Low','Level 2: Moderate','Level 3: High','Level 4: Critical'] },
      { id: '2.4', label: 'Labor Structure Exposure', required: true, superText: 'Assess exposure from union presence or regulated labor environments.', options: ['Level 1: Minimal exposure','Level 2: Moderate exposure','Level 3: Significant union presence','Level 4: Highly unionized / regulated labor environment'] },
      { id: '2.5', label: 'Operational Workforce Flexibility', required: true, superText: 'Assess the flexibility of your workforce to adapt to disruptions.', options: ['Level 1: Fully flexible / remote-capable','Level 2: Moderately flexible','Level 3: Limited flexibility','Level 4: On-site critical / low flexibility'] },
      { id: '2.6', label: 'Workforce Cost Rigidity', required: true, superText: 'Assess the rigidity of your workforce cost base.', options: ['Level 1: Highly flexible','Level 2: Moderately flexible','Level 3: Limited flexibility','Level 4: Highly rigid'] },
    ]
  },
  {
    id: 3, color: 'C05621',
    title: 'Financial Sensitivity',
    purpose: 'Assess the financial resilience of your enterprise across capital structure, liquidity, revenue predictability, cost flexibility, FX exposure, pricing power, and capital market access.',
    questions: [
      { id: '3.1', label: 'Capital Structure', required: true, superText: "Assess your enterprise's reliance on debt financing.", options: ['Level 1: Minimal reliance on debt financing','Level 2: Moderate reliance','Level 3: High leverage position','Level 4: Highly leveraged / capital-intensive model'] },
      { id: '3.2', label: 'Liquidity Resilience', required: true, superText: 'Assess the strength of your liquidity buffer.', options: ['Level 1: Strong liquidity buffer','Level 2: Adequate buffer','Level 3: Limited buffer','Level 4: Vulnerable liquidity position'] },
      { id: '3.3', label: 'Revenue Predictability', required: true, superText: 'Assess the stability and predictability of your revenue streams.', options: ['Level 1: Contracted / subscription-based','Level 2: Recurring but demand-sensitive','Level 3: Cyclical','Level 4: Highly volatile'] },
      { id: '3.4', label: 'Cost Structure Flexibility', required: true, superText: 'Assess the flexibility of your cost base.', options: ['Level 1: Highly flexible variable cost base','Level 2: Moderately flexible','Level 3: Limited flexibility','Level 4: Highly fixed / rigid cost structure'] },
      { id: '3.5', label: 'FX Exposure', required: true, superText: "Assess your enterprise's sensitivity to foreign exchange fluctuations.", options: ['Level 1: Minimal exposure','Level 2: Moderate exposure','Level 3: Significant exposure','Level 4: Critical exposure'] },
      { id: '3.6', label: 'Pricing Power', required: true, superText: 'Assess your ability to pass cost increases to customers.', options: ['Level 1: Strong pricing power','Level 2: Moderate pricing power','Level 3: Limited pricing power','Level 4: No pricing flexibility'] },
      { id: '3.7', label: 'Capital Market Access', required: true, superText: 'Assess your access to capital markets for financing.', options: ['Level 1: Strong access','Level 2: Moderate access','Level 3: Limited access','Level 4: Constrained access'] },
    ]
  },
  {
    id: 4, color: PURPLE,
    title: 'Sourcing & Logistics Exposure',
    purpose: 'Assess supply chain fragility across input concentration, sourcing geography, logistics dependency, supplier substitutability, energy, and inventory buffers.',
    questions: [
      { id: '4.1', label: 'Input Concentration', required: true, superText: 'Assess concentration of key inputs or raw materials.', options: ['Level 1: Highly diversified supply base','Level 2: Moderately diversified','Level 3: Concentrated in few suppliers/regions','Level 4: Highly concentrated / single-point dependency'] },
      { id: '4.2', label: 'Sourcing Spread', required: true, superText: 'Assess geographic spread of your sourcing base.', options: ['Level 1: Multi-continent diversified','Level 2: Multi-country within region','Level 3: Concentrated in one country','Level 4: Concentrated in one region with high geopolitical risk'] },
      { id: '4.3', label: 'Logistics Dependency', required: true, superText: 'Assess dependence on specific logistics routes or providers.', options: ['Level 1: Low dependence','Level 2: Moderate dependence','Level 3: High dependence','Level 4: Critical dependence'] },
      { id: '4.4', label: 'Supplier Substitutability', required: true, superText: 'Estimate how quickly key suppliers could be replaced.', options: ['Level 1: Within 3 months','Level 2: Within 6–12 months','Level 3: Longer than 12 months','Level 4: Not realistically substitutable'] },
      { id: '4.5', label: 'Energy Dependency', required: true, superText: 'Assess sensitivity to energy supply disruptions.', options: ['Level 1: Low sensitivity','Level 2: Moderate sensitivity','Level 3: High sensitivity','Level 4: Critical energy dependency'] },
      { id: '4.6', label: 'Service Dependency Level', required: true, superText: 'Assess dependency on third-party service providers.', options: ['Level 1: Limited','Level 2: Moderate','Level 3: High','Level 4: Critical'] },
      { id: '4.7', label: 'Inventory Buffer', required: true, superText: 'Assess the adequacy of your inventory buffer against supply disruptions.', options: ['Level 1: Long buffer (multi-month coverage)','Level 2: Moderate buffer','Level 3: Minimal buffer','Level 4: Just-in-time dependency'] },
    ]
  },
  {
    id: 5, color: '00A3E0',
    title: 'Technology Exposure',
    purpose: 'Assess digital dependency, cloud concentration, cyber exposure, data regulation complexity, redundancy, and AI dependency.',
    questions: [
      { id: '5.1', label: 'Digital Dependency', required: true, superText: 'Assess how dependent core operations are on digital systems.', options: ['Level 1: Low – Digital supports but does not drive operations','Level 2: Moderate – Digital enables major processes','Level 3: High – Core operations digitally integrated','Level 4: Critical – Operations cannot function without digital systems'] },
      { id: '5.2', label: 'Cloud Concentration', required: true, superText: 'Assess concentration of cloud infrastructure providers.', options: ['Level 1: Multi-cloud diversified','Level 2: Primary + backup provider','Level 3: Single primary provider','Level 4: Single provider with no redundancy'] },
      { id: '5.3', label: 'Cyber Exposure', required: true, superText: "Assess your enterprise's exposure to cyber threats.", options: ['Level 1: Limited exposure','Level 2: Moderate exposure','Level 3: High exposure','Level 4: Critical exposure'] },
      { id: '5.4', label: 'Data Regulation Complexity', required: true, superText: 'Assess complexity of data regulatory compliance obligations.', options: ['Level 1: Operates within single regulatory regime','Level 2: Multiple regimes with moderate complexity','Level 3: Multi-jurisdiction high compliance complexity','Level 4: Highly complex, cross-border data dependent'] },
      { id: '5.5', label: 'Digital Redundancy', required: true, superText: 'Assess the level of digital system redundancy and recovery capability.', options: ['Level 1: Fully redundant with tested recovery','Level 2: Redundant but partially tested','Level 3: Limited redundancy','Level 4: Minimal recovery capability'] },
      { id: '5.6', label: 'AI Dependency', required: true, superText: 'Assess reliance on AI systems for core business operations.', options: ['Level 1: Minimal reliance','Level 2: Moderate integration','Level 3: Extensive integration','Level 4: Critical dependency'] },
    ]
  },
  {
    id: 6, color: 'C53030',
    title: 'Regulatory & Governance Exposure',
    purpose: 'Assess regulatory intensity, jurisdiction complexity, licensing dependency, enforcement sensitivity, policy exposure, and government revenue dependence.',
    questions: [
      { id: '6.1', label: 'Regulatory Intensity', required: true, superText: 'Assess the level of regulatory oversight your enterprise operates under.', options: ['Level 1: Minimal regulatory oversight','Level 2: Moderate oversight','Level 3: Significant oversight','Level 4: Heavily supervised / license-dependent'] },
      { id: '6.2', label: 'Jurisdiction Complexity', required: true, superText: 'Assess the complexity of regulatory jurisdictions you operate across.', options: ['Level 1: Single national regulator','Level 2: Multiple regulators within one country','Level 3: Multi-country regulators','Level 4: Complex global regulatory network'] },
      { id: '6.3', label: 'Licensing Dependency', required: true, superText: 'Assess reliance on regulatory licenses for business continuity.', options: ['Level 1: Minimal reliance','Level 2: Moderate reliance','Level 3: High reliance','Level 4: Critical – business continuity license dependent'] },
      { id: '6.4', label: 'Enforcement Sensitivity', required: true, superText: 'Assess potential impact of regulatory enforcement actions.', options: ['Level 1: Low potential impact','Level 2: Moderate financial impact','Level 3: Significant financial/reputational impact','Level 4: Severe business continuity impact'] },
      { id: '6.5', label: 'Policy Exposure', required: true, superText: 'Assess exposure to policy shifts and government intervention.', options: ['Level 1: Limited exposure','Level 2: Moderate exposure','Level 3: High exposure','Level 4: Directly shaped by policy shifts'] },
      { id: '6.6', label: 'Government Revenue Dependence', required: true, superText: 'Assess the proportion of revenue linked to government contracts or funding.', options: ['Level 1: None','Level 2: Minor exposure','Level 3: Significant exposure','Level 4: Majority revenue government-linked'] },
    ]
  },
];

function cell(text: string, bold = false, bg = WHITE, color = '000000', width = 50) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    shading: { type: ShadingType.SOLID, color: bg },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
    },
    margins: { top: convertInchesToTwip(0.06), bottom: convertInchesToTwip(0.06), left: convertInchesToTwip(0.1), right: convertInchesToTwip(0.1) },
    children: [new Paragraph({ children: [new TextRun({ text, bold, color, size: 20, font: 'Calibri' })] })],
  });
}

export async function downloadQuestionnaire() {
  const children: any[] = [];

  // ── Cover ──────────────────────────────────────────────────────────────────
  children.push(
    new Paragraph({
      children: [new TextRun({ text: 'K-LYNX', bold: true, size: 52, color: BRAND_BLUE, font: 'Calibri' })],
      spacing: { before: 400, after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Enterprise Risk Management', size: 36, color: ACCENT_BLUE, font: 'Calibri' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Strategic Exposure Assessment — Full Questionnaire', size: 28, color: GREY_TEXT, font: 'Calibri' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `Deterministic Framework v1.0  ·  Generated ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}`, size: 20, color: '9CA3AF', font: 'Calibri' })],
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'CONFIDENTIAL — FOR INTERNAL USE ONLY', bold: true, size: 18, color: 'C53030', font: 'Calibri' })],
      spacing: { after: 600 },
    }),
  );

  // ── Sections ───────────────────────────────────────────────────────────────
  sections.forEach(section => {
    // Section heading
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: `Section ${section.id}: ${section.title}`, bold: true, size: 28, color: WHITE, font: 'Calibri' })],
        shading: { type: ShadingType.SOLID, color: section.color },
        spacing: { before: 400, after: 0 },
        indent: { left: convertInchesToTwip(0.15), right: convertInchesToTwip(0.15) },
      }),
      new Paragraph({
        children: [new TextRun({ text: `Purpose: ${section.purpose}`, italics: true, size: 20, color: GREY_TEXT, font: 'Calibri' })],
        shading: { type: ShadingType.SOLID, color: LIGHT_GREY },
        spacing: { before: 0, after: 200 },
        indent: { left: convertInchesToTwip(0.15), right: convertInchesToTwip(0.15) },
      }),
    );

    // Questions table
    const rows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          cell('ID', true, section.color, WHITE, 8),
          cell('Question', true, section.color, WHITE, 30),
          cell('Guidance', true, section.color, WHITE, 32),
          cell('Options', true, section.color, WHITE, 30),
        ],
      }),
      ...section.questions.map((q, i) => new TableRow({
        children: [
          cell(q.id, true, i % 2 === 0 ? LIGHT_BLUE : WHITE, ACCENT_BLUE, 8),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.SOLID, color: i % 2 === 0 ? LIGHT_BLUE : WHITE },
            borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            margins: { top: convertInchesToTwip(0.06), bottom: convertInchesToTwip(0.06), left: convertInchesToTwip(0.1), right: convertInchesToTwip(0.1) },
            children: [
              new Paragraph({ children: [new TextRun({ text: q.label, bold: true, size: 20, color: BRAND_BLUE, font: 'Calibri' })] }),
              new Paragraph({ children: [new TextRun({ text: q.required ? '★ Required' : '○ Optional', size: 16, color: q.required ? '38A169' : '9CA3AF', font: 'Calibri' })] }),
            ],
          }),
          cell(q.superText, false, i % 2 === 0 ? LIGHT_BLUE : WHITE, GREY_TEXT, 32),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.SOLID, color: i % 2 === 0 ? LIGHT_BLUE : WHITE },
            borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            margins: { top: convertInchesToTwip(0.06), bottom: convertInchesToTwip(0.06), left: convertInchesToTwip(0.1), right: convertInchesToTwip(0.1) },
            children: q.options.map(opt => new Paragraph({
              children: [new TextRun({ text: `☐  ${opt}`, size: 18, color: '374151', font: 'Calibri' })],
              spacing: { after: 40 },
            })),
          }),
        ],
      })),
    ];

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows,
      }),
      new Paragraph({ children: [], spacing: { after: 200 } }),
    );
  });

  // ── Scoring note ───────────────────────────────────────────────────────────
  children.push(
    new Paragraph({
      children: [new TextRun({ text: 'Scoring Methodology', bold: true, size: 28, color: WHITE, font: 'Calibri' })],
      shading: { type: ShadingType.SOLID, color: BRAND_BLUE },
      spacing: { before: 400, after: 0 },
      indent: { left: convertInchesToTwip(0.15) },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'All responses are mapped to a numeric score (0.05–1.0) via the K-LYNX Master Scale. Enterprise Multipliers (1.5, 1.6, 1.7) amplify scores across all themes. Theme scores are aggregated across 12 risk domains and displayed as a Spider Chart. No AI or external API is used — all calculations are deterministic and local.', size: 20, color: GREY_TEXT, font: 'Calibri' })],
      shading: { type: ShadingType.SOLID, color: LIGHT_GREY },
      spacing: { before: 0, after: 200 },
      indent: { left: convertInchesToTwip(0.15), right: convertInchesToTwip(0.15) },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: 'K-LYNX: Designed for Institutional Risk Management. Standardized Deterministic Framework v1.0.', size: 18, color: '9CA3AF', italics: true, font: 'Calibri' })],
      spacing: { before: 400 },
    }),
  );

  const doc = new Document({
    sections: [{ properties: { page: { margin: { top: convertInchesToTwip(0.8), bottom: convertInchesToTwip(0.8), left: convertInchesToTwip(0.8), right: convertInchesToTwip(0.8) } } }, children }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, 'KLYNX-ERM-Questionnaire.docx');
}

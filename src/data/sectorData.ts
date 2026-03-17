export type SectorRisk = {
  rank: number
  risk_id: string
  risk_name: string
  driver_code: string
  current_score: number
  previous_score: number
  velocity: "high" | "medium" | "low"
  supporting_events: string[]
  is_new?: boolean // entered Top 10 this quarter
}

export type DroppedRisk = {
  risk_id: string
  risk_name: string
  driver_code: string
  previous_rank: number
  current_catalog_rank: number
  reason: string
}

export type EmergingSignal = {
  id: string
  headline: string
  source: string
  date: string
}

export type Sector = {
  id: string
  name: string
  icon: string
  color: string
  narrative: string
  total_catalog_size: number
  risks: SectorRisk[]
  dropped: DroppedRisk[]
  emerging_signals: EmergingSignal[]
}

export const sectors: Sector[] = [
  {
    id: "bfsi",
    name: "BFSI",
    icon: "BFSI",
    color: "#00338D",
    total_catalog_size: 62,
    narrative:
      "BFSI faces elevated cyber risk this week following 3 confirmed ransomware incidents at peer institutions. Regulatory enforcement pressure continues to build as RBI issues new cloud security directives. Geopolitical capital flow risk has surged into the Top 10 displacing Operational Resilience, driven by FII outflows amid Middle East escalation. Undersea Cable Sabotage is a new entrant after Baltic Sea incidents.",
    risks: [
      {
        rank: 1, risk_id: "BFSI-CY-001", risk_name: "Cybersecurity Breach", driver_code: "CYB",
        current_score: 0.91, previous_score: 0.74, velocity: "high",
        supporting_events: [
          "RBI issues emergency directive on cloud security after 3 bank breaches",
          "PSU bank ransomware attempt confirmed — systems offline for 18 hours",
          "SWIFT network anomaly detected across 3 Indian banks",
        ],
      },
      {
        rank: 2, risk_id: "BFSI-REG-001", risk_name: "Regulatory Enforcement", driver_code: "REG",
        current_score: 0.84, previous_score: 0.78, velocity: "medium",
        supporting_events: [
          "RBI fines 4 banks for KYC non-compliance in Q1 2026",
          "SEBI tightens margin requirements for derivative trading",
          "New digital lending guidelines mandate real-time reporting",
        ],
      },
      {
        rank: 3, risk_id: "BFSI-CR-001", risk_name: "Credit Risk Deterioration", driver_code: "ECO",
        current_score: 0.79, previous_score: 0.81, velocity: "low",
        supporting_events: [
          "Mid-tier bank NPAs rise 12% QoQ in latest filings",
          "Retail loan defaults tick up in unsecured segment",
          "RBI flags stress in microfinance portfolio quality",
        ],
      },
      {
        rank: 4, risk_id: "BFSI-GEO-001", risk_name: "Geopolitical Capital Flow Risk", driver_code: "GEO",
        current_score: 0.76, previous_score: 0.62, velocity: "high", is_new: true,
        supporting_events: [
          "FII outflows hit $2.1B in March amid Middle East escalation",
          "Rupee slides to 87.4 against USD on global risk-off sentiment",
          "Bond yields spike as geopolitical premium returns to EM debt",
        ],
      },
      {
        rank: 5, risk_id: "BFSI-CY-003", risk_name: "Cloud Concentration Risk", driver_code: "CYB",
        current_score: 0.72, previous_score: 0.68, velocity: "medium",
        supporting_events: [
          "AWS outage impacts 12 Indian fintech platforms for 4 hours",
          "RBI draft circular on cloud concentration limits for banks",
          "Major private bank migrates core banking to single cloud provider",
        ],
      },
      {
        rank: 6, risk_id: "BFSI-INF-007", risk_name: "Undersea Cable Sabotage Risk", driver_code: "GEO",
        current_score: 0.70, previous_score: 0.38, velocity: "high", is_new: true,
        supporting_events: [
          "Baltic Sea undersea cable cut — 2 cables damaged in suspected sabotage",
          "SWIFT backup routing activated after submarine cable disruption",
          "NATO launches investigation into critical infrastructure targeting",
        ],
      },
      {
        rank: 7, risk_id: "BFSI-DP-001", risk_name: "Data Privacy Breach", driver_code: "CYB",
        current_score: 0.68, previous_score: 0.65, velocity: "medium",
        supporting_events: [
          "DPDP Act enforcement begins — first notices issued to 3 NBFCs",
          "Customer data leak at payment gateway exposes 2M records",
          "Insurance firm fined for unauthorized data sharing with vendors",
        ],
      },
      {
        rank: 8, risk_id: "BFSI-FR-001", risk_name: "Digital Payments Fraud", driver_code: "CYB",
        current_score: 0.61, previous_score: 0.55, velocity: "medium",
        supporting_events: [
          "UPI fraud cases up 38% YoY per RBI annual report",
          "Deepfake-based KYC bypass detected at 2 digital banks",
          "NPCI mandates device binding for high-value UPI transactions",
        ],
      },
      {
        rank: 9, risk_id: "BFSI-LQ-001", risk_name: "Liquidity Stress", driver_code: "ECO",
        current_score: 0.57, previous_score: 0.70, velocity: "low",
        supporting_events: [
          "Interbank call rates spike briefly above repo corridor",
          "Small finance banks report tighter deposit mobilization",
          "RBI injects ₹50K Cr via variable rate repo to ease liquidity",
        ],
      },
      {
        rank: 10, risk_id: "BFSI-ESG-001", risk_name: "ESG Compliance Risk", driver_code: "ESG",
        current_score: 0.52, previous_score: 0.48, velocity: "low",
        supporting_events: [
          "SEBI mandates BRSR Core for top 150 listed companies",
          "Green bond issuance scrutinized for greenwashing claims",
          "Climate stress testing framework proposed by RBI working group",
        ],
      },
    ],
    dropped: [
      {
        risk_id: "BFSI-OP-001", risk_name: "Operational Resilience Failure", driver_code: "OPS",
        previous_rank: 9, current_catalog_rank: 14,
        reason: "Velocity dropped — no significant events in 21 days",
      },
      {
        risk_id: "BFSI-WRK-001", risk_name: "Key Person Dependency", driver_code: "WRK",
        previous_rank: 10, current_catalog_rank: 18,
        reason: "Velocity dropped — leadership stability across major banks",
      },
    ],
    emerging_signals: [
      { id: "ES-BFSI-001", headline: "Quantum computing threat to RSA encryption — timeline accelerating", source: "Reuters", date: "Mar 14, 2026" },
      { id: "ES-BFSI-002", headline: "Central bank digital currency interoperability failures in pilot", source: "Financial Times", date: "Mar 13, 2026" },
      { id: "ES-BFSI-003", headline: "Synthetic identity fraud using AI-generated documents surges 400%", source: "Bloomberg", date: "Mar 12, 2026" },
    ],
  },
  {
    id: "technology",
    name: "Technology",
    icon: "TEC",
    color: "#005EB8",
    total_catalog_size: 58,
    narrative:
      "Technology sector risk is dominated by AI regulatory fragmentation as the EU AI Act enforcement begins and India's DPDP Act takes effect simultaneously. AI Energy Consumption has surged into the Top 10 as a new entrant driven by IEA projections on data center power demand. Cloud platform concentration remains a structural vulnerability with 3 major outage events this quarter.",
    risks: [
      {
        rank: 1, risk_id: "TEC-AI-001", risk_name: "AI Model Bias & Liability", driver_code: "TEC",
        current_score: 0.88, previous_score: 0.71, velocity: "high",
        supporting_events: [
          "EU AI Act enforcement begins — first compliance audits initiated",
          "Major AI hiring tool found to discriminate against non-English speakers",
          "India DPDP Act mandates algorithmic transparency for automated decisions",
        ],
      },
      {
        rank: 2, risk_id: "TEC-REG-001", risk_name: "Regulatory Fragmentation", driver_code: "REG",
        current_score: 0.85, previous_score: 0.79, velocity: "high",
        supporting_events: [
          "EU AI Act, India DPDP, and US state privacy laws create compliance maze",
          "Cross-border data transfer restrictions tighten between EU and India",
          "SEC proposes cybersecurity disclosure rules for tech companies",
        ],
      },
      {
        rank: 3, risk_id: "TEC-CL-001", risk_name: "Cloud Platform Concentration", driver_code: "CYB",
        current_score: 0.82, previous_score: 0.80, velocity: "medium",
        supporting_events: [
          "AWS outage cascades across 200+ SaaS platforms globally",
          "Azure pricing increase of 15% forces multi-cloud migration planning",
          "Google Cloud region failure impacts Southeast Asian operations",
        ],
      },
      {
        rank: 4, risk_id: "TEC-IP-001", risk_name: "IP Theft & Trade Secrets", driver_code: "GEO",
        current_score: 0.77, previous_score: 0.69, velocity: "medium",
        supporting_events: [
          "Former engineer indicted for stealing autonomous driving code",
          "Chinese state-linked group targets semiconductor design firms",
          "Trade secret lawsuit between AI startups reveals data scraping practices",
        ],
      },
      {
        rank: 5, risk_id: "TEC-CY-001", risk_name: "Supply Chain Software Attack", driver_code: "CYB",
        current_score: 0.74, previous_score: 0.72, velocity: "medium",
        supporting_events: [
          "NPM package compromise affects 1,200 downstream projects",
          "SolarWinds-style attack discovered in open-source CI/CD tool",
          "CISA issues emergency directive on software supply chain verification",
        ],
      },
      {
        rank: 6, risk_id: "TEC-ESG-001", risk_name: "AI Energy Consumption Risk", driver_code: "ESG",
        current_score: 0.71, previous_score: 0.42, velocity: "high", is_new: true,
        supporting_events: [
          "Data center power demand projected to double by 2028 — IEA report",
          "Microsoft misses carbon negative target due to AI infrastructure growth",
          "EU proposes energy efficiency labeling for AI model training",
        ],
      },
      {
        rank: 7, risk_id: "TEC-WRK-001", risk_name: "Talent Retention & Key Person Risk", driver_code: "WRK",
        current_score: 0.68, previous_score: 0.75, velocity: "low",
        supporting_events: [
          "Tech layoffs stabilize — hiring freezes replace mass cuts",
          "AI researcher poaching intensifies between Big Tech and startups",
          "H-1B visa policy changes create uncertainty for global talent pipeline",
        ],
      },
      {
        rank: 8, risk_id: "TEC-DP-001", risk_name: "Data Privacy & Consent Risk", driver_code: "REG",
        current_score: 0.65, previous_score: 0.60, velocity: "medium",
        supporting_events: [
          "GDPR fine of €1.2B issued to Meta for data transfer violations",
          "India DPDP Board begins accepting consumer complaints",
          "Browser fingerprinting classified as personal data under new EU guidance",
        ],
      },
      {
        rank: 9, risk_id: "TEC-OP-001", risk_name: "Legacy System Failure", driver_code: "OPS",
        current_score: 0.61, previous_score: 0.63, velocity: "low",
        supporting_events: [
          "Major airline booking system crashes due to COBOL mainframe failure",
          "Government digital services outage traced to 20-year-old middleware",
          "Technical debt costs estimated at $1.5T globally by Gartner",
        ],
      },
      {
        rank: 10, risk_id: "TEC-GEO-001", risk_name: "Semiconductor Supply Disruption", driver_code: "GEO",
        current_score: 0.53, previous_score: 0.58, velocity: "low",
        supporting_events: [
          "Taiwan strait tensions ease slightly after diplomatic talks",
          "US CHIPS Act funding delays push back domestic fab timelines",
          "ASML export restrictions to China tighten under Dutch policy update",
        ],
      },
    ],
    dropped: [
      {
        risk_id: "TEC-COM-001", risk_name: "Big Tech Antitrust Action", driver_code: "REG",
        previous_rank: 8, current_catalog_rank: 12,
        reason: "Velocity dropped — antitrust proceedings in holding pattern",
      },
    ],
    emerging_signals: [
      { id: "ES-TEC-001", headline: "Autonomous AI agents making unsanctioned financial transactions", source: "Wired", date: "Mar 15, 2026" },
      { id: "ES-TEC-002", headline: "Brain-computer interface data privacy concerns after Neuralink trial", source: "MIT Technology Review", date: "Mar 13, 2026" },
    ],
  },
  {
    id: "pharma",
    name: "Pharma",
    icon: "PHA",
    color: "#0091DA",
    total_catalog_size: 54,
    narrative:
      "Pharma sector faces mounting regulatory pressure as FDA accelerates inspection cycles. Clinical Trial Integrity has surged after 2 high-profile data fabrication retractions. AI Drug Discovery Risk is a new Top 10 entrant following 3 clinical failures of AI-discovered compounds, raising questions about model validation frameworks.",
    risks: [
      { rank: 1, risk_id: "PH-REG-001", risk_name: "FDA Regulatory Action", driver_code: "REG", current_score: 0.87, previous_score: 0.80, velocity: "high", supporting_events: ["FDA issues 12 warning letters to Indian pharma plants in Q1", "Import alert on 3 API manufacturing facilities", "New inspection protocol mandates unannounced visits"] },
      { rank: 2, risk_id: "PH-PR-001", risk_name: "Drug Pricing Reform", driver_code: "ECO", current_score: 0.83, previous_score: 0.82, velocity: "medium", supporting_events: ["Medicare price negotiation expands to 30 more drugs", "IRA provisions trigger margin compression across generics", "EU reference pricing proposal threatens export margins"] },
      { rank: 3, risk_id: "PH-SC-001", risk_name: "API Supply Chain Risk", driver_code: "GEO", current_score: 0.78, previous_score: 0.72, velocity: "medium", supporting_events: ["China API tariffs increase 15% under new trade policy", "Single-source API dependency flagged at 4 major manufacturers", "India PLI scheme struggles to reduce China API dependence"] },
      { rank: 4, risk_id: "PH-CL-001", risk_name: "Clinical Trial Integrity", driver_code: "OPS", current_score: 0.74, previous_score: 0.65, velocity: "high", supporting_events: ["2 Phase III trials retracted due to data fabrication", "WHO calls for mandatory trial data share protocols", "AI-generated fake patient data detected in submitted trial results"] },
      { rank: 5, risk_id: "PH-IP-001", risk_name: "Patent Cliff Exposure", driver_code: "ECO", current_score: 0.71, previous_score: 0.73, velocity: "low", supporting_events: ["$120B in branded drug patents expire by 2028", "Biosimilar competition intensifies in oncology segment", "Generic entry timelines accelerating in emerging markets"] },
      { rank: 6, risk_id: "PH-CY-001", risk_name: "Pharma Cyber Attack", driver_code: "CYB", current_score: 0.67, previous_score: 0.61, velocity: "medium", supporting_events: ["Ransomware hits clinical data management system at CRO", "Pharma company pays $4.5M ransom after manufacturing lockout", "FDA warns of vulnerabilities in connected medical devices"] },
      { rank: 7, risk_id: "PH-AI-001", risk_name: "AI Drug Discovery Risk", driver_code: "TEC", current_score: 0.64, previous_score: 0.45, velocity: "high", is_new: true, supporting_events: ["AI-discovered drug fails Phase II — questions on model validation", "Regulatory framework for AI-assisted drug approval still undefined", "3 AI drug discovery startups pivot after clinical failures"] },
      { rank: 8, risk_id: "PH-ESG-001", risk_name: "Environmental Compliance", driver_code: "ESG", current_score: 0.62, previous_score: 0.58, velocity: "medium", supporting_events: ["CPCB tightens effluent norms for pharma manufacturing", "2 plants face closure orders for API waste discharge violations", "ESG rating downgrades for pharma firms with poor waste management"] },
      { rank: 9, risk_id: "PH-WRK-001", risk_name: "R&D Talent Shortage", driver_code: "WRK", current_score: 0.58, previous_score: 0.60, velocity: "low", supporting_events: ["Biotech talent migration to AI sector accelerates", "PhD researcher salaries up 22% YoY in drug discovery", "Key person departures at 3 mid-cap pharma companies"] },
      { rank: 10, risk_id: "PH-GEO-001", risk_name: "Geopolitical Market Access", driver_code: "GEO", current_score: 0.50, previous_score: 0.52, velocity: "low", supporting_events: ["Russia restricts Western pharma imports", "Middle East conflict disrupts distribution to 5 markets", "India-Canada diplomatic tensions affect pharma trade flows"] },
    ],
    dropped: [
      { risk_id: "PH-MFG-001", risk_name: "Manufacturing Quality Failure", driver_code: "OPS", previous_rank: 7, current_catalog_rank: 13, reason: "Velocity dropped — no new FDA 483 observations in 30 days" },
    ],
    emerging_signals: [
      { id: "ES-PH-001", headline: "GLP-1 drug shortages creating black market for compounded versions", source: "STAT News", date: "Mar 14, 2026" },
      { id: "ES-PH-002", headline: "CRISPR gene therapy long-term side effects reported in 2 patients", source: "Nature", date: "Mar 11, 2026" },
    ],
  },
  {
    id: "automotive",
    name: "Automotive",
    icon: "AUTO",
    color: "#00338D",
    total_catalog_size: 51,
    narrative:
      "Automotive sector is navigating the EV transition under margin pressure as battery raw material costs remain volatile. Chinese EV Competition has surged to #4 as BYD launches sub-$15K vehicles in Europe. Autonomous Driving Liability is a rising concern with the first fatal AV crash lawsuit reaching the Supreme Court.",
    risks: [
      { rank: 1, risk_id: "AU-EV-001", risk_name: "EV Transition Margin Pressure", driver_code: "ECO", current_score: 0.86, previous_score: 0.78, velocity: "high", supporting_events: ["Lithium prices swing 40% in Q1 creating battery cost uncertainty", "Legacy OEM reports first EV division loss exceeding $2B", "Government EV subsidies reduced in 3 major markets"] },
      { rank: 2, risk_id: "AU-SC-001", risk_name: "Semiconductor Shortage", driver_code: "GEO", current_score: 0.81, previous_score: 0.85, velocity: "medium", supporting_events: ["Chip lead times stabilize but remain above pre-COVID levels", "Taiwan earthquake disrupts TSMC automotive chip production", "OEMs stockpiling chips — inventory costs up 25%"] },
      { rank: 3, risk_id: "AU-AD-001", risk_name: "Autonomous Driving Liability", driver_code: "REG", current_score: 0.77, previous_score: 0.70, velocity: "high", supporting_events: ["First fatal AV crash lawsuit reaches Supreme Court", "EU proposes strict liability framework for Level 4+ autonomy", "Insurance industry demands regulatory clarity on AV liability"] },
      { rank: 4, risk_id: "AU-COM-001", risk_name: "Chinese EV Competition", driver_code: "ECO", current_score: 0.75, previous_score: 0.65, velocity: "high", is_new: true, supporting_events: ["BYD launches sub-$15K EV in European market", "Chinese EV exports to India up 180% YoY", "EU imposes provisional anti-dumping duties on Chinese EVs"] },
      { rank: 5, risk_id: "AU-CY-001", risk_name: "Connected Vehicle Cyber Risk", driver_code: "CYB", current_score: 0.70, previous_score: 0.66, velocity: "medium", supporting_events: ["Remote exploit demonstrated on connected car fleet management", "OTA update vulnerability affects 500K vehicles globally", "UNECE R155 cybersecurity compliance deadline approaching"] },
      { rank: 6, risk_id: "AU-ESG-001", risk_name: "Emissions Compliance Risk", driver_code: "ESG", current_score: 0.66, previous_score: 0.68, velocity: "low", supporting_events: ["EU Euro 7 standards finalized — compliance costs €2K per vehicle", "Carbon border adjustment impacts imported auto components", "3 OEMs face penalties for missing fleet CO2 targets"] },
      { rank: 7, risk_id: "AU-WRK-001", risk_name: "EV Workforce Reskilling", driver_code: "WRK", current_score: 0.62, previous_score: 0.58, velocity: "medium", supporting_events: ["ICE engine workforce displacement accelerates in Germany", "Battery technology skills gap widening across OEMs", "Union negotiations stall over EV transition job guarantees"] },
      { rank: 8, risk_id: "AU-SC-002", risk_name: "Battery Raw Material Supply", driver_code: "GEO", current_score: 0.59, previous_score: 0.63, velocity: "low", supporting_events: ["Congo cobalt mining restrictions tighten", "Lithium extraction water usage faces legal challenges in Chile", "Nickel supply diversification efforts show early results"] },
      { rank: 9, risk_id: "AU-DP-001", risk_name: "Vehicle Data Privacy", driver_code: "REG", current_score: 0.55, previous_score: 0.50, velocity: "medium", supporting_events: ["Connected car data collection faces class action lawsuit", "California proposes vehicle data privacy bill", "OEM fined for sharing driver location data with insurers"] },
      { rank: 10, risk_id: "AU-OP-001", risk_name: "Dealer Network Disruption", driver_code: "OPS", current_score: 0.51, previous_score: 0.54, velocity: "low", supporting_events: ["Direct-to-consumer EV sales bypass traditional dealers", "Dealer profitability drops 18% as EV margins compress", "OEM-dealer franchise law conflicts escalate in 5 US states"] },
    ],
    dropped: [
      { risk_id: "AU-TR-001", risk_name: "Trade Tariff Escalation", driver_code: "GEO", previous_rank: 10, current_catalog_rank: 11, reason: "Narrowly displaced by Chinese EV Competition surge" },
    ],
    emerging_signals: [
      { id: "ES-AU-001", headline: "Solid-state battery factory explosion raises safety certification questions", source: "Reuters", date: "Mar 15, 2026" },
    ],
  },
  {
    id: "media",
    name: "Media",
    icon: "MED",
    color: "#005EB8",
    total_catalog_size: 48,
    narrative:
      "Media sector is grappling with AI-generated content disruption as deepfakes and synthetic media erode trust. Content Moderation Regulation is intensifying globally with EU DSA enforcement actions. Creative Talent Disruption has entered the Top 10 as AI replaces 30% of entry-level content creation roles at a major studio.",
    risks: [
      { rank: 1, risk_id: "ME-AI-001", risk_name: "AI Content Disruption", driver_code: "TEC", current_score: 0.89, previous_score: 0.72, velocity: "high", supporting_events: ["Deepfake news video goes viral — 50M views before takedown", "AI-generated articles found on 3 major news platforms", "Hollywood studios face new SAG-AFTRA demands on AI usage"] },
      { rank: 2, risk_id: "ME-REG-001", risk_name: "Content Moderation Regulation", driver_code: "REG", current_score: 0.82, previous_score: 0.76, velocity: "high", supporting_events: ["EU DSA enforcement actions begin against 2 major platforms", "India IT Rules amendment mandates 24-hour content takedown", "Brazil Supreme Court orders platform suspension"] },
      { rank: 3, risk_id: "ME-AD-001", risk_name: "Ad Revenue Concentration", driver_code: "ECO", current_score: 0.78, previous_score: 0.80, velocity: "low", supporting_events: ["Google and Meta capture 62% of global digital ad spend", "Traditional media ad revenue drops 8% YoY", "Programmatic ad fraud costs industry $84B annually"] },
      { rank: 4, risk_id: "ME-IP-001", risk_name: "IP & Copyright Infringement", driver_code: "REG", current_score: 0.74, previous_score: 0.68, velocity: "medium", supporting_events: ["NYT vs OpenAI lawsuit sets precedent for AI training data rights", "Music industry sues AI companies for unauthorized training", "EU Copyright Directive enforcement creates compliance burden"] },
      { rank: 5, risk_id: "ME-CY-001", risk_name: "Platform Security Breach", driver_code: "CYB", current_score: 0.69, previous_score: 0.65, velocity: "medium", supporting_events: ["Streaming platform breach exposes 15M subscriber records", "Social media account takeovers surge 200% using AI phishing", "DDoS attack takes major news site offline during election coverage"] },
      { rank: 6, risk_id: "ME-SUB-001", risk_name: "Subscription Fatigue", driver_code: "ECO", current_score: 0.64, previous_score: 0.61, velocity: "medium", supporting_events: ["Average household subscribes to 4.2 streaming services — down from 4.7", "Churn rates hit 40% annualized across major platforms", "Ad-supported tiers grow 60% as consumers trade down"] },
      { rank: 7, risk_id: "ME-WRK-001", risk_name: "Creative Talent Disruption", driver_code: "WRK", current_score: 0.60, previous_score: 0.50, velocity: "high", is_new: true, supporting_events: ["AI replaces 30% of entry-level content creation roles at major studio", "Writers guild demands AI usage transparency in contracts", "Freelance journalist income drops 25% as AI summarization grows"] },
      { rank: 8, risk_id: "ME-GEO-001", risk_name: "Geopolitical Censorship Risk", driver_code: "GEO", current_score: 0.57, previous_score: 0.57, velocity: "medium", supporting_events: ["Russia blocks 3 more Western media outlets", "China tightens foreign content quotas on streaming platforms", "Middle East governments demand content pre-approval"] },
      { rank: 9, risk_id: "ME-DP-001", risk_name: "Audience Data Privacy", driver_code: "REG", current_score: 0.52, previous_score: 0.49, velocity: "low", supporting_events: ["Cookie deprecation forces media to rebuild ad targeting", "Children's data protection violations result in $150M fine", "First-party data strategies show mixed results"] },
      { rank: 10, risk_id: "ME-ESG-001", risk_name: "Misinformation & Trust Erosion", driver_code: "ESG", current_score: 0.48, previous_score: 0.44, velocity: "medium", supporting_events: ["Public trust in media hits all-time low — 32% per Reuters survey", "Election misinformation campaigns detected across 12 countries", "Fact-checking orgs report 300% increase in AI-generated claims"] },
    ],
    dropped: [
      { risk_id: "ME-STR-001", risk_name: "Streaming Wars Consolidation", driver_code: "ECO", previous_rank: 7, current_catalog_rank: 11, reason: "Displaced by Creative Talent Disruption surge" },
    ],
    emerging_signals: [
      { id: "ES-ME-001", headline: "AI-generated influencers reaching 1M+ followers — brand deal ethics questioned", source: "The Verge", date: "Mar 14, 2026" },
    ],
  },
  {
    id: "telecom",
    name: "Telecom",
    icon: "TEL",
    color: "#0091DA",
    total_catalog_size: 55,
    narrative:
      "Telecom sector faces infrastructure investment pressure as 5G rollout costs exceed projections. Network Infrastructure Attack risk has surged to #2 after state-sponsored groups targeted core network equipment at 3 operators. AI Network Optimization Risk is a new entrant following unintended service degradation caused by autonomous network management systems.",
    risks: [
      { rank: 1, risk_id: "TL-INF-001", risk_name: "5G Investment Overrun", driver_code: "ECO", current_score: 0.85, previous_score: 0.79, velocity: "high", supporting_events: ["5G capex exceeds projections by 30% across European operators", "Indian telcos seek spectrum payment moratorium extension", "5G monetization remains elusive — enterprise adoption slower than forecast"] },
      { rank: 2, risk_id: "TL-CY-001", risk_name: "Network Infrastructure Attack", driver_code: "CYB", current_score: 0.83, previous_score: 0.75, velocity: "high", supporting_events: ["State-sponsored group targets core network equipment at 3 operators", "SS7 vulnerability exploited to intercept 2FA messages at scale", "Undersea cable sabotage suspected in Baltic Sea"] },
      { rank: 3, risk_id: "TL-REG-001", risk_name: "Spectrum & Licensing Risk", driver_code: "REG", current_score: 0.78, previous_score: 0.76, velocity: "medium", supporting_events: ["India spectrum auction reserve prices increased 20%", "EU harmonization of spectrum allocation faces resistance", "Satellite spectrum sharing disputes intensify with LEO operators"] },
      { rank: 4, risk_id: "TL-COM-001", risk_name: "OTT Revenue Erosion", driver_code: "ECO", current_score: 0.73, previous_score: 0.74, velocity: "low", supporting_events: ["Voice revenue drops below 15% of total for first time", "WhatsApp and Telegram handle 80% of messaging traffic", "Net neutrality debate resurfaces as telcos push for OTT contribution"] },
      { rank: 5, risk_id: "TL-GEO-001", risk_name: "Vendor Geopolitical Risk", driver_code: "GEO", current_score: 0.70, previous_score: 0.72, velocity: "low", supporting_events: ["Huawei equipment rip-and-replace costs hit $5B across Europe", "India mandates trusted source certification for all network gear", "US expands entity list restrictions on Chinese telecom vendors"] },
      { rank: 6, risk_id: "TL-DP-001", risk_name: "Subscriber Data Privacy", driver_code: "REG", current_score: 0.66, previous_score: 0.62, velocity: "medium", supporting_events: ["Telco fined $50M for selling subscriber location data", "DPDP Act compliance costs estimated at ₹200Cr for major Indian telcos", "Call metadata retention policies challenged in European courts"] },
      { rank: 7, risk_id: "TL-AI-001", risk_name: "AI Network Optimization Risk", driver_code: "TEC", current_score: 0.63, previous_score: 0.40, velocity: "high", is_new: true, supporting_events: ["AI-driven network optimization causes unintended service degradation", "Autonomous network management raises accountability questions", "Telco AI spending up 45% but ROI measurement frameworks lacking"] },
      { rank: 8, risk_id: "TL-ESG-001", risk_name: "Tower Energy Consumption", driver_code: "ESG", current_score: 0.61, previous_score: 0.55, velocity: "medium", supporting_events: ["5G base stations consume 3x power of 4G — grid strain in rural areas", "Telcos commit to 50% renewable energy for towers by 2028", "Carbon disclosure requirements expand to Scope 3 network emissions"] },
      { rank: 9, risk_id: "TL-OP-001", risk_name: "Network Outage Risk", driver_code: "OPS", current_score: 0.58, previous_score: 0.60, velocity: "low", supporting_events: ["Major operator outage affects 30M subscribers for 8 hours", "Software update error cascades across regional network nodes", "Regulator mandates 99.95% uptime SLA with financial penalties"] },
      { rank: 10, risk_id: "TL-WRK-001", risk_name: "Network Engineering Talent Gap", driver_code: "WRK", current_score: 0.54, previous_score: 0.52, velocity: "low", supporting_events: ["5G/6G network architects in short supply — 40% vacancy rate", "Telco engineers migrating to cloud and AI roles", "Apprenticeship programs launched but pipeline remains 3 years out"] },
    ],
    dropped: [
      { risk_id: "TL-MRG-001", risk_name: "Market Consolidation Risk", driver_code: "ECO", previous_rank: 9, current_catalog_rank: 12, reason: "Displaced by AI Network Optimization Risk velocity spike" },
    ],
    emerging_signals: [
      { id: "ES-TL-001", headline: "LEO satellite internet disrupting terrestrial telco pricing in rural markets", source: "Financial Times", date: "Mar 15, 2026" },
      { id: "ES-TL-002", headline: "6G research race — geopolitical implications of spectrum dominance", source: "IEEE Spectrum", date: "Mar 12, 2026" },
    ],
  },
]

export const driverColors: Record<string, string> = {
  CYB: "#C53030",
  REG: "#00338D",
  ECO: "#B7791F",
  GEO: "#C05621",
  TEC: "#005EB8",
  OPS: "#718096",
  ESG: "#276749",
  WRK: "#0091DA",
}

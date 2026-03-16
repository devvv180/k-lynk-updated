export type RiskEvent = {
  event_index: number
  event_id: string
  headline: string
  structural_domain: string
  internal_theme: string
  severity_score: number
  lat: number
  lon: number
}

export const riskEvents: RiskEvent[] = [
  {
    event_index: 0,
    event_id: "https://voanews.com",
    headline: "Pakistan to import wheat and gas from Russia",
    structural_domain: "Territorial Annexation & Recognition Disputes",
    internal_theme: "Strategy & Business Model",
    severity_score: 0.42,
    lat: 55.7558,
    lon: 37.6173
  },
  {
    event_index: 1,
    event_id: "https://news.yahoo.com",
    headline: "Debate grows over sanctions against Russia",
    structural_domain: "Airspace Intrusion & Denial",
    internal_theme: "Strategy & Business Model",
    severity_score: 0.42,
    lat: 55.7558,
    lon: 37.6173
  },
  {
    event_index: 2,
    event_id: "https://mirror.co.uk",
    headline: "Private militia plot against Ukrainian leadership",
    structural_domain: "Border Militarization & Forward Deployment",
    internal_theme: "Strategy & Business Model",
    severity_score: 0.42,
    lat: 50.4501,
    lon: 30.5234
  },
  {
    event_index: 3,
    event_id: "https://bbc.com",
    headline: "NATO pledges additional military support",
    structural_domain: "Border Militarization & Forward Deployment",
    internal_theme: "Strategy & Business Model",
    severity_score: 0.62,
    lat: 50.4501,
    lon: 30.5234
  },
  {
    event_index: 4,
    event_id: "https://reuters.com",
    headline: "Oil prices surge due to geopolitical instability",
    structural_domain: "Financial Weaponization & Capital Controls",
    internal_theme: "Finance/Treasury/FP&A",
    severity_score: 0.83,
    lat: 40.7128,
    lon: -74.006
  }
]
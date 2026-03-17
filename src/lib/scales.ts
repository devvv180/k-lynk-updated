/**
 * @fileOverview Master Scale Configuration & Deterministic Theme Calculation
 * K-LYNX Deterministic Engine v1.0 - 100% Local Logic.
 */

export const MASTER_SCALE: Record<string, number[]> = {
  "1.5": [0.25, 0.5, 0.75, 1],
  "1.6": [0.2, 0.45, 0.8, 1],
  "1.7": [0.15, 0.35, 0.65, 1],
  "2.2": [0.25, 0.5, 0.75, 1],
  "2.3": [0.25, 0.5, 0.75, 1],
  "2.4": [0.25, 0.5, 0.75, 1],
  "2.5": [1, 0.75, 0.5, 0.25],
  "2.6": [0.25, 0.5, 0.75, 1],
  "3.1": [0.2, 0.45, 0.8, 1],
  "3.2": [0.1, 0.4, 0.85, 1],
  "3.3": [0.1, 0.3, 0.7, 1],
  "3.4": [1, 0.75, 0.5, 0.25],
  "3.5": [0.1, 0.3, 0.7, 1],
  "3.6": [1, 0.75, 0.5, 0.25],
  "3.7": [1, 0.75, 0.5, 0.25],
  "4.1": [0.05, 0.25, 0.75, 1],
  "4.2": [0.25, 0.5, 0.75, 1],
  "4.3": [0.25, 0.5, 0.75, 1],
  "4.4": [0.1, 0.35, 0.75, 1],
  "4.5": [0.25, 0.5, 0.75, 1],
  "4.6": [0.25, 0.5, 0.75, 1],
  "4.7": [1, 0.7, 0.4, 0.1],
  "5.1": [0.25, 0.5, 0.75, 1],
  "5.2": [0.05, 0.25, 0.75, 1],
  "5.3": [0.25, 0.5, 0.75, 1],
  "5.4": [0.25, 0.5, 0.75, 1],
  "5.5": [1, 0.7, 0.4, 0.1],
  "5.6": [0.25, 0.5, 0.75, 1],
  "6.1": [0.25, 0.5, 0.75, 1],
  "6.2": [0.25, 0.5, 0.75, 1],
  "6.3": [0.1, 0.3, 0.7, 1],
  "6.4": [0.25, 0.5, 0.75, 1],
  "6.5": [0.25, 0.5, 0.75, 1],
  "6.6": [0.1, 0.3, 0.7, 1]
};

export const THEME_MAPPING: Record<string, string[]> = {
  "Strategy & Business Model": ["1.5", "1.7", "3.3", "3.6", "6.5"],
  "Governance, Risk & Compliance": ["6.1", "6.2", "6.4"],
  "Legal / Contracts": ["6.3", "5.4"],
  "Cybersecurity": ["5.3", "5.5"],
  "Procurement & Vendor Management": ["4.1", "4.2", "4.4", "4.6"],
  "Operations": ["2.5", "4.3", "4.5", "5.1"],
  "Finance / Treasury / FP&A": ["1.6", "3.1", "3.2", "3.4", "3.5", "3.7"],
  "Business Continuity": ["4.7", "5.5"],
  "Human Resources": ["2.2", "2.3", "2.4", "2.6"],
  "Quality & Assurance": ["4.1", "5.1"],
  "Data Governance": ["5.2", "5.4"],
  "Ethics & Conduct": ["6.4"]
};

export function getLevelFromValue(value: string | undefined): number {
  if (!value) return 1;
  const match = value.match(/Level (\d)/);
  return match ? parseInt(match[1]) : 1;
}

export function getScoreForLevelValue(questionId: string, value: string | undefined): number | null {
  if (!MASTER_SCALE[questionId]) return null;
  const level = getLevelFromValue(value);
  return MASTER_SCALE[questionId][level - 1];
}

export function calculateThemeScores(detailedScoring: Record<string, any>) {
  const themes = Object.keys(THEME_MAPPING);
  
  // Enterprise Multiplier Logic
  const m15 = detailedScoring["1.5"]?.numeric_score || 0.25;
  const m16 = detailedScoring["1.6"]?.numeric_score || 0.2;
  const m17 = detailedScoring["1.7"]?.numeric_score || 0.15;
  const multiplier = 1 + (m15 * 0.25) + (m16 * 0.35) + (m17 * 0.40);

  return themes.map(theme => {
    const questions = THEME_MAPPING[theme];
    let totalScore = 0;
    let count = 0;

    questions.forEach(qId => {
      const score = detailedScoring[qId]?.numeric_score;
      if (score !== undefined && score !== null) {
        totalScore += score;
        count++;
      }
    });

    const rawScore = count > 0 ? totalScore / count : 0.25; 
    const finalScore = Math.min(rawScore * multiplier * 100, 100);

    return {
      theme,
      score: Math.round(finalScore)
    };
  });
}

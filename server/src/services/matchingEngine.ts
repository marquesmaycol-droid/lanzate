
import { Campaign, Profile } from '../../../src/shared/types/index.js';

const MATCHING_WEIGHTS = {
  awareness: { audience: 40, engagement: 15, portfolio: 10, location: 10, category: 10, budget: 15 },
  leads: { audience: 15, engagement: 40, portfolio: 10, location: 10, category: 15, budget: 10 },
  content: { audience: 10, engagement: 15, portfolio: 45, location: 10, category: 10, budget: 10 },
  local: { audience: 10, engagement: 15, portfolio: 10, location: 40, category: 20, budget: 5 }
};

const STOPWORDS = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'y', 'o', 'a', 'con', 'por', 'para', 'del', 'al', 'de', 'en', 'que', 'chica', 'chico', 'persona', 'creador']);

function calculateKeywordSimilarity(description: string, profile: Profile): number {
  if (!description || description.trim() === '') return 0;
  
  const words = description.toLowerCase()
    .replace(/[.,]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOPWORDS.has(w));
    
  if (words.length === 0) return 0;

  const profileText = [
    profile.headline,
    profile.bio,
    ...(profile.tags || []),
    ...(profile.niches || [])
  ].join(' ').toLowerCase();

  let matches = 0;
  words.forEach(word => {
    if (profileText.includes(word)) {
      matches++;
    }
  });

  return Math.min(1, matches / words.length);
}

export function calculateB2BMatch(campaign: Campaign, profile: Profile) {
  // 1. Obtener los pesos basados en el objetivo (fallback a 'awareness')
  const objective = campaign.objective || 'awareness';
  const weights = MATCHING_WEIGHTS[objective] || MATCHING_WEIGHTS['awareness'];

  // 2. Extraer cuentas objetivo
  const targetPlatforms = campaign.target_platforms || [];
  const relevantAccounts = profile.social_accounts.filter(acc => targetPlatforms.includes(acc.platform));
  
  // Si no tiene cuenta en ninguna plataforma objetivo, el score de audiencia/engagement cae drásticamente, pero no es crash
  
  // DIMENSION 1: AUDIENCIA (0-100)
  // Evaluamos el alcance en las plataformas seleccionadas (max 500k para 100 puntos)
  let totalFollowers = 0;
  relevantAccounts.forEach(acc => totalFollowers += acc.followers);
  const scoreAudience = Math.min(100, (totalFollowers / 500000) * 100);

  // DIMENSION 2: ENGAGEMENT (0-100)
  // Evaluamos el ER (asumimos > 10% es excelente = 100 puntos)
  let avgEr = 0;
  if (relevantAccounts.length > 0) {
    const sumEr = relevantAccounts.reduce((acc, curr) => acc + (curr.engagement_rate || 5), 0);
    avgEr = sumEr / relevantAccounts.length;
  }
  const scoreEngagement = Math.min(100, (avgEr / 10) * 100);

  // DIMENSION 3: CALIDAD / PORTAFOLIO (0-100)
  // Promedio de quality_score de su portafolio (1-10) * 10
  let avgQuality = 5;
  if (profile.portfolio && profile.portfolio.length > 0) {
    const sumQ = profile.portfolio.reduce((acc, curr) => acc + (curr.quality_score || 5), 0);
    avgQuality = sumQ / profile.portfolio.length;
  }
  const scorePortfolio = Math.min(100, avgQuality * 10);

  // DIMENSION 4: UBICACIÓN (0-100)
  let scoreLocation = 0;
  if (campaign.region === 'Todo el Perú') {
    scoreLocation = 100;
  } else if (profile.location.region === campaign.region || profile.location.city === campaign.region) {
    scoreLocation = 100;
  }

  // DIMENSION 5: RUBRO / NICHO (0-100)
  let scoreCategory = 0;
  if (profile.niches.includes(campaign.category)) {
    scoreCategory = 100;
  }

  // DIMENSION 6: PRESUPUESTO (0-100)
  // Tarifa estimada base: $50 + (followers * 0.003)
  const estimatedRate = 50 + (totalFollowers * 0.003);
  let scoreBudget = 100;
  if (campaign.estimated_budget && campaign.estimated_budget < estimatedRate) {
    scoreBudget = Math.max(0, (campaign.estimated_budget / estimatedRate) * 100);
  }

  // CALCULO BASE (Suma Ponderada)
  const baseScore = 
    (scoreAudience * (weights.audience / 100)) +
    (scoreEngagement * (weights.engagement / 100)) +
    (scorePortfolio * (weights.portfolio / 100)) +
    (scoreLocation * (weights.location / 100)) +
    (scoreCategory * (weights.category / 100)) +
    (scoreBudget * (weights.budget / 100));

  // MULTIPLICADOR DE KEYWORDS (Descripccion del creador ideal)
  let finalScore = baseScore;
  
  // TODO: La coincidencia por descripción libre (ideal_creator_description / video_brief) 
  // quedará para una versión futura. El formulario ya no envía este campo por decisión de UX.
  /*
  let keywordSim = 0;
  if (campaign.ideal_creator_description && campaign.ideal_creator_description.trim() !== '') {
    keywordSim = calculateKeywordSimilarity(campaign.ideal_creator_description, profile);
    const multiplier = 0.7 + (0.6 * keywordSim);
    finalScore = baseScore * multiplier;
  }
  */

  // Cap a 100
  finalScore = Math.min(100, Math.round(finalScore));

  // Generar razones de match
  const reasons: string[] = [];
  if (scoreCategory > 80) reasons.push(`Excelente coincidencia en el rubro (${campaign.category})`);
  if (scoreLocation > 80) reasons.push(campaign.region === 'Todo el Perú' ? 'Ubicación flexible' : `Ubicación en zona estratégica (${campaign.region})`);
  if (scoreAudience > 70) reasons.push('Gran alcance en tus plataformas objetivo');
  if (scoreEngagement > 80) reasons.push('Alta tasa de interacción (Engagement Rate)');
  // if (keywordSim > 0.5) reasons.push('El perfil encaja muy bien con la descripción de tu creador ideal'); // Deshabilitado
  if (scorePortfolio > 80) reasons.push('Calidad de contenido premium');

  return {
    profile,
    campaign_id: campaign.id,
    matchScore: finalScore,
    matchReasons: reasons.length > 0 ? reasons : ['Potencial colaborador B2B']
  };
}

export function getMatchesForCampaign(campaign: Campaign, profiles: Profile[]) {
  const matches = profiles.map(profile => calculateB2BMatch(campaign, profile));
  
  // Sort descending by match score
  return matches
    .filter(m => m.matchScore > 10) // Filter out complete non-matches
    .sort((a, b) => b.matchScore - a.matchScore);
}

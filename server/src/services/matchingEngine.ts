import { Campaign, Profile } from '../../../src/shared/types/index.js';
import { buildDisplayAlias } from '../lib/privacy.js';

const MATCHING_WEIGHTS = {
  awareness: { audience: 40, engagement: 15, portfolio: 10, location: 10, category: 10, budget: 15 },
  leads: { audience: 15, engagement: 40, portfolio: 10, location: 10, category: 15, budget: 10 },
  content: { audience: 10, engagement: 15, portfolio: 45, location: 10, category: 10, budget: 10 },
  local: { audience: 10, engagement: 15, portfolio: 10, location: 40, category: 20, budget: 5 },
};

/**
 * Normalizes creator records from Supabase (`creator_leads`) or legacy seed objects
 * into a consistent `Profile` shape so matching never fails on missing nested arrays.
 */
function normalizeProfile(raw: any): Profile {
  const locationText =
    typeof raw.location === 'string'
      ? raw.location
      : raw.location?.city || raw.location?.region || 'Lima';

  const normalizedLocation =
    typeof raw.location === 'object' && raw.location !== null
      ? {
          country: raw.location.country || 'Perú',
          region: raw.location.region || locationText,
          city: raw.location.city || locationText,
        }
      : {
          country: 'Perú',
          region: locationText,
          city: locationText,
        };

  const niches: string[] =
    Array.isArray(raw.niches) && raw.niches.length > 0
      ? raw.niches
      : [raw.specialty || 'Creador de contenido'];

  const fallbackPlatforms: string[] =
    Array.isArray(raw.platforms) && raw.platforms.length > 0
      ? raw.platforms
      : ['TikTok'];

  const socialAccounts =
    Array.isArray(raw.social_accounts) && raw.social_accounts.length > 0
      ? raw.social_accounts.map((acc: any) => ({
          ...acc,
          handle: raw.identityProtected ? '' : acc.handle || '',
        }))
      : fallbackPlatforms.map((platform) => ({
          platform,
          handle: raw.identityProtected ? '' : raw.handle || '',
          followers: Number(raw.followersNum || 10000),
          engagement_rate: Number(raw.engagement || 4.8),
        }));

  const alias = raw.displayAlias || raw.display_alias || buildDisplayAlias(raw.name, raw.id);
  const avatar = raw.avatarUrl || raw.avatar_url || raw.image || '';
  const portfolioVideos = Array.isArray(raw.portfolioVideos)
    ? raw.portfolioVideos
    : Array.isArray(raw.portfolio_videos)
      ? raw.portfolio_videos
      : [];

  const unlocked = raw.identityProtected === false;
  return {
    id: String(raw.id || ''),
    user_id: unlocked ? String(raw.handle || raw.id || 'creator') : alias,
    headline: unlocked ? String(raw.name || alias) : alias,
    displayAlias: alias,
    identityProtected: !unlocked,
    bio: raw.bio || `Creador de ${niches[0]} en ${normalizedLocation.city}.`,
    location: normalizedLocation,
    niches,
    tags: Array.isArray(raw.tags) ? raw.tags : niches,
    social_accounts: socialAccounts,
    portfolio: Array.isArray(raw.portfolio) ? raw.portfolio : [],
    portfolioVideos,
    price_per_publication: Number(raw.price_per_publication || raw.priceMin || 150),
    rating: Number(raw.rating || 4.9),
    reviews_count: Number(raw.reviews_count ?? 0),
    campaigns_completed: Number(raw.campaigns_completed ?? raw.campaigns ?? 0),
    verified: Boolean(raw.verified ?? raw.isVerifiedUser ?? true),
    photos: Array.isArray(raw.photos) && raw.photos.length > 0 ? raw.photos : avatar ? [avatar] : [],
  };
}

export function calculateB2BMatch(campaign: Campaign, rawProfile: any) {
  const profile = normalizeProfile(rawProfile);
  const objective = campaign.objective || 'awareness';
  const weights = MATCHING_WEIGHTS[objective] || MATCHING_WEIGHTS.awareness;

  const targetPlatforms = Array.isArray(campaign.target_platforms) ? campaign.target_platforms : [];
  const relevantAccounts =
    targetPlatforms.length > 0
      ? profile.social_accounts.filter((acc) =>
          targetPlatforms.some((p) => p.toLowerCase() === String(acc.platform || '').toLowerCase())
        )
      : profile.social_accounts;

  const accountsForScore = relevantAccounts.length > 0 ? relevantAccounts : profile.social_accounts;

  let totalFollowers = 0;
  accountsForScore.forEach((acc) => {
    totalFollowers += Number(acc.followers || 0);
  });
  const scoreAudience = Math.min(100, (totalFollowers / 100000) * 100);

  let avgEr = 4.5;
  if (accountsForScore.length > 0) {
    const sumEr = accountsForScore.reduce((acc, curr) => acc + Number(curr.engagement_rate || 4.5), 0);
    avgEr = sumEr / accountsForScore.length;
  }
  const scoreEngagement = Math.min(100, (avgEr / 10) * 100);

  let avgQuality = 7;
  if (profile.portfolio && profile.portfolio.length > 0) {
    const sumQ = profile.portfolio.reduce((acc, curr) => acc + (curr.quality_score || 7), 0);
    avgQuality = sumQ / profile.portfolio.length;
  }
  const scorePortfolio = Math.min(100, avgQuality * 10);

  const campRegion = String(campaign.region || '').trim().toLowerCase();
  const profRegion = String(profile.location.region || '').trim().toLowerCase();
  const profCity = String(profile.location.city || '').trim().toLowerCase();
  let scoreLocation = 20;
  if (campRegion.includes('todo') || campRegion === '') {
    scoreLocation = 100;
  } else if (profRegion.includes(campRegion) || profCity.includes(campRegion) || campRegion.includes(profCity)) {
    scoreLocation = 100;
  }

  const campCategory = String(campaign.category || campaign.product_service || '').trim().toLowerCase();
  let scoreCategory = 25;
  if (
    campCategory &&
    profile.niches.some((n) => {
      const niche = String(n).toLowerCase();
      return niche.includes(campCategory.split(' ')[0]) || campCategory.includes(niche.split(' ')[0]);
    })
  ) {
    scoreCategory = 100;
  }

  const baseRate = Number(profile.price_per_publication || 150);
  let scoreBudget = 100;
  if (campaign.estimated_budget && campaign.estimated_budget < baseRate) {
    scoreBudget = Math.max(0, (campaign.estimated_budget / baseRate) * 100);
  }

  const baseScore =
    scoreAudience * (weights.audience / 100) +
    scoreEngagement * (weights.engagement / 100) +
    scorePortfolio * (weights.portfolio / 100) +
    scoreLocation * (weights.location / 100) +
    scoreCategory * (weights.category / 100) +
    scoreBudget * (weights.budget / 100);

  const finalScore = Math.max(35, Math.min(100, Math.round(baseScore)));

  const reasons: string[] = [];
  if (scoreCategory >= 80) reasons.push(`Coincidencia en rubro (${campaign.category || campaign.product_service})`);
  if (scoreLocation >= 80) reasons.push(campRegion.includes('todo') ? 'Cobertura nacional' : `Ubicado en ${campaign.region}`);
  if (relevantAccounts.length > 0) reasons.push(`Activo en ${relevantAccounts.map((a) => a.platform).join(', ')}`);
  if (scoreEngagement >= 45) reasons.push('Buena interacción con su comunidad');

  return {
    profile,
    campaign_id: campaign.id,
    matchScore: finalScore,
    matchReasons: reasons.length > 0 ? reasons : ['Perfil verificado compatible'],
  };
}

export function getMatchesForCampaign(campaign: Campaign, profiles: any[]) {
  if (!Array.isArray(profiles)) return [];
  const matches = profiles.map((profile) => calculateB2BMatch(campaign, profile));

  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

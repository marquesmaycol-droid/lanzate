const fs = require('fs');
const path = require('path');

const typesPath = path.join(__dirname, 'src', 'shared', 'types', 'index.ts');
let typesContent = fs.readFileSync(typesPath, 'utf8');

typesContent = typesContent.replace(/export interface Campaign \{[\s\S]*?createdAt: string;\n\}/, `export interface Campaign {
  id: string;
  brand_id: string;
  title: string;
  description: string;
  // --- VARIABLES DE MATCHING ---
  niches: string[]; // 1. Nicho
  target_platforms: string[]; // 2. Plataformas preferidas ('instagram', 'youtube', etc)
  target_audience: 'nano' | 'micro' | 'mid' | 'macro' | 'any'; // 3. Tamaño de audiencia
  target_location: string; // 4. Ubicación preferida ('Global', 'España', 'México', etc)
  budget_min: number; // 5. Presupuesto
  budget_max: number;
  // -----------------------------
  deliverables: string[];
  deadline: string;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: string;
}`);

fs.writeFileSync(typesPath, typesContent);

const servicesDir = path.join(__dirname, 'server', 'src', 'services');
if (!fs.existsSync(servicesDir)) fs.mkdirSync(servicesDir, { recursive: true });

const matchingEngineContent = `import { Campaign, Profile } from '../../../../src/shared/types/index.js';

export const calculateMatchScore = (campaign: Campaign, profile: Profile) => {
  let score = 0;
  const reasons: string[] = [];

  const commonNiches = profile.niches.filter(n => campaign.niches.includes(n));
  if (commonNiches.length > 0) {
    score += 25;
    reasons.push("Nicho compatible (" + commonNiches.join(', ') + ")");
  }

  const profilePlatforms = profile.social_accounts.map(s => s.platform);
  const commonPlatforms = profilePlatforms.filter(p => campaign.target_platforms.includes(p));
  if (campaign.target_platforms.length === 0 || commonPlatforms.length > 0) {
    score += 25;
    reasons.push(commonPlatforms.length > 0 ? "Presencia en plataforma (" + commonPlatforms[0] + ")" : 'Plataforma flexible');
  }

  const totalFollowers = profile.social_accounts.reduce((sum, acc) => sum + acc.followers, 0);
  let audienceTier = 'nano';
  if (totalFollowers >= 10000 && totalFollowers < 100000) audienceTier = 'micro';
  else if (totalFollowers >= 100000 && totalFollowers < 1000000) audienceTier = 'mid';
  else if (totalFollowers >= 1000000) audienceTier = 'macro';

  if (campaign.target_audience === 'any' || campaign.target_audience === audienceTier) {
    score += 20;
    reasons.push("Audiencia ideal (" + audienceTier + ")");
  }

  if (campaign.target_location.toLowerCase() === 'global' || 
      profile.location.country.toLowerCase().includes(campaign.target_location.toLowerCase()) || 
      profile.location.city.toLowerCase().includes(campaign.target_location.toLowerCase())) {
    score += 15;
    reasons.push('Ubicación geográfica alineada');
  }

  if (profile.rating >= 4.0 || profile.portfolio.length > 0) {
    score += 15;
    reasons.push('Nivel de calidad comprobado para tarifa');
  }

  return { matchScore: score, matchReasons: reasons };
};

export const getMatchesForCampaign = (campaign: Campaign, allProfiles: Profile[]) => {
  const matches = allProfiles
    .filter(p => p.social_accounts && p.social_accounts.length > 0)
    .map(profile => {
      const { matchScore, matchReasons } = calculateMatchScore(campaign, profile);
      return { profile, campaign_id: campaign.id, matchScore, matchReasons };
    });

  return matches.sort((a, b) => b.matchScore - a.matchScore);
};
`;
fs.writeFileSync(path.join(servicesDir, 'matchingEngine.ts'), matchingEngineContent);

const controllerPath = path.join(__dirname, 'server', 'src', 'controllers', 'campaigns.controller.ts');
let controllerContent = fs.readFileSync(controllerPath, 'utf8');

const controllerAddition = `
import { getMatchesForCampaign } from '../services/matchingEngine.js';

export const getCampaignMatches = (req: Request, res: Response) => {
  const db = memoryDB.get();
  const campaign = db.campaigns.find((c: any) => c.id === req.params.id);
  
  if (!campaign) {
    return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
  }

  const allProfiles = db.profiles;
  const matches = getMatchesForCampaign(campaign, allProfiles);
  
  res.json({ success: true, data: matches });
};
`;

controllerContent += controllerAddition;
fs.writeFileSync(controllerPath, controllerContent);

const routesPath = path.join(__dirname, 'server', 'src', 'routes', 'campaigns.routes.ts');
let routesContent = fs.readFileSync(routesPath, 'utf8');
routesContent = routesContent.replace(
  "import { getAllCampaigns, createCampaign } from '../controllers/campaigns.controller.js';",
  "import { getAllCampaigns, createCampaign, getCampaignMatches } from '../controllers/campaigns.controller.js';"
);
routesContent = routesContent.replace(
  "export default router;",
  "router.get('/:id/matches', getCampaignMatches);\nexport default router;"
);
fs.writeFileSync(routesPath, routesContent);

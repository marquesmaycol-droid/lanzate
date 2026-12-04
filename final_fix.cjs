const fs = require('fs');

let ws = fs.readFileSync('src/pages/workspace/Workspace.tsx', 'utf8');
ws = ws.replace(/import\s+\{?\s*MOCK_INFLUENCERS\s*\}?\s*from\s+['"]@widgets\/influencer\/RecommendedInfluencers['"];?/g, 'import { MOCK_INFLUENCERS } from "@shared/config/mockInfluencers";');
fs.writeFileSync('src/pages/workspace/Workspace.tsx', ws, 'utf8');

let sip = fs.readFileSync('src/pages/influencerProfile/StandaloneInfluencerProfile.tsx', 'utf8');
sip = sip.replace(/import\s+\{\s*InfluencerRecommendation,\s*MOCK_INFLUENCERS\s*\}\s*from\s+['"]@widgets\/influencer\/RecommendedInfluencers['"];?/g, 'import { InfluencerRecommendation } from "@shared/types";\nimport { MOCK_INFLUENCERS } from "@shared/config/mockInfluencers";');
fs.writeFileSync('src/pages/influencerProfile/StandaloneInfluencerProfile.tsx', sip, 'utf8');

let ct = fs.readFileSync('src/widgets/campaign/CampaignTracking.tsx', 'utf8');
ct = ct.replace(/import\s+\{?\s*MOCK_INFLUENCERS\s*\}?\s*from\s+['"]@widgets\/influencer\/RecommendedInfluencers['"];?/g, 'import { MOCK_INFLUENCERS } from "@shared/config/mockInfluencers";');
fs.writeFileSync('src/widgets/campaign/CampaignTracking.tsx', ct, 'utf8');

let ri = fs.readFileSync('src/widgets/influencer/RecommendedInfluencers.tsx', 'utf8');
if (!ri.includes('import { InfluencerRecommendation }')) {
    ri = "import type { InfluencerRecommendation } from '@shared/types';\n" + ri;
    fs.writeFileSync('src/widgets/influencer/RecommendedInfluencers.tsx', ri, 'utf8');
}

let types = fs.readFileSync('src/shared/types/index.ts', 'utf8');
types = types.replace('engagement: string | number;', 'engagement: number;');
fs.writeFileSync('src/shared/types/index.ts', types, 'utf8');

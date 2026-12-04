const fs = require('fs');
const path = require('path');

const filesToFix = [
  'src/features/admin/AdminConsole.tsx',
  'src/features/admin/SecuritySystem.tsx',
  'src/pages/influencerProfile/StandaloneInfluencerProfile.tsx',
  'src/pages/workspace/Workspace.tsx',
  'src/widgets/campaign/CampaignTracking.tsx',
];

for (const file of filesToFix) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /import\s+\{?\s*MOCK_INFLUENCERS\s*\}?\s*from\s+['"]@widgets\/influencer\/RecommendedInfluencers['"];?/g,
    'import { MOCK_INFLUENCERS } from "@shared/config/mockInfluencers";'
  );
  fs.writeFileSync(file, content, 'utf8');
}

let recommended = fs.readFileSync('src/widgets/influencer/RecommendedInfluencers.tsx', 'utf8');
recommended = recommended.replace(/export interface InfluencerRecommendation \{[\s\S]*?\n\}\n/g, '');
fs.writeFileSync('src/widgets/influencer/RecommendedInfluencers.tsx', recommended, 'utf8');

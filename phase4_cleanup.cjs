const fs = require('fs');
const path = require('path');
const root = path.join(__dirname);

// 1. server/index.ts PORT fix
const serverIndex = path.join(root, 'server', 'index.ts');
let c1 = fs.readFileSync(serverIndex, 'utf8');
c1 = c1.replace('const PORT = process.env.PORT || 3000;', 'const PORT = Number(process.env.PORT) || 3000;');
fs.writeFileSync(serverIndex, c1);

// 2. server/src/services/matchingEngine.ts
const matchEng = path.join(root, 'server', 'src', 'services', 'matchingEngine.ts');
let c2 = fs.readFileSync(matchEng, 'utf8');
c2 = c2.replace('../../../../src/shared/types/index.js', '../../../src/shared/types/index.js');
fs.writeFileSync(matchEng, c2);

// 3. store.ts
const storeTs = path.join(root, 'src', 'entities', 'store.ts');
let c3 = fs.readFileSync(storeTs, 'utf8');
c3 = c3.replace('export { type UserRole };', '');
fs.writeFileSync(storeTs, c3);

// 4. Mocks in features
const features = [
  path.join(root, 'src', 'features', 'admin', 'AdminConsole.tsx'),
  path.join(root, 'src', 'features', 'admin', 'SecuritySystem.tsx'),
  path.join(root, 'src', 'widgets', 'campaign', 'CampaignTracking.tsx')
];
features.forEach(f => {
  if (fs.existsSync(f)) {
    let c = fs.readFileSync(f, 'utf8');
    c = c.replace(/import \{.*?\} from '@shared\/config\/mockInfluencers';?\n?/g, '');
    c = c.replace(/import MOCK_INFLUENCERS.*?;\n?/g, '');
    fs.writeFileSync(f, c);
  }
});

// 5. Workspace.tsx
const workspaceTs = path.join(root, 'src', 'pages', 'workspace', 'Workspace.tsx');
let c4 = fs.readFileSync(workspaceTs, 'utf8');
c4 = c4.replace(/<RecommendedInfluencers[\s\S]*?\/>/, '<RecommendedInfluencers data={campaignData} />');
fs.writeFileSync(workspaceTs, c4);

console.log("Cleanup done!");

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const enginePath = path.join(root, 'server', 'src', 'services', 'matchingEngine.ts');
let engineContent = fs.readFileSync(enginePath, 'utf8');

engineContent += `
export function getMatchesForCampaign(campaign: Campaign, profiles: Profile[]) {
  const matches = profiles.map(profile => calculateB2BMatch(campaign, profile));
  
  // Sort descending by match score
  return matches
    .filter(m => m.matchScore > 10) // Filter out complete non-matches
    .sort((a, b) => b.matchScore - a.matchScore);
}
`;

fs.writeFileSync(enginePath, engineContent);
console.log("getMatchesForCampaign added.");

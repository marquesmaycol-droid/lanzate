const fs = require('fs');
const path = require('path');

const filePath = 'src/widgets/influencer/RecommendedInfluencers.tsx';
let content = fs.readFileSync(filePath, 'utf8');

const startIndex = content.indexOf('const CUSTOM_CUSCO_INFLUENCERS');
const mIndex = content.indexOf('export const MOCK_INFLUENCERS');
const endIndex = content.indexOf('\n', mIndex + 30);

if (startIndex !== -1 && endIndex !== -1) {
    const extracted = content.substring(startIndex, endIndex);
    
    // Create new file content
    const newContent = "import type { InfluencerRecommendation } from '@shared/types';\n\n" + extracted + "\n";
    fs.mkdirSync('src/shared/config', { recursive: true });
    fs.writeFileSync('src/shared/config/mockInfluencers.ts', newContent, 'utf8');
    
    // Remove extracted content and add import
    let updated = content.substring(0, startIndex) + content.substring(endIndex);
    updated = "import { MOCK_INFLUENCERS } from '@shared/config/mockInfluencers';\n" + updated;
    fs.writeFileSync(filePath, updated, 'utf8');
    console.log('Extracted successfully');
} else {
    console.log('Could not find start or end index');
}

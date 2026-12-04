const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const files = [
  path.join(root, 'src', 'features', 'admin', 'AdminConsole.tsx'),
  path.join(root, 'src', 'features', 'admin', 'SecuritySystem.tsx'),
  path.join(root, 'src', 'widgets', 'campaign', 'CampaignTracking.tsx')
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    // Eliminar cualquier línea que importe de mockInfluencers
    const lines = content.split('\n');
    const cleaned = lines.filter(line => !line.includes('mockInfluencers'));
    content = cleaned.join('\n');
    
    // Si usaban MOCK_INFLUENCERS en el código, reemplazarlo por []
    content = content.replace(/MOCK_INFLUENCERS/g, '[]');
    
    fs.writeFileSync(f, content);
  }
});
console.log('Imports deleted');

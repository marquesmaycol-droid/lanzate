const fs = require('fs');
const path = require('path');

const fileMoves = {
  'src/index.css': 'src/styles/index.css',
  'src/components/Header.tsx': 'src/components/layout/Header.tsx',
  'src/components/Footer.tsx': 'src/components/layout/Footer.tsx',
  'src/components/Button.tsx': 'src/components/ui/Button.tsx',
  'src/components/Hero.tsx': 'src/components/features/landing/Hero.tsx',
  'src/components/BenefitsSection.tsx': 'src/components/features/landing/BenefitsSection.tsx',
  'src/components/CTA.tsx': 'src/components/features/landing/CTA.tsx',
  'src/components/HowItWorks.tsx': 'src/components/features/landing/HowItWorks.tsx',
  'src/components/InfluencerSection.tsx': 'src/components/features/landing/InfluencerSection.tsx',
  'src/components/Testimonials.tsx': 'src/components/features/landing/Testimonials.tsx',
  'src/components/CampaignForm.tsx': 'src/components/features/campaign/CampaignForm.tsx',
  'src/components/CampaignTracking.tsx': 'src/components/features/campaign/CampaignTracking.tsx',
  'src/components/InfluencerRegisterForm.tsx': 'src/components/features/influencer/InfluencerRegisterForm.tsx',
  'src/components/RecommendedInfluencers.tsx': 'src/components/features/influencer/RecommendedInfluencers.tsx',
  'src/components/StandaloneInfluencerProfile.tsx': 'src/components/features/influencer/StandaloneInfluencerProfile.tsx',
  'src/components/AdminConsole.tsx': 'src/components/features/admin/AdminConsole.tsx',
  'src/components/SecuritySystem.tsx': 'src/components/features/security/SecuritySystem.tsx',
  'src/components/AirbnbFilterModal.tsx': 'src/components/features/modals/AirbnbFilterModal.tsx',
  'src/components/PromoVideoModal.tsx': 'src/components/features/modals/PromoVideoModal.tsx',
  'server.ts': 'server/index.ts',
  'src/api/services/analyzer.ts': 'server/services/analyzer.ts'
};

const dirs = new Set(Object.values(fileMoves).map(dest => path.dirname(dest)));
dirs.add('src/types');
dirs.add('src/constants');
dirs.add('src/hooks');
dirs.add('server/routes');
dirs.add('server/controllers');

for (const d of dirs) {
  if (!fs.existsSync(d)) {
    fs.mkdirSync(d, { recursive: true });
  }
}

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      if (!['node_modules', 'dist', '.git'].includes(f)) {
        walkDir(dirPath, callback);
      }
    } else {
      callback(dirPath);
    }
  });
}

function normalize(p) {
    return p.replace(/\\/g, '/');
}

for (const [src, dest] of Object.entries(fileMoves)) {
  if (fs.existsSync(src)) {
    fs.renameSync(src, dest);
  }
}

walkDir('.', (filePath) => {
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx') || filePath.endsWith('.css') || filePath.endsWith('package.json')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    if (filePath.endsWith('package.json')) {
      if (content.includes('server.ts')) {
        content = content.replace(/server\.ts/g, 'server/index.ts');
        changed = true;
      }
    } else {
        const importRegex = /import\s+.*?from\s+['"](.*?)['"]|import\s+['"](.*?)['"]/g;
        content = content.replace(importRegex, (match, p1, p2) => {
            const importPath = p1 || p2;
            if (!importPath || importPath.startsWith('@') || importPath.match(/^[a-zA-Z]/)) {
                return match; 
            }
            
            const absoluteImportPath = normalize(path.join(path.dirname(filePath), importPath));
            
            for (const [src, dest] of Object.entries(fileMoves)) {
                const oldAbsoluteSrc = normalize(path.resolve(src)).replace(/\.(tsx|ts|css)$/, '');
                const currentAbsoluteResolved = normalize(path.resolve(absoluteImportPath));
                
                if (oldAbsoluteSrc === currentAbsoluteResolved) {
                    let newRelative = normalize(path.relative(path.dirname(filePath), normalize(path.resolve(dest)).replace(/\.(tsx|ts|css)$/, '')));
                    if (!newRelative.startsWith('.')) {
                        newRelative = './' + newRelative;
                    }
                    changed = true;
                    if (p1) {
                         return match.replace(p1, newRelative);
                    } else {
                         return match.replace(p2, newRelative);
                    }
                }
                
                if (filePath.endsWith('main.tsx') && importPath.includes('index.css') && src.includes('index.css')) {
                    const newRel = './styles/index.css';
                    changed = true;
                    return match.replace(importPath, newRel);
                }
            }
            return match;
        });

        if (normalize(filePath).endsWith('server/index.ts')) {
            if (content.includes('./src/api/services/analyzer')) {
                content = content.replace('./src/api/services/analyzer', './services/analyzer');
                changed = true;
            }
        }
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
});

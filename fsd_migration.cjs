const fs = require('fs');
const path = require('path');

const fileMoves = {
  'src/App.tsx': 'src/app/router/AppRouter.tsx',
  'src/main.tsx': 'src/app/main.tsx',
  'src/styles/index.css': 'src/app/styles/index.css',
  'src/utils/categories.ts': 'src/shared/config/categories.ts',
  'src/store/useAppStore.ts': 'src/entities/store.ts',
  'src/types/index.ts': 'src/shared/types/index.ts',
  'src/components/ui/Button.tsx': 'src/shared/ui/Button.tsx',
  'src/components/layout/Header.tsx': 'src/widgets/header/Header.tsx',
  'src/components/layout/Footer.tsx': 'src/widgets/footer/Footer.tsx',
  
  'src/pages/LandingPage.tsx': 'src/pages/landing/LandingPage.tsx',
  'src/pages/Workspace.tsx': 'src/pages/workspace/Workspace.tsx',
  
  'src/components/features/landing/Hero.tsx': 'src/pages/landing/ui/Hero.tsx',
  'src/components/features/landing/BenefitsSection.tsx': 'src/pages/landing/ui/BenefitsSection.tsx',
  'src/components/features/landing/CTA.tsx': 'src/pages/landing/ui/CTA.tsx',
  'src/components/features/landing/HowItWorks.tsx': 'src/pages/landing/ui/HowItWorks.tsx',
  'src/components/features/landing/InfluencerSection.tsx': 'src/pages/landing/ui/InfluencerSection.tsx',
  'src/components/features/landing/Testimonials.tsx': 'src/pages/landing/ui/Testimonials.tsx',
  
  'src/components/features/campaign/CampaignForm.tsx': 'src/features/campaigns/CampaignForm.tsx',
  'src/components/features/campaign/CampaignTracking.tsx': 'src/widgets/campaign/CampaignTracking.tsx',
  
  'src/components/features/influencer/InfluencerRegisterForm.tsx': 'src/features/influencers/InfluencerRegisterForm.tsx',
  'src/components/features/influencer/RecommendedInfluencers.tsx': 'src/widgets/influencer/RecommendedInfluencers.tsx',
  'src/components/features/influencer/StandaloneInfluencerProfile.tsx': 'src/pages/influencerProfile/StandaloneInfluencerProfile.tsx',
  
  'src/components/features/admin/AdminConsole.tsx': 'src/features/admin/AdminConsole.tsx',
  'src/components/features/security/SecuritySystem.tsx': 'src/features/admin/SecuritySystem.tsx',
  
  'src/components/features/modals/AirbnbFilterModal.tsx': 'src/features/influencers/AirbnbFilterModal.tsx',
  'src/components/features/modals/PromoVideoModal.tsx': 'src/features/influencers/PromoVideoModal.tsx'
};

const dirs = new Set(Object.values(fileMoves).map(dest => path.dirname(dest)));
for (const d of dirs) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function normalize(p) { return p.replace(/\\/g, '/'); }

for (const [src, dest] of Object.entries(fileMoves)) {
  if (fs.existsSync(src)) fs.renameSync(src, dest);
}

// Build an alias map
// 'src/app/router/AppRouter.tsx' -> '@app/router/AppRouter'
const aliasMap = {};
for (const [src, dest] of Object.entries(fileMoves)) {
    let alias = dest.replace(/^src\//, '@').replace(/\.(tsx|ts|css)$/, '');
    
    // Convert generic @app, @pages, etc.
    alias = alias.replace('@app', '@app');
    alias = alias.replace('@pages', '@pages');
    alias = alias.replace('@widgets', '@widgets');
    alias = alias.replace('@features', '@features');
    alias = alias.replace('@entities', '@entities');
    alias = alias.replace('@shared', '@shared');
    
    aliasMap[src] = alias;
}

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      if (!['node_modules', 'dist', '.git', 'server'].includes(f)) walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

walkDir('src', (filePath) => {
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx') || filePath.endsWith('.css') || filePath.endsWith('index.html')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    
    if (filePath.endsWith('index.html')) {
        if (content.includes('src/main.tsx')) {
            content = content.replace('src/main.tsx', 'src/app/main.tsx');
            changed = true;
        }
    } else {
        const importRegex = /import\s+(.*?)\s+from\s+['"](.*?)['"];/g;
        content = content.replace(importRegex, (match, p1, p2) => {
            const importPath = p2;
            if (!importPath.startsWith('.')) return match;
            
            const absoluteImportPath = normalize(path.join(path.dirname(filePath), importPath));
            
            for (const [src, dest] of Object.entries(fileMoves)) {
                const oldAbsoluteSrc = normalize(path.resolve(src)).replace(/\.(tsx|ts|css)$/, '');
                const currentAbsoluteResolved = normalize(path.resolve(absoluteImportPath));
                
                if (oldAbsoluteSrc === currentAbsoluteResolved) {
                    changed = true;
                    // Replace with alias!
                    return `import ${p1} from '${aliasMap[src]}';`;
                }
            }
            return match;
        });

        // Handle specific string replace for styles/index.css in main.tsx
        if (filePath.endsWith('main.tsx') && content.includes('./styles/index.css')) {
            content = content.replace('./styles/index.css', '@app/styles/index.css');
            changed = true;
        }
        
        // Handle side-effect imports
        const sideEffectRegex = /import\s+['"](.*?)['"];/g;
        content = content.replace(sideEffectRegex, (match, p1) => {
            const importPath = p1;
            if (!importPath.startsWith('.')) return match;
            const absoluteImportPath = normalize(path.join(path.dirname(filePath), importPath));
            for (const [src, dest] of Object.entries(fileMoves)) {
                const oldAbsoluteSrc = normalize(path.resolve(src)).replace(/\.(tsx|ts|css)$/, '');
                const currentAbsoluteResolved = normalize(path.resolve(absoluteImportPath));
                if (oldAbsoluteSrc === currentAbsoluteResolved) {
                    changed = true;
                    // For css keep extension
                    if (src.endsWith('.css')) {
                       return `import '${aliasMap[src]}.css';`;
                    }
                    return `import '${aliasMap[src]}';`;
                }
            }
            return match;
        });
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
});

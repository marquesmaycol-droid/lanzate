const fs = require('fs');
const path = require('path');

const replacements = [
  // App
  { regex: /['"](\.\/)?App(\.tsx)?['"]/g, replace: "'@app/router/AppRouter'" },
  { regex: /['"]\.\.\/App['"]/g, replace: "'@entities/store'" },
  { regex: /['"]\.\.\/\.\.\/App['"]/g, replace: "'@entities/store'" },

  // Pages
  { regex: /['"]\.\/pages\/LandingPage['"]/g, replace: "'@pages/landing/LandingPage'" },
  { regex: /['"]\.\/pages\/Workspace['"]/g, replace: "'@pages/workspace/Workspace'" },

  // Store
  { regex: /['"]\.\.\/store\/useAppStore['"]/g, replace: "'@entities/store'" },
  { regex: /['"]\.\.\/\.\.\/store\/useAppStore['"]/g, replace: "'@entities/store'" },
  
  // Types
  { regex: /['"]\.\.\/types['"]/g, replace: "'@shared/types'" },
  
  // Config
  { regex: /['"]\.\.\/utils\/categories['"]/g, replace: "'@shared/config/categories'" },
  { regex: /['"]\.\.\/\.\.\/utils\/categories['"]/g, replace: "'@shared/config/categories'" },

  // Layout
  { regex: /['"]\.\.\/components\/layout\/Header['"]/g, replace: "'@widgets/header/Header'" },
  { regex: /['"]\.\.\/components\/layout\/Footer['"]/g, replace: "'@widgets/footer/Footer'" },
  { regex: /['"]\.\/Header['"]/g, replace: "'@widgets/header/Header'" },
  { regex: /['"]\.\/Footer['"]/g, replace: "'@widgets/footer/Footer'" },

  // UI
  { regex: /['"]\.\.\/\.\.\/ui\/Button['"]/g, replace: "'@shared/ui/Button'" },
  { regex: /['"]\.\.\/ui\/Button['"]/g, replace: "'@shared/ui/Button'" },
  { regex: /['"]\.\/Button['"]/g, replace: "'@shared/ui/Button'" },

  // Landing Features
  { regex: /['"]\.\.\/components\/features\/landing\/Hero['"]/g, replace: "'@pages/landing/ui/Hero'" },
  { regex: /['"]\.\.\/components\/features\/landing\/Testimonials['"]/g, replace: "'@pages/landing/ui/Testimonials'" },
  { regex: /['"]\.\.\/components\/features\/landing\/CTA['"]/g, replace: "'@pages/landing/ui/CTA'" },
  { regex: /['"]\.\.\/components\/features\/landing\/BenefitsSection['"]/g, replace: "'@pages/landing/ui/BenefitsSection'" },
  { regex: /['"]\.\.\/components\/features\/landing\/HowItWorks['"]/g, replace: "'@pages/landing/ui/HowItWorks'" },
  { regex: /['"]\.\.\/components\/features\/landing\/InfluencerSection['"]/g, replace: "'@pages/landing/ui/InfluencerSection'" },

  // Campaign Features
  { regex: /['"]\.\.\/components\/features\/campaign\/CampaignForm['"]/g, replace: "'@features/campaigns/CampaignForm'" },
  { regex: /['"]\.\.\/components\/features\/campaign\/CampaignTracking['"]/g, replace: "'@widgets/campaign/CampaignTracking'" },

  // Influencer Features
  { regex: /['"]\.\.\/components\/features\/influencer\/InfluencerRegisterForm['"]/g, replace: "'@features/influencers/InfluencerRegisterForm'" },
  { regex: /['"]\.\.\/components\/features\/influencer\/RecommendedInfluencers['"]/g, replace: "'@widgets/influencer/RecommendedInfluencers'" },
  { regex: /['"]\.\.\/influencer\/RecommendedInfluencers['"]/g, replace: "'@widgets/influencer/RecommendedInfluencers'" },
  { regex: /['"]\.\/RecommendedInfluencers['"]/g, replace: "'@widgets/influencer/RecommendedInfluencers'" },
  { regex: /['"]\.\.\/components\/features\/influencer\/StandaloneInfluencerProfile['"]/g, replace: "'@pages/influencerProfile/StandaloneInfluencerProfile'" },

  // Admin Features
  { regex: /['"]\.\.\/components\/features\/admin\/AdminConsole['"]/g, replace: "'@features/admin/AdminConsole'" },
  { regex: /['"]\.\.\/components\/features\/security\/SecuritySystem['"]/g, replace: "'@features/admin/SecuritySystem'" },

  // Modals
  { regex: /['"]\.\.\/modals\/AirbnbFilterModal['"]/g, replace: "'@features/influencers/AirbnbFilterModal'" },
  { regex: /['"]\.\.\/modals\/PromoVideoModal['"]/g, replace: "'@features/influencers/PromoVideoModal'" }
];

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
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // Apply all regexes
    for (const { regex, replace } of replacements) {
        if (regex.test(content)) {
            content = content.replace(regex, replace);
            changed = true;
        }
    }
    
    // Also export UserRole in store
    if (filePath.endsWith('store.ts')) {
        if (!content.includes('export { UserRole')) {
           content += "\nexport { type UserRole };\n";
           changed = true;
        }
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
});

const fs = require('fs');
const path = require('path');

const typesPath = path.join(__dirname, 'src', 'shared', 'types', 'index.ts');
let content = fs.readFileSync(typesPath, 'utf8');

// Updating SocialAccount
content = content.replace(/export interface SocialAccount \{[\s\S]*?\n\}/, `export interface SocialAccount {
  platform: 'instagram' | 'youtube' | 'tiktok' | 'linkedin' | 'x' | 'facebook';
  handle: string;
  followers: number;
  url: string;
  avg_views?: number;
  engagement_rate?: number;
}`);

// Updating Profile
content = content.replace(/export interface Profile \{[\s\S]*?\n\}/, `export interface Profile {
  id: string;
  user_id: string;
  headline: string;
  bio: string;
  niches: string[];
  tags: string[]; // For keyword matching
  social_accounts: SocialAccount[];
  portfolio: { title: string; media_url: string; description?: string; quality_score?: number }[];
  location: { city: string; country: string; region?: string }; // region added
  verified: boolean;
  rating: number;
  reviews_count: number;
}`);

// Updating Campaign
content = content.replace(/export interface Campaign \{[\s\S]*?\n\}/, `export interface Campaign {
  id: string;
  brand_id: string;
  title: string;
  description: string;
  
  // Nuevos campos del Wizard
  category: string; // Rubro
  region: string; // Ubicación del 2do paso
  objective: 'awareness' | 'leads' | 'content' | 'local'; // 3er paso
  target_platforms: string[]; // 4to paso
  estimated_budget: number; // 4to paso
  ideal_creator_description?: string; // 5to paso

  niches: string[]; 
  target_audience: 'nano' | 'micro' | 'mid' | 'macro' | 'any'; 
  target_location: string; 
  budget_min: number; 
  budget_max: number;
  
  deliverables: string[];
  deadline: string;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: string;
}`);

fs.writeFileSync(typesPath, content);
console.log("Types updated.");

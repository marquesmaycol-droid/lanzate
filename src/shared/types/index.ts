export type Role = 'creator' | 'brand';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export interface SocialAccount {
  platform: 'instagram' | 'youtube' | 'tiktok' | 'linkedin' | 'x' | 'facebook';
  handle: string;
  followers: number;
  url: string;
  avg_views?: number;
  engagement_rate?: number;
}

export interface Profile {
  id: string;
  user_id: string;
  headline: string;
  displayAlias?: string;
  identityProtected?: boolean;
  bio: string;
  niches: string[];
  tags: string[]; // For keyword matching
  social_accounts: SocialAccount[];
  portfolio: { title: string; media_url: string; description?: string; quality_score?: number }[];
  portfolioVideos?: string[];
  location: { city: string; country: string; region?: string }; // region added
  verified: boolean;
  rating: number;
  reviews_count: number;
  photos?: string[];
  price_per_publication?: number;
  campaigns_completed?: number;
}

export interface Campaign {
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
  product_service?: string; // Rubro/producto (del nuevo wizard)

  niches: string[]; 
  target_audience: 'nano' | 'micro' | 'mid' | 'macro' | 'any'; 
  target_location: string; 
  budget_min: number; 
  budget_max: number;
  
  deliverables: string[];
  deadline: string;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: string;
}

export interface Proposal {
  id: string;
  campaign_id: string;
  creator_id: string;
  message: string;
  proposed_price: number;
  estimated_delivery: string; // ISO date string
  status: 'sent' | 'accepted' | 'rejected' | 'completed';
  createdAt: string;
}

export interface Review {
  id: string;
  collaboration_id: string;
  author_id: string;
  target_id: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Interfaz para la API del Motor de Matching (la utilizaremos en la Fase 3)
export interface MatchResult {
  profile: Profile;
  campaign_id: string;
  matchScore: number; // 0 - 100
  matchReasons: string[]; // Ej: ["Nicho exacto", "Presupuesto alineado"]
}

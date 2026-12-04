import { v4 as uuidv4 } from 'uuid';
import { memoryDB } from '../db/memoryDB.js';

export interface CreatorLeadInput {
  id?: string;
  name: string;
  handle: string;
  email?: string;
  whatsapp?: string;
  location: string;
  specialty: string;
  platforms: string[];
  followers?: string;
  followersNum?: number;
  priceRange?: string;
  priceMin?: number;
  priceMax?: number;
  engagement?: number;
  rating?: number;
  image?: string;
  matchScore?: number;
  matchReason?: string[];
  isVerifiedUser?: boolean;
}

export interface CampaignLeadInput {
  title: string;
  product_service: string;
  category: string;
  region: string;
  objective: string;
  target_platforms: string[];
  estimated_budget: number;
  brand_name?: string;
  brand_social?: string;
  contact_whatsapp?: string;
  contact_email?: string;
  notes?: string;
  brand_id?: string;
}

/**
 * Repository abstracting lead & profile persistence.
 * Currently backed by memoryDB (b2b-data.json); swap this module
 * when migrating to Supabase/PostgreSQL without touching controllers.
 */
export const leadsRepository = {
  listCreators(): any[] {
    const db = memoryDB.get();
    return Array.isArray(db.profiles) ? db.profiles : [];
  },

  getCreatorById(id: string): any | undefined {
    return this.listCreators().find((p: any) => p.id === id);
  },

  saveCreator(input: CreatorLeadInput): any {
    const db = memoryDB.get();
    if (!Array.isArray(db.profiles)) db.profiles = [];

    const now = new Date().toISOString();
    const record = {
      ...input,
      id: input.id || uuidv4(),
      leadStatus: 'pending_manual',
      source: 'web_form',
      createdAt: now,
    };

    db.profiles.unshift(record);
    memoryDB.save();
    return record;
  },

  listCampaigns(): any[] {
    const db = memoryDB.get();
    return Array.isArray(db.campaigns) ? db.campaigns : [];
  },

  getCampaignById(id: string): any | undefined {
    return this.listCampaigns().find((c: any) => c.id === id);
  },

  saveCampaign(input: CampaignLeadInput): any {
    const db = memoryDB.get();
    if (!Array.isArray(db.campaigns)) db.campaigns = [];

    const record = {
      ...input,
      id: uuidv4(),
      brand_id: input.brand_id || 'lead_public_user',
      status: 'open',
      leadStatus: 'pending_manual',
      source: 'web_wizard',
      createdAt: new Date().toISOString(),
    };

    db.campaigns.unshift(record);
    memoryDB.save();
    return record;
  },

  getAllLeads() {
    const creators = this.listCreators();
    const campaigns = this.listCampaigns();
    return {
      creators,
      campaigns,
      totals: {
        creators: creators.length,
        campaigns: campaigns.length,
      },
    };
  },
};


import { v4 as uuidv4 } from 'uuid';
import { memoryDB } from '../db/memoryDB.js';
import { buildDisplayAlias, maskContactLeaks } from '../lib/privacy.js';

export interface CreatorLeadInput {
  id?: string;
  name: string;
  handle: string;
  displayAlias?: string;
  bio?: string;
  avatarUrl?: string;
  portfolioVideos?: string[];
  socialUrl?: string;
  payoutMethod?: string;
  payoutAccount?: string;
  email?: string;
  whatsapp?: string;
  password_hash?: string;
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
  acceptedTermsAt?: string;
  acceptedPrivacyAt?: string;
  legalVersion?: string;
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
  password_hash?: string;
  notes?: string;
  brand_id?: string;
  acceptedTermsAt?: string;
  acceptedPrivacyAt?: string;
  legalVersion?: string;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ''), key };
}

async function supabaseFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('Supabase is not configured');

  const headers: Record<string, string> = {
    apikey: cfg.key,
    'Content-Type': 'application/json',
  };
  if (!cfg.key.startsWith('sb_')) {
    headers.Authorization = `Bearer ${cfg.key}`;
  }

  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase REST error ${res.status}: ${errText}`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

function fromCreatorRow(row: any): any {
  const id = row.id;
  const avatarUrl = row.avatar_url || row.avatarUrl || row.image || '';
  const portfolioVideos = Array.isArray(row.portfolio_videos)
    ? row.portfolio_videos
    : Array.isArray(row.portfolioVideos)
      ? row.portfolioVideos
      : [];

  return {
    id,
    name: row.name,
    handle: row.handle,
    displayAlias: row.display_alias || row.displayAlias || buildDisplayAlias(row.name, id),
    bio: row.bio || '',
    avatarUrl,
    portfolioVideos,
    socialUrl: row.social_url || row.socialUrl || '',
    payoutMethod: row.payout_method || row.payoutMethod || '',
    payoutAccount: row.payout_account || row.payoutAccount || '',
    email: row.email,
    whatsapp: row.whatsapp,
    password_hash: row.password_hash || undefined,
    location: row.location,
    specialty: row.specialty,
    platforms: Array.isArray(row.platforms) ? row.platforms : [],
    followers: row.followers,
    followersNum: row.followers_num ?? row.followersNum,
    priceRange: row.price_range ?? row.priceRange,
    priceMin: row.price_min ?? row.priceMin,
    priceMax: row.price_max ?? row.priceMax,
    engagement: row.engagement,
    rating: row.rating,
    leadStatus: row.lead_status ?? row.leadStatus,
    acceptedTermsAt: row.accepted_terms_at ?? row.acceptedTermsAt,
    acceptedPrivacyAt: row.accepted_privacy_at ?? row.acceptedPrivacyAt,
    legalVersion: row.legal_version ?? row.legalVersion,
    createdAt: row.created_at ?? row.createdAt,
  };
}

function fromCampaignRow(row: any): any {
  return {
    id: row.id,
    title: row.title,
    brand_name: row.brand_name,
    brand_social: row.brand_social,
    product_service: row.product_service,
    category: row.category,
    region: row.region,
    objective: row.objective,
    target_platforms: Array.isArray(row.target_platforms) ? row.target_platforms : [],
    estimated_budget: row.estimated_budget,
    contact_whatsapp: row.contact_whatsapp,
    contact_email: row.contact_email,
    password_hash: row.password_hash || undefined,
    notes: row.notes,
    leadStatus: row.lead_status,
    acceptedTermsAt: row.accepted_terms_at ?? row.acceptedTermsAt,
    acceptedPrivacyAt: row.accepted_privacy_at ?? row.acceptedPrivacyAt,
    legalVersion: row.legal_version ?? row.legalVersion,
    createdAt: row.created_at,
  };
}

export function stripPasswordHash<T extends Record<string, any>>(record: T): Omit<T, 'password_hash'> {
  if (!record) return record;
  const { password_hash: _ph, ...rest } = record;
  return rest;
}

/**
 * Safe representation for the authenticated creator owner only (includes private contact/payout/social fields, never password_hash).
 */
export function sanitizeCreatorSelf(creator: any): any {
  if (!creator) return creator;
  const normalized = fromCreatorRow(creator);
  return stripPasswordHash(normalized);
}

/**
 * Incognito representation for public / brand views before verified escrow payment.
 * Never exposes full name, @handle, WhatsApp, email, socialUrl, payoutMethod or payoutAccount.
 */
export function sanitizeCreatorPublic(creator: any): any {
  if (!creator) return creator;
  const n = fromCreatorRow(creator);
  return {
    id: n.id,
    displayAlias: n.displayAlias || buildDisplayAlias(n.name, n.id),
    bio: n.bio || '',
    avatarUrl: n.avatarUrl || '',
    portfolioVideos: Array.isArray(n.portfolioVideos) ? n.portfolioVideos : [],
    identityProtected: true,
    location: n.location,
    specialty: n.specialty,
    platforms: Array.isArray(n.platforms) ? n.platforms : [],
    followers: n.followers,
    followersNum: n.followersNum,
    priceRange: n.priceRange,
    priceMin: n.priceMin,
    priceMax: n.priceMax,
    engagement: n.engagement ?? 4.8,
    rating: n.rating ?? 4.9,
    leadStatus: n.leadStatus,
    createdAt: n.createdAt,
  };
}

/**
 * Unlocked representation for a specific brand that has verified/released escrow with this creator.
 * Reveals real name, @handle, socialUrl and removes photo blur (`identityProtected: false`),
 * while still protecting private payout/WhatsApp/email data.
 */
export function sanitizeCreatorUnlockedForBrand(creator: any): any {
  if (!creator) return creator;
  const n = fromCreatorRow(creator);
  return {
    ...sanitizeCreatorPublic(n),
    name: n.name,
    handle: n.handle,
    socialUrl: n.socialUrl || '',
    identityProtected: false,
  };
}

export function sanitizeCampaignPublic(campaign: any): any {
  if (!campaign) return campaign;
  const {
    contact_whatsapp: _cw,
    contact_email: _ce,
    password_hash: _ph,
    brand_social: _bs,
    notes,
    ...safe
  } = campaign;
  return {
    ...safe,
    notes: maskContactLeaks(notes),
  };
}

function normalizePhone9(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

/**
 * Repository abstracting lead & profile persistence.
 * Uses Supabase REST API when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set;
 * falls back to local memoryDB (b2b-data.json) otherwise.
 */
export const leadsRepository = {
  async listCreators(): Promise<any[]> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        'creator_leads?select=*&order=created_at.desc'
      );
      return Array.isArray(rows) ? rows.map(fromCreatorRow) : [];
    }

    const db = memoryDB.get();
    return Array.isArray(db.profiles) ? db.profiles.map(fromCreatorRow) : [];
  },

  async getCreatorById(id: string): Promise<any | undefined> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        `creator_leads?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
      );
      return rows?.[0] ? fromCreatorRow(rows[0]) : undefined;
    }

    const db = memoryDB.get();
    const match = (Array.isArray(db.profiles) ? db.profiles : []).find((p: any) => p.id === id);
    return match ? fromCreatorRow(match) : undefined;
  },

  async findDuplicateCreator(input: {
    handle?: string;
    whatsapp?: string;
    email?: string;
    excludeId?: string;
  }): Promise<any | undefined> {
    const all = await this.listCreators();
    const handleKey = (input.handle || '').replace(/^@/, '').trim().toLowerCase();
    const phoneKey = normalizePhone9(input.whatsapp);
    const emailKey = (input.email || '').trim().toLowerCase();

    return all.find((c: any) => {
      if (input.excludeId && c.id === input.excludeId) return false;
      const cHandle = String(c.handle || '').replace(/^@/, '').trim().toLowerCase();
      const cPhone = normalizePhone9(c.whatsapp);
      const cEmail = String(c.email || '').trim().toLowerCase();
      if (handleKey && cHandle && cHandle === handleKey) return true;
      if (phoneKey.length >= 7 && cPhone.length >= 7 && cPhone === phoneKey) return true;
      if (emailKey && cEmail && cEmail === emailKey) return true;
      return false;
    });
  },

  async findDuplicateBusiness(input: {
    whatsapp?: string;
    email?: string;
  }): Promise<any | undefined> {
    const all = await this.listCampaigns();
    const phoneKey = normalizePhone9(input.whatsapp);
    const emailKey = (input.email || '').trim().toLowerCase();

    return all.find((c: any) => {
      const cPhone = normalizePhone9(c.contact_whatsapp);
      const cEmail = String(c.contact_email || '').trim().toLowerCase();
      if (phoneKey.length >= 7 && cPhone.length >= 7 && cPhone === phoneKey) return true;
      if (emailKey && cEmail && cEmail === emailKey) return true;
      return false;
    });
  },

  async updateCreator(id: string, input: Partial<CreatorLeadInput>): Promise<any | undefined> {
    if (getSupabaseConfig()) {
      const updatePayload: Record<string, any> = {};
      if (input.name !== undefined) {
        updatePayload.name = input.name;
        updatePayload.display_alias = input.displayAlias || buildDisplayAlias(input.name, id);
      } else if (input.displayAlias !== undefined) {
        updatePayload.display_alias = input.displayAlias;
      }
      if (input.handle !== undefined) updatePayload.handle = input.handle;
      if (input.bio !== undefined) updatePayload.bio = input.bio;
      if (input.avatarUrl !== undefined) updatePayload.avatar_url = input.avatarUrl || null;
      if (input.portfolioVideos !== undefined) updatePayload.portfolio_videos = input.portfolioVideos;
      if (input.socialUrl !== undefined) updatePayload.social_url = input.socialUrl || null;
      if (input.payoutMethod !== undefined) updatePayload.payout_method = input.payoutMethod || null;
      if (input.payoutAccount !== undefined) updatePayload.payout_account = input.payoutAccount || null;
      if (input.email !== undefined) updatePayload.email = input.email || null;
      if (input.whatsapp !== undefined) updatePayload.whatsapp = input.whatsapp || null;
      if (input.password_hash !== undefined) updatePayload.password_hash = input.password_hash;
      if (input.location !== undefined) updatePayload.location = input.location;
      if (input.specialty !== undefined) updatePayload.specialty = input.specialty;
      if (input.platforms !== undefined) updatePayload.platforms = input.platforms;
      if (input.followers !== undefined) updatePayload.followers = input.followers || null;
      if (input.followersNum !== undefined) updatePayload.followers_num = input.followersNum;
      if (input.priceRange !== undefined) updatePayload.price_range = input.priceRange || null;
      if (input.priceMin !== undefined) updatePayload.price_min = input.priceMin;
      if (input.priceMax !== undefined) updatePayload.price_max = input.priceMax;

      const updated = await supabaseFetch<any[]>(
        `creator_leads?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(updatePayload),
        }
      );
      return updated?.[0] ? sanitizeCreatorSelf(updated[0]) : undefined;
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.profiles)) return undefined;
    const idx = db.profiles.findIndex((p: any) => p.id === id);
    if (idx === -1) return undefined;
    const nextName = input.name ?? db.profiles[idx].name;
    db.profiles[idx] = {
      ...db.profiles[idx],
      ...input,
      id,
      displayAlias:
        input.displayAlias ||
        (input.name ? buildDisplayAlias(nextName, id) : db.profiles[idx].displayAlias || buildDisplayAlias(nextName, id)),
    };
    memoryDB.save();
    return sanitizeCreatorSelf(db.profiles[idx]);
  },

  async saveCreator(input: CreatorLeadInput): Promise<any> {
    const now = new Date().toISOString();
    const id = input.id || uuidv4();
    const displayAlias = input.displayAlias || buildDisplayAlias(input.name, id);

    if (getSupabaseConfig()) {
      const rowPayload = {
        id,
        name: input.name,
        handle: input.handle,
        display_alias: displayAlias,
        bio: input.bio || null,
        avatar_url: input.avatarUrl || null,
        portfolio_videos: Array.isArray(input.portfolioVideos) ? input.portfolioVideos : [],
        social_url: input.socialUrl || null,
        payout_method: input.payoutMethod || null,
        payout_account: input.payoutAccount || null,
        email: input.email || null,
        whatsapp: input.whatsapp || null,
        password_hash: input.password_hash || null,
        location: input.location,
        specialty: input.specialty,
        platforms: input.platforms || [],
        followers: input.followers || null,
        followers_num: input.followersNum ?? null,
        price_range: input.priceRange || null,
        price_min: input.priceMin ?? null,
        price_max: input.priceMax ?? null,
        lead_status: 'pending_manual',
        accepted_terms_at: input.acceptedTermsAt || now,
        accepted_privacy_at: input.acceptedPrivacyAt || now,
        legal_version: input.legalVersion || '2026-12-14-v1',
        created_at: now,
      };

      const inserted = await supabaseFetch<any[]>('creator_leads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(rowPayload),
      });
      return sanitizeCreatorSelf(
        inserted?.[0] ? inserted[0] : { ...input, id, displayAlias, createdAt: now }
      );
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.profiles)) db.profiles = [];
    const record = {
      ...input,
      id,
      displayAlias,
      bio: input.bio || '',
      avatarUrl: input.avatarUrl || '',
      portfolioVideos: Array.isArray(input.portfolioVideos) ? input.portfolioVideos : [],
      socialUrl: input.socialUrl || '',
      payoutMethod: input.payoutMethod || '',
      payoutAccount: input.payoutAccount || '',
      leadStatus: 'pending_manual',
      source: 'web_form',
      createdAt: now,
    };
    db.profiles.unshift(record);
    memoryDB.save();
    return sanitizeCreatorSelf(record);
  },

  async listCampaigns(): Promise<any[]> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        'campaign_leads?select=*&order=created_at.desc'
      );
      return Array.isArray(rows) ? rows.map(fromCampaignRow) : [];
    }

    const db = memoryDB.get();
    return Array.isArray(db.campaigns) ? db.campaigns : [];
  },

  async getCampaignById(id: string): Promise<any | undefined> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        `campaign_leads?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
      );
      return rows?.[0] ? fromCampaignRow(rows[0]) : undefined;
    }

    const db = memoryDB.get();
    return (Array.isArray(db.campaigns) ? db.campaigns : []).find((c: any) => c.id === id);
  },

  async saveCampaign(input: CampaignLeadInput): Promise<any> {
    const now = new Date().toISOString();
    const id = uuidv4();

    if (getSupabaseConfig()) {
      const rowPayload = {
        id,
        title: input.title,
        brand_name: input.brand_name || null,
        brand_social: input.brand_social || null,
        product_service: input.product_service,
        category: input.category,
        region: input.region,
        objective: input.objective,
        target_platforms: input.target_platforms || [],
        estimated_budget: input.estimated_budget,
        contact_whatsapp: input.contact_whatsapp || null,
        contact_email: input.contact_email || null,
        password_hash: input.password_hash || null,
        notes: input.notes || null,
        lead_status: 'pending_manual',
        accepted_terms_at: input.acceptedTermsAt || now,
        accepted_privacy_at: input.acceptedPrivacyAt || now,
        legal_version: input.legalVersion || '2026-12-14-v1',
        created_at: now,
      };

      const inserted = await supabaseFetch<any[]>('campaign_leads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(rowPayload),
      });
      return stripPasswordHash(
        inserted?.[0] ? fromCampaignRow(inserted[0]) : { ...input, id, createdAt: now }
      );
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.campaigns)) db.campaigns = [];
    const record = {
      ...input,
      id,
      brand_id: input.brand_id || 'lead_public_user',
      status: 'open',
      leadStatus: 'pending_manual',
      source: 'web_wizard',
      createdAt: now,
    };
    db.campaigns.unshift(record);
    memoryDB.save();
    return stripPasswordHash(record);
  },

  async lookupBusinessCampaigns(params: {
    whatsapp?: string;
    email?: string;
    campaignId?: string;
  }): Promise<any[]> {
    const all = await this.listCampaigns();
    const phoneKey = normalizePhone9(params.whatsapp);
    const emailKey = (params.email || '').trim().toLowerCase();
    const idKey = (params.campaignId || '').trim();

    if (phoneKey.length < 6 && !emailKey && !idKey) return [];

    return all.filter((c: any) => {
      if (idKey && c.id === idKey) return true;
      if (phoneKey.length >= 6 && normalizePhone9(c.contact_whatsapp) === phoneKey) return true;
      if (emailKey && String(c.contact_email || '').trim().toLowerCase() === emailKey) return true;
      return false;
    });
  },

  async lookupCreatorAccount(params: {
    handle?: string;
    whatsapp?: string;
    email?: string;
    id?: string;
  }): Promise<any | undefined> {
    const all = await this.listCreators();
    const handleKey = (params.handle || '').replace(/^@/, '').trim().toLowerCase();
    const phoneKey = normalizePhone9(params.whatsapp);
    const emailKey = (params.email || '').trim().toLowerCase();
    const idKey = (params.id || '').trim();

    if (!handleKey && phoneKey.length < 6 && !emailKey && !idKey) return undefined;

    return all.find((cr: any) => {
      if (idKey && cr.id === idKey) return true;
      if (handleKey && String(cr.handle || '').replace(/^@/, '').trim().toLowerCase() === handleKey) return true;
      if (phoneKey.length >= 6 && normalizePhone9(cr.whatsapp) === phoneKey) return true;
      if (emailKey && String(cr.email || '').trim().toLowerCase() === emailKey) return true;
      return false;
    });
  },

  async updateBusinessPasswordByEmail(email: string, passwordHash: string): Promise<boolean> {
    const emailKey = (email || '').trim().toLowerCase();
    if (!emailKey) return false;

    if (getSupabaseConfig()) {
      const matches = await this.lookupBusinessCampaigns({ email: emailKey });
      if (matches.length === 0) return false;
      const ids = matches.map((m: any) => encodeURIComponent(m.id)).join(',');
      await supabaseFetch<any[]>(`campaign_leads?id=in.(${ids})`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ password_hash: passwordHash }),
      });
      return true;
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.campaigns)) return false;
    let updated = false;
    db.campaigns.forEach((c: any) => {
      if (String(c.contact_email || '').trim().toLowerCase() === emailKey) {
        c.password_hash = passwordHash;
        updated = true;
      }
    });
    if (updated) memoryDB.save();
    return updated;
  },

  async deleteCreator(id: string): Promise<boolean> {
    if (getSupabaseConfig()) {
      await supabaseFetch<any[]>(`creator_leads?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return true;
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.profiles)) return false;
    const prevLen = db.profiles.length;
    db.profiles = db.profiles.filter((p: any) => p.id !== id);
    if (db.profiles.length !== prevLen) {
      memoryDB.save();
      return true;
    }
    return false;
  },

  async deleteBusinessAccount(params: {
    campaignId?: string;
    email?: string;
    whatsapp?: string;
  }): Promise<{ deletedCampaignIds: string[] }> {
    const owned = await this.lookupBusinessCampaigns(params);
    const ids = owned.map((c: any) => c.id).filter(Boolean);
    if (ids.length === 0) return { deletedCampaignIds: [] };

    if (getSupabaseConfig()) {
      const inList = ids.map((id) => encodeURIComponent(id)).join(',');
      await supabaseFetch<any[]>(`campaign_leads?id=in.(${inList})`, {
        method: 'DELETE',
      });
      return { deletedCampaignIds: ids };
    }

    const db = memoryDB.get();
    if (Array.isArray(db.campaigns)) {
      const idSet = new Set(ids);
      db.campaigns = db.campaigns.filter((c: any) => !idSet.has(c.id));
      memoryDB.save();
    }
    return { deletedCampaignIds: ids };
  },

  async getAllLeads() {
    const [creators, campaigns] = await Promise.all([
      this.listCreators(),
      this.listCampaigns(),
    ]);
    return {
      creators: creators.map(sanitizeCreatorSelf),
      campaigns: campaigns.map(stripPasswordHash),
      totals: {
        creators: creators.length,
        campaigns: campaigns.length,
      },
    };
  },
};

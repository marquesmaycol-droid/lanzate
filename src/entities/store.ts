import { create } from 'zustand';
import {
  GoogleAuthUser,
  getStoredGoogleUser,
  hasPendingOAuthCallback,
  storeGoogleUser,
} from '@shared/lib/supabaseAuth';

export type UserRole = 'entrepreneur' | 'influencer';
export interface AppTab {
  id: string;
  title: string;
}

export interface BusinessAccount {
  brandName: string;
  whatsapp: string;
  email?: string;
  latestCampaignId?: string;
  token?: string;
}

export interface CreatorAccount {
  id: string;
  name: string;
  handle: string;
  displayAlias?: string;
  bio?: string;
  avatarUrl?: string;
  portfolioVideos?: string[];
  socialUrl?: string;
  payoutMethod?: string;
  payoutAccount?: string;
  location: string;
  specialty: string;
  platforms: string[];
  followers?: string;
  followersNum?: number;
  priceMin?: number;
  priceRange?: string;
  whatsapp?: string;
  email?: string;
  leadStatus?: string;
  token?: string;
}

const BUSINESS_STORAGE_KEY = 'lanzate_business_account';
const CREATOR_STORAGE_KEY = 'lanzate_creator_account';

function readStoredJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStoredJson(key: string, value: unknown): void {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    // Ignore storage quota errors
  }
}

interface AppState {
  role: UserRole;
  setRole: (role: UserRole) => void;

  isFormOpen: boolean;
  setIsFormOpen: (isOpen: boolean) => void;

  isAdminOpen: boolean;
  setIsAdminOpen: (isOpen: boolean) => void;

  googleUser: GoogleAuthUser | null;
  setGoogleUser: (user: GoogleAuthUser | null) => void;

  oauthError: string | null;
  setOAuthError: (msg: string | null) => void;

  authNotice: string | null;
  setAuthNotice: (msg: string | null) => void;

  authTransitioning: boolean;
  setAuthTransitioning: (active: boolean) => void;

  businessAccount: BusinessAccount | null;
  setBusinessAccount: (account: BusinessAccount | null) => void;

  creatorAccount: CreatorAccount | null;
  setCreatorAccount: (account: CreatorAccount | null) => void;

  signOutSession: () => void;

  campaignData: any | null;
  setCampaignData: (data: any | null) => void;

  tabs: AppTab[];
  setTabs: (tabs: AppTab[]) => void;
  addTab: (tab: AppTab) => void;
  removeTab: (tabId: string) => void;

  activeTabId: string;
  setActiveTabId: (id: string) => void;
}

const rawStoredBusiness = readStoredJson<BusinessAccount>(BUSINESS_STORAGE_KEY);
const rawStoredCreator = readStoredJson<CreatorAccount>(CREATOR_STORAGE_KEY);

const initialBusiness = rawStoredBusiness?.token ? rawStoredBusiness : null;
const initialCreator = !initialBusiness && rawStoredCreator?.token && rawStoredCreator?.id
  ? rawStoredCreator
  : null;

if (rawStoredBusiness && !initialBusiness) writeStoredJson(BUSINESS_STORAGE_KEY, null);
if (rawStoredCreator && !initialCreator) writeStoredJson(CREATOR_STORAGE_KEY, null);

const initialRole: UserRole = initialCreator ? 'influencer' : 'entrepreneur';

export const useAppStore = create<AppState>((set) => ({
  role: initialRole,
  setRole: (role) =>
    set((state) => {
      // Strictly lock role while an authenticated session is active
      if (state.businessAccount) return { role: 'entrepreneur' };
      if (state.creatorAccount) return { role: 'influencer' };
      return { role };
    }),

  isFormOpen: false,
  setIsFormOpen: (isOpen) => set({ isFormOpen: isOpen }),

  isAdminOpen: false,
  setIsAdminOpen: (isOpen) => set({ isAdminOpen: isOpen }),

  googleUser: getStoredGoogleUser(),
  setGoogleUser: (user) => {
    storeGoogleUser(user);
    set({ googleUser: user });
  },

  oauthError: null,
  setOAuthError: (msg) => set({ oauthError: msg }),

  authNotice: null,
  setAuthNotice: (msg) => set({ authNotice: msg }),

  authTransitioning: hasPendingOAuthCallback(),
  setAuthTransitioning: (active) => set({ authTransitioning: active }),

  businessAccount: initialBusiness,
  setBusinessAccount: (account) => {
    writeStoredJson(BUSINESS_STORAGE_KEY, account);
    if (account) {
      writeStoredJson(CREATOR_STORAGE_KEY, null);
    }
    set({
      businessAccount: account,
      ...(account
        ? { creatorAccount: null, role: 'entrepreneur' as UserRole, authNotice: null }
        : {}),
    });
  },

  creatorAccount: initialCreator,
  setCreatorAccount: (account) => {
    writeStoredJson(CREATOR_STORAGE_KEY, account);
    if (account) {
      writeStoredJson(BUSINESS_STORAGE_KEY, null);
    }
    set({
      creatorAccount: account,
      ...(account
        ? { businessAccount: null, role: 'influencer' as UserRole, authNotice: null }
        : {}),
    });
  },

  signOutSession: () => {
    writeStoredJson(BUSINESS_STORAGE_KEY, null);
    writeStoredJson(CREATOR_STORAGE_KEY, null);
    storeGoogleUser(null);
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('lanzate_registered_influencers');
      localStorage.removeItem('lanzate_favorites');
      sessionStorage.removeItem('lanzate_campaign_draft');
      sessionStorage.removeItem('lanzate_admin_key');
    } catch {
      // Ignore storage errors
    }
    set({
      businessAccount: null,
      creatorAccount: null,
      googleUser: null,
      campaignData: null,
      authTransitioning: false,
      oauthError: null,
    });
  },

  campaignData: null,
  setCampaignData: (data) => set({ campaignData: data }),

  tabs: [{ id: 'search', title: 'Recomendaciones' }],
  setTabs: (tabs) => set({ tabs }),
  addTab: (tab) =>
    set((state) => ({
      tabs: state.tabs.find((t) => t.id === tab.id) ? state.tabs : [...state.tabs, tab],
    })),
  removeTab: (tabId) =>
    set((state) => ({
      tabs: state.tabs.filter((t) => t.id !== tabId),
    })),

  activeTabId: 'search',
  setActiveTabId: (id) => set({ activeTabId: id }),
}));

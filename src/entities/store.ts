import { create } from 'zustand';

export type UserRole = 'entrepreneur' | 'influencer';
export interface AppTab {
  id: string;
  title: string;
}


interface AppState {
  role: UserRole;
  setRole: (role: UserRole) => void;
  
  isFormOpen: boolean;
  setIsFormOpen: (isOpen: boolean) => void;
  
  isAdminOpen: boolean;
  setIsAdminOpen: (isOpen: boolean) => void;
  
  campaignData: any | null;
  setCampaignData: (data: any | null) => void;
  
  tabs: AppTab[];
  setTabs: (tabs: AppTab[]) => void;
  addTab: (tab: AppTab) => void;
  removeTab: (tabId: string) => void;
  
  activeTabId: string;
  setActiveTabId: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  role: 'entrepreneur',
  setRole: (role) => set({ role }),
  
  isFormOpen: false,
  setIsFormOpen: (isOpen) => set({ isFormOpen: isOpen }),
  
  isAdminOpen: false,
  setIsAdminOpen: (isOpen) => set({ isAdminOpen: isOpen }),
  
  campaignData: null,
  setCampaignData: (data) => set({ campaignData: data }),
  
  tabs: [{ id: 'search', title: 'Recomendaciones' }],
  setTabs: (tabs) => set({ tabs }),
  addTab: (tab) => set((state) => ({ 
    tabs: state.tabs.find(t => t.id === tab.id) ? state.tabs : [...state.tabs, tab] 
  })),
  removeTab: (tabId) => set((state) => ({
    tabs: state.tabs.filter(t => t.id !== tabId)
  })),
  
  activeTabId: 'search',
  setActiveTabId: (id) => set({ activeTabId: id }),
}));



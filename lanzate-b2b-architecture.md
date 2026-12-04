# Documentación Completa: Lanzate (Marketplace B2B Creadores y Marcas)

Esta documentación refleja la arquitectura **exacta** solicitada, con la separación de `shared/types` para compartir tipos entre el cliente y el servidor, `seed.ts` para los datos iniciales, múltiples stores (Zustand) y las vistas requeridas.

---

## 1. Árbol de Directorios Definitivo

```text
lanzate-prototipo/
├── shared/
│   └── types/index.ts
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── controllers/
│       │   ├── auth.controller.ts
│       │   ├── profiles.controller.ts
│       │   ├── campaigns.controller.ts
│       │   ├── proposals.controller.ts
│       │   └── reviews.controller.ts
│       ├── middleware/
│       │   ├── auth.middleware.ts
│       │   └── error.middleware.ts
│       ├── routes/
│       │   ├── auth.routes.ts
│       │   ├── profiles.routes.ts
│       │   ├── campaigns.routes.ts
│       │   ├── proposals.routes.ts
│       │   └── reviews.routes.ts
│       ├── db/
│       │   ├── memoryDB.ts
│       │   └── seed.ts
│       └── index.ts
└── src/
    ├── api/
    │   ├── client.ts
    │   ├── auth.ts
    │   ├── profiles.ts
    │   ├── campaigns.ts
    │   ├── proposals.ts
    │   └── reviews.ts
    ├── components/
    │   ├── layout/
    │   ├── campaigns/
    │   ├── profiles/
    │   └── ui/
    ├── constants/
    │   └── index.ts
    ├── hooks/
    │   ├── useAuth.ts
    │   ├── useCampaigns.ts
    │   ├── useProposals.ts
    │   └── useProfiles.ts
    ├── pages/
    │   ├── Home.tsx
    │   ├── ExploreCampaigns.tsx
    │   ├── CampaignDetail.tsx
    │   ├── CreatorProfile.tsx
    │   ├── BrandPanel.tsx
    │   ├── CreateCampaign.tsx
    │   ├── MyProposals.tsx
    │   ├── Login.tsx
    │   └── Register.tsx
    ├── store/
    │   ├── useAppStore.ts
    │   └── useAuthStore.ts
    ├── types/
    ├── utils/
    ├── App.tsx
    └── main.tsx
```

---

## 2. Modelos Compartidos (`shared/types/index.ts`)

```typescript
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
  platform: 'instagram' | 'youtube' | 'tiktok' | 'linkedin' | 'x';
  handle: string;
  followers: number;
  url: string;
}

export interface Profile {
  id: string;
  user_id: string;
  headline: string;
  bio: string;
  niches: string[];
  social_accounts: SocialAccount[];
  portfolio: { title: string; media_url: string; description?: string }[];
  location: { city: string; country: string };
  verified: boolean;
  rating: number;
  reviews_count: number;
}

export interface Campaign {
  id: string;
  brand_id: string;
  title: string;
  description: string;
  niches: string[];
  deliverables: string[];
  budget_min: number;
  budget_max: number;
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
  estimated_delivery: string;
  status: 'sent' | 'accepted' | 'rejected' | 'completed';
  createdAt: string;
}

export interface Review {
  id: string;
  collaboration_id: string;
  author_id: string;
  target_id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
```

---

## 3. Semilla de Datos (`server/src/db/seed.ts`)

Datos mock para probar la plataforma nada más levantarla.

```typescript
import { memoryDB } from './memoryDB.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export const runSeed = async () => {
  const db = memoryDB.get();
  
  if (db.users.length > 0) return; // Si ya hay datos, no re-inyectar

  const salt = await bcrypt.genSalt(10);
  const password_hash = await bcrypt.hash('123456', salt);

  // 1. Crear Usuarios Base
  const brandUser = {
    id: "brand_1",
    name: "TechStore Oficial",
    email: "marca@lanzate.com",
    role: "brand" as const,
    password_hash,
    avatar: "https://via.placeholder.com/150",
    createdAt: new Date().toISOString()
  };

  const creatorUser = {
    id: "creator_1",
    name: "Alex Dev",
    email: "creador@lanzate.com",
    role: "creator" as const,
    password_hash,
    avatar: "https://via.placeholder.com/150",
    createdAt: new Date().toISOString()
  };

  db.users.push(brandUser, creatorUser);

  // 2. Crear Perfiles
  db.profiles.push({
    id: "prof_1",
    user_id: brandUser.id,
    headline: "Marca líder en periféricos gaming",
    bio: "Buscamos creadores apasionados por la tecnología.",
    niches: ["tecnología", "gaming"],
    social_accounts: [{ platform: "instagram", handle: "@techstore", followers: 50000, url: "https://ig.com/techstore" }],
    portfolio: [],
    location: { city: "Madrid", country: "España" },
    verified: true,
    rating: 4.9,
    reviews_count: 10
  });

  db.profiles.push({
    id: "prof_2",
    user_id: creatorUser.id,
    headline: "Tech Reviewer | 150K YouTube",
    bio: "Hago reseñas honestas de teclados mecánicos y ratones.",
    niches: ["tecnología", "gaming"],
    social_accounts: [{ platform: "youtube", handle: "AlexDevTech", followers: 150000, url: "https://youtube.com/c/AlexDevTech" }],
    portfolio: [{ title: "Review Teclado RTX", media_url: "https://youtube.com/watch?v=123" }],
    location: { city: "Barcelona", country: "España" },
    verified: false,
    rating: 5.0,
    reviews_count: 5
  });

  // 3. Crear Campañas
  db.campaigns.push({
    id: "camp_1",
    brand_id: brandUser.id,
    title: "Lanzamiento Nuevo Teclado Mecánico 60%",
    description: "Buscamos un YouTuber para hacer un unboxing y review de nuestro nuevo modelo.",
    niches: ["tecnología", "gaming"],
    deliverables: ["1 Video YouTube (mínimo 8 min)", "2 Stories en Instagram"],
    budget_min: 500,
    budget_max: 1500,
    deadline: "2026-11-01T00:00:00Z",
    status: "open",
    createdAt: new Date().toISOString()
  });

  memoryDB.save();
  console.log('✅ Base de datos poblada con éxito');
};
```

---

## 4. Estado Global Separado (Zustand)

### `src/store/useAuthStore.ts`
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Profile } from '../../shared/types';

interface AuthState {
  user: User | null;
  profile: Profile | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, profile: Profile, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, profile, token) => set({ user, profile, token, isAuthenticated: true }),
      logout: () => set({ user: null, profile: null, token: null, isAuthenticated: false }),
    }),
    { name: 'lanzate-auth' }
  )
);
```

### `src/store/useAppStore.ts`
```typescript
import { create } from 'zustand';

interface AppState {
  searchNiches: string[];
  searchBudgetMin: number | null;
  isSidebarOpen: boolean;
  setSearchFilters: (niches: string[], budget: number | null) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()((set) => ({
  searchNiches: [],
  searchBudgetMin: null,
  isSidebarOpen: false,
  setSearchFilters: (niches, budget) => set({ searchNiches: niches, searchBudgetMin: budget }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
```

---

## 5. Constantes (`src/constants/index.ts`)

```typescript
export const NICHES = [
  'tecnología', 'moda', 'belleza', 'gastronomía', 
  'viajes', 'fitness', 'gaming', 'finanzas'
] as const;

export const SOCIAL_PLATFORMS = [
  'instagram', 'youtube', 'tiktok', 'linkedin', 'x'
] as const;

export const PROPOSAL_STATUSES = {
  SENT: 'Enviada',
  ACCEPTED: 'Aceptada',
  REJECTED: 'Rechazada',
  COMPLETED: 'Completada'
};
```

---

## 6. Frontend: `ExploreCampaigns.tsx` (Página Principal Creadores)

```tsx
import { useCampaigns } from '@/hooks/useCampaigns';
import CampaignCard from '@/components/campaigns/CampaignCard';
import { useAppStore } from '@/store/useAppStore';

export default function ExploreCampaigns() {
  const { searchNiches } = useAppStore();
  const { campaigns, loading } = useCampaigns({ niches: searchNiches });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Explorar Campañas</h1>
        {/* Aquí iría un componente de filtros */}
      </div>

      {loading ? (
        <div className="text-gray-500">Buscando oportunidades...</div>
      ) : campaigns.length === 0 ? (
        <div className="text-gray-500">No hay campañas abiertas para este nicho.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((camp) => (
            <CampaignCard key={camp.id} campaign={camp} />
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 7. Frontend: `CreateCampaign.tsx` (Panel Marcas)

```tsx
import { useState } from 'react';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useNavigate } from 'react-router-dom';
import { NICHES } from '@/constants';

export default function CreateCampaign() {
  const { createCampaign } = useCampaigns();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '', description: '', budget_min: 0, budget_max: 0, deadline: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCampaign({ ...formData, niches: ['gaming'], deliverables: [] });
    navigate('/brand-panel');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm">
      <h1 className="text-2xl font-bold mb-6">Publicar Nueva Campaña</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Título de la Campaña</label>
          <input 
            type="text" 
            required
            className="w-full mt-1 p-2 border rounded" 
            onChange={(e) => setFormData({...formData, title: e.target.value})} 
          />
        </div>
        {/* Resto de inputs para descripción, budget_min, budget_max y deadline */}
        <button type="submit" className="bg-gray-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800">
          Publicar Oportunidad
        </button>
      </form>
    </div>
  );
}
```

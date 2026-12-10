import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import { MatchResult, Campaign } from '@shared/types';
import { RUBROS } from '../constants/rubros';
import { REGIONS } from '../constants/regions';
import CreatorCard from '../components/match/CreatorCard';
import AppHeader from '@widgets/navigation/AppHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import {
  Search,
  SlidersHorizontal,
  ArrowLeftRight,
  Sparkles,
  ChevronDown,
  ArrowRight,
  Receipt,
  SearchX,
  X,
  Star,
  MessageCircle,
} from 'lucide-react';

const OBJECTIVE_LABELS: Record<string, string> = {
  awareness: 'Reconocimiento',
  leads: 'Atraer clientes',
  content: 'Material visual',
  local: 'Visitas al local',
};

export default function MatchResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = useAppStore(s => s.role);
  const businessAccount = useAppStore(s => s.businessAccount);
  const setIsFormOpen = useAppStore(s => s.setIsFormOpen);
  const setCampaignData = useAppStore(s => s.setCampaignData);
  const addTab = useAppStore(s => s.addTab);
  const setActiveTabId = useAppStore(s => s.setActiveTabId);
  
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Header state
  const [searchRegion, setSearchRegion] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [cardExpanded, setCardExpanded] = useState(true);

  // Filters state
  const [sortBy, setSortBy] = useState<'match' | 'campaigns'>('match');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [filterBudget, setFilterBudget] = useState(false);
  const [filterLocal, setFilterLocal] = useState(false);
  const [igvEnabled, setIgvEnabled] = useState(true);

  // Advanced Filters State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [advPlats, setAdvPlats] = useState<string[]>([]);
  const [advBudget, setAdvBudget] = useState([0, 10000]); // [min, max]
  const [advER, setAdvER] = useState(0); // min ER
  const [advRating, setAdvRating] = useState(0); // min rating
  const [advActiveCount, setAdvActiveCount] = useState(0);

  // Compare & Favorites State
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [compared, setCompared] = useState<Set<string>>(new Set());
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lanzate_favorites');
      if (saved) setFavorites(new Set(JSON.parse(saved)));
    } catch (e) {}
  }, []);

  const toggleFavorite = (profileId: string) => {
    const next = new Set(favorites);
    if (next.has(profileId)) next.delete(profileId);
    else next.add(profileId);
    setFavorites(next);
    localStorage.setItem('lanzate_favorites', JSON.stringify(Array.from(next)));
  };

  const toggleCompare = (profileId: string) => {
    const next = new Set(compared);
    if (next.has(profileId)) next.delete(profileId);
    else if (next.size < 3) next.add(profileId);
    setCompared(next);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    const anyModalOpen = drawerOpen || compareModalOpen || helpModalOpen;
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setCompareModalOpen(false);
        setHelpModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, compareModalOpen, helpModalOpen]);

  const fetchData = async (overrideRegion?: string, overrideCategory?: string) => {
    setLoading(true);
    try {
      const campRes = await fetch(`/api/campaigns/${id}`);
      const campJson = await campRes.json();
      if (campJson.success) {
        setCampaign(campJson.data);
        if (!searchRegion) setSearchRegion(campJson.data.region);
        if (!searchCategory) setSearchCategory(campJson.data.category);
      }

      let matchUrl = `/api/campaigns/${id}/matches`;
      const queryParams = new URLSearchParams();
      if (overrideRegion) queryParams.append('region', overrideRegion);
      if (overrideCategory) queryParams.append('category', overrideCategory);
      if (queryParams.toString()) matchUrl += `?${queryParams.toString()}`;

      const matchRes = await fetch(matchUrl, {
        headers: businessAccount?.token
          ? { Authorization: `Bearer ${businessAccount.token}` }
          : undefined,
      });
      const matchJson = await matchRes.json();
      if (matchJson.success) {
        setMatches(matchJson.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const applyAdvancedFilters = () => {
    let count = 0;
    if (advPlats.length >0) count++;
    if (advBudget[0] >0 || advBudget[1] < 10000) count++;
    if (advER >0) count++;
    if (advRating >0) count++;
    setAdvActiveCount(count);
    setDrawerOpen(false);
  };

  const openWorkspaceTab = (_tabId: string, _title: string) => {
    if (campaign) {
      setCampaignData(campaign);
    }
    navigate(role === 'influencer' ? '/creador' : '/negocio?tab=pagos');
  };

  const handleViewProfile = (creatorId: string, headline: string) => {
    if (campaign) {
      setCampaignData(campaign); // Save current campaign data in store just in case
    }
    window.open(`/creator/${creatorId}`, '_blank');
  };

  const clearAdvancedFilters = () => {
    setAdvPlats([]);
    setAdvBudget([0, 10000]);
    setAdvER(0);
    setAdvRating(0);
    setAdvActiveCount(0);
  };

  const visibleMatches = useMemo(() => {
    if (!campaign) return [];
    
    return matches.filter(m => {
      const p = m.profile as any;
      const accounts = Array.isArray(p.social_accounts) ? p.social_accounts : [];
      const price = p.price_per_publication || p.priceMin || 150;
      const finalPrice = igvEnabled ? Math.round(price * 1.18) : price;

      // Quick Filters
      if (filterBudget && finalPrice > campaign.estimated_budget) return false;
      if (filterLocal) {
        const campReg = (campaign.region || '').toLowerCase();
        const locCity = typeof p.location === 'string' ? p.location : (p.location?.city || '');
        const locRegion = typeof p.location === 'string' ? p.location : (p.location?.region || '');
        const isLocal =
          locCity.toLowerCase() === campReg ||
          locRegion.toLowerCase() === campReg;
        if (!isLocal) return false;
      }
      if (filterFavorites && !favorites.has(p.id)) return false;

      // Advanced Filters (Client-side logic across all creator channels)
      if (advActiveCount > 0) {
        if (advPlats.length > 0) {
          const matchesPlat =
            accounts.some((a: any) => advPlats.includes(a.platform)) ||
            (Array.isArray(p.platforms) && p.platforms.some((pl: string) => advPlats.includes(pl)));
          if (!matchesPlat) return false;
        }
        if (finalPrice < advBudget[0] || finalPrice > advBudget[1]) return false;
        if (advER > 0) {
          const maxEr =
            accounts.length > 0
              ? Math.max(...accounts.map((a: any) => Number(a.engagement_rate || 0)))
              : Number(p.engagement || 0);
          if (maxEr < advER) return false;
        }
        if ((p.rating || 0) < advRating) return false;
      }
      
      return true;
    }).sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      if (sortBy === 'campaigns') return (b.profile.campaigns_completed || 0) - (a.profile.campaigns_completed || 0);
      return 0;
    });
  }, [matches, campaign, igvEnabled, filterBudget, filterLocal, filterFavorites, sortBy, favorites, advActiveCount, advPlats, advBudget, advER, advRating]);

  if (loading && !campaign) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] p-6 max-w-6xl mx-auto space-y-6">
        <div className="h-14 rounded-2xl bg-gray-200/70 animate-pulse" />
        <div className="h-24 rounded-3xl bg-gray-200/60 animate-pulse" />
        <div className="grid md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-gray-200/70 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center gap-4">
        <h2 className="text-xl font-black text-[#1E1E24]">No encontramos esta campaña</h2>
        <p className="text-sm text-[#52525B] max-w-sm">
          Puede haber expirado o el enlace no es válido. Crea una nueva solicitud en 2 minutos.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/create-campaign')}
            className="px-6 py-3 rounded-full bg-[#ED1E79] text-white text-sm font-bold cursor-pointer"
          >
            Crear nueva campaña
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-full border border-[#E5E7EB] text-[#1E1E24] text-sm font-bold cursor-pointer"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const comparedCreators = matches.filter(m =>compared.has(m.profile.id));

  return (
    <div className="min-h-screen bg-[#FAFBFD] font-sans flex flex-col relative pb-32">
      {/* 1. Unified AppHeader */}
      <AppHeader
        showBack
        activeNav="explore"
        onSelectNav={(nav) => {
          if (nav === 'tracking') openWorkspaceTab('seguimiento', 'Seguimiento');
          else if (nav === 'security') openWorkspaceTab('seguridad', 'Garantía');
        }}
      />

      {/* 2. Marketplace Search Pill + 1-Tap Category Chips */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-3 sticky top-16 z-40 shadow-xs space-y-2.5">
        <div className="container-custom flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 sm:gap-3 bg-[#F7F7F9] rounded-full border border-[#E5E7EB] p-1 pl-4 flex-1 max-w-2xl min-w-[260px]">
            <div className="flex flex-col flex-1 border-r border-[#E5E7EB] pr-2 sm:pr-4">
              <label htmlFor="match-region" className="text-[9px] font-bold text-[#52525B] uppercase tracking-widest">Dónde</label>
              <select
                id="match-region"
                name="region"
                className="bg-transparent text-xs font-bold text-[#1E1E24] outline-none cursor-pointer w-full"
                value={searchRegion}
                onChange={e => setSearchRegion(e.target.value)}
              >
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex flex-col flex-1 pr-2 sm:pr-4">
              <label htmlFor="match-category" className="text-[9px] font-bold text-[#52525B] uppercase tracking-widest">Rubro</label>
              <select
                id="match-category"
                name="category"
                className="bg-transparent text-xs font-bold text-[#1E1E24] outline-none cursor-pointer w-full"
                value={searchCategory}
                onChange={e => setSearchCategory(e.target.value)}
              >
                {RUBROS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button
              type="button"
              aria-label="Buscar"
              onClick={() => fetchData(searchRegion, searchCategory)}
              className="w-11 h-11 md:w-9 md:h-9 rounded-full lanzate-gradient text-white flex items-center justify-center hover:opacity-95 transition-opacity shrink-0 cursor-pointer"
            >
              <Search size={15} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              disabled={compared.size < 2}
              className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:border-[#5C2483]/40 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeftRight size={13} />
              <span>Comparar ({compared.size})</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
            >
              <SlidersHorizontal size={13} />
              <span>Filtros</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Category Chips */}
        <div className="container-custom flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
          {RUBROS.slice(0, 6).map((rubro) => {
            const active = searchCategory === rubro;
            return (
              <button
                key={rubro}
                type="button"
                onClick={() => {
                  setSearchCategory(rubro);
                  void fetchData(searchRegion, rubro);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#ED1E79] text-white border-[#ED1E79]'
                    : 'bg-white text-[#52525B] border-[#E5E7EB] hover:text-[#1E1E24]'
                }`}
              >
                {rubro}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        {/* 3. Card Estrategia */}
        <div className="bg-white rounded-[20px] shadow-sm border border-[#E5E7EB] p-5 sm:p-6 mb-8 w-full transition-all">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-2">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 rounded-2xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" strokeWidth={2} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                  <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#1E1E24]">Estrategia de Campaña</h2>
                  <span className="bg-[#FDF2F7] text-[#ED1E79] text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {campaign.category} · {campaign.region}
                  </span>
                </div>
                <p className="text-[12px] sm:text-[13px] text-[#52525B] font-medium">Revisa y edita tu público ideal, canales y presupuesto clave.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCardExpanded(!cardExpanded)}
              className="w-full sm:w-auto min-h-[44px] md:min-h-0 px-4 py-2 bg-[#F7F7F9] hover:bg-[#EFEFF4] text-[#1E1E24] text-[13px] font-bold rounded-full transition-colors flex items-center justify-center gap-1.5 border border-[#E5E7EB] cursor-pointer"
            >
              <span>Detalle Estratégico</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${cardExpanded ? 'rotate-180' : ''}`} />
            </button>
          </div>
          
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${cardExpanded ? 'max-h-[500px] opacity-100 mt-5' : 'max-h-0 opacity-0'}`}>
            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center gap-3">
              <div className="px-3.5 py-2.5 bg-[#FDF2F7] rounded-xl border border-[#ED1E79]/15 flex-1 min-w-[130px]">
                <div className="text-[10px] text-[#52525B] font-bold uppercase tracking-wider mb-0.5">OBJETIVO</div>
                <div className="text-[13px] text-[#1E1E24] font-bold">{OBJECTIVE_LABELS[campaign.objective] || campaign.objective}</div>
              </div>
              <div className="px-3.5 py-2.5 bg-[#F5EFFA] rounded-xl border border-[#5C2483]/15 flex-1 min-w-[130px]">
                <div className="text-[10px] text-[#52525B] font-bold uppercase tracking-wider mb-0.5">CANALES</div>
                <div className="text-[13px] text-[#1E1E24] font-bold truncate">{campaign.target_platforms.join(', ')}</div>
              </div>
              <div className="px-3.5 py-2.5 bg-[#F7F7F9] rounded-xl border border-[#E5E7EB] flex-1 min-w-[130px]">
                <div className="text-[10px] text-[#52525B] font-bold uppercase tracking-wider mb-0.5">PRESUPUESTO</div>
                <div className="text-[13px] text-[#1E1E24] font-bold tabular-nums">S/ {campaign.estimated_budget.toLocaleString('es-PE')}</div>
              </div>
              <div className="px-3.5 py-2.5 bg-[#F7F7F9] rounded-xl border border-[#E5E7EB] flex-1 min-w-[130px] w-full sm:w-auto">
                <div className="text-[10px] text-[#52525B] font-bold uppercase tracking-wider mb-0.5">PÚBLICO</div>
                <div className="text-[13px] text-[#1E1E24] font-bold truncate">Audiencia local</div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/create-campaign')}
                className="min-h-[44px] md:min-h-0 px-4 py-2 text-[13px] font-bold text-[#5C2483] hover:text-[#ED1E79] transition-colors inline-flex items-center gap-1 ml-auto cursor-pointer"
              >
                <span>Editar pautas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 4. Chips Rápidos */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => setFilterFavorites(!filterFavorites)}
              className={`shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold transition-all border cursor-pointer ${
                filterFavorites
                  ? 'bg-[#F5EFFA] border-[#5C2483]/30 text-[#5C2483]'
                  : 'bg-white border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9]'
              }`}
            >
              Mis Seleccionados ({favorites.size})
            </button>
            
            <button
              type="button"
              onClick={() => setSortBy('match')}
              className={`shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                sortBy === 'match'
                  ? 'lanzate-gradient text-white shadow-sm border-transparent'
                  : 'bg-white border border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9]'
              }`}
            >
              Mejor match
            </button>

            <button
              type="button"
              onClick={() => setFilterBudget(!filterBudget)}
              className={`shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold transition-all border cursor-pointer ${
                filterBudget
                  ? 'bg-[#F5EFFA] border-[#5C2483]/30 text-[#5C2483]'
                  : 'bg-white border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9]'
              }`}
            >
              Dentro de mi presupuesto
            </button>

            <button
              type="button"
              onClick={() => setSortBy('campaigns')}
              className={`shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                sortBy === 'campaigns'
                  ? 'lanzate-gradient text-white shadow-sm border-transparent'
                  : 'bg-white border border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9]'
              }`}
            >
              Más campañas
            </button>

            <button
              type="button"
              onClick={() => setFilterLocal(!filterLocal)}
              className={`shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold transition-all border cursor-pointer ${
                filterLocal
                  ? 'bg-[#F5EFFA] border-[#5C2483]/30 text-[#5C2483]'
                  : 'bg-white border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9]'
              }`}
            >
              Locales {campaign.region}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="shrink-0 min-h-[44px] md:min-h-0 px-4 py-2 md:py-1.5 rounded-full text-[13px] font-bold bg-white border border-[#E5E7EB] text-[#1E1E24] hover:bg-[#F7F7F9] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Más filtros</span>
              {advActiveCount > 0 && (
                <span className="bg-[#1E1E24] text-white px-1.5 rounded-full text-[10px] ml-0.5 tabular-nums">
                  {advActiveCount}
                </span>
              )}
            </button>
          </div>

          <div className="shrink-0 flex items-center justify-between sm:justify-start gap-2.5 bg-white border border-[#E5E7EB] rounded-full pl-3.5 pr-2 py-2 sm:py-1.5 shadow-2xs">
            <span className="text-[12px] font-bold text-[#52525B] flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-[#5C2483]" />
              <span>Tarifas netas con IGV incluido</span>
            </span>
            <button
              type="button"
              aria-label="Alternar IGV incluido"
              onClick={() => setIgvEnabled(!igvEnabled)}
              className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex items-center cursor-pointer ${
                igvEnabled ? 'bg-[#ED1E79] justify-end' : 'bg-zinc-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform" />
            </button>
          </div>
        </div>

        {/* 5. Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pt-4 border-t border-[#E5E7EB]">
          <div>
            <div className="text-[11px] uppercase text-[#5C2483] font-bold tracking-wider flex items-center gap-1.5 mb-1 tabular-nums">
              <span>{visibleMatches.length} de {matches.length} creadores calificados</span>
            </div>
            <h2 className="text-[22px] font-black text-[#1E1E24]">Creadores sugeridos en tu área</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-h-[44px] md:min-h-0 px-5 py-2.5 lanzate-gradient text-white font-bold text-[13px] rounded-full shadow-md hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Refinar Filtros</span>
          </button>
        </div>

        {/* Grid & Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="bg-zinc-100 rounded-[20px] h-[400px] animate-pulse" />)}
          </div>
        ) : visibleMatches.length === 0 ? (
          <div className="bg-white rounded-[24px] p-8 sm:p-12 text-center shadow-sm border border-[#E5E7EB] max-w-2xl mx-auto flex flex-col items-center mt-10">
            <div className="w-16 h-16 rounded-2xl bg-[#FDF2F7] text-[#ED1E79] flex items-center justify-center mb-4">
              <SearchX className="w-8 h-8" strokeWidth={1.8} />
            </div>
            <h3 className="text-[22px] sm:text-[24px] font-black text-[#1E1E24] mb-2">No encontramos creadores con esos filtros</h3>
            <p className="text-[#52525B] font-medium mb-8 max-w-md text-sm">Intenta ampliar tu presupuesto, quitar el filtro local o desmarcar favoritos para ver más opciones.</p>
            <button
              type="button"
              onClick={() => { setFilterBudget(false); setFilterLocal(false); setFilterFavorites(false); clearAdvancedFilters(); }}
              className="min-h-[44px] px-6 py-3 bg-[#1E1E24] text-white font-bold rounded-full hover:bg-black transition-colors cursor-pointer"
            >
              Limpiar todos los filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleMatches.map(match => (
              <CreatorCard 
                key={match.profile.id} match={match} igvEnabled={igvEnabled}
                isFavorite={favorites.has(match.profile.id)} onToggleFavorite={() => toggleFavorite(match.profile.id)}
                isCompared={compared.has(match.profile.id)} onToggleCompare={() => toggleCompare(match.profile.id)}
                canCompareMore={compared.size < 3}
                onViewProfile={() => handleViewProfile(match.profile.id, match.profile.headline)}
              />
            ))}
          </div>
        )}
      </main>

      {/* 9. Floating Bottom Bar (Desktop only so mobile stays uncluttered above DynamicDock) */}
      <div className="hidden md:flex fixed bottom-6 inset-x-0 pointer-events-none justify-center z-40">
        <div className="pointer-events-auto bg-[#1E1E24] rounded-full p-2 pl-6 pr-3 shadow-2xl flex items-center gap-4 border border-white/10">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="text-white text-[13px] font-bold flex items-center gap-2 hover:text-[#ED1E79] transition-colors cursor-pointer"
          >
            <span>FILTRAR CREADORES</span>
            <span className="text-zinc-500">|</span>
            <span>FILTROS: {advActiveCount}</span>
          </button>
          <div className="bg-[#ED1E79] text-white text-[11px] font-black w-8 h-8 rounded-full flex items-center justify-center tabular-nums">
            {visibleMatches.length}
          </div>
          {compared.size >= 2 && (
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="ml-2 px-4 py-1.5 bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-[13px] font-bold rounded-full transition-colors cursor-pointer"
            >
              Comparar ({compared.size})
            </button>
          )}
        </div>
      </div>

      {/* 10. Help FAB (elevated above centered bar on md tablet so it never collides) */}
      <button
        type="button"
        onClick={() => setHelpModalOpen(true)}
        className="hidden md:flex fixed bottom-24 lg:bottom-6 right-6 z-40 lanzate-gradient text-white px-5 py-3 rounded-full font-bold text-[13px] shadow-xl hover:opacity-95 transition-all items-center gap-2 cursor-pointer"
      >
        <MessageCircle className="w-4 h-4" />
        <span>¿Tienes preguntas?</span>
      </button>

      {/* 7. Drawer Filtros Avanzados */}
      {drawerOpen && (
        <div role="dialog" aria-modal="true" aria-label="Filtros Avanzados" className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[#1E1E24]/45 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-full max-w-[400px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#1E1E24]">Filtros Avanzados</h2>
              <button
                type="button"
                aria-label="Cerrar filtros"
                onClick={() => setDrawerOpen(false)}
                className="w-11 h-11 md:w-9 md:h-9 rounded-full hover:bg-[#F7F7F9] flex items-center justify-center text-[#52525B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <p className="block text-[11px] font-bold text-[#52525B] uppercase tracking-wider mb-3">Plataformas</p>
                <div className="flex flex-wrap gap-2">
                  {['Instagram', 'TikTok', 'YouTube'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAdvPlats(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])}
                      className={`min-h-[44px] md:min-h-0 px-4 py-2 rounded-full text-[13px] font-bold border cursor-pointer ${
                        advPlats.includes(p)
                          ? 'bg-[#F5EFFA] border-[#5C2483]/30 text-[#5C2483]'
                          : 'bg-white border-[#E5E7EB] text-[#52525B]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="adv-budget-min" className="block text-[11px] font-bold text-[#52525B] uppercase tracking-wider mb-3">Rango de Presupuesto (S/)</label>
                <div className="flex items-center gap-4">
                  <input id="adv-budget-min" type="number" aria-label="Presupuesto mínimo" value={advBudget[0]} onChange={e => setAdvBudget([Number(e.target.value), advBudget[1]])} className="w-full bg-[#F7F7F9] border border-[#E5E7EB] rounded-xl px-4 py-3 text-[14px] font-bold text-[#1E1E24]" />
                  <span>-</span>
                  <input id="adv-budget-max" type="number" aria-label="Presupuesto máximo" value={advBudget[1]} onChange={e => setAdvBudget([advBudget[0], Number(e.target.value)])} className="w-full bg-[#F7F7F9] border border-[#E5E7EB] rounded-xl px-4 py-3 text-[14px] font-bold text-[#1E1E24]" />
                </div>
              </div>
              <div>
                <label htmlFor="adv-er" className="block text-[11px] font-bold text-[#52525B] uppercase tracking-wider mb-3">ER Mínimo (%)</label>
                <input id="adv-er" type="range" min="0" max="15" step="0.5" value={advER} onChange={e => setAdvER(Number(e.target.value))} className="w-full accent-[#ED1E79]" />
                <div className="text-right text-[14px] font-bold text-[#047857] tabular-nums">{advER}%+</div>
              </div>
              <div>
                <label htmlFor="adv-rating" className="block text-[11px] font-bold text-[#52525B] uppercase tracking-wider mb-3">Rating Mínimo</label>
                <input id="adv-rating" type="range" min="0" max="5" step="0.1" value={advRating} onChange={e => setAdvRating(Number(e.target.value))} className="w-full accent-[#5C2483]" />
                <div className="text-right text-[14px] font-bold text-[#B45309] inline-flex items-center justify-end w-full gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>{advRating}+</span>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-[#E5E7EB] flex gap-4">
              <button type="button" onClick={clearAdvancedFilters} className="w-1/3 min-h-[44px] py-3 rounded-full font-bold text-[#1E1E24] hover:bg-[#F7F7F9] transition-colors border border-[#E5E7EB] cursor-pointer">Limpiar</button>
              <button type="button" onClick={applyAdvancedFilters} className="w-2/3 min-h-[44px] py-3 rounded-full font-bold text-white bg-[#1E1E24] hover:bg-black transition-colors cursor-pointer">Aplicar Filtros</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Comparador Modal */}
      {compareModalOpen && (
        <div role="dialog" aria-modal="true" aria-label="Comparativa de Creadores" className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1E1E24]/60 backdrop-blur-sm" onClick={() => setCompareModalOpen(false)} />
          <div className="relative bg-white rounded-[24px] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-[#1E1E24]">Comparativa de Creadores</h2>
              <button
                type="button"
                aria-label="Cerrar comparativa"
                onClick={() => setCompareModalOpen(false)}
                className="w-11 h-11 md:w-9 md:h-9 rounded-full hover:bg-[#F7F7F9] flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 border-b-2 border-[#E5E7EB]">Métrica</th>
                    {comparedCreators.map(c => <th key={c.profile.id} className="p-3 border-b-2 border-[#E5E7EB] font-bold text-[#1E1E24] text-[15px]">{c.profile.headline}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 border-b border-[#E5E7EB] font-bold text-[#52525B] text-[12px] uppercase">Match Score</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-[#E5E7EB] font-bold text-[#5C2483] tabular-nums">{c.matchScore}%</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-[#E5E7EB] font-bold text-[#52525B] text-[12px] uppercase">Engagement Rate</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-[#E5E7EB] font-bold text-[#047857] tabular-nums">{c.profile.social_accounts?.[0]?.engagement_rate ?? 4.8}%</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-[#E5E7EB] font-bold text-[#52525B] text-[12px] uppercase">Seguidores</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-[#E5E7EB] font-bold tabular-nums">{(c.profile.social_accounts?.[0]?.followers ?? 10000).toLocaleString()}</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-[#E5E7EB] font-bold text-[#52525B] text-[12px] uppercase">Precio Estimado</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-[#E5E7EB] font-bold text-[#1E1E24] tabular-nums">S/ {igvEnabled ? Math.round((c.profile.price_per_publication || 150) * 1.18) : (c.profile.price_per_publication || 150)}</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-[#52525B] text-[12px] uppercase">Rating</td>
                    {comparedCreators.map(c => (
                      <td key={c.profile.id} className="p-3 font-bold text-[#B45309] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          {c.profile.rating}
                        </span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. Help Modal */}
      {helpModalOpen && (
        <div role="dialog" aria-modal="true" aria-label="Soporte Lánzate" className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1E1E24]/60 backdrop-blur-sm" onClick={() => setHelpModalOpen(false)} />
          <div className="relative bg-white rounded-[24px] p-8 text-center max-w-sm w-full animate-in zoom-in-95 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FDF2F7] text-[#ED1E79] flex items-center justify-center mb-4">
              <MessageCircle className="w-7 h-7" />
            </div>
            <h3 className="text-[18px] font-bold text-[#1E1E24] mb-2">Próximamente</h3>
            <p className="text-[#52525B] text-[13px] mb-6">El chat de soporte en vivo estará disponible muy pronto.</p>
            <button type="button" onClick={() => setHelpModalOpen(false)} className="w-full min-h-[44px] py-3 bg-[#1E1E24] text-white font-bold rounded-full hover:bg-black cursor-pointer">Entendido</button>
          </div>
        </div>
      )}
      <div className="md:hidden">
        <DynamicDock
          role={role}
          items={[
            {
              id: 'home',
              label: 'Inicio',
              icon: 'home',
              onClick: () => navigate('/'),
            },
            {
              id: 'explore',
              label: 'Creadores',
              icon: 'explore',
              active: true,
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
            },
            {
              id: 'tracking',
              label: role === 'entrepreneur' ? 'Seguimiento' : 'Postulaciones',
              icon: 'tracking',
              onClick: () => openWorkspaceTab('seguimiento', 'Seguimiento'),
            },
          ]}
          primaryLabel={role === 'entrepreneur' ? '+ Campaña' : 'Postular'}
          onPrimaryClick={() => (role === 'entrepreneur' ? navigate('/create-campaign') : setIsFormOpen(true))}
        />
      </div>
    </div>
  );
}
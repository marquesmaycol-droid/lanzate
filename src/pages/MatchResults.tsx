import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import { MatchResult, Campaign } from '@shared/types';
import { RUBROS } from '../constants/rubros';
import { REGIONS } from '../constants/regions';
import CreatorCard from '../components/match/CreatorCard';
import AppHeader from '@widgets/navigation/AppHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import { Search, SlidersHorizontal, ArrowLeftRight } from 'lucide-react';

export default function MatchResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const setIsAdminOpen = useAppStore(s =>s.setIsAdminOpen);
  const setCampaignData = useAppStore(s =>s.setCampaignData);
  const addTab = useAppStore(s =>s.addTab);
  const setActiveTabId = useAppStore(s =>s.setActiveTabId);
  
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Header state
  const [searchRegion, setSearchRegion] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [cardExpanded, setCardExpanded] = useState(true);
  const [isManagementDropdownOpen, setIsManagementDropdownOpen] = useState(false);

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

      const matchRes = await fetch(matchUrl);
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

  const openWorkspaceTab = (tabId: string, title: string) => {
    if (campaign) {
      setCampaignData(campaign);
    }
    addTab({ id: tabId, title });
    setActiveTabId(tabId);
    navigate('/workspace');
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
      const p = m.profile;
      const mainPlatform = p.social_accounts[0];
      const price = p.price_per_publication || 150;
      const finalPrice = igvEnabled ? Math.round(price * 1.18) : price;

      // Quick Filters
      if (filterBudget && finalPrice >campaign.estimated_budget) return false;
      if (filterLocal) {
        const isLocal = p.location.city === campaign.region || p.location.region === campaign.region;
        if (!isLocal) return false;
      }
      if (filterFavorites && !favorites.has(p.id)) return false;

      // Advanced Filters (Client-side logic)
      if (advActiveCount >0) {
        if (advPlats.length >0 && mainPlatform && !advPlats.includes(mainPlatform.platform)) return false;
        if (finalPrice < advBudget[0] || finalPrice >advBudget[1]) return false;
        if (mainPlatform && (mainPlatform.engagement_rate || 0) < advER) return false;
        if (p.rating < advRating) return false;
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

  const role = useAppStore(s => s.role);
  const setIsFormOpen = useAppStore(s => s.setIsFormOpen);

  return (
    <div className="min-h-screen bg-[#FAFBFD] font-wizard flex flex-col relative pb-32">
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
              <label className="text-[9px] font-bold text-[#71717A] uppercase tracking-widest">Dónde</label>
              <select
                className="bg-transparent text-xs font-bold text-[#1E1E24] outline-none cursor-pointer w-full"
                value={searchRegion}
                onChange={e => setSearchRegion(e.target.value)}
              >
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex flex-col flex-1 pr-2 sm:pr-4">
              <label className="text-[9px] font-bold text-[#71717A] uppercase tracking-widest">Rubro</label>
              <select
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
              className="w-9 h-9 rounded-full lanzate-gradient text-white flex items-center justify-center hover:opacity-95 transition-opacity shrink-0 cursor-pointer"
            >
              <Search size={15} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              disabled={compared.size < 2}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:border-[#5C2483]/40 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeftRight size={13} />
              <span>Comparar ({compared.size})</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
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
        <div className="bg-white rounded-[20px] shadow-sm border border-gray-100 p-5 sm:p-6 mb-8 w-full transition-all">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-2">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 rounded-[14px] bg-[#F4F0FE] flex items-center justify-center text-2xl shrink-0"></div>
              <div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                  <h2 className="text-[16px] sm:text-[18px] font-bold text-[#1E1B4B]">Estrategia de Campaña Inteligente</h2>
                  <span className="bg-pink-50 text-[#EC4899] text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {campaign.category} • {campaign.region}
                  </span>
                </div>
                <p className="text-[12px] sm:text-[13px] text-gray-500 font-medium">Revisa y edita tu público ideal, canales y formatos clave.</p>
              </div>
            </div>
            <button onClick={() =>setCardExpanded(!cardExpanded)} className="w-full sm:w-auto px-4 py-2 bg-gray-50 hover:bg-gray-100 text-[#1E1B4B] text-[13px] font-bold rounded-full transition-colors flex items-center justify-center gap-1.5 border border-gray-200">
              Detalle Estratégico <span className={`transition-transform ${cardExpanded ? 'rotate-180' : ''}`}>▾</span>
            </button>
          </div>
          
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${cardExpanded ? 'max-h-[500px] opacity-100 mt-5' : 'max-h-0 opacity-0'}`}>
            <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <div className="px-3 py-2 bg-pink-50 rounded-xl border border-pink-100 flex-1 min-w-[130px]">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">OBJETIVO</div>
                <div className="text-[13px] text-[#1E1B4B] font-bold capitalize">{campaign.objective}</div>
              </div>
              <div className="px-3 py-2 bg-[#F4F0FE] rounded-xl border border-purple-100 flex-1 min-w-[130px]">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">CANALES</div>
                <div className="text-[13px] text-[#1E1B4B] font-bold truncate">{campaign.target_platforms.join(', ')}</div>
              </div>
              <div className="px-3 py-2 bg-emerald-50 rounded-xl border border-emerald-100 flex-1 min-w-[130px]">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">FONDO</div>
                <div className="text-[13px] text-[#1E1B4B] font-bold">S/ {campaign.estimated_budget.toLocaleString('es-PE')}</div>
              </div>
              <div className="px-3 py-2 bg-amber-50 rounded-xl border border-amber-100 flex-1 min-w-[130px] w-full sm:w-auto">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">PÚBLICO</div>
                <div className="text-[13px] text-[#1E1B4B] font-bold truncate">Público general</div>
              </div>
              <button onClick={() =>navigate('/create-campaign')} className="px-4 py-2 text-[13px] font-bold text-[#7C3AED] hover:text-[#6D28D9] transition-colors flex items-center gap-1 ml-auto">
                Editar pautas <span></span>
              </button>
            </div>
          </div>
        </div>

        {/* 4. Chips Rápidos */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button onClick={() =>setFilterFavorites(!filterFavorites)} className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border ${filterFavorites ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
               Mis Seleccionados ({favorites.size})
            </button>
            
            <button onClick={() =>setSortBy('match')} className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all ${sortBy === 'match' ? 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white shadow-sm border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Mejor match
            </button>

            <button onClick={() =>setFilterBudget(!filterBudget)} className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border ${filterBudget ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Dentro de mi presupuesto
            </button>

            <button onClick={() =>setSortBy('campaigns')} className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all ${sortBy === 'campaigns' ? 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white shadow-sm border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Más campañas
            </button>

            <button onClick={() =>setFilterLocal(!filterLocal)} className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border ${filterLocal ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Locales {campaign.region}
            </button>

            <button onClick={() =>setDrawerOpen(true)} className="shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold bg-white border border-gray-200 text-[#1E1B4B] hover:bg-gray-50 transition-all flex items-center gap-1.5">
              <span>☰</span>Más filtros {advActiveCount >0 && <span className="bg-[#1E1B4B] text-white px-1.5 rounded-full text-[10px] ml-1">{advActiveCount}</span>}
            </button>
          </div>

          <div className="shrink-0 flex items-center gap-2 bg-white border border-gray-200 rounded-full pl-3 pr-2 py-1.5 shadow-sm">
            <span className="text-[12px] font-bold text-gray-600 flex items-center gap-1.5">
              <span></span>Tarifas netas con IGV incluido
            </span>
            <button onClick={() =>setIgvEnabled(!igvEnabled)} className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex ${igvEnabled ? 'bg-[#EC4899] justify-end' : 'bg-gray-300 justify-start'}`}>
              <div className="w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform" />
            </button>
          </div>
        </div>

        {/* 5. Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pt-4 border-t border-gray-200">
          <div>
            <div className="text-[11px] uppercase text-[#1E1B4B] font-bold tracking-wider flex items-center gap-1 mb-1">
              <span></span> {visibleMatches.length} DE {matches.length} CREADORES CALIFICADOS
            </div>
            <h2 className="text-[22px] font-bold text-[#1E1B4B]">Creadores sugeridos en tu área</h2>
          </div>
          <button onClick={() =>setDrawerOpen(true)} className="px-5 py-2.5 bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white font-bold text-[13px] rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 shrink-0">
            <span></span>Refinar Filtros
          </button>
        </div>

        {/* Grid & Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="bg-gray-100 rounded-[20px] h-[400px] animate-pulse"></div>)}
          </div>
        ) : visibleMatches.length === 0 ? (
          <div className="bg-white rounded-[24px] p-12 text-center shadow-sm border border-gray-100 max-w-2xl mx-auto flex flex-col items-center mt-10">
            <div className="text-[64px] mb-4"></div>
            <h3 className="text-[24px] font-black text-[#1E1B4B] mb-2">No encontramos creadores con esos filtros</h3>
            <p className="text-gray-500 font-medium mb-8 max-w-md">Intenta ampliar tu presupuesto, quitar el filtro local, o desmarcar la vista exclusiva para ver más opciones.</p>
            <button onClick={() => { setFilterBudget(false); setFilterLocal(false); setFilterFavorites(false); clearAdvancedFilters(); }} className="px-6 py-3 bg-[#1E1B4B] text-white font-bold rounded-xl hover:bg-black transition-colors">
              Limpiar todos los filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleMatches.map(match => (
              <CreatorCard 
                key={match.profile.id} match={match} igvEnabled={igvEnabled}
                isFavorite={favorites.has(match.profile.id)} onToggleFavorite={() =>toggleFavorite(match.profile.id)}
                isCompared={compared.has(match.profile.id)} onToggleCompare={() =>toggleCompare(match.profile.id)}
                canCompareMore={compared.size < 3}
                onViewProfile={() =>handleViewProfile(match.profile.id, match.profile.headline)}
              />
            ))}
          </div>
        )}
      </main>

      {/* 9. Floating Bottom Bar */}
      <div className="fixed bottom-6 inset-x-0 pointer-events-none flex justify-center z-40">
        <div className="pointer-events-auto bg-[#1E1B4B] rounded-full p-2 pl-6 pr-3 shadow-2xl flex items-center gap-4 border border-[#3730A3]">
          <button onClick={() =>setDrawerOpen(true)} className="text-white text-[13px] font-bold flex items-center gap-2 hover:text-[#EC4899] transition-colors">
             FILTRAR CREADORES <span className="text-gray-400">|</span>FILTROS: {advActiveCount}
          </button>
          <div className="bg-[#EC4899] text-white text-[11px] font-black w-8 h-8 rounded-full flex items-center justify-center">
            {visibleMatches.length}
          </div>
          {compared.size >= 2 && (
            <button onClick={() =>setCompareModalOpen(true)} className="ml-2 px-4 py-1.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-[13px] font-bold rounded-full transition-colors animate-in fade-in zoom-in duration-300">
              Comparar ({compared.size})
            </button>
          )}
        </div>
      </div>

      {/* 10. Help FAB */}
      <button onClick={() =>setHelpModalOpen(true)} className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white px-5 py-3 rounded-full font-bold text-[13px] shadow-xl hover:shadow-2xl transition-all flex items-center gap-2">
         ¿TIENES PREGUNTAS?
      </button>

      {/* 7. Drawer Filtros Avanzados */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[#1E1B4B]/40 backdrop-blur-sm"onClick={() =>setDrawerOpen(false)}></div>
          <div className="relative w-full max-w-[400px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#1E1B4B]">Filtros Avanzados</h2>
              <button onClick={() =>setDrawerOpen(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center font-bold text-gray-500">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">Plataformas</label>
                <div className="flex flex-wrap gap-2">
                  {['Instagram', 'TikTok', 'YouTube'].map(p => (
                    <button key={p} onClick={() =>setAdvPlats(prev =>prev.includes(p) ? prev.filter(x=>x!==p) : [...prev, p])}
                      className={`px-4 py-2 rounded-full text-[13px] font-bold border ${advPlats.includes(p) ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">Rango de Presupuesto (S/)</label>
                <div className="flex items-center gap-4">
                  <input type="number"value={advBudget[0]} onChange={e =>setAdvBudget([Number(e.target.value), advBudget[1]])} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-[14px] font-bold text-[#1E1B4B]" />
                  <span>-</span>
                  <input type="number"value={advBudget[1]} onChange={e =>setAdvBudget([advBudget[0], Number(e.target.value)])} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-[14px] font-bold text-[#1E1B4B]" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">ER Mínimo (%)</label>
                <input type="range"min="0"max="15"step="0.5"value={advER} onChange={e =>setAdvER(Number(e.target.value))} className="w-full" />
                <div className="text-right text-[14px] font-bold text-[#10B981]">{advER}%+</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">Rating Mínimo</label>
                <input type="range"min="0"max="5"step="0.1"value={advRating} onChange={e =>setAdvRating(Number(e.target.value))} className="w-full" />
                <div className="text-right text-[14px] font-bold text-[#F59E0B]">★ {advRating}+</div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-4">
              <button onClick={clearAdvancedFilters} className="w-1/3 py-3 rounded-xl font-bold text-[#1E1B4B] hover:bg-gray-50 transition-colors border border-gray-200">Limpiar</button>
              <button onClick={applyAdvancedFilters} className="w-2/3 py-3 rounded-xl font-bold text-white bg-[#1E1B4B] hover:bg-black transition-colors">Aplicar Filtros</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Comparador Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1E1B4B]/60 backdrop-blur-sm"onClick={() =>setCompareModalOpen(false)}></div>
          <div className="relative bg-white rounded-[24px] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-[#1E1B4B]">Comparativa de Creadores</h2>
              <button onClick={() =>setCompareModalOpen(false)} className="text-gray-500 hover:text-black">✕</button>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 border-b-2 border-gray-100">Métrica</th>
                    {comparedCreators.map(c => <th key={c.profile.id} className="p-3 border-b-2 border-gray-100 font-bold text-[#1E1B4B] text-[15px]">{c.profile.headline}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 border-b border-gray-100 font-bold text-gray-500 text-[12px] uppercase">Match Score</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-gray-100 font-bold text-[#7C3AED]">{c.matchScore}%</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-gray-100 font-bold text-gray-500 text-[12px] uppercase">Engagement Rate</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-gray-100 font-bold text-[#10B981]">{c.profile.social_accounts[0]?.engagement_rate}%</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-gray-100 font-bold text-gray-500 text-[12px] uppercase">Seguidores</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-gray-100 font-bold">{c.profile.social_accounts[0]?.followers.toLocaleString()}</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 border-b border-gray-100 font-bold text-gray-500 text-[12px] uppercase">Precio Estimado</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 border-b border-gray-100 font-bold text-[#1E1B4B]">S/ {igvEnabled ? Math.round((c.profile.price_per_publication||150)*1.18) : (c.profile.price_per_publication||150)}</td>)}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-gray-500 text-[12px] uppercase">Rating</td>
                    {comparedCreators.map(c => <td key={c.profile.id} className="p-3 font-bold text-[#F59E0B]">★ {c.profile.rating}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. Help Stub Modal */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1E1B4B]/60 backdrop-blur-sm"onClick={() =>setHelpModalOpen(false)}></div>
          <div className="relative bg-white rounded-[24px] p-8 text-center max-w-sm w-full animate-in zoom-in-95 shadow-2xl">
            <div className="text-[48px] mb-4"></div>
            <h3 className="text-[18px] font-bold text-[#1E1B4B] mb-2">Próximamente</h3>
            <p className="text-gray-500 text-[13px] mb-6">El chat de soporte en vivo estará disponible muy pronto (TODO).</p>
            <button onClick={() =>setHelpModalOpen(false)} className="w-full py-3 bg-[#1E1B4B] text-white font-bold rounded-xl hover:bg-black">Entendido</button>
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
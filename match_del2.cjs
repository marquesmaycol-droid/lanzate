const fs = require('fs');
const path = require('path');

const matchResultsPath = path.join(__dirname, 'src', 'pages', 'MatchResults.tsx');

const content = `
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MatchResult, Campaign } from '@shared/types';
import { RUBROS } from '../constants/rubros';
import { REGIONS } from '../constants/regions';

export default function MatchResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Header state
  const [searchRegion, setSearchRegion] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [cardExpanded, setCardExpanded] = useState(true);

  // Deliverable 2: Filters & Sorting state
  const [sortBy, setSortBy] = useState<'match' | 'campaigns'>('match');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [filterBudget, setFilterBudget] = useState(false);
  const [filterLocal, setFilterLocal] = useState(false);
  const [igvEnabled, setIgvEnabled] = useState(true);

  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async (overrideRegion?: string, overrideCategory?: string) => {
    setLoading(true);
    try {
      const campRes = await fetch(\`/api/campaigns/\${id}\`);
      const campJson = await campRes.json();
      if (campJson.success) {
        setCampaign(campJson.data);
        if (!searchRegion) setSearchRegion(campJson.data.region);
        if (!searchCategory) setSearchCategory(campJson.data.category);
      }

      let matchUrl = \`/api/campaigns/\${id}/matches\`;
      const queryParams = new URLSearchParams();
      if (overrideRegion) queryParams.append('region', overrideRegion);
      if (overrideCategory) queryParams.append('category', overrideCategory);
      if (queryParams.toString()) matchUrl += \`?\${queryParams.toString()}\`;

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

  const handleSearch = () => {
    fetchData(searchRegion, searchCategory);
  };

  // Logic: Filters & Sorting
  const visibleMatches = useMemo(() => {
    if (!campaign) return [];
    
    return matches.filter(m => {
      const price = m.profile.price_per_publication || 0;
      const finalPrice = igvEnabled ? Math.round(price * 1.18) : price;

      if (filterBudget && finalPrice > campaign.estimated_budget) return false;
      
      if (filterLocal) {
        const isLocal = m.profile.location.city === campaign.region || m.profile.location.region === campaign.region;
        if (!isLocal) return false;
      }
      
      if (filterFavorites && !favorites.has(m.profile.id)) return false;
      
      return true;
    }).sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      if (sortBy === 'campaigns') return (b.profile.campaigns_completed || 0) - (a.profile.campaigns_completed || 0);
      return 0;
    });
  }, [matches, campaign, igvEnabled, filterBudget, filterLocal, filterFavorites, sortBy, favorites]);

  if (loading && !campaign) {
    return <div className="min-h-screen bg-[#FAFAFB] flex items-center justify-center font-wizard text-wizard-navy font-bold">Cargando Workspace...</div>;
  }

  if (!campaign) {
    return <div className="min-h-screen bg-[#FAFAFB] flex items-center justify-center">Campaña no encontrada</div>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB] font-wizard flex flex-col">
      {/* 1. Navbar */}
      <header className="bg-white border-t-[3px] px-6 py-3 flex items-center justify-between shadow-sm sticky top-0 z-50" style={{ borderTopColor: '#EC4899', borderImage: 'linear-gradient(to right, #EC4899, #8B5CF6) 1' }}>
        <div className="flex flex-col cursor-pointer" onClick={() => navigate('/')}>
          <span className="text-[#EC4899] font-black text-xl leading-none">lanzate</span>
          <span className="text-[9px] font-bold text-gray-500 tracking-widest mt-1 uppercase">Workspace</span>
        </div>
        <div className="hidden md:flex">
          <span className="px-4 py-1.5 border-2 border-gray-200 rounded-full text-[13px] font-bold text-gray-700 flex items-center gap-1.5 shadow-sm">
            🔍 Recomendaciones
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="hidden sm:flex px-4 py-1.5 border-2 border-[#1E1B4B] text-[#1E1B4B] rounded-full text-[13px] font-bold items-center gap-1.5 hover:bg-gray-50 transition-colors">
            📁 Mi Campaña ▾
          </button>
          <button className="hidden sm:flex px-4 py-1.5 border-2 border-gray-200 text-gray-700 rounded-full text-[13px] font-bold items-center gap-1.5 hover:bg-gray-50 transition-colors">
            👤 Sesión
          </button>
          <button className="px-3 py-1.5 text-gray-600 hover:text-[#1E1B4B] rounded-full text-[13px] font-bold flex items-center gap-1.5 transition-colors">
            ⚙️ Ajustar Filtros
          </button>
          <button onClick={() => navigate('/')} className="px-3 py-1.5 text-gray-600 hover:text-red-500 rounded-full text-[13px] font-bold flex items-center gap-1.5 transition-colors">
            🚪 Salir
          </button>
        </div>
      </header>

      {/* 2. Sub-header de búsqueda */}
      <div className="bg-white border-b border-gray-200 px-6 py-2.5 flex items-center justify-between sticky top-[57px] z-40 shadow-sm flex-wrap gap-4">
        <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
          <div className="bg-[#F4F0FE] text-[#7C3AED] px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider flex items-center gap-1.5 shrink-0">
            🌟 RECOMENDADOS
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 bg-gray-50 rounded-full border border-gray-200 p-1 pl-4 flex-1 max-w-2xl min-w-[280px]">
            <div className="flex flex-col flex-1 border-r border-gray-200 pr-2 sm:pr-4">
              <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1 mb-0.5">📍 DONDE</label>
              <select 
                className="bg-transparent text-[12px] sm:text-[13px] font-bold text-[#1E1B4B] outline-none cursor-pointer w-full"
                value={searchRegion}
                onChange={e => setSearchRegion(e.target.value)}
              >
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex flex-col flex-1 pr-2 sm:pr-4">
              <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1 mb-0.5">🏷️ RUBRO</label>
              <select 
                className="bg-transparent text-[12px] sm:text-[13px] font-bold text-[#1E1B4B] outline-none cursor-pointer w-full"
                value={searchCategory}
                onChange={e => setSearchCategory(e.target.value)}
              >
                {RUBROS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button 
              onClick={handleSearch}
              className="w-10 h-10 rounded-full bg-[#7C3AED] text-white flex items-center justify-center hover:bg-[#6D28D9] transition-colors shrink-0 shadow-md group"
            >
              <span className="group-hover:scale-110 transition-transform">🔍</span>
            </button>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center gap-4 text-gray-400">
          <button className="flex items-center gap-1.5 font-bold text-[#1E1B4B] hover:text-[#7C3AED] transition-colors">
            📋 <span className="text-[13px]">({favorites.size})</span>
          </button>
          <button className="hover:text-[#1E1B4B] transition-colors">⚙️</button>
          <button className="hover:text-[#1E1B4B] transition-colors">≡</button>
        </div>
      </div>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        
        {/* 3. Card Estrategia de Campaña Inteligente */}
        <div className="bg-white rounded-[20px] shadow-sm border border-gray-100 p-5 sm:p-6 mb-8 w-full transition-all">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-2">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 rounded-[14px] bg-[#F4F0FE] flex items-center justify-center text-2xl shrink-0">
                🪄
              </div>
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
            <button 
              onClick={() => setCardExpanded(!cardExpanded)} 
              className="w-full sm:w-auto px-4 py-2 bg-gray-50 hover:bg-gray-100 text-[#1E1B4B] text-[13px] font-bold rounded-full transition-colors flex items-center justify-center gap-1.5 border border-gray-200"
            >
              Detalle Estratégico <span className={\`transition-transform \${cardExpanded ? 'rotate-180' : ''}\`}>▾</span>
            </button>
          </div>
          
          <div className={\`overflow-hidden transition-all duration-300 ease-in-out \${cardExpanded ? 'max-h-[500px] opacity-100 mt-5' : 'max-h-0 opacity-0'}\`}>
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
              
              <button 
                onClick={() => navigate('/create-campaign')} 
                className="px-4 py-2 text-[13px] font-bold text-[#7C3AED] hover:text-[#6D28D9] transition-colors flex items-center gap-1 ml-auto"
              >
                Editar pautas <span>✏️</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4. Chips de filtros rápidos & 6. Toggle IGV */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button 
              onClick={() => setFilterFavorites(!filterFavorites)}
              className={\`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border \${filterFavorites ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}\`}
            >
              📊 Mis Seleccionados ({favorites.size})
            </button>
            
            <button 
              onClick={() => setSortBy('match')}
              className={\`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all \${sortBy === 'match' ? 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white shadow-sm border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}\`}
            >
              Mejor match
            </button>

            <button 
              onClick={() => setFilterBudget(!filterBudget)}
              className={\`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border \${filterBudget ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}\`}
            >
              Dentro de mi presupuesto
            </button>

            <button 
              onClick={() => setSortBy('campaigns')}
              className={\`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all \${sortBy === 'campaigns' ? 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white shadow-sm border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}\`}
            >
              Más campañas
            </button>

            <button 
              onClick={() => setFilterLocal(!filterLocal)}
              className={\`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold transition-all border \${filterLocal ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}\`}
            >
              Locales {campaign.region}
            </button>

            <button className="shrink-0 px-4 py-1.5 rounded-full text-[13px] font-bold bg-white border border-gray-200 text-[#1E1B4B] hover:bg-gray-50 transition-all flex items-center gap-1.5">
              <span>☰</span> Más filtros
            </button>
          </div>

          {/* Toggle IGV */}
          <div className="shrink-0 flex items-center gap-2 bg-white border border-gray-200 rounded-full pl-3 pr-2 py-1.5 shadow-sm">
            <span className="text-[12px] font-bold text-gray-600 flex items-center gap-1.5">
              <span>💰</span> Tarifas netas con IGV incluido
            </span>
            <button 
              onClick={() => setIgvEnabled(!igvEnabled)}
              className={\`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex \${igvEnabled ? 'bg-[#EC4899] justify-end' : 'bg-gray-300 justify-start'}\`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform" />
            </button>
          </div>
        </div>

        {/* 5. Header de resultados */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pt-4 border-t border-gray-200">
          <div>
            <div className="text-[11px] uppercase text-[#1E1B4B] font-bold tracking-wider flex items-center gap-1 mb-1">
              <span>👥</span> {visibleMatches.length} DE {matches.length} CREADORES CALIFICADOS
            </div>
            <h2 className="text-[22px] font-bold text-[#1E1B4B]">Creadores sugeridos en tu área</h2>
          </div>
          <button className="px-5 py-2.5 bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white font-bold text-[13px] rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 shrink-0">
            <span>🎛️</span> Refinar Filtros
          </button>
        </div>

        {/* CONTENEDOR TEMPORAL PARA RESULTADOS */}
        {loading ? (
          <div className="text-center py-20 text-gray-400 font-bold animate-pulse">Refrescando resultados...</div>
        ) : (
          <div className="text-center py-20 text-gray-400 font-bold">
            Mostrando {visibleMatches.length} resultados (Tarjetas en el próximo entregable)
          </div>
        )}
      </main>
    </div>
  );
}
`;

fs.writeFileSync(matchResultsPath, content.trim());
console.log("MatchResults updated with Deliverable 2.");

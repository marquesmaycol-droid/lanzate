import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import RecommendedInfluencers from '@widgets/influencer/RecommendedInfluencers';

import CampaignTracking from '@widgets/campaign/CampaignTracking';
import SecuritySystem from '@features/admin/SecuritySystem';
import StandaloneInfluencerProfile from '@pages/influencerProfile/StandaloneInfluencerProfile';
import CampaignForm from '@features/campaigns/CampaignForm';
import InfluencerRegisterForm from '@features/influencers/InfluencerRegisterForm';
import AdminConsole from '@features/admin/AdminConsole';

export default function Workspace() {
  const navigate = useNavigate();
  const { 
    role, setRole,
    campaignData, setCampaignData,
    tabs, setTabs, addTab, removeTab,
    activeTabId, setActiveTabId,
    isFormOpen, setIsFormOpen,
    isAdminOpen, setIsAdminOpen
  } = useAppStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isManagementDropdownOpen, setIsManagementDropdownOpen] = useState(false);
  const scrollPositions = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!campaignData) {
      navigate('/');
    }
  }, [campaignData, navigate]);

  const changeTab = (nextTabId: string) => {
    if (activeTabId) scrollPositions.current[activeTabId] = window.scrollY;
    setActiveTabId(nextTabId);
  };

  useEffect(() => {
    const saved = scrollPositions.current[activeTabId] || 0;
    const timer = setTimeout(() =>window.scrollTo(0, saved), 10);
    return () =>clearTimeout(timer);
  }, [activeTabId]);

  const openManagementTab = (tabId: string, title: string) => {
    addTab({ id: tabId, title });
    changeTab(tabId);
    setIsManagementDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  if (!campaignData) return null;

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col font-sans text-airbnb-dark">
      {/* DESKTOP Header */}
      <div className="hidden lg:flex sticky top-0 z-[100] h-11 md:h-12 bg-[#FFFDF9]/95 text-airbnb-dark px-6 py-2 items-center justify-between border-b border-[#EDEAE0] gap-4 shrink-0 shadow-xs select-none backdrop-blur-md">
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 cursor-pointer"onClick={() =>changeTab('search')}>
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg viewBox="0 0 128 128"className="w-7.5 h-7.5 transform hover:rotate-12 transition-transform duration-300">
                <defs>
                  <linearGradient id="logoWorkspaceCyan"x1="0%"y1="0%"x2="100%"y2="100%">
                    <stop offset="0%"stopColor="#F43F5E" />
                    <stop offset="100%"stopColor="#E11D48" />
                  </linearGradient>
                  <linearGradient id="logoWorkspacePurple"x1="0%"y1="0%"x2="100%"y2="100%">
                    <stop offset="0%"stopColor="#7C3AED" />
                    <stop offset="100%"stopColor="#5B21B6" />
                  </linearGradient>
                </defs>
                <path d="M58,16 C70,16 70,34 58,42 C48,48 48,64 64,64 L64,68 C40,68 36,48 36,38 C36,28 46,16 58,16 Z"fill="url(#logoWorkspaceCyan)" />
                <path d="M70,112 C58,112 58,94 70,86 C80,80 80,64 64,64 L64,60 C88,60 92,80 92,92 C92,102 82,112 70,112 Z"fill="url(#logoWorkspacePurple)" />
                <circle cx="64"cy="64"r="8"fill="#F8F9FE" />
              </svg>
            </div>
            <div className="flex flex-col text-left">
              <span className="text-base font-black tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-r from-[#F43F5E] via-[#7C3AED] to-[#5B21B6]">lanzate</span>
              <span className="text-[7.5px] font-black uppercase tracking-widest text-[#5B21B6] leading-none mt-0.5">Workspace</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 px-0.5 flex-1 max-w-xl justify-start">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                onClick={() =>changeTab(tab.id)}
                className={`group relative flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-lg transition-all duration-200 cursor-pointer shrink-0 max-w-[150px] truncate border ${
                  isActive ? 'bg-purple-55 text-[#7C3AED] border-purple-150 shadow-3xs font-black' : 'bg-[#FDFCF7] text-slate-500 border-gray-150 hover:text-airbnb-dark hover:border-gray-250 hover:bg-white'
                }`}
              >
                <span className="truncate flex items-center gap-1 font-extrabold">
                  {tab.id === 'search' ? <span className="text-[10px]"></span> : tab.id === 'seguimiento' ? <span className="text-[10px]"></span> : tab.id === 'seguridad' ? <span className="text-[10px]"></span> : <span className="text-[#F43F5E] text-[10px]"></span>}
                  <span className="truncate">{tab.title}</span>
                </span>
                {tab.id !== 'search' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTab(tab.id);
                      if (activeTabId === tab.id) {
                        const closedIndex = tabs.findIndex(t =>t.id === tab.id);
                        const nextActiveTab = tabs[closedIndex - 1] || tabs[closedIndex + 1] || { id: 'search' };
                        changeTab(nextActiveTab.id);
                      }
                    }}
                    className="ml-1 w-3.5 h-3.5 rounded-full flex items-center justify-center opacity-40 group-hover:opacity-100 hover:bg-gray-100 hover:text-[#F43F5E] transition-all text-[8.5px]"
                  >✕</button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 relative">
          <div className="relative">
            <button type="button"onClick={() =>setIsManagementDropdownOpen(!isManagementDropdownOpen)} className="text-[10px] font-bold text-[#7C3AED] bg-purple-50 hover:bg-purple-100 border border-purple-150 px-2.5 py-1.25 rounded-lg cursor-pointer flex items-center gap-1 transition-all shadow-3xs hover:shadow-2xs">
              <span></span><span className="font-extrabold">Mi Campaña</span><span className="text-[7.5px] opacity-70">▼</span>
            </button>
            {isManagementDropdownOpen && (
              <>
                <div className="fixed inset-0 z-[110]"onClick={() =>setIsManagementDropdownOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-56 bg-[#FFFDF9] border border-[#EDEAE0] rounded-xl shadow-xl z-[120] py-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <button type="button"onClick={() =>openManagementTab('seguimiento', 'Seguimiento')} className="w-full text-left px-3 py-2 text-[10.5px] font-bold text-gray-700 hover:text-[#7C3AED] hover:bg-purple-50/50 flex items-center gap-2 transition">
                    <span className="text-sm"></span><div><span className="block leading-none font-bold">Seguimiento en Vivo</span></div>
                  </button>
                  <button type="button"onClick={() =>openManagementTab('seguridad', 'Seguridad')} className="w-full text-left px-3 py-2 text-[10.5px] font-bold text-gray-700 hover:text-blue-600 hover:bg-blue-50/50 flex items-center gap-2 transition">
                    <span className="text-sm"></span><div><span className="block leading-none font-bold">Garantía y Seguridad</span></div>
                  </button>
                </div>
              </>
            )}
          </div>
          <button type="button"onClick={() =>setIsAdminOpen(true)} className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-150 px-2.5 py-1.25 rounded-lg cursor-pointer flex items-center gap-1 transition-all shadow-3xs">
            <span></span><span>Sesión</span>
          </button>
          <button type="button"onClick={() =>setIsFormOpen(true)} className="text-[10px] font-bold text-airbnb-dark bg-white hover:bg-[#FAF8F2] border border-[#EDEAE0] px-2.5 py-1.25 rounded-lg cursor-pointer flex items-center gap-1 transition-all shadow-3xs hover:shadow-2xs">
            <span></span><span>Ajustar Filtros</span>
          </button>
          <button onClick={() =>navigate('/')} className="text-[10.5px] font-bold text-slate-500 hover:text-airbnb-dark hover:bg-gray-50 px-2.5 py-1.25 rounded-lg transition-all flex items-center gap-1 cursor-pointer">
            <span></span><span>Salir</span>
          </button>
        </div>
      </div>

      {/* MOBILE Header */}
      <div className="lg:hidden sticky top-0 z-[100] h-14 bg-[#FFFDF9]/95 text-airbnb-dark px-4 py-2 flex items-center justify-between border-b border-[#EDEAE0] shrink-0 shadow-3xs select-none backdrop-blur-md">
        <div className="flex items-center gap-2 cursor-pointer"onClick={() => { setTabs(tabs.filter(t => ['search', 'seguimiento', 'seguridad'].includes(t.id))); changeTab('search'); }}>
           <span className="text-base font-black tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-r from-[#F43F5E] via-[#7C3AED] to-[#5B21B6]">lanzate</span>
        </div>
        <button type="button"onClick={() =>setIsMobileMenuOpen(true)} className="flex items-center gap-2 p-1.5 px-3 bg-white hover:bg-gray-50 rounded-full border border-[#EDEAE0] shadow-3xs transition-all cursor-pointer">
          <span className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider">Opciones</span>
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[200]">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-3xs"onClick={() =>setIsMobileMenuOpen(false)} />
          <div className="absolute bottom-0 inset-x-0 bg-[#FFFDF9] rounded-t-3xl p-6 pb-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
             <button onClick={() => { setIsMobileMenuOpen(false); setIsFormOpen(true); }}>Ajustar Filtros</button>
             <button onClick={() =>navigate('/')}>Salir</button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-h-0 relative pb-24 lg:pb-0">
        <div className={activeTabId === 'search' ? 'block' : 'hidden'}>
          <RecommendedInfluencers data={campaignData} />
        </div>
        {tabs.map((tab) => {
          if (tab.id === 'search') return null;
          return (
            <div key={tab.id} className={activeTabId === tab.id ? 'block' : 'hidden'}>
              {tab.id === 'seguimiento' ? <CampaignTracking businessData={campaignData} /> : 
               tab.id === 'seguridad' ? <SecuritySystem businessData={campaignData} /> : 
               <StandaloneInfluencerProfile 
                 influencerId={tab.id} 
                 onClose={() => { removeTab(tab.id); changeTab('search'); }} 
               />}
            </div>
          );
        })}
      </div>

      {role === 'entrepreneur' ? (
        <CampaignForm isOpen={isFormOpen} onClose={() =>setIsFormOpen(false)} onComplete={setCampaignData} initialData={campaignData} />
      ) : (
        <InfluencerRegisterForm isOpen={isFormOpen} onClose={() =>setIsFormOpen(false)} />
      )}
      <AdminConsole isOpen={isAdminOpen} onClose={() =>setIsAdminOpen(false)} onRegisterCreator={() => { setIsAdminOpen(false); setRole('influencer'); setIsFormOpen(true); }} onRegisterPyme={() => { setIsAdminOpen(false); setRole('entrepreneur'); setIsFormOpen(true); }} setRole={setRole} />
    </div>
  );
}

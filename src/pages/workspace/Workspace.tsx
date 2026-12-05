import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import RecommendedInfluencers from '@widgets/influencer/RecommendedInfluencers';
import AppHeader from '@widgets/navigation/AppHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import { SlidersHorizontal, X } from 'lucide-react';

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
    tabs, addTab, removeTab,
    activeTabId, setActiveTabId,
    isFormOpen, setIsFormOpen,
    isAdminOpen, setIsAdminOpen
  } = useAppStore();

  const scrollPositions = useRef<Record<string, number>>({});
  const isEntrepreneur = role === 'entrepreneur';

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
    const timer = setTimeout(() => window.scrollTo(0, saved), 10);
    return () => clearTimeout(timer);
  }, [activeTabId]);

  const openManagementTab = (tabId: 'seguimiento' | 'seguridad') => {
    const title =
      tabId === 'seguimiento'
        ? isEntrepreneur
          ? 'Seguimiento'
          : 'Mis postulaciones'
        : isEntrepreneur
          ? 'Garantía'
          : 'Pagos';
    addTab({ id: tabId, title });
    changeTab(tabId);
  };

  if (!campaignData) return null;

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col font-sans text-[#1E1E24] pb-24">
      <AppHeader
        showBack
        activeNav={
          activeTabId === 'seguimiento'
            ? 'tracking'
            : activeTabId === 'seguridad'
              ? 'security'
              : 'explore'
        }
        onSelectNav={(nav) => {
          if (nav === 'explore') changeTab('search');
          else if (nav === 'tracking') openManagementTab('seguimiento');
          else openManagementTab('seguridad');
        }}
      />

      {/* Only show secondary bar for opened creator profile tabs or filter trigger */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-2">
        <div className="container-custom w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
            {tabs
              .filter((t) => !['search', 'seguimiento', 'seguridad'].includes(t.id))
              .map((tab) => {
                const isActive = tab.id === activeTabId;
                return (
                  <div
                    key={tab.id}
                    onClick={() => changeTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full cursor-pointer shrink-0 border ${
                      isActive
                        ? 'bg-[#FDF2F7] text-[#ED1E79] border-[#ED1E79]/30'
                        : 'bg-white text-[#52525B] border-[#E5E7EB]'
                    }`}
                  >
                    <span className="truncate max-w-[140px]">{tab.title}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTab(tab.id);
                        if (activeTabId === tab.id) changeTab('search');
                      }}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/5"
                    >
                      <X size={11} />
                    </button>
                  </div>
                );
              })}
            {tabs.filter((t) => !['search', 'seguimiento', 'seguridad'].includes(t.id)).length === 0 && (
              <span className="text-xs font-semibold text-[#52525B]">
                {activeTabId === 'search'
                  ? isEntrepreneur
                    ? 'Creadores disponibles para tu campaña'
                    : 'Oportunidades activas para ti'
                  : activeTabId === 'seguimiento'
                    ? isEntrepreneur
                      ? 'Seguimiento en vivo de tu campaña'
                      : 'Estado de tus postulaciones'
                    : 'Respaldo y pagos protegidos'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F7F7F9] text-xs font-bold text-[#1E1E24] shrink-0 cursor-pointer"
          >
            <SlidersHorizontal size={13} />
            <span>Filtros</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 relative">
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

      <div className="md:hidden">
        <DynamicDock
          role={role}
          items={[
            {
              id: 'search',
              label: isEntrepreneur ? 'Explorar' : 'Ofertas',
              icon: 'explore',
              active: activeTabId === 'search',
              onClick: () => changeTab('search'),
            },
            {
              id: 'seguimiento',
              label: isEntrepreneur ? 'Seguimiento' : 'Postular',
              icon: 'tracking',
              active: activeTabId === 'seguimiento',
              onClick: () => openManagementTab('seguimiento'),
            },
            {
              id: 'seguridad',
              label: isEntrepreneur ? 'Garantía' : 'Pagos',
              icon: 'security',
              active: activeTabId === 'seguridad',
              onClick: () => openManagementTab('seguridad'),
            },
          ]}
          primaryLabel={isEntrepreneur ? '+ Campaña' : 'Perfil'}
          onPrimaryClick={() => (isEntrepreneur ? navigate('/create-campaign') : setIsFormOpen(true))}
        />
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

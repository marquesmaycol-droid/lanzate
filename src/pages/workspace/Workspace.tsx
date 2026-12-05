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
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: isEntrepreneur ? 'Explorar Creadores' : 'Oportunidades' },
        ]}
        onOpenManagementTab={openManagementTab}
      />

      {/* Contextual Sub-Tabs Bar */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
        <div className="container-custom w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              return (
                <div
                  key={tab.id}
                  onClick={() => changeTab(tab.id)}
                  className={`group flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer shrink-0 border ${
                    isActive
                      ? isEntrepreneur
                        ? 'bg-[#FDF2F7] text-[#ED1E79] border-[#ED1E79]/30'
                        : 'bg-[#F5EFFA] text-[#5C2483] border-[#5C2483]/30'
                      : 'bg-white text-[#52525B] border-[#E5E7EB] hover:text-[#1E1E24]'
                  }`}
                >
                  <span className="truncate max-w-[140px]">{tab.title}</span>
                  {tab.id !== 'search' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTab(tab.id);
                        if (activeTabId === tab.id) {
                          const closedIndex = tabs.findIndex((t) => t.id === tab.id);
                          const nextActiveTab = tabs[closedIndex - 1] || tabs[closedIndex + 1] || { id: 'search' };
                          changeTab(nextActiveTab.id);
                        }
                      }}
                      className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/5"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F7F7F9] text-xs font-bold text-[#1E1E24] shrink-0 cursor-pointer"
          >
            <SlidersHorizontal size={13} />
            <span className="hidden sm:inline">Ajustar filtros</span>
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

      <DynamicDock
        role={role}
        items={[
          {
            id: 'search',
            label: isEntrepreneur ? 'Explorar' : 'Oportunidades',
            icon: 'explore',
            active: activeTabId === 'search',
            onClick: () => changeTab('search'),
          },
          {
            id: 'seguimiento',
            label: isEntrepreneur ? 'Seguimiento' : 'Postulaciones',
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
        primaryLabel={isEntrepreneur ? '+ Campaña' : 'Mi Perfil'}
        onPrimaryClick={() => (isEntrepreneur ? navigate('/create-campaign') : setIsFormOpen(true))}
      />

      {role === 'entrepreneur' ? (
        <CampaignForm isOpen={isFormOpen} onClose={() =>setIsFormOpen(false)} onComplete={setCampaignData} initialData={campaignData} />
      ) : (
        <InfluencerRegisterForm isOpen={isFormOpen} onClose={() =>setIsFormOpen(false)} />
      )}
      <AdminConsole isOpen={isAdminOpen} onClose={() =>setIsAdminOpen(false)} onRegisterCreator={() => { setIsAdminOpen(false); setRole('influencer'); setIsFormOpen(true); }} onRegisterPyme={() => { setIsAdminOpen(false); setRole('entrepreneur'); setIsFormOpen(true); }} setRole={setRole} />
    </div>
  );
}

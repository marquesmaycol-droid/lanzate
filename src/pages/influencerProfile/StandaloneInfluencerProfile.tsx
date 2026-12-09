import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import { ArrowLeft, X, Check, Star, Plus, MapPin } from 'lucide-react';
import DynamicDock from '@widgets/navigation/DynamicDock';
import { BRAND_CONFIG } from '@shared/config/brand';

export default function StandaloneInfluencerProfile({ influencerId: propInfluencerId, onClose }: { influencerId?: string, onClose?: () =>void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const influencerId = propInfluencerId || id || '';
  const role = useAppStore(s =>s.role);
  const campaignData = useAppStore(s =>s.campaignData);
  const businessAccount = useAppStore(s => s.businessAccount);
  const [profile, setProfile] = useState<any>(null);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'metrics' | 'feed' | 'campaigns' | 'chat'>('metrics');

  useEffect(() => {
    const fetchCreator = async () => {
      setLoading(true);
      try {
        let foundProfile = null;
        let foundScore = 0;

        // 1. Try to get it from campaign matches to have the matchScore
        if (campaignData?.id) {
          try {
            const res = await fetch(`/api/campaigns/${campaignData.id}/matches`);
            const json = await res.json();
            if (json.success && json.data) {
              const match = json.data.find((m: any) =>m.profile.id === influencerId);
              if (match) {
                foundProfile = match.profile;
                foundScore = match.matchScore;
              }
            }
          } catch (e) {}
        }

        // 2. Fallback to direct creator endpoint
        if (!foundProfile) {
          try {
            const res = await fetch(`/api/creators/${influencerId}`);
            const json = await res.json();
            if (json.success && json.data) {
              foundProfile = json.data;
            }
          } catch (e) {}
        }

        // 3. Set normalized profile or mock if we still have nothing
        if (foundProfile) {
          const normalizedProfile = {
            ...foundProfile,
            headline:
              foundProfile.headline ||
              foundProfile.name ||
              `@${foundProfile.handle || 'creador'}`,
            niches:
              Array.isArray(foundProfile.niches) && foundProfile.niches.length > 0
                ? foundProfile.niches
                : [foundProfile.specialty || 'Creador local'],
            location:
              typeof foundProfile.location === 'object' && foundProfile.location !== null
                ? foundProfile.location
                : {
                    city: foundProfile.location || 'Perú',
                    region: foundProfile.location || 'Perú',
                  },
            rating: foundProfile.rating || 4.9,
            campaigns_completed:
              foundProfile.campaigns_completed ?? foundProfile.campaigns ?? 0,
            price_per_publication:
              foundProfile.price_per_publication || foundProfile.priceMin || 150,
            social_accounts:
              Array.isArray(foundProfile.social_accounts) &&
              foundProfile.social_accounts.length > 0
                ? foundProfile.social_accounts
                : [
                    {
                      platform: foundProfile.platforms?.[0] || 'TikTok',
                      handle: foundProfile.handle || 'creador',
                      followers: Number(foundProfile.followersNum || 10000),
                      engagement_rate: Number(foundProfile.engagement || 4.8),
                    },
                  ],
          };
          setProfile(normalizedProfile);
          setMatchScore(foundScore || 95);
        } else {
          // Ultimate mock data if nothing worked
          setProfile({
            id: influencerId,
            headline: "Fiorella Ccori (Foodie Andina)",
            niches: ["Gastronomía", "Comida"],
            rating: 4.9,
            location: { city: "Cusco" },
            user_id: "fio.restaurantes.cusco",
            photos: ["https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=400&auto=format&fit=crop"],
            campaigns_completed: 24,
            price_per_publication: 180,
            social_accounts: [{
              platform: "Instagram",
              handle: "fio.restaurantes.cusco",
              followers: 18500,
              engagement_rate: 8.2
            }]
          });
          setMatchScore(98);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCreator();
  }, [influencerId, campaignData]);

  if (loading) {
    return <div className="p-20 text-center font-bold text-[#1E1B4B]">Cargando Ficha del Creador...</div>;
  }

  if (!profile) {
    return <div className="p-20 text-center font-bold text-red-500">No se encontró el perfil.</div>;
  }

  const mainPlatform = profile.social_accounts?.[0] || {};
  const formatNum = (num: number) => num >= 1000 ? (num / 1000).toFixed(1) + 'K' : num.toString();

  const handleSelectForCampaign = async () => {
    const targetCampaignId = campaignData?.id || businessAccount?.latestCampaignId;
    if (businessAccount && targetCampaignId) {
      try {
        await fetch('/api/collaborations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            campaignId: targetCampaignId,
            campaignTitle: campaignData?.title || businessAccount.brandName,
            brandName: businessAccount.brandName,
            creatorId: profile.id,
            creatorName: profile.headline,
            creatorHandle: mainPlatform.handle || profile.user_id,
            creatorSpecialty: profile.niches?.[0],
            creatorLocation: profile.location?.city,
            agreedPrice: Number(profile.price_per_publication || 150),
            initiatedBy: 'business',
          }),
        });
      } catch {
        // Proceed to portal even if network hiccup
      }
      navigate('/negocio?tab=pagos');
      return;
    }
    if (businessAccount) {
      navigate('/negocio?tab=pagos');
      return;
    }
    const msg = `Hola Lánzate, quiero elegir a @${mainPlatform.handle || profile.user_id} (${profile.headline}) para una campaña en ${profile.location?.city || 'Perú'}.`;
    window.open(`${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(msg)}`, '_blank', 'noreferrer');
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans pb-28">
      {/* HEADER */}
      <div className="bg-white px-5 sm:px-8 py-5 border-b border-[#E5E7EB] flex justify-between items-center gap-3 sticky top-0 z-10 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-[26px] font-black text-[#1E1E24] tracking-tight truncate">{profile.headline}</h1>
            <div className="w-5 h-5 bg-[#5C2483] rounded-full flex items-center justify-center text-white shrink-0">
              <Check size={12} strokeWidth={2.5} />
            </div>
          </div>
          <p className="text-[13px] font-bold text-[#52525B] mt-1 truncate">
            {profile.niches?.join(' / ')} en {profile.location?.city} · @{mainPlatform.handle || profile.user_id}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="px-4 py-2 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full hidden sm:block">
            Disponible en {profile.location?.city}
          </div>
          {onClose ? (
            <button onClick={onClose} aria-label="Cerrar perfil" className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 font-bold transition-colors cursor-pointer">
              <X size={18} />
            </button>
          ) : (
            <button
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
              aria-label="Volver"
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full border border-gray-200 text-[#1E1E24] hover:bg-gray-50 text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft size={15} />
              <span>Volver</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6 items-start">
        {/* LEFT PANEL */}
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-sm p-6 text-center relative">
            <div className="absolute top-6 left-6 px-3 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg text-[12px] font-black inline-flex items-center gap-1 shadow-2xs">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{profile.rating}</span>
            </div>
            <div className="absolute top-6 right-6 text-[#5C2483] text-[12px] font-black uppercase">
              {matchScore}% MATCH
            </div>
            
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden mt-6 mb-4 border-[4px] border-white shadow-xl">
              <img src={profile.photos?.[0] || 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=200&auto=format&fit=crop'} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            
            <h2 className="text-[18px] font-black text-[#1E1E24]">@{mainPlatform.handle || profile.user_id}</h2>
            <p className="text-[11px] font-bold text-[#5C2483] uppercase tracking-widest mt-1 mb-6">
              {profile.niches?.[0]} · CREADOR
            </p>

            <div className="bg-[#FAFAFC] rounded-2xl p-4 text-[13px] text-[#52525B] font-medium text-left mb-6 border border-[#E5E7EB] leading-relaxed">
              "Creador especializado en {profile.niches?.[0]?.toLowerCase() || 'contenido'} y recomendaciones locales en {profile.location?.city || 'Perú'}."
            </div>

            <div className="space-y-3 text-[12px] text-left">
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#71717A] font-bold">Ubicación principal:</span>
                <span className="font-bold text-[#1E1E24] inline-flex items-center gap-1">
                  <MapPin size={12} className="text-[#ED1E79]" />
                  {profile.location?.city}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#71717A] font-bold">Seguidores activos:</span>
                <span className="font-bold text-[#1E1E24] tabular-nums">{formatNum(mainPlatform.followers || 0)} seguidores</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#71717A] font-bold">Campañas completadas:</span>
                <span className="font-bold text-[#1E1E24] tabular-nums">{profile.campaigns_completed || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#71717A] font-bold">Plataformas:</span>
                <span className="font-bold text-[#5C2483]">
                  {(profile.social_accounts || []).map((a: any) => a.platform).join(' + ') || 'TikTok'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-[#FDF2F7]/50 rounded-[24px] border border-[#F7B8D4] shadow-sm p-6 relative overflow-hidden">
            <div className="inline-block px-3 py-1 lanzate-gradient text-white text-[10px] font-black rounded-full uppercase tracking-wider mb-4 shadow-xs">
              TARIFA DIRECTA ASEGURADA
            </div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-[32px] font-black text-[#1E1E24] tabular-nums">S/ {profile.price_per_publication || 150}</span>
              <span className="text-[12px] font-bold text-[#52525B]">/ tarifa base por video</span>
            </div>
            <p className="text-[11px] text-[#71717A] font-bold mb-6">Promedio agencias tradicionales: <span className="line-through">S/ {(profile.price_per_publication || 150) + 120}</span></p>

            <h4 className="text-[10px] font-bold text-[#71717A] uppercase tracking-widest mb-3">BENEFICIOS LÁNZATE INCLUIDOS</h4>
            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-2">
                <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight"><span className="font-bold text-[#1E1E24]">Pago protegido (Escrow):</span> <span className="text-[#52525B]">Solo se libera cuando apruebas el video final.</span></p>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight"><span className="font-bold text-[#1E1E24]">Derechos de uso:</span> <span className="text-[#52525B]">Puedes publicar el video en tus redes por 90 días.</span></p>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight"><span className="font-bold text-[#1E1E24]">Acompañamiento directo:</span> <span className="text-[#52525B]">Coordinación rápida con nuestro equipo por WhatsApp.</span></p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSelectForCampaign}
              className="w-full min-h-[48px] py-3.5 lanzate-gradient text-white text-[14px] font-black rounded-full hover:opacity-95 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Elegir para mi Campaña</span>
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex flex-col space-y-6">
          {/* TABS */}
          <div className="flex items-center gap-4 border-b border-[#E5E7EB] overflow-x-auto scrollbar-none shrink-0">
            {[
              { id: 'metrics', label: 'Resumen e Impacto' },
              { id: 'campaigns', label: 'Cómo colaboran' },
            ].map(t => (
              <button 
                key={t.id} 
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`pb-3 px-2 text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'border-[#5C2483] text-[#5C2483]'
                    : 'border-transparent text-[#71717A] hover:text-[#1E1E24]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'metrics' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#71717A] uppercase tracking-widest mb-1.5">
                    SEGUIDORES
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-[#1E1E24] tabular-nums">
                    {formatNum(mainPlatform.followers || 0)}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#71717A] uppercase tracking-widest mb-1.5">
                    INTERACCIÓN (ER)
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-emerald-600 tabular-nums">
                    {mainPlatform.engagement_rate || 4.8}%
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#71717A] uppercase tracking-widest mb-1.5">
                    AFINIDAD MATCH
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-[#5C2483] tabular-nums">
                    {matchScore || 95}%
                  </div>
                </div>
              </div>

              <div className="bg-[#F5EFFA] rounded-2xl border border-[#5C2483]/15 p-6">
                <h3 className="text-xs font-black text-[#5C2483] uppercase tracking-widest mb-3">
                  Por qué encaja con campañas en {profile.location?.city || 'Perú'}
                </h3>
                <div className="space-y-2.5 text-[13px] text-[#1E1E24] font-medium">
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>Especializado en <strong>{profile.niches?.join(', ')}</strong> con audiencia local activa en <strong>{profile.location?.city}</strong>.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>Contenido grabado en formato corto vertical para <strong>{(profile.social_accounts || []).map((a: any) => a.platform).join(', ') || 'TikTok'}</strong>.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>Tarifa clara y pago protegido en Escrow hasta que apruebes el video borrador.</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <h3 className="text-base font-black text-[#1E1E24]">
                Proceso protegido en 3 pasos
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { title: '1. Invitación y Escrow', sub: 'Reservas la tarifa de forma segura antes de grabar.' },
                  { title: '2. Revisión previa', sub: 'Ves el video borrador en tu portal /negocio antes de publicar.' },
                  { title: '3. Publicación y pago', sub: 'Cuando das el OK final, Lánzate libera el pago al creador.' },
                ].map((s) => (
                  <div key={s.title} className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4">
                    <p className="text-xs font-extrabold text-[#1E1E24] mb-1">{s.title}</p>
                    <p className="text-xs text-[#52525B]">{s.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {!onClose && (
        <DynamicDock
          role={role}
          items={[
            {
              id: 'back',
              label: 'Volver',
              icon: 'back',
              onClick: () => (window.history.length > 1 ? navigate(-1) : navigate('/')),
            },
            {
              id: 'home',
              label: 'Inicio',
              icon: 'home',
              onClick: () => navigate('/'),
            },
          ]}
          primaryLabel={role === 'entrepreneur' ? 'Lanzar campaña' : 'Mi Panel'}
          onPrimaryClick={() =>
            role === 'entrepreneur' ? navigate('/create-campaign') : navigate('/creador')
          }
        />
      )}
    </div>
  );
}
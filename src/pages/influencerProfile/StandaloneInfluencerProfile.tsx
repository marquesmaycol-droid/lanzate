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
        <div className="flex flex-col h-full">
          {/* TABS */}
          <div className="flex items-center gap-2 sm:gap-6 border-b border-gray-200 mb-6 overflow-x-auto scrollbar-none shrink-0">
            {[
              { id: 'metrics', label: 'Métricas Internas' },
              { id: 'feed', label: 'Publicaciones (Feed)' },
              { id: 'campaigns', label: 'Campañas Hechas' },
              { id: 'chat', label: 'Negociación y Chat' }
            ].map(t => (
              <button 
                key={t.id} 
                onClick={() =>setActiveTab(t.id as any)}
                className={`pb-3 px-2 text-[13px] font-black whitespace-nowrap border-b-2 transition-all cursor-pointer ${activeTab === t.id ? 'border-[#7C3AED] text-[#7C3AED]' : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          <div className="flex-1">
            {activeTab === 'metrics' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
                {/* Top Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-sm hover:border-[#7C3AED]/30 transition-colors">
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">SEGUIDORES REALES</h3>
                    <div className="text-[28px] font-black text-[#1E1B4B]">{formatNum(mainPlatform.followers || 0)}</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-sm hover:border-emerald-500/30 transition-colors">
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">RATIO INTERACCIÓN DE VIDEO</h3>
                    <div className="text-[28px] font-black text-emerald-500">{mainPlatform.engagement_rate || 8.2}%</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-sm hover:border-[#7C3AED]/30 transition-colors">
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">IMPACTO VIDEO PROMEDIO</h3>
                    <div className="text-[28px] font-black text-[#7C3AED]">10.800 views</div>
                  </div>
                </div>

                {/* Demographics & Gender/Cities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-6">DEMOGRAFÍA POR EDADES</h3>
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-[12px] font-bold text-[#1E1B4B] mb-2">
                          <span>18 - 24 años (Fuerte en Gen Z)</span>
                          <span>44%</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#7C3AED] w-[44%] rounded-full"></div></div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[12px] font-bold text-[#1E1B4B] mb-2">
                          <span>25 - 34 años (Millennials con poder de compra)</span>
                          <span>42%</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#EC4899] w-[42%] rounded-full"></div></div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[12px] font-bold text-[#1E1B4B] mb-2">
                          <span>35+ años (Adulto tradicional)</span>
                          <span>14%</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-amber-400 w-[14%] rounded-full"></div></div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col">
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-6">SEGUIDORES POR GÉNERO</h3>
                    <div className="flex gap-4 mb-8">
                      <div className="flex-1 bg-pink-50 text-pink-600 py-2 rounded-xl text-center text-[13px] font-black border border-pink-100">
                         Mujer: 60%
                      </div>
                      <div className="flex-1 bg-blue-50 text-blue-600 py-2 rounded-xl text-center text-[13px] font-black border border-blue-100">
                         Varón: 40%
                      </div>
                    </div>
                    
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">CIUDADES DE MAYOR TRACCIÓN</h3>
                    <div className="space-y-3 mt-auto">
                      <div className="flex justify-between text-[13px]">
                        <span className="font-bold text-[#1E1B4B]">1. Cusco <span className="text-gray-400 font-medium">(Sede principal)</span></span>
                        <span className="font-black text-emerald-500">55%</span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="font-bold text-[#1E1B4B]">2. Lima</span>
                        <span className="font-bold text-gray-500">28%</span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="font-bold text-[#1E1B4B]">3. Arequipa</span>
                        <span className="font-bold text-gray-500">12%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conclusion Box */}
                <div className="bg-purple-50 rounded-2xl border border-purple-100 p-6 shadow-sm">
                  <h3 className="text-[12px] font-black text-[#7C3AED] uppercase tracking-widest flex items-center gap-2 mb-4">
                     ¿POR QUÉ ES UNA OPCIÓN IDEAL PARA {profile.location?.city?.toUpperCase()}?
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <span className="text-[#7C3AED] mt-0.5">✓</span>
                      <p className="text-[13px] text-[#1E1B4B] font-medium leading-relaxed">Referente número 1 de café de especialidad y picanterías tradicionales en {profile.location?.city}.</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#7C3AED] mt-0.5">✓</span>
                      <p className="text-[13px] text-[#1E1B4B] font-medium leading-relaxed">Audiencia local 84% segmentada en el centro histórico y San Blas.</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#7C3AED] mt-0.5">✓</span>
                      <p className="text-[13px] text-[#1E1B4B] font-medium leading-relaxed">Ratio de engagement superior del {mainPlatform.engagement_rate || 8.2}% con videos cortos altamente guardados.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'feed' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="aspect-[9/16] bg-gray-200 rounded-2xl relative overflow-hidden group cursor-pointer border border-gray-100">
                      <img src={`https://images.unsplash.com/photo-${1500000000000 + i}?q=80&w=300&auto=format&fit=crop`} alt="Feed"className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-3xl"></span>
                      </div>
                      <div className="absolute bottom-2 left-2 right-2 flex justify-between text-white text-[10px] font-bold">
                        <span>12K</span>
                        <span>1.5K</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-6">Campañas previas y reseñas ({profile.campaigns_completed || 24})</h3>
                {[
                  { brand: "Café Dwasi Cusco", rating: 5, review: "Excelente creadora. Captó la esencia de nuestro café y el video trajo clientes al día siguiente." },
                  { brand: "Restaurante Pachapapa", rating: 5, review: "Muy profesional, llegó puntual y la calidad de la grabación fue impecable. Muy recomendada." },
                  { brand: "Inka Grill", rating: 4.8, review: "Gran alcance en TikTok, el video se hizo viral localmente. ¡Trabajaremos con ella de nuevo!" }
                ].map((c, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[14px] font-black text-[#1E1B4B]">{c.brand}</span>
                      <span className="text-amber-500 font-bold text-[12px] bg-amber-50 px-2 py-0.5 rounded">★ {c.rating}</span>
                    </div>
                    <p className="text-[13px] text-gray-600 font-medium italic">"{c.review}"</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 h-[600px] bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                  <div>
                    <h3 className="text-[15px] font-black text-[#1E1B4B]">Sala de Negociación Protegida</h3>
                    <p className="text-[11px] text-gray-500 font-bold">Responde usualmente en 1 hora</p>
                  </div>
                  <button className="px-4 py-2 bg-[#1E1B4B] text-white text-[12px] font-bold rounded-lg hover:bg-black transition flex items-center gap-2 cursor-pointer shadow-md">
                     Agendar Google Meet
                  </button>
                </div>
                
                <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-[#FAFBFD]">
                  <div className="text-center">
                    <span className="bg-purple-100 text-[#7C3AED] text-[10px] font-bold px-3 py-1 rounded-full uppercase">Hoy, 10:45 AM</span>
                  </div>
                  
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none p-4 max-w-[80%] shadow-sm">
                      <p className="text-[13px] text-gray-700 font-medium">
                        ¡Hola! He visto tu brief de campaña para {campaignData?.category || 'tu negocio'}. Me encanta la marca y creo que mi estilo encaja perfecto con lo que buscas. ¿Tienes disponibilidad para una videollamada corta de 10 min por Google Meet (Lánzate transcribirá la reunión para seguridad de ambos) y cerramos los detalles? 
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-white border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <button className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center font-bold hover:bg-gray-200 cursor-pointer"></button>
                    <input type="text"placeholder="Escribe un mensaje para negociar..."className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-2.5 text-[13px] font-medium outline-none focus:border-[#7C3AED]" />
                    <button className="w-10 h-10 rounded-full bg-[#7C3AED] text-white flex items-center justify-center hover:bg-[#6D28D9] transition shadow-md cursor-pointer">➤</button>
                  </div>
                </div>
              </div>
            )}
          </div>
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
          primaryLabel={role === 'entrepreneur' ? 'Lanzar campaña' : 'Postularme'}
          onPrimaryClick={() => (role === 'entrepreneur' ? navigate('/create-campaign') : navigate('/'))}
        />
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import { ArrowLeft, X, Check, Star, Plus, MapPin, UserX, Lock, Video, ExternalLink } from 'lucide-react';
import AppHeader from '@widgets/navigation/AppHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import PortfolioVideoPlayer from '@shared/ui/PortfolioVideoPlayer';
import { BRAND_CONFIG } from '@shared/config/brand';

export default function StandaloneInfluencerProfile({
  influencerId: propInfluencerId,
  onClose,
}: {
  influencerId?: string;
  onClose?: () => void;
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const influencerId = propInfluencerId || id || '';
  const role = useAppStore((s) => s.role);
  const campaignData = useAppStore((s) => s.campaignData);
  const businessAccount = useAppStore((s) => s.businessAccount);

  const [profile, setProfile] = useState<any>(null);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'metrics' | 'campaigns'>('metrics');
  const [selecting, setSelecting] = useState(false);
  const [selectError, setSelectError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchCreator = async () => {
      setLoading(true);
      try {
        let foundProfile = null;
        let foundScore = 0;

        if (campaignData?.id) {
          try {
            const res = await fetch(`/api/campaigns/${campaignData.id}/matches`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
              const match = json.data.find((m: any) => m.profile.id === influencerId);
              if (match) {
                foundProfile = match.profile;
                foundScore = match.matchScore;
              }
            }
          } catch {
            // Continue to direct lookup
          }
        }

        if (!foundProfile && influencerId) {
          try {
            const headers: Record<string, string> = {};
            if (businessAccount?.token) {
              headers['Authorization'] = `Bearer ${businessAccount.token}`;
            }
            const res = await fetch(`/api/creators/${encodeURIComponent(influencerId)}`, {
              headers,
            });
            if (res.ok) {
              const json = await res.json();
              if (json.success && json.data) {
                foundProfile = json.data;
              }
            }
          } catch {
            // Leave foundProfile null to show real not-found state
          }
        }

        if (!active) return;

        if (foundProfile) {
          const isUnlocked = foundProfile.identityProtected === false;
          const alias = foundProfile.displayAlias || foundProfile.headline || 'Creador Lánzate';
          const avatar = foundProfile.avatarUrl || foundProfile.photos?.[0] || '';
          const portfolioVideos = Array.isArray(foundProfile.portfolioVideos)
            ? foundProfile.portfolioVideos
            : [];
          const normalizedProfile = {
            ...foundProfile,
            headline: isUnlocked ? foundProfile.name || alias : alias,
            displayAlias: alias,
            identityProtected: !isUnlocked,
            portfolioVideos,
            photos: avatar ? [avatar] : foundProfile.photos || [],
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
                      handle: '',
                      followers: Number(foundProfile.followersNum || 10000),
                      engagement_rate: Number(foundProfile.engagement || 4.8),
                    },
                  ],
          };
          setProfile(normalizedProfile);
          setMatchScore(foundScore || 95);
        } else {
          setProfile(null);
        }
      } catch (e) {
        console.error(e);
        if (active) setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchCreator();
    return () => {
      active = false;
    };
  }, [influencerId, campaignData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] font-sans">
        {!onClose && <AppHeader showBack />}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6">
          <div className="h-[460px] rounded-[24px] bg-zinc-200/70 animate-pulse" />
          <div className="space-y-5">
            <div className="h-28 rounded-[24px] bg-zinc-200/60 animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-2xl bg-zinc-200/70 animate-pulse" />
              ))}
            </div>
            <div className="h-44 rounded-2xl bg-zinc-200/60 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex flex-col font-sans">
        {!onClose && <AppHeader showBack />}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center mb-4">
            <UserX size={30} />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24] mb-2">
            No encontramos este perfil
          </h1>
          <p className="text-sm text-[#52525B] mb-6 leading-relaxed">
            Es posible que el creador ya no esté disponible o el enlace esté desactualizado.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              type="button"
              onClick={() => navigate(businessAccount ? '/negocio?tab=explorar' : '/create-campaign')}
              className="flex-1 min-h-[44px] px-5 py-3 rounded-full lanzate-gradient text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              {businessAccount ? 'Explorar creadores' : 'Buscar creadores'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[44px] px-5 py-3 rounded-full border border-[#E5E7EB] bg-white text-[#1E1E24] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const mainPlatform = profile.social_accounts?.[0] || {};
  const formatNum = (num: number) =>
    num >= 1000 ? `${(num / 1000).toFixed(1)}K` : num.toString();

  const handleSelectForCampaign = async () => {
    if (selecting) return;
    setSelectError(null);
    const targetCampaignId = campaignData?.id || businessAccount?.latestCampaignId;

    if (businessAccount && targetCampaignId) {
      setSelecting(true);
      try {
        const res = await fetch('/api/collaborations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(businessAccount.token ? { Authorization: `Bearer ${businessAccount.token}` } : {}),
          },
          body: JSON.stringify({
            campaignId: targetCampaignId,
            creatorId: profile.id,
            initiatedBy: 'business',
          }),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          setSelectError(json?.error || 'No pudimos asignar este creador. Intenta nuevamente.');
          return;
        }
        navigate('/negocio?tab=pagos');
      } catch {
        setSelectError('Error de conexión al asignar este creador. Intenta nuevamente.');
      } finally {
        setSelecting(false);
      }
      return;
    }

    if (businessAccount) {
      navigate('/negocio?tab=pagos');
      return;
    }

    const msg = `Hola Lánzate, quiero elegir a ${profile.headline} (ID ${profile.id}) para una campaña en ${profile.location?.city || 'Perú'}.`;
    window.open(`${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(msg)}`, '_blank', 'noreferrer');
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans pb-28 lg:pb-12">
      {!onClose ? (
        <AppHeader
          showBack
          breadcrumbs={[
            { label: 'Creadores', to: businessAccount ? '/negocio?tab=explorar' : '/' },
            { label: profile.headline },
          ]}
        />
      ) : (
        <div className="bg-white px-5 sm:px-8 py-4 border-b border-[#E5E7EB] flex justify-between items-center gap-3 sticky top-0 z-10 shadow-xs">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-[#1E1E24] tracking-tight">
              {profile.headline}
            </h1>
            <p className="text-xs font-bold text-[#52525B]">
              {profile.niches?.join(' / ')} en {profile.location?.city}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar perfil"
            className="w-11 h-11 md:w-9 md:h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#52525B] hover:bg-[#F7F7F9] font-bold transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* LEFT PANEL */}
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-sm p-5 sm:p-6 text-center">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-[12px] font-black inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{profile.rating}</span>
              </div>
              <div className="text-[#5C2483] text-[12px] font-black uppercase bg-[#F5EFFA] px-3 py-1 rounded-lg">
                {matchScore}% MATCH
              </div>
            </div>

            <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden mb-3 border-[4px] border-white shadow-xl bg-[#F7F7F9]">
              <img
                src={
                  profile.photos?.[0] ||
                  'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=200&auto=format&fit=crop'
                }
                alt={profile.headline}
                className={`w-full h-full object-cover ${
                  profile.identityProtected ? 'blur-md scale-110' : ''
                }`}
              />
            </div>

            {profile.identityProtected && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7F9] border border-[#E5E7EB] text-[10px] font-bold text-[#52525B] mb-3">
                <Lock size={10} className="text-[#5C2483]" />
                Identidad protegida hasta confirmar pago
              </span>
            )}

            <div className="flex items-center justify-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight leading-snug">
                {profile.headline}
              </h1>
              <span
                className="w-5 h-5 bg-[#5C2483] rounded-full inline-flex items-center justify-center text-white shrink-0"
                title="Perfil verificado"
              >
                <Check size={12} strokeWidth={2.5} />
              </span>
            </div>

            {!profile.identityProtected && profile.handle && (
              <div className="flex flex-wrap items-center justify-center gap-2 mb-1">
                <span className="text-xs sm:text-sm font-bold text-[#5C2483]">
                  @{profile.handle}
                </span>
                {profile.socialUrl && (
                  <a
                    href={profile.socialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857] hover:underline"
                  >
                    <span>Ver perfil social</span>
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            )}

            <p className="text-[11px] font-bold text-[#52525B] uppercase tracking-wider mt-1 mb-5">
              {profile.niches?.[0]} · Creador en {profile.location?.city}
            </p>

            <div className="bg-[#FAFAFC] rounded-2xl p-4 text-[13px] text-[#52525B] font-medium text-left mb-5 border border-[#E5E7EB] leading-relaxed">
              "{profile.bio || `Creador especializado en ${profile.niches?.[0]?.toLowerCase() || 'contenido'} y recomendaciones locales en ${profile.location?.city || 'Perú'}.`}"
            </div>

            <div className="space-y-3 text-[12px] text-left">
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#52525B] font-bold">Ubicación principal:</span>
                <span className="font-bold text-[#1E1E24] inline-flex items-center gap-1">
                  <MapPin size={12} className="text-[#ED1E79]" />
                  {profile.location?.city}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#52525B] font-bold">Seguidores activos:</span>
                <span className="font-bold text-[#1E1E24] tabular-nums">
                  {formatNum(mainPlatform.followers || 0)} seguidores
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[#F1F1F4] pb-2">
                <span className="text-[#52525B] font-bold">Campañas completadas:</span>
                <span className="font-bold text-[#1E1E24] tabular-nums">
                  {profile.campaigns_completed || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52525B] font-bold">Plataformas:</span>
                <span className="font-bold text-[#5C2483]">
                  {(profile.social_accounts || []).map((a: any) => a.platform).join(' + ') || 'TikTok'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-[#FDF2F7]/50 rounded-[24px] border border-[#F7B8D4] shadow-sm p-5 sm:p-6 relative overflow-hidden">
            <div className="inline-block px-3 py-1 lanzate-gradient text-white text-[10px] font-black rounded-full uppercase tracking-wider mb-4 shadow-xs">
              TARIFA DIRECTA ASEGURADA
            </div>
            <div className="flex flex-wrap items-baseline gap-1.5 mb-1">
              <span className="text-[32px] font-black text-[#1E1E24] tabular-nums">
                S/ {profile.price_per_publication || 150}
              </span>
              <span className="text-[12px] font-bold text-[#52525B]">/ tarifa base por video</span>
            </div>
            <p className="text-[11px] text-[#52525B] font-bold mb-5">
              Promedio agencias tradicionales:{' '}
              <span className="line-through">S/ {(profile.price_per_publication || 150) + 120}</span>
            </p>

            <h4 className="text-[10px] font-bold text-[#52525B] uppercase tracking-widest mb-3">
              BENEFICIOS LÁNZATE INCLUIDOS
            </h4>
            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-2">
                <Check size={14} className="text-[#047857] mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight">
                  <span className="font-bold text-[#1E1E24]">Pago protegido:</span>{' '}
                  <span className="text-[#52525B]">Solo se libera cuando apruebas el video final.</span>
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-[#047857] mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight">
                  <span className="font-bold text-[#1E1E24]">Derechos de uso:</span>{' '}
                  <span className="text-[#52525B]">Puedes publicar el video en tus redes por 90 días.</span>
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-[#047857] mt-0.5 shrink-0" strokeWidth={2.5} />
                <p className="text-[12px] leading-tight">
                  <span className="font-bold text-[#1E1E24]">Acompañamiento directo:</span>{' '}
                  <span className="text-[#52525B]">Coordinación rápida con nuestro equipo por WhatsApp.</span>
                </p>
              </div>
            </div>

            {selectError && (
              <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5 mb-3">
                {selectError}
              </p>
            )}

            <button
              type="button"
              disabled={selecting}
              onClick={handleSelectForCampaign}
              className="w-full min-h-[48px] py-3.5 lanzate-gradient text-white text-[14px] font-black rounded-full hover:opacity-95 disabled:opacity-60 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>{selecting ? 'Asignando...' : 'Elegir para mi Campaña'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex flex-col space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-4 overflow-x-auto scrollbar-none">
              {[
                { id: 'metrics', label: 'Resumen e Impacto' },
                { id: 'campaigns', label: 'Cómo colaboran' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as 'metrics' | 'campaigns')}
                  className={`min-h-[44px] pb-3 px-2 text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                    activeTab === t.id
                      ? 'border-[#5C2483] text-[#5C2483]'
                      : 'border-transparent text-[#52525B] hover:text-[#1E1E24]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {!onClose && (
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] pb-2 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Volver</span>
              </button>
            )}
          </div>

          {activeTab === 'metrics' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#52525B] uppercase tracking-widest mb-1.5">
                    SEGUIDORES
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-[#1E1E24] tabular-nums">
                    {formatNum(mainPlatform.followers || 0)}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#52525B] uppercase tracking-widest mb-1.5">
                    INTERACCIÓN (ER)
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-[#047857] tabular-nums">
                    {mainPlatform.engagement_rate || 4.8}%
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center shadow-2xs">
                  <h3 className="text-[11px] font-bold text-[#52525B] uppercase tracking-widest mb-1.5">
                    AFINIDAD MATCH
                  </h3>
                  <div className="text-2xl sm:text-[28px] font-black text-[#5C2483] tabular-nums">
                    {matchScore || 95}%
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-[#1E1E24] uppercase tracking-widest inline-flex items-center gap-2">
                    <Video size={14} className="text-[#5C2483]" />
                    <span>Muestras de portafolio (sin marca de agua)</span>
                  </h3>
                  <span className="text-[11px] font-bold text-[#71717A]">
                    {Array.isArray(profile.portfolioVideos) && profile.portfolioVideos.length > 0
                      ? `${profile.portfolioVideos.length} video(s)`
                      : 'Pendiente de subir'}
                  </span>
                </div>

                {Array.isArray(profile.portfolioVideos) && profile.portfolioVideos.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {profile.portfolioVideos.map((videoUrl: string, idx: number) => (
                      <div
                        key={`${videoUrl}-${idx}`}
                        className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-black"
                      >
                        <PortfolioVideoPlayer
                          url={videoUrl}
                          title={`Muestra ${idx + 1} de ${profile.headline || 'creador'}`}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#52525B] bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4">
                    Este creador aún no ha cargado sus clips de muestra en Lánzate. Al seleccionarlo, el equipo coordina la entrega del primer borrador protegido.
                  </p>
                )}
              </div>

              <div className="bg-[#F5EFFA] rounded-2xl border border-[#5C2483]/15 p-6">
                <h3 className="text-xs font-black text-[#5C2483] uppercase tracking-widest mb-3">
                  Por qué encaja con campañas en {profile.location?.city || 'Perú'}
                </h3>
                <div className="space-y-2.5 text-[13px] text-[#1E1E24] font-medium">
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>
                      Especializado en <strong>{profile.niches?.join(', ')}</strong> con audiencia local activa en{' '}
                      <strong>{profile.location?.city}</strong>.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>
                      Contenido grabado en formato corto vertical para{' '}
                      <strong>
                        {(profile.social_accounts || []).map((a: any) => a.platform).join(', ') || 'TikTok'}
                      </strong>.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={15} className="text-[#5C2483] mt-0.5 shrink-0" strokeWidth={2.4} />
                    <p>
                      Tarifa clara y pago protegido en garantía hasta que apruebes el video borrador.
                    </p>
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
                  {
                    title: '1. Invitación y garantía',
                    sub: 'Reservas la tarifa de forma segura antes de grabar.',
                  },
                  {
                    title: '2. Revisión previa',
                    sub: 'Ves el video borrador en tu Panel de Marca antes de publicar.',
                  },
                  {
                    title: '3. Publicación y pago',
                    sub: 'Cuando das el OK final, Lánzate libera el pago al creador.',
                  },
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
        <div className="lg:hidden">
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
            primaryLabel={businessAccount ? 'Mi Panel' : role === 'entrepreneur' ? 'Lanzar campaña' : 'Mi Panel'}
            onPrimaryClick={() =>
              businessAccount
                ? navigate('/negocio')
                : role === 'entrepreneur'
                  ? navigate('/create-campaign')
                  : navigate('/creador')
            }
          />
        </div>
      )}
    </div>
  );
}

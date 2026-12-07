import { useState, useEffect, useMemo, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Briefcase,
  User,
  MapPin,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  AtSign,
  Phone,
  Video,
  Lock,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '@entities/store';
import PortalHeader, { PortalTabItem } from '@widgets/navigation/PortalHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import InfluencerRegisterForm from '@features/influencers/InfluencerRegisterForm';
import BrandLogo from '@shared/ui/BrandLogo';
import { BRAND_CONFIG } from '@shared/config/brand';

type CreatorTab = 'oportunidades' | 'trabajos' | 'perfil';

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

const APPLICATIONS_STORAGE_KEY = 'lanzate_creator_applications';

const CREATOR_TABS: PortalTabItem<CreatorTab>[] = [
  { id: 'oportunidades', label: 'Ofertas', icon: Compass },
  { id: 'trabajos', label: 'Trabajos y Cobros', icon: Briefcase },
  { id: 'perfil', label: 'Perfil', icon: User },
];

export default function CreatorPortal() {
  const navigate = useNavigate();
  const {
    creatorAccount,
    setCreatorAccount,
    businessAccount,
    signOutSession,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<CreatorTab>('oportunidades');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterMode, setFilterMode] = useState<'recommended' | 'all'>('all');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  // Track creator applications locally until Phase 2 collaborations table
  const [appliedIds, setAppliedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Inline login state when entering /creador directly
  const [loginHandle, setLoginHandle] = useState('');
  const [loginWhatsapp, setLoginWhatsapp] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [checkingLogin, setCheckingLogin] = useState(false);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    if (!creatorAccount) return;
    let active = true;
    setLoading(true);
    fetch('/api/campaigns')
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setCampaigns(Array.isArray(json?.data) ? json.data : []);
      })
      .catch(() => {
        if (active) setCampaigns([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [creatorAccount]);

  const rankedCampaigns = useMemo(() => {
    if (!creatorAccount) return [];
    const city = (creatorAccount.location || '').toLowerCase();
    const spec = (creatorAccount.specialty || '').toLowerCase();

    return campaigns
      .map((camp) => {
        const campCity = String(camp.region || '').toLowerCase();
        const campCat = String(camp.category || camp.product_service || '').toLowerCase();
        const cityMatch = city && (campCity.includes(city) || campCity.includes('todo'));
        const catMatch =
          spec &&
          (campCat.includes(spec.split(' ')[0]) || spec.includes(campCat.split(' ')[0]));
        const isRecommended = Boolean(cityMatch || catMatch);
        return { ...camp, isRecommended, cityMatch, catMatch };
      })
      .sort((a, b) => Number(b.isRecommended) - Number(a.isRecommended));
  }, [campaigns, creatorAccount]);

  const visibleCampaigns = useMemo(
    () =>
      filterMode === 'recommended'
        ? rankedCampaigns.filter((c) => c.isRecommended)
        : rankedCampaigns,
    [rankedCampaigns, filterMode]
  );

  const appliedCampaigns = useMemo(
    () => rankedCampaigns.filter((c) => appliedIds.includes(c.id)),
    [rankedCampaigns, appliedIds]
  );

  const handleApply = (campaignId: string) => {
    if (appliedIds.includes(campaignId)) return;
    const next = [campaignId, ...appliedIds];
    setAppliedIds(next);
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleQuickLogin = async (e: FormEvent) => {
    e.preventDefault();
    const cleanHandle = loginHandle.replace(/^@/, '').trim().toLowerCase();
    const phoneKey = normalizePhone(loginWhatsapp);

    if (!cleanHandle && phoneKey.length < 6) {
      setLoginError('Ingresa tu @usuario o WhatsApp para encontrar tu perfil.');
      return;
    }

    setCheckingLogin(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/creators');
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      const match = list.find(
        (cr: any) =>
          (cleanHandle && String(cr.handle || '').toLowerCase() === cleanHandle) ||
          (phoneKey.length >= 6 && normalizePhone(cr.whatsapp) === phoneKey)
      );

      if (!match) {
        setLoginError('No encontramos un perfil con esos datos todavía.');
      } else {
        setCreatorAccount(match);
      }
    } catch {
      setLoginError('No pudimos conectar con el servidor. Intenta nuevamente.');
    } finally {
      setCheckingLogin(false);
    }
  };

  // Portal Gate if no Creator Session
  if (!creatorAccount) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-5 font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <BrandLogo size="sm" />
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483]">
              Portal Creadores
            </span>
          </div>

          <h1 className="text-2xl font-black text-[#1E1E24] tracking-tight mb-1.5">
            Ingresa a tu Panel de Creador
          </h1>
          <p className="text-sm text-[#52525B] mb-6">
            Descubre marcas de tu ciudad buscando videos, postula en 1 toque y revisa tus cobros protegidos.
          </p>

          {businessAccount && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#ED1E79]">Sesión activa como Marca</p>
                <p className="text-[11px] text-[#52525B] truncate">{businessAccount.brandName}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/negocio')}
                className="px-3 py-1.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Ir a /negocio
              </button>
            </div>
          )}

          <div className="space-y-4">
            <GoogleSignInButton
              intent="creator-portal"
              label="Entrar con Google"
              onSuccess={async (user) => {
                try {
                  const res = await fetch('/api/creators');
                  const json = await res.json();
                  const list = Array.isArray(json?.data) ? json.data : [];
                  const match = list.find(
                    (cr: any) =>
                      String(cr.email || '').trim().toLowerCase() === user.email.toLowerCase()
                  );
                  if (match) {
                    setCreatorAccount(match);
                  } else {
                    setGoogleWelcome({ name: user.name, email: user.email });
                  }
                } catch {
                  setLoginError('No pudimos consultar tu perfil. Intenta con tu @usuario o WhatsApp.');
                }
              }}
            />

            {googleWelcome && (
              <div className="p-3.5 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/25 space-y-2">
                <p className="text-xs font-extrabold text-[#1E1E24]">
                  ¡Hola, {googleWelcome.name}!
                </p>
                <p className="text-[11px] text-[#52525B]">
                  Aún no tienes perfil creado con <strong>{googleWelcome.email}</strong>. Regístrate en 1 minuto (tu nombre y correo ya quedan listos).
                </p>
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(true)}
                  className="w-full min-h-[40px] py-2 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                >
                  Completar mi perfil gratis
                </button>
              </div>
            )}

            <form onSubmit={handleQuickLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Tu @usuario de TikTok o Instagram
                </label>
                <div className="relative">
                  <AtSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    type="text"
                    value={loginHandle}
                    onChange={(e) => setLoginHandle(e.target.value)}
                    placeholder="camilafoodie"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1E24] mb-1">
                  O tu WhatsApp
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    type="tel"
                    value={loginWhatsapp}
                    onChange={(e) => setLoginWhatsapp(e.target.value)}
                    placeholder="+51 984 123 456"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                </div>
              </div>

              {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}

              <button
                type="submit"
                disabled={checkingLogin}
                className="w-full min-h-[44px] py-3 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{checkingLogin ? 'Buscando...' : 'Entrar a mi panel'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5E7EB] flex flex-col gap-2.5 text-center">
            <button
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              className="w-full min-h-[44px] py-2.5 rounded-full border border-[#5C2483]/30 bg-[#F5EFFA] text-[#5C2483] text-xs font-extrabold hover:bg-[#ECE0F7] transition-colors cursor-pointer"
            >
              ¿Nuevo creador? Registrarme gratis
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs font-bold text-[#52525B] hover:text-[#1E1E24] py-1 cursor-pointer"
            >
              Volver al inicio
            </button>
          </div>
        </div>

        <InfluencerRegisterForm
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1E24] font-sans pb-32 lg:pb-12">
      <PortalHeader
        portalType="creator"
        displayName={creatorAccount.name}
        subtitle={`@${creatorAccount.handle} · ${creatorAccount.location}`}
        tabs={CREATOR_TABS}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={() => {
          signOutSession();
          navigate('/');
        }}
        primaryAction={{
          label: 'Ver ficha pública',
          onClick: () => navigate(`/creator/${creatorAccount.id}`),
        }}
      />

      <main className="container-custom px-4 sm:px-6 py-6 space-y-5">
        {/* TAB 1: OFERTAS (Above the fold direct to campaigns, zero banner bloat) */}
        {activeTab === 'oportunidades' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24]">
                  Campañas buscando creadores
                </h1>
                <p className="text-xs sm:text-sm text-[#52525B]">
                  Tu zona: <strong className="text-[#1E1E24]">{creatorAccount.location}</strong> · Postula con 1 toque.
                </p>
              </div>

              <div className="flex bg-white border border-[#E5E7EB] p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    filterMode === 'all' ? 'bg-[#5C2483] text-white' : 'text-[#52525B]'
                  }`}
                >
                  Todas ({rankedCampaigns.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('recommended')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    filterMode === 'recommended' ? 'bg-[#5C2483] text-white' : 'text-[#52525B]'
                  }`}
                >
                  Para ti
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-44 rounded-2xl bg-zinc-200/70 animate-pulse" />
                ))}
              </div>
            ) : visibleCampaigns.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center max-w-xl mx-auto">
                <p className="text-base font-extrabold text-[#1E1E24] mb-1">
                  No hay campañas nuevas con este filtro
                </p>
                <p className="text-xs text-[#52525B] mb-4">
                  Prueba ver todas las campañas disponibles en Perú.
                </p>
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                >
                  Ver todas las campañas
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {visibleCampaigns.map((camp) => {
                  const isApplied = appliedIds.includes(camp.id);
                  return (
                    <div
                      key={camp.id}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {camp.isRecommended && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483]">
                                <Sparkles size={11} />
                                Para tu perfil
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F9] text-[#52525B]">
                              <MapPin size={11} />
                              {camp.region}
                            </span>
                          </div>
                          <span className="text-xs font-black text-[#1E1E24] bg-[#F7F7F9] px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                            S/ {Number(camp.estimated_budget || 0).toLocaleString('es-PE')}
                          </span>
                        </div>

                        <h3 className="text-base font-extrabold text-[#1E1E24] mb-1">
                          {camp.brand_name || camp.title}
                        </h3>
                        <p className="text-xs text-[#52525B] mb-3">
                          Rubro: <strong>{camp.category || camp.product_service}</strong>
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(camp.target_platforms) &&
                            camp.target_platforms.map((plat: string) => (
                              <span
                                key={plat}
                                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FDF2F7] text-[#ED1E79]"
                              >
                                <Video size={11} />
                                {plat}
                              </span>
                            ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between gap-2">
                        {isApplied ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={15} />
                            Postulado
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#71717A] inline-flex items-center gap-1">
                            <ShieldCheck size={12} className="text-[#5C2483]" />
                            Pago protegido
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleApply(camp.id)}
                          disabled={isApplied}
                          className={`min-h-[44px] md:min-h-0 px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            isApplied
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                              : 'bg-[#5C2483] hover:bg-[#4A1C6B] text-white'
                          }`}
                        >
                          <span>{isApplied ? 'Listo' : 'Postularme'}</span>
                          {!isApplied && <ArrowRight size={13} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRABAJOS Y COBROS UNIFICADO */}
        {activeTab === 'trabajos' && (
          <div className="max-w-3xl space-y-5">
            {/* Compact Earnings & Escrow Strip */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center shrink-0">
                  <Lock size={18} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B]">
                    Tu tarifa base asegurada
                  </p>
                  <p className="text-xl font-black text-[#1E1E24] tabular-nums">
                    S/ {creatorAccount.priceMin || 150}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[#71717A] block">Por liberar</span>
                  <span className="font-extrabold text-[#ED1E79] tabular-nums">S/ 0</span>
                </div>
                <div>
                  <span className="text-[#71717A] block">Cobrado</span>
                  <span className="font-extrabold text-emerald-700 tabular-nums">S/ 0</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
                Tus postulaciones ({appliedCampaigns.length})
              </h2>

              {appliedCampaigns.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-3xl p-7 text-center">
                  <p className="text-base font-extrabold text-[#1E1E24] mb-1">
                    Todavía no has postulado a ninguna campaña
                  </p>
                  <p className="text-xs text-[#52525B] mb-5">
                    Elige una oferta compatible para que nuestro equipo te conecte con la marca y asegure tu pago antes de grabar.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('oportunidades')}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                  >
                    Ver ofertas disponibles
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {appliedCampaigns.map((camp) => (
                    <div
                      key={camp.id}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#1E1E24] truncate">
                          {camp.brand_name || camp.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483] shrink-0">
                          <Clock size={11} />
                          En revisión
                        </span>
                      </div>
                      <p className="text-xs text-[#52525B]">
                        {camp.category || camp.product_service} · {camp.region}
                      </p>
                      <a
                        href={`${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(
                          `Hola Lánzate, soy @${creatorAccount.handle} y postulé a la campaña "${
                            camp.brand_name || camp.title
                          }".`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C2483] hover:underline"
                      >
                        <span>Confirmar por WhatsApp</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MI PERFIL (Compact 2x2 grid, zero repetition) */}
        {activeTab === 'perfil' && (
          <div className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 max-w-2xl space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h2 className="text-xl font-black text-[#1E1E24]">{creatorAccount.name}</h2>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483]">
                    <CheckCircle2 size={10} />
                    Activo
                  </span>
                </div>
                <p className="text-sm font-bold text-[#5C2483]">@{creatorAccount.handle}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/creator/${creatorAccount.id}`)}
                className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ver ficha pública</span>
                <ExternalLink size={13} />
              </button>
            </div>

            {/* Compact 2x2 Grid — avoids 4 stacked tall cards */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5">
                <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Ciudad</p>
                <p className="font-extrabold text-[#1E1E24] truncate">{creatorAccount.location}</p>
              </div>
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5">
                <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Especialidad</p>
                <p className="font-extrabold text-[#1E1E24] truncate">{creatorAccount.specialty}</p>
              </div>
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5">
                <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Plataformas</p>
                <p className="font-extrabold text-[#1E1E24] truncate">
                  {(creatorAccount.platforms || []).join(', ') || 'TikTok'}
                </p>
              </div>
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5">
                <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Tarifa</p>
                <p className="font-extrabold text-[#5C2483] tabular-nums">
                  {creatorAccount.priceRange || `S/ ${creatorAccount.priceMin || 150}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs font-bold cursor-pointer"
            >
              Actualizar datos de perfil
            </button>
          </div>
        )}
      </main>

      <InfluencerRegisterForm
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        initialCreator={creatorAccount}
      />

      {/* Mobile Bottom Dock — 3 clean evenly distributed tabs */}
      <div className="lg:hidden">
        <DynamicDock
          role="influencer"
          items={[
            {
              id: 'oportunidades',
              label: 'Ofertas',
              icon: 'explore',
              active: activeTab === 'oportunidades',
              onClick: () => setActiveTab('oportunidades'),
            },
            {
              id: 'trabajos',
              label: 'Trabajos',
              icon: 'tracking',
              active: activeTab === 'trabajos',
              onClick: () => setActiveTab('trabajos'),
            },
            {
              id: 'perfil',
              label: 'Perfil',
              icon: 'creator',
              active: activeTab === 'perfil',
              onClick: () => setActiveTab('perfil'),
            },
          ]}
        />
      </div>
    </div>
  );
}

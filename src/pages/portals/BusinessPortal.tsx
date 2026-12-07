import { useState, useEffect, useMemo, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Video,
  ShieldCheck,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  Lock,
  Sparkles,
  Phone,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { useAppStore } from '@entities/store';
import PortalHeader, { PortalTabItem } from '@widgets/navigation/PortalHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import BrandLogo from '@shared/ui/BrandLogo';
import { BRAND_CONFIG } from '@shared/config/brand';

type BusinessTab = 'campanas' | 'explorar' | 'entregas' | 'pagos';

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

const BUSINESS_TABS: PortalTabItem<BusinessTab>[] = [
  { id: 'campanas', label: 'Mis Campañas', icon: Briefcase },
  { id: 'explorar', label: 'Explorar Creadores', icon: Users },
  { id: 'entregas', label: 'Entregas', icon: Video },
  { id: 'pagos', label: 'Garantía (Escrow)', icon: ShieldCheck },
];

export default function BusinessPortal() {
  const navigate = useNavigate();
  const {
    businessAccount,
    setBusinessAccount,
    creatorAccount,
    signOutSession,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<BusinessTab>('campanas');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Quick inline login when entering /negocio directly without session
  const [loginWhatsapp, setLoginWhatsapp] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [checkingLogin, setCheckingLogin] = useState(false);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    if (!businessAccount) return;
    let active = true;
    setLoading(true);

    Promise.all([
      fetch('/api/campaigns').then((r) => r.json()).catch(() => ({ data: [] })),
      fetch('/api/creators').then((r) => r.json()).catch(() => ({ data: [] })),
    ])
      .then(([campJson, creatorJson]) => {
        if (!active) return;
        const allCamps = Array.isArray(campJson?.data) ? campJson.data : [];
        const phoneKey = normalizePhone(businessAccount.whatsapp);
        const emailKey = (businessAccount.email || '').trim().toLowerCase();

        const mine = allCamps.filter((c: any) => {
          if (businessAccount.latestCampaignId && c.id === businessAccount.latestCampaignId) return true;
          if (phoneKey.length >= 6 && normalizePhone(c.contact_whatsapp) === phoneKey) return true;
          if (emailKey && String(c.contact_email || '').trim().toLowerCase() === emailKey) return true;
          return false;
        });

        setCampaigns(mine);
        setCreators(Array.isArray(creatorJson?.data) ? creatorJson.data : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [businessAccount]);

  const activeCampaign = campaigns[0] || null;
  const totalBudget = useMemo(
    () => campaigns.reduce((sum, c) => sum + Number(c.estimated_budget || 0), 0),
    [campaigns]
  );

  const handleQuickLogin = async (e: FormEvent) => {
    e.preventDefault();
    const phoneKey = normalizePhone(loginWhatsapp);
    if (phoneKey.length < 6) {
      setLoginError('Ingresa el número de WhatsApp de tu negocio (mín. 6 dígitos).');
      return;
    }

    setCheckingLogin(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/campaigns');
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      const matches = list.filter((c: any) => normalizePhone(c.contact_whatsapp) === phoneKey);
      if (matches.length === 0) {
        setLoginError('No encontramos campañas registradas con ese WhatsApp.');
      } else {
        const first = matches[0];
        setBusinessAccount({
          brandName: first.brand_name || first.title || 'Mi Marca',
          whatsapp: first.contact_whatsapp || loginWhatsapp,
          email: first.contact_email || undefined,
          latestCampaignId: first.id,
        });
      }
    } catch {
      setLoginError('No pudimos conectar con el servidor. Intenta nuevamente.');
    } finally {
      setCheckingLogin(false);
    }
  };

  // Portal Gate if no Business Session
  if (!businessAccount) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-5 font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <BrandLogo size="sm" />
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79]">
              Portal Negocios
            </span>
          </div>

          <h1 className="text-2xl font-black text-[#1E1E24] tracking-tight mb-1.5">
            Ingresa a tu Panel de Marca
          </h1>
          <p className="text-sm text-[#52525B] mb-6">
            Revisa tus campañas activas, elige creadores ideales y aprueba tus videos en un solo lugar.
          </p>

          {creatorAccount && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#5C2483]">Sesión activa como Creador</p>
                <p className="text-[11px] text-[#52525B] truncate">@{creatorAccount.handle}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/creador')}
                className="px-3 py-1.5 rounded-full bg-[#5C2483] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Ir a /creador
              </button>
            </div>
          )}

          <div className="space-y-4">
            <GoogleSignInButton
              intent="business-portal"
              label="Entrar con Google"
              onSuccess={async (user) => {
                try {
                  const res = await fetch('/api/campaigns');
                  const json = await res.json();
                  const list = Array.isArray(json?.data) ? json.data : [];
                  const match = list.find(
                    (c: any) =>
                      String(c.contact_email || '').trim().toLowerCase() === user.email.toLowerCase()
                  );
                  if (match) {
                    setBusinessAccount({
                      brandName: match.brand_name || match.title || user.name,
                      whatsapp: match.contact_whatsapp || '',
                      email: user.email,
                      latestCampaignId: match.id,
                    });
                  } else {
                    setGoogleWelcome({ name: user.name, email: user.email });
                  }
                } catch {
                  setLoginError('No pudimos consultar tus campañas. Intenta con tu WhatsApp.');
                }
              }}
            />

            {googleWelcome && (
              <div className="p-3.5 rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/25 space-y-2">
                <p className="text-xs font-extrabold text-[#1E1E24]">
                  ¡Hola, {googleWelcome.name}!
                </p>
                <p className="text-[11px] text-[#52525B]">
                  Aún no encontramos campañas con <strong>{googleWelcome.email}</strong>. Crea tu primera campaña en 2 minutos o busca abajo con tu WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/create-campaign')}
                  className="w-full min-h-[40px] py-2 rounded-full bg-[#ED1E79] text-white text-xs font-bold cursor-pointer"
                >
                  Crear mi primera campaña ahora
                </button>
              </div>
            )}

            <form onSubmit={handleQuickLogin} className="space-y-3">
              <label className="block text-xs font-bold text-[#1E1E24]">
                WhatsApp de tu negocio
              </label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="tel"
                  value={loginWhatsapp}
                  onChange={(e) => setLoginWhatsapp(e.target.value)}
                  placeholder="+51 984 123 456"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]"
                />
              </div>

              {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}

              <button
                type="submit"
                disabled={checkingLogin}
                className="w-full min-h-[44px] py-3 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{checkingLogin ? 'Buscando...' : 'Entrar a mi panel'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5E7EB] flex flex-col gap-2.5 text-center">
            <button
              type="button"
              onClick={() => navigate('/create-campaign')}
              className="w-full min-h-[44px] py-2.5 rounded-full border border-[#ED1E79]/30 bg-[#FDF2F7] text-[#ED1E79] text-xs font-extrabold hover:bg-[#FCE7F1] transition-colors cursor-pointer"
            >
              ¿Eres nuevo? Crear mi primera campaña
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1E24] font-sans pb-28 lg:pb-12">
      <PortalHeader
        portalType="business"
        displayName={businessAccount.brandName}
        subtitle={businessAccount.whatsapp || businessAccount.email}
        tabs={BUSINESS_TABS}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={() => {
          signOutSession();
          navigate('/');
        }}
        primaryAction={{
          label: '+ Nueva campaña',
          onClick: () => navigate('/create-campaign'),
        }}
      />

      <main className="container-custom px-4 sm:px-6 py-7 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1">
              Campañas activas
            </p>
            <p className="text-2xl font-black text-[#1E1E24] tabular-nums">
              {campaigns.length}
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1">
              Presupuesto total
            </p>
            <p className="text-2xl font-black text-[#ED1E79] tabular-nums">
              S/ {totalBudget.toLocaleString('es-PE')}
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1">
              Creadores en red
            </p>
            <p className="text-2xl font-black text-[#5C2483] tabular-nums">
              {creators.length}
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1">
              Estado de pago
            </p>
            <p className="text-sm font-extrabold text-emerald-700 inline-flex items-center gap-1 mt-1">
              <ShieldCheck size={16} />
              Escrow activo
            </p>
          </div>
        </div>

        {/* TAB 1: MIS CAMPAÑAS */}
        {activeTab === 'campanas' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24]">
                  Mis Campañas
                </h1>
                <p className="text-xs sm:text-sm text-[#52525B]">
                  Revisa el estado de cada solicitud y abre los creadores recomendados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/create-campaign')}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={15} />
                <span>Nueva campaña</span>
              </button>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <div key={i} className="h-44 rounded-2xl bg-zinc-200/70 animate-pulse" />
                ))}
              </div>
            ) : campaigns.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center max-w-xl mx-auto">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FDF2F7] text-[#ED1E79] flex items-center justify-center mb-3">
                  <Building2 size={22} />
                </div>
                <h2 className="text-lg font-black text-[#1E1E24] mb-1">
                  Aún no tienes campañas activas
                </h2>
                <p className="text-sm text-[#52525B] mb-5">
                  Lanza tu primera campaña en 2 minutos para recibir creadores de tu ciudad y rubro.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/create-campaign')}
                  className="min-h-[44px] px-6 py-3 rounded-full bg-[#ED1E79] text-white text-xs font-bold cursor-pointer"
                >
                  Crear mi primera campaña
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {campaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDF2F7] text-[#ED1E79] mb-2">
                            <Sparkles size={11} />
                            Buscando creadores
                          </span>
                          <h3 className="text-base font-extrabold text-[#1E1E24]">
                            {camp.brand_name || camp.title}
                          </h3>
                        </div>
                        <span className="text-sm font-black text-[#1E1E24] bg-[#F7F7F9] px-3 py-1 rounded-xl tabular-nums shrink-0">
                          S/ {Number(camp.estimated_budget || 0).toLocaleString('es-PE')}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-[#52525B]">
                        <span className="inline-flex items-center gap-1 bg-[#F7F7F9] px-2.5 py-1 rounded-lg font-semibold">
                          <MapPin size={12} className="text-[#ED1E79]" />
                          {camp.region}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-[#F7F7F9] px-2.5 py-1 rounded-lg font-semibold">
                          {camp.category || camp.product_service}
                        </span>
                        {Array.isArray(camp.target_platforms) &&
                          camp.target_platforms.map((plat: string) => (
                            <span
                              key={plat}
                              className="bg-[#F5EFFA] text-[#5C2483] px-2.5 py-1 rounded-lg font-bold"
                            >
                              {plat}
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#71717A] inline-flex items-center gap-1">
                        <Clock size={12} />
                        Propuesta en menos de 24h
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/campaign/${camp.id}/match`)}
                        className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-[#1E1E24] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Ver match</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: EXPLORAR CREADORES */}
        {activeTab === 'explorar' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24]">
                  Creadores disponibles
                </h1>
                <p className="text-xs sm:text-sm text-[#52525B]">
                  Talento verificado ordenado por afinidad con tus campañas.
                </p>
              </div>
              {activeCampaign && (
                <button
                  type="button"
                  onClick={() => navigate(`/campaign/${activeCampaign.id}/match`)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#ED1E79] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Abrir comparador completo</span>
                  <ExternalLink size={13} />
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {creators.slice(0, 9).map((cr) => (
                <div
                  key={cr.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl lanzate-gradient text-white font-black text-xs flex items-center justify-center shrink-0">
                      {(cr.name || 'CR').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1E1E24] truncate">
                        {cr.name}
                      </p>
                      <p className="text-xs font-bold text-[#5C2483] truncate">
                        @{cr.handle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-full bg-[#F7F7F9] font-semibold text-[#1E1E24]">
                      {cr.location}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F5EFFA] font-semibold text-[#5C2483]">
                      {cr.specialty}
                    </span>
                    {cr.followers && (
                      <span className="px-2.5 py-1 rounded-full bg-[#FDF2F7] font-bold text-[#ED1E79]">
                        {cr.followers} seg.
                      </span>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between">
                    <span className="text-sm font-black text-[#1E1E24] tabular-nums">
                      {cr.priceRange || `S/ ${cr.priceMin || 150}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/creator/${cr.id}`)}
                      className="min-h-[44px] md:min-h-0 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#F7F7F9] text-xs font-bold text-[#1E1E24] cursor-pointer"
                    >
                      Ver perfil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ENTREGAS Y APROBACIÓN */}
        {activeTab === 'entregas' && (
          <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79] mb-3">
              <Video size={14} />
              Control antes de publicar
            </span>
            <h2 className="text-xl font-black text-[#1E1E24] mb-2">
              Revisión de videos y entregas
            </h2>
            <p className="text-sm text-[#52525B] mb-6">
              Cuando selecciones a un creador para tu campaña, aquí aparecerán sus borradores de video para que los apruebes antes de publicarse.
            </p>

            <div className="grid sm:grid-cols-3 gap-3 mb-6">
              {[
                { title: '1. Creador graba', sub: 'Siguiendo el brief de tu marca' },
                { title: '2. Revisas aquí', sub: 'Pides ajustes o das OK final' },
                { title: '3. Se publica', sub: 'Solo entonces se libera el pago' },
              ].map((step) => (
                <div key={step.title} className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4">
                  <p className="text-xs font-extrabold text-[#1E1E24] mb-1">{step.title}</p>
                  <p className="text-[11px] text-[#52525B]">{step.sub}</p>
                </div>
              ))}
            </div>

            {activeCampaign ? (
              <button
                type="button"
                onClick={() => navigate(`/campaign/${activeCampaign.id}/match`)}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Elegir creadores para {activeCampaign.brand_name || activeCampaign.title}</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/create-campaign')}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold cursor-pointer"
              >
                Lanzar campaña primero
              </button>
            )}
          </div>
        )}

        {/* TAB 4: GARANTÍA ESCROW */}
        {activeTab === 'pagos' && (
          <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 max-w-3xl space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483] mb-3">
                <ShieldCheck size={14} />
                Pago protegido (Escrow)
              </span>
              <h2 className="text-xl font-black text-[#1E1E24] mb-2">
                Tu inversión protegida al 100%
              </h2>
              <p className="text-sm text-[#52525B]">
                El pago queda resguardado en garantía y únicamente se entrega al creador cuando apruebas la entrega final.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4">
                <Lock size={16} className="text-[#5C2483] mb-2" />
                <p className="text-[11px] font-bold text-[#52525B]">En garantía</p>
                <p className="text-lg font-black text-[#1E1E24] tabular-nums">
                  S/ {totalBudget.toLocaleString('es-PE')}
                </p>
              </div>
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4">
                <CheckCircle2 size={16} className="text-emerald-600 mb-2" />
                <p className="text-[11px] font-bold text-[#52525B]">Liberado</p>
                <p className="text-lg font-black text-[#1E1E24] tabular-nums">S/ 0</p>
              </div>
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <p className="text-[11px] font-bold text-[#52525B]">Asesoría directa</p>
                <a
                  href={BRAND_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-extrabold text-[#ED1E79] hover:underline mt-2 inline-flex items-center gap-1"
                >
                  <span>Coordinar por WhatsApp</span>
                  <ArrowRight size={12} />
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Dock */}
      <div className="lg:hidden">
        <DynamicDock
          role="entrepreneur"
          items={[
            {
              id: 'campanas',
              label: 'Campañas',
              icon: 'home',
              active: activeTab === 'campanas',
              onClick: () => setActiveTab('campanas'),
            },
            {
              id: 'explorar',
              label: 'Creadores',
              icon: 'explore',
              active: activeTab === 'explorar',
              onClick: () => setActiveTab('explorar'),
            },
            {
              id: 'entregas',
              label: 'Entregas',
              icon: 'tracking',
              active: activeTab === 'entregas',
              onClick: () => setActiveTab('entregas'),
            },
            {
              id: 'pagos',
              label: 'Garantía',
              icon: 'security',
              active: activeTab === 'pagos',
              onClick: () => setActiveTab('pagos'),
            },
          ]}
        />
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo, useCallback, useRef, FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Users,
  ShieldCheck,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  Lock,
  Sparkles,
  Mail,
  Building2,
  ExternalLink,
  Video,
  MessageSquare,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAppStore } from '@entities/store';
import PortalHeader, { PortalTabItem } from '@widgets/navigation/PortalHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import ForgotPasswordBox from '@features/auth/ForgotPasswordBox';
import BrandLogo from '@shared/ui/BrandLogo';
import AccountPrivacyCard from '@shared/ui/AccountPrivacyCard';
import { BRAND_CONFIG } from '@shared/config/brand';
import { fetchWithTimeout } from '@shared/lib/fetchWithTimeout';

type BusinessTab = 'campanas' | 'explorar' | 'pagos';

interface CollaborationItem {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandName: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorSocialUrl?: string;
  creatorAvatarUrl?: string;
  identityProtected?: boolean;
  creatorSpecialty?: string;
  creatorLocation?: string;
  agreedPrice: number;
  status: 'applied' | 'selected' | 'submitted' | 'changes_requested' | 'approved';
  escrowStatus: 'pending' | 'pending_payment' | 'reserved' | 'verified' | 'released';
  videoUrl?: string;
  feedbackNote?: string;
  applicationMessage?: string;
  paymentReference?: string;
}

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

const BUSINESS_TABS: PortalTabItem<BusinessTab>[] = [
  { id: 'campanas', label: 'Campañas', icon: Briefcase },
  { id: 'explorar', label: 'Creadores', icon: Users },
  { id: 'pagos', label: 'Entregas y Pago', icon: ShieldCheck },
];

export default function BusinessPortal() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    businessAccount,
    setBusinessAccount,
    creatorAccount,
    signOutSession,
    setAuthTransitioning,
  } = useAppStore();

  const paramTab = searchParams.get('tab');
  const initialTab: BusinessTab =
    paramTab === 'explorar' || paramTab === 'pagos' ? paramTab : 'campanas';
  const [activeTab, setActiveTab] = useState<BusinessTab>(initialTab);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [creators, setCreators] = useState<any[]>([]);
  const [collaborations, setCollaborations] = useState<CollaborationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedbackInputs, setFeedbackInputs] = useState<Record<string, string>>({});
  const [paymentInputs, setPaymentInputs] = useState<Record<string, string>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [creatorSearch, setCreatorSearch] = useState('');
  const [showAllCreators, setShowAllCreators] = useState(false);

  // Quick inline login when entering /negocio directly without session
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [checkingLogin, setCheckingLogin] = useState(false);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);
  const lastGoogleLookupRef = useRef<string | null>(null);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'explorar' || tab === 'pagos' || tab === 'campanas') {
      setActiveTab(tab);
    } else if (!tab) {
      setActiveTab('campanas');
    }
  }, [searchParams]);

  const handleGoogleLookup = useCallback(
    async (user: { name: string; email: string; accessToken?: string }) => {
      const emailKey = (user.email || '').trim().toLowerCase();
      if (!emailKey || lastGoogleLookupRef.current === emailKey) return;
      lastGoogleLookupRef.current = emailKey;

      setCheckingLogin(true);
      setLoginError(null);
      setAuthTransitioning(true);
      let foundAccount = false;

      try {
        const res = await fetchWithTimeout('/api/auth/lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'entrepreneur',
            email: emailKey,
            oauthAccessToken: user.accessToken,
          }),
        });
        const json = await res.json();
        const matches = Array.isArray(json?.data) ? json.data : [];
        if (matches.length > 0) {
          const match = matches[0];
          foundAccount = true;
          setBusinessAccount({
            brandName: match.brand_name || match.title || user.name,
            whatsapp: '',
            email: user.email,
            latestCampaignId: match.id,
            token: json.token,
          });
        } else {
          setGoogleWelcome({ name: user.name, email: user.email });
        }
      } catch (err: any) {
        setLoginError(
          err?.name === 'AbortError'
            ? 'La conexión tardó demasiado. Intenta nuevamente.'
            : 'No pudimos consultar tus campañas. Intenta con tu correo electrónico o WhatsApp.'
        );
      } finally {
        setCheckingLogin(false);
        if (!foundAccount) {
          setAuthTransitioning(false);
        }
      }
    },
    [setAuthTransitioning, setBusinessAccount]
  );

  const selectTab = (tab: BusinessTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'campanas' ? {} : { tab }, { replace: true });
  };

  useEffect(() => {
    if (!businessAccount) {
      setHydrated(false);
      return;
    }
    let active = true;
    setLoading(true);
    setAuthTransitioning(true);

    Promise.all([
      fetchWithTimeout('/api/auth/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(businessAccount.token ? { Authorization: `Bearer ${businessAccount.token}` } : {}),
        },
        body: JSON.stringify({
          role: 'entrepreneur',
          whatsapp: businessAccount.whatsapp,
          email: businessAccount.email,
          campaignId: businessAccount.latestCampaignId,
        }),
      })
        .then((r) => r.json())
        .catch(() => ({ data: [] })),
      fetchWithTimeout('/api/creators', {
        headers: businessAccount.token
          ? { Authorization: `Bearer ${businessAccount.token}` }
          : undefined,
      })
        .then((r) => r.json())
        .catch(() => ({ data: [] })),
    ])
      .then(async ([campJson, creatorJson]) => {
        if (!active) return;
        const mine = Array.isArray(campJson?.data) ? campJson.data : [];
        setCampaigns(mine);
        setCreators(Array.isArray(creatorJson?.data) ? creatorJson.data : []);

        const ids = mine.map((c: any) => c.id).filter(Boolean);
        if (ids.length > 0 && businessAccount.token) {
          try {
            const colRes = await fetchWithTimeout(
              `/api/collaborations?campaignIds=${encodeURIComponent(ids.join(','))}`,
              {
                headers: {
                  Authorization: `Bearer ${businessAccount.token}`,
                },
              }
            );
            const colJson = await colRes.json();
            if (active && colJson?.success && Array.isArray(colJson.data)) {
              setCollaborations(colJson.data);
            }
          } catch {
            // Keep empty collaborations if table not created yet
          }
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setHydrated(true);
          setAuthTransitioning(false);
        }
      });

    return () => {
      active = false;
    };
  }, [businessAccount, setAuthTransitioning]);

  const activeCampaign = campaigns[0] || null;
  const totalBudget = useMemo(
    () => campaigns.reduce((sum, c) => sum + Number(c.estimated_budget || 0), 0),
    [campaigns]
  );

  const reservedSum = useMemo(
    () =>
      collaborations
        .filter((c) => c.escrowStatus === 'verified' || c.escrowStatus === 'reserved')
        .reduce((sum, c) => sum + Number(c.agreedPrice || 0), 0),
    [collaborations]
  );

  const releasedSum = useMemo(
    () =>
      collaborations
        .filter((c) => c.escrowStatus === 'released')
        .reduce((sum, c) => sum + Number(c.agreedPrice || 0), 0),
    [collaborations]
  );

  const pendingActionCount = useMemo(
    () => collaborations.filter((c) => c.status === 'applied' || c.status === 'submitted').length,
    [collaborations]
  );

  const handleInviteCreator = async (creator: any) => {
    if (!activeCampaign) {
      navigate('/create-campaign');
      return;
    }
    if (busyId === creator.id) return;
    setBusyId(creator.id);
    setActionNotice(null);
    try {
      const res = await fetch('/api/collaborations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(businessAccount?.token ? { Authorization: `Bearer ${businessAccount.token}` } : {}),
        },
        body: JSON.stringify({
          campaignId: activeCampaign.id,
          creatorId: creator.id,
          initiatedBy: 'business',
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        setCollaborations((prev) => {
          const exists = prev.some((p) => p.id === json.data.id);
          return exists
            ? prev.map((p) => (p.id === json.data.id ? json.data : p))
            : [json.data, ...prev];
        });
        setActionNotice(`Creador (${creator.displayAlias || creator.name || 'seleccionado'}) asignado. Confirma el pago en garantía para revelar su identidad.`);
        selectTab('pagos');
      } else {
        setActionNotice(json?.error || 'No se pudo invitar al creador.');
      }
    } catch {
      setActionNotice('Error de conexión al invitar creador.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCollabAction = async (
    collabId: string,
    action: 'select' | 'submit_payment_proof' | 'request_changes' | 'approve_release'
  ) => {
    if (busyId === collabId) return;
    if (action === 'submit_payment_proof' && (paymentInputs[collabId] || '').trim().length < 4) {
      setActionNotice('Ingresa el código de operación Yape/Plin o enlace de tu comprobante.');
      return;
    }
    if (action === 'request_changes' && !(feedbackInputs[collabId] || '').trim()) {
      setActionNotice('Indica brevemente qué ajuste necesita el video antes de pedir cambios.');
      return;
    }
    setBusyId(collabId);
    setActionNotice(null);
    try {
      const res = await fetch(`/api/collaborations/${encodeURIComponent(collabId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(businessAccount?.token ? { Authorization: `Bearer ${businessAccount.token}` } : {}),
        },
        body: JSON.stringify({
          action,
          feedbackNote: feedbackInputs[collabId],
          paymentReference: paymentInputs[collabId],
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        setCollaborations((prev) =>
          prev.map((item) => (item.id === collabId ? json.data : item))
        );
        if (action === 'select') {
          setActionNotice('Creador aceptado. Completa el pago en garantía para revelar su identidad.');
        } else if (action === 'submit_payment_proof') {
          setActionNotice('Comprobante enviado. Lánzate lo validará en minutos para desbloquear al creador.');
        } else if (action === 'request_changes') {
          setActionNotice('Solicitaste ajustes al creador.');
        } else {
          setActionNotice('Video aprobado y pago liberado correctamente.');
        }
      } else {
        setActionNotice(json?.error || 'No se pudo actualizar el estado.');
      }
    } catch {
      setActionNotice('Error de red al actualizar la entrega.');
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickLogin = async (e: FormEvent) => {
    e.preventDefault();
    const rawId = loginIdentifier.trim();
    const isEmail = rawId.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawId);
    const phoneKey = !rawId.startsWith('@') ? normalizePhone(rawId) : '';
    if (!isEmail && phoneKey.length < 6) {
      setLoginError('Ingresa un correo electrónico válido o el número de WhatsApp de tu negocio.');
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError('Ingresa tu contraseña para entrar a tu panel.');
      return;
    }

    setCheckingLogin(true);
    setLoginError(null);
    setAuthTransitioning(true);
    let foundAccount = false;

    try {
      const res = await fetchWithTimeout('/api/auth/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'entrepreneur',
          identifier: rawId,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setLoginError(json?.error || 'Credenciales incorrectas.');
        return;
      }
      const matches = Array.isArray(json?.data) ? json.data : [];
      if (matches.length === 0) {
        setLoginError('No encontramos campañas registradas con ese correo o WhatsApp.');
      } else {
        const first = matches[0];
        foundAccount = true;
        setBusinessAccount({
          brandName: first.brand_name || first.title || 'Mi Marca',
          whatsapp: isEmail ? '' : rawId,
          email: isEmail ? rawId.toLowerCase() : undefined,
          latestCampaignId: first.id,
          token: json.token,
        });
      }
    } catch (err: any) {
      setLoginError(
        err?.name === 'AbortError'
          ? 'La conexión tardó demasiado. Intenta nuevamente.'
          : 'No pudimos conectar con el servidor. Intenta nuevamente.'
      );
    } finally {
      setCheckingLogin(false);
      if (!foundAccount) {
        setAuthTransitioning(false);
      }
    }
  };

  // Portal Gate if no Business Session
  if (!businessAccount) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-4 sm:p-5 font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <BrandLogo size="sm" />
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79]">
              Portal Negocios
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight mb-1">
            Ingresa a tu Panel de Marca
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] mb-4">
            Gestiona tus campañas, elige creadores ideales y aprueba tus videos.
          </p>

          {/* Visible register CTA above the fold */}
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/25 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1E1E24]">
              ¿Aún no tienes cuenta?
            </span>
            <button
              type="button"
              onClick={() => navigate('/create-campaign')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold shrink-0 cursor-pointer hover:bg-[#D41669]"
            >
              <span>Crear campaña</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {creatorAccount && (
            <div className="mb-4 p-3 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#5C2483]">Sesión activa como Creador</p>
                <p className="text-[11px] text-[#52525B] truncate">@{creatorAccount.handle}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/creador')}
                className="px-3 py-1.5 rounded-full bg-[#5C2483] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Ir a mi Panel de Creador
              </button>
            </div>
          )}

          <div className="space-y-3">
            <GoogleSignInButton
              intent="business-portal"
              label="Entrar con Google"
              onSuccess={handleGoogleLookup}
            />

            {googleWelcome && (
              <div className="p-3.5 rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/25 space-y-2">
                <p className="text-xs font-extrabold text-[#1E1E24]">
                  ¡Hola, {googleWelcome.name}!
                </p>
                <p className="text-[11px] text-[#52525B]">
                  Aún no encontramos campañas con <strong>{googleWelcome.email}</strong>. Crea tu primera campaña en 2 minutos o busca abajo con tu correo o WhatsApp.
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

            {forgotMode ? (
              <ForgotPasswordBox
                role="entrepreneur"
                onBack={() => {
                  setForgotMode(false);
                  setLoginError(null);
                }}
              />
            ) : (
            <form onSubmit={handleQuickLogin} className="space-y-3">
              <div>
                <label htmlFor="business-login-identifier" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Correo electrónico o WhatsApp
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="business-login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="hola@tunegocio.com o 984 123 456"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="business-login-password" className="block text-xs font-bold text-[#1E1E24]">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError(null);
                      setForgotMode(true);
                    }}
                    className="text-[11px] font-bold text-[#ED1E79] hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="business-login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#1E1E24] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}

              <button
                type="submit"
                disabled={checkingLogin}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{checkingLogin ? 'Ingresando...' : 'Entrar a mi panel'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E5E7EB] text-center">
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

  if (!hydrated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1E24] font-sans pb-32 lg:pb-12">
      <PortalHeader
        portalType="business"
        displayName={businessAccount.brandName}
        subtitle={businessAccount.whatsapp || businessAccount.email}
        tabs={BUSINESS_TABS}
        activeTab={activeTab}
        onSelectTab={selectTab}
        onSignOut={() => {
          signOutSession();
          navigate('/');
        }}
        primaryAction={{
          label: '+ Nueva campaña',
          onClick: () => navigate('/create-campaign'),
        }}
      />

      <main className="container-custom px-4 sm:px-6 py-6 space-y-5">
        {actionNotice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              {actionNotice}
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-emerald-700 hover:underline cursor-pointer shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* TAB 1: MIS CAMPAÑAS */}
        {activeTab === 'campanas' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24]">
                  Mis Campañas
                </h1>
                <p className="text-xs sm:text-sm text-[#52525B]">
                  {campaigns.length} {campaigns.length === 1 ? 'activa' : 'activas'} ·{' '}
                  <strong className="text-[#1E1E24]">
                    S/ {totalBudget.toLocaleString('es-PE')}
                  </strong>{' '}
                  presupuesto
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/create-campaign')}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus size={15} />
                <span>Nueva</span>
              </button>
            </div>

            {pendingActionCount > 0 && (
              <button
                type="button"
                onClick={() => selectTab('pagos')}
                className="w-full text-left bg-[#FDF2F7] border border-[#ED1E79]/25 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-xs font-extrabold text-[#1E1E24]">
                  Tienes {pendingActionCount}{' '}
                  {pendingActionCount === 1
                    ? 'postulación o entrega por revisar'
                    : 'postulaciones o entregas por revisar'}
                </span>
                <span className="text-xs font-extrabold text-[#ED1E79] inline-flex items-center gap-1 shrink-0">
                  Revisar <ArrowRight size={13} />
                </span>
              </button>
            )}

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
                {campaigns.map((camp) => {
                  const campCollabs = collaborations.filter((c) => c.campaignId === camp.id);
                  return (
                    <div
                      key={camp.id}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDF2F7] text-[#ED1E79] mb-2">
                              <Sparkles size={11} />
                              {campCollabs.length > 0
                                ? `${campCollabs.length} creador(es) vinculados`
                                : 'Buscando creadores'}
                            </span>
                            <h3 className="text-base font-extrabold text-[#1E1E24] truncate">
                              {camp.brand_name || camp.title}
                            </h3>
                          </div>
                          <span className="text-sm font-black text-[#1E1E24] bg-[#F7F7F9] px-3 py-1 rounded-xl tabular-nums shrink-0">
                            S/ {Number(camp.estimated_budget || 0).toLocaleString('es-PE')}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-xs text-[#52525B]">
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
                          className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-[#1E1E24] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Ver creadores</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <AccountPrivacyCard
              role="entrepreneur"
              endpoint="/api/campaigns/account"
              token={businessAccount.token}
              onDeleted={() => {
                signOutSession();
                navigate('/');
              }}
            />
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
                  {creators.length} perfiles verificados listos para grabar.
                </p>
              </div>
              {activeCampaign && (
                <button
                  type="button"
                  onClick={() => navigate(`/campaign/${activeCampaign.id}/match`)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#ED1E79] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Comparar para mi campaña</span>
                  <ExternalLink size={13} />
                </button>
              )}
            </div>

            {creators.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <input
                  id="business-creator-search"
                  name="creatorSearch"
                  type="search"
                  value={creatorSearch}
                  onChange={(e) => {
                    setCreatorSearch(e.target.value);
                    setShowAllCreators(false);
                  }}
                  placeholder="Buscar por alias, ciudad o especialidad..."
                  aria-label="Buscar creadores"
                  className="w-full sm:max-w-sm px-4 py-2.5 rounded-full border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]"
                />
                {creators.length > 9 && !creatorSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => setShowAllCreators((v) => !v)}
                    className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-full border border-[#E5E7EB] bg-white text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer self-start sm:self-auto"
                  >
                    {showAllCreators ? 'Ver menos' : `Ver todos (${creators.length})`}
                  </button>
                )}
              </div>
            )}

            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-40 rounded-2xl bg-zinc-200/70 animate-pulse" />
                ))}
              </div>
            ) : creators.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center max-w-xl mx-auto">
                <p className="text-base font-extrabold text-[#1E1E24] mb-1">
                  Aún estamos sumando creadores en tu ciudad
                </p>
                <p className="text-xs text-[#52525B] mb-5">
                  Te enviaremos una selección personalizada por WhatsApp en menos de 24h.
                </p>
                <a
                  href={BRAND_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold"
                >
                  Hablar con asesor
                </a>
              </div>
            ) : (
              (() => {
                const q = creatorSearch.trim().toLowerCase();
                const filteredCreators = q
                  ? creators.filter((cr) =>
                      `${cr.displayAlias || ''} ${cr.location || ''} ${cr.specialty || ''} ${cr.bio || ''}`
                        .toLowerCase()
                        .includes(q)
                    )
                  : showAllCreators
                    ? creators
                    : creators.slice(0, 9);

                return filteredCreators.length === 0 ? (
                  <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center max-w-lg mx-auto space-y-3">
                    <p className="text-sm font-extrabold text-[#1E1E24]">
                      No encontramos creadores con "{creatorSearch}"
                    </p>
                    <button
                      type="button"
                      onClick={() => setCreatorSearch('')}
                      className="min-h-[44px] px-5 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
                    >
                      Limpiar búsqueda
                    </button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCreators.map((cr) => {
                      const alreadyLinked = collaborations.some((c) => c.creatorId === cr.id);
                      const isUnlocked = cr.identityProtected === false;
                      const aliasLabel = isUnlocked
                        ? cr.name || cr.displayAlias || 'Creador verificado'
                        : cr.displayAlias || 'Creador verificado';
                      const videoCount = Array.isArray(cr.portfolioVideos) ? cr.portfolioVideos.length : 0;
                      return (
                        <div
                          key={cr.id}
                          className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            {cr.avatarUrl ? (
                              <div className="w-11 h-11 rounded-2xl overflow-hidden border border-[#E5E7EB] shrink-0 relative bg-[#F7F7F9]">
                                <img
                                  src={cr.avatarUrl}
                                  alt={aliasLabel}
                                  className={`w-full h-full object-cover ${
                                    isUnlocked ? '' : 'blur-[3px] scale-110'
                                  }`}
                                />
                              </div>
                            ) : (
                              <div className="w-11 h-11 rounded-2xl lanzate-gradient text-white font-black text-xs flex items-center justify-center shrink-0">
                                {aliasLabel.trim().slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-[#1E1E24] truncate">
                                {aliasLabel}
                              </p>
                              {isUnlocked && cr.handle ? (
                                <div className="flex items-center gap-2 text-[11px] font-bold text-[#5C2483] truncate">
                                  <span>@{cr.handle}</span>
                                  {cr.socialUrl && (
                                    <a
                                      href={cr.socialUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-0.5 text-[#047857] hover:underline"
                                    >
                                      <span>Perfil</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  )}
                                </div>
                              ) : (
                                <p className="text-[11px] font-bold text-[#5C2483] inline-flex items-center gap-1 truncate">
                                  <Lock size={10} />
                                  <span>Identidad protegida</span>
                                </p>
                              )}
                            </div>
                          </div>

                          {cr.bio && (
                            <p className="text-xs text-[#52525B] line-clamp-2 leading-relaxed">
                              {cr.bio}
                            </p>
                          )}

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
                            {videoCount > 0 && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 font-bold text-emerald-700 inline-flex items-center gap-1">
                                <Video size={10} />
                                {videoCount} muestra(s)
                              </span>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between gap-2">
                            <span className="text-sm font-black text-[#1E1E24] tabular-nums">
                              {cr.priceRange || `S/ ${cr.priceMin || 150}`}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => navigate(`/creator/${cr.id}`)}
                                className="min-h-[44px] md:min-h-0 px-3 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#F7F7F9] text-xs font-bold text-[#1E1E24] cursor-pointer"
                              >
                                Ficha
                              </button>
                              <button
                                type="button"
                                disabled={alreadyLinked || busyId === cr.id}
                                onClick={() => handleInviteCreator(cr)}
                                className={`min-h-[44px] md:min-h-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                                  alreadyLinked
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                    : 'bg-[#ED1E79] hover:bg-[#D41669] text-white cursor-pointer'
                                }`}
                              >
                                {alreadyLinked
                                  ? 'Elegido'
                                  : busyId === cr.id
                                    ? '...'
                                    : 'Elegir'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        )}

        {/* TAB 3: ENTREGAS Y PAGO (ESCROW) UNIFICADO */}
        {activeTab === 'pagos' && (
          <div className="max-w-3xl space-y-5">
            {/* Compact Escrow Strip */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center shrink-0">
                  <Lock size={18} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B]">
                    Reservado en garantía
                  </p>
                  <p className="text-xl font-black text-[#1E1E24] tabular-nums">
                    S/ {reservedSum.toLocaleString('es-PE')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[#71717A] block">Liberado</span>
                  <span className="font-extrabold text-emerald-700 inline-flex items-center gap-1 tabular-nums">
                    <CheckCircle2 size={13} />
                    S/ {releasedSum.toLocaleString('es-PE')}
                  </span>
                </div>
                <a
                  href={BRAND_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#FDF2F7] text-[#ED1E79] font-extrabold inline-flex items-center gap-1 hover:bg-[#FCE7F1]"
                >
                  <span>Soporte</span>
                  <ArrowRight size={12} />
                </a>
              </div>
            </div>

            {collaborations.length > 0 ? (
              <div className="space-y-3">
                <h2 className="text-lg font-black text-[#1E1E24]">
                  Colaboraciones y entregas ({collaborations.length})
                </h2>

                {collaborations.map((col) => (
                  <div
                    key={col.id}
                    className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {col.creatorAvatarUrl && (
                          <div className="w-11 h-11 rounded-2xl overflow-hidden border border-[#E5E7EB] shrink-0 bg-[#F7F7F9]">
                            <img
                              src={col.creatorAvatarUrl}
                              alt={col.creatorName}
                              className={`w-full h-full object-cover ${
                                col.identityProtected === false ? '' : 'blur-[3px] scale-110'
                              }`}
                            />
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-bold text-[#52525B] mb-0.5">
                            {col.brandName} · S/ {col.agreedPrice.toLocaleString('es-PE')}
                          </p>
                          <h3 className="text-base font-extrabold text-[#1E1E24] flex flex-wrap items-center gap-1.5">
                            <span>{col.creatorName}</span>
                            {col.identityProtected === false && col.creatorHandle ? (
                              <>
                                <span className="text-[#5C2483] font-bold">@{col.creatorHandle}</span>
                                {col.creatorSocialUrl && (
                                  <a
                                    href={col.creatorSocialUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] hover:underline"
                                  >
                                    <span>Ver red</span>
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#52525B] bg-[#F7F7F9] px-2 py-0.5 rounded-full">
                                <Lock size={10} />
                                Identidad protegida
                              </span>
                            )}
                          </h3>
                          {(col.creatorSpecialty || col.creatorLocation) && (
                            <p className="text-xs text-[#52525B]">
                              {col.creatorSpecialty} · {col.creatorLocation}
                            </p>
                          )}
                          {col.applicationMessage && (
                            <p className="mt-2 text-xs text-[#1E1E24] bg-[#F5EFFA]/70 border border-[#5C2483]/15 rounded-xl px-3 py-2 italic">
                              "{col.applicationMessage}"
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          col.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : col.escrowStatus === 'pending_payment'
                              ? 'bg-amber-50 text-amber-800'
                              : col.status === 'submitted'
                                ? 'bg-[#FDF2F7] text-[#ED1E79]'
                                : 'bg-[#F5EFFA] text-[#5C2483]'
                        }`}
                      >
                        {col.status === 'applied' && 'Postuló a tu campaña'}
                        {col.status === 'selected' &&
                          col.escrowStatus === 'pending_payment' &&
                          'Pendiente de validar pago'}
                        {col.status === 'selected' &&
                          (col.escrowStatus === 'verified' || col.escrowStatus === 'reserved') &&
                          'Pago verificado · En grabación'}
                        {col.status === 'changes_requested' && 'Ajustes solicitados'}
                        {col.status === 'submitted' && 'Video listo para revisar'}
                        {col.status === 'approved' && 'Aprobado · Pago liberado'}
                      </span>
                    </div>

                    {col.status === 'applied' && (
                      <div className="pt-2 border-t border-[#F1F1F4] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-[#52525B]">
                          Acepta este creador y deposita S/ {col.agreedPrice} en garantía para desbloquear su identidad.
                        </span>
                        <button
                          type="button"
                          disabled={busyId === col.id}
                          onClick={() => handleCollabAction(col.id, 'select')}
                          className="min-h-[44px] px-4 py-2 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-xs font-bold cursor-pointer"
                        >
                          {busyId === col.id ? 'Procesando...' : `Aceptar y pagar S/ ${col.agreedPrice}`}
                        </button>
                      </div>
                    )}

                    {col.escrowStatus === 'pending_payment' && col.status === 'selected' && (
                      <div className="pt-3 border-t border-[#F1F1F4] bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-extrabold text-[#1E1E24]">
                            Deposita S/ {col.agreedPrice} en garantía para revelar el perfil real
                          </p>
                          <span className="text-[11px] font-bold text-amber-800">
                            Yape / Plin oficial: 930 947 612
                          </span>
                        </div>
                        {col.paymentReference ? (
                          <p className="text-xs text-amber-900 font-semibold">
                            Comprobante enviado (<span className="font-mono">{col.paymentReference}</span>). Nuestro equipo lo está verificando para desbloquear al creador.
                          </p>
                        ) : (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={paymentInputs[col.id] || ''}
                              onChange={(e) =>
                                setPaymentInputs((prev) => ({
                                  ...prev,
                                  [col.id]: e.target.value,
                                }))
                              }
                              placeholder="Código de operación Yape/Plin (ej. OP-123456)..."
                              className="flex-1 px-3.5 py-2.5 rounded-full border border-[#E5E7EB] bg-white text-xs text-[#1E1E24] focus:outline-none focus:border-[#ED1E79]"
                            />
                            <button
                              type="button"
                              disabled={busyId === col.id}
                              onClick={() => handleCollabAction(col.id, 'submit_payment_proof')}
                              className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-xs font-bold cursor-pointer shrink-0"
                            >
                              {busyId === col.id ? 'Enviando...' : 'Enviar comprobante'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {(col.escrowStatus === 'verified' || col.escrowStatus === 'reserved') &&
                      (col.status === 'selected' || col.status === 'changes_requested') && (
                        <p className="text-xs text-[#52525B] bg-[#FAFAFC] rounded-xl px-3.5 py-2.5 border border-[#E5E7EB]">
                          {col.status === 'changes_requested'
                            ? `Ajustes enviados: "${col.feedbackNote}". Esperando nueva entrega.`
                            : 'Pago verificado: la identidad del creador ya está revelada y está preparando tu video.'}
                        </p>
                      )}

                    {col.status === 'submitted' && (
                      <div className="pt-2 border-t border-[#F1F1F4] space-y-3">
                        {col.videoUrl && (
                          <a
                            href={col.videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-extrabold text-[#5C2483] bg-[#F5EFFA] px-3.5 py-2 rounded-xl hover:underline"
                          >
                            <Video size={14} />
                            <span>Ver borrador de video enviado</span>
                            <ExternalLink size={12} />
                          </a>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <MessageSquare
                              size={14}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                            />
                            <input
                              type="text"
                              value={feedbackInputs[col.id] || ''}
                              onChange={(e) =>
                                setFeedbackInputs((prev) => ({
                                  ...prev,
                                  [col.id]: e.target.value,
                                }))
                              }
                              placeholder="Describe el ajuste (ej. cambiar primer texto)..."
                              className="w-full pl-9 pr-3 py-2.5 rounded-full border border-[#E5E7EB] bg-[#F7F7F9] text-xs text-[#1E1E24] focus:outline-none focus:border-[#5C2483]"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={busyId === col.id}
                            onClick={() => handleCollabAction(col.id, 'request_changes')}
                            className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
                          >
                            Pedir cambio
                          </button>
                          <button
                            type="button"
                            disabled={busyId === col.id}
                            onClick={() => handleCollabAction(col.id, 'approve_release')}
                            className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            {busyId === col.id ? 'Liberando...' : 'Aprobar y liberar pago'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State with Clear 3-Step Flow */
              <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79] mb-2.5">
                    <Video size={13} />
                    Aprobación y liberación
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-[#1E1E24] mb-1">
                    Tus videos por aprobar
                  </h2>
                  <p className="text-xs sm:text-sm text-[#52525B]">
                    Elige un creador o acepta una postulación para reservar el Escrow; solo se libera cuando apruebes el video borrador.
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  {[
                    { title: '1. Eliges creador', sub: 'Reservas el pago en garantía' },
                    { title: '2. Revisas borrador', sub: 'Pides cambios o das OK' },
                    { title: '3. Pago liberado', sub: 'Se entrega al publicar' },
                  ].map((step) => (
                    <div
                      key={step.title}
                      className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5"
                    >
                      <p className="text-xs font-extrabold text-[#1E1E24] mb-0.5">{step.title}</p>
                      <p className="text-[11px] text-[#52525B]">{step.sub}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => selectTab('explorar')}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Explorar creadores ahora</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Dock — 3 clean evenly distributed tabs */}
      <div className="lg:hidden">
        <DynamicDock
          role="entrepreneur"
          items={[
            {
              id: 'campanas',
              label: 'Campañas',
              icon: 'home',
              active: activeTab === 'campanas',
              onClick: () => selectTab('campanas'),
            },
            {
              id: 'explorar',
              label: 'Creadores',
              icon: 'explore',
              active: activeTab === 'explorar',
              onClick: () => selectTab('explorar'),
            },
            {
              id: 'pagos',
              label: 'Pagos',
              icon: 'security',
              active: activeTab === 'pagos',
              onClick: () => selectTab('pagos'),
            },
          ]}
        />
      </div>
    </div>
  );
}

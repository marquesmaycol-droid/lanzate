import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Building2,
  Video,
  Mail,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';
import BrandLogo from '@shared/ui/BrandLogo';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import ForgotPasswordBox from '@features/auth/ForgotPasswordBox';
import { fetchWithTimeout } from '@shared/lib/fetchWithTimeout';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterCreator: () => void;
  onRegisterPyme: () => void;
  setRole: (role: UserRole) => void;
}

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

export default function AuthModal({
  isOpen,
  onClose,
  onRegisterCreator,
  onRegisterPyme,
  setRole,
}: AuthModalProps) {
  const navigate = useNavigate();
  const storeRole = useAppStore((s) => s.role);
  const setBusinessAccount = useAppStore((s) => s.setBusinessAccount);
  const setCreatorAccount = useAppStore((s) => s.setCreatorAccount);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);
  const [tab, setTab] = useState<'entrepreneur' | 'influencer'>(storeRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundCampaigns, setFoundCampaigns] = useState<any[] | null>(null);
  const [foundCreator, setFoundCreator] = useState<any | null>(null);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);
  const lastLookupRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTab(storeRole);
    setPassword('');
    setShowPassword(false);
    setForgotMode(false);
    setError(null);
    setFoundCampaigns(null);
    setFoundCreator(null);
    setGoogleWelcome(null);
    lastLookupRef.current = null;
  }, [isOpen, storeRole]);

  const handleGoogleLoginLookup = useCallback(
    async (user: { email: string; name: string; accessToken?: string }) => {
      const emailKey = (user.email || '').trim().toLowerCase();
      if (!emailKey) return;
      const lookupKey = `${tab}:${emailKey}`;
      if (lastLookupRef.current === lookupKey) return;
      lastLookupRef.current = lookupKey;

      setLoading(true);
      setError(null);
      setGoogleWelcome(null);
      setAuthTransitioning(true);
      let navigatedToPortal = false;
      try {
        if (tab === 'entrepreneur') {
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
            const first = matches[0];
            setRole('entrepreneur');
            setBusinessAccount({
              brandName: first.brand_name || first.title || user.name,
              whatsapp: '',
              email: user.email,
              latestCampaignId: first.id,
              token: json.token,
            });
            navigatedToPortal = true;
            onClose();
            navigate('/negocio');
          } else {
            setGoogleWelcome({ name: user.name, email: user.email });
          }
        } else {
          const res = await fetchWithTimeout('/api/auth/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              role: 'influencer',
              email: emailKey,
              oauthAccessToken: user.accessToken,
            }),
          });
          const json = await res.json();
          const match = json?.data || null;
          if (match) {
            setRole('influencer');
            setCreatorAccount({ ...match, email: user.email, token: json.token });
            navigatedToPortal = true;
            onClose();
            navigate('/creador');
          } else {
            setGoogleWelcome({ name: user.name, email: user.email });
          }
        }
      } catch (err: any) {
        setError(
          err?.name === 'AbortError'
            ? 'La conexión tardó demasiado. Intenta nuevamente.'
            : 'No pudimos consultar tus registros con Google. Intenta por WhatsApp.'
        );
      } finally {
        setLoading(false);
        if (!navigatedToPortal) {
          setAuthTransitioning(false);
        }
      }
    },
    [tab, navigate, onClose, setAuthTransitioning, setBusinessAccount, setCreatorAccount, setRole]
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const isEntrepreneur = tab === 'entrepreneur';

  const handleSwitchTab = (next: 'entrepreneur' | 'influencer') => {
    setTab(next);
    setPassword('');
    setShowPassword(false);
    setForgotMode(false);
    setError(null);
    setFoundCampaigns(null);
    setFoundCreator(null);
    setGoogleWelcome(null);
    lastLookupRef.current = null;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const rawId = identifier.trim();
    const isEmail = rawId.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawId);
    const phoneKey = !rawId.startsWith('@') ? normalizePhone(rawId) : '';
    if (!isEmail && phoneKey.length < 6) {
      setError('Ingresa un correo electrónico válido o tu número de WhatsApp.');
      return;
    }

    if (!password.trim()) {
      setError('Ingresa tu contraseña para iniciar sesión.');
      return;
    }

    setLoading(true);
    setAuthTransitioning(true);
    let navigatedToPortal = false;

    try {
      const res = await fetchWithTimeout('/api/auth/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: tab, identifier: rawId, password }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.error || 'Credenciales incorrectas.');
        return;
      }

      if (isEntrepreneur) {
        const matches = Array.isArray(json?.data) ? json.data : [];
        if (matches.length === 0) {
          setError('No encontramos campañas con ese correo o WhatsApp todavía.');
          setFoundCampaigns(null);
        } else {
          const first = matches[0];
          setRole('entrepreneur');
          setBusinessAccount({
            brandName: first.brand_name || first.title || 'Mi Marca',
            whatsapp: isEmail ? '' : rawId,
            email: isEmail ? rawId.toLowerCase() : undefined,
            latestCampaignId: first.id,
            token: json.token,
          });
          navigatedToPortal = true;
          onClose();
          navigate('/negocio');
        }
      } else {
        const match = json?.data || null;
        if (!match) {
          setError('No encontramos un perfil con ese correo o WhatsApp todavía.');
          setFoundCreator(null);
        } else {
          setRole('influencer');
          setCreatorAccount({
            ...match,
            token: json.token,
            ...(isEmail ? { email: rawId.toLowerCase() } : { whatsapp: rawId }),
          });
          navigatedToPortal = true;
          onClose();
          navigate('/creador');
        }
      }
    } catch (err: any) {
      setError(
        err?.name === 'AbortError'
          ? 'La conexión tardó demasiado. Intenta nuevamente.'
          : 'No pudimos conectar con el servidor. Intenta nuevamente.'
      );
    } finally {
      setLoading(false);
      if (!navigatedToPortal) {
        setAuthTransitioning(false);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            className="bg-white rounded-[32px] max-w-3xl w-full max-h-[92vh] overflow-y-auto my-auto shadow-2xl border border-[#E5E7EB] grid md:grid-cols-12"
          >
          {/* Left: Clean Login Form */}
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="w-10 h-10 md:w-9 md:h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              <h2 id="auth-modal-title" className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight mb-0.5">
                Ingresa a tu cuenta
              </h2>
              <p className="text-xs text-[#52525B] mb-3.5">
                Entra con Google o con tu correo electrónico o WhatsApp.
              </p>

              {/* Role Tabs */}
              <div className="flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB] mb-3">
                <button
                  type="button"
                  onClick={() => handleSwitchTab('entrepreneur')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isEntrepreneur ? 'bg-[#ED1E79] text-white shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  <Building2 size={14} />
                  <span>Soy Negocio</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('influencer')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    !isEntrepreneur ? 'bg-[#5C2483] text-white shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  <Video size={14} />
                  <span>Soy Creador</span>
                </button>
              </div>

              {/* Register CTA visible above the fold without scrolling */}
              <div
                className={`mb-3.5 px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                  isEntrepreneur
                    ? 'bg-[#FDF2F7] border-[#ED1E79]/25'
                    : 'bg-[#F5EFFA] border-[#5C2483]/25'
                }`}
              >
                <span className="text-xs font-semibold text-[#1E1E24]">
                  ¿Aún no tienes cuenta?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (isEntrepreneur) onRegisterPyme();
                    else onRegisterCreator();
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-white text-xs font-bold shrink-0 cursor-pointer transition-opacity hover:opacity-95 ${
                    isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                  }`}
                >
                  <span>{isEntrepreneur ? 'Crear cuenta / campaña' : 'Registrarme gratis'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {/* Found State: Entrepreneur Campaigns */}
              {foundCampaigns ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                    <CheckCircle2 size={15} />
                    <span>Encontramos {foundCampaigns.length} solicitud(es) registradas</span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {foundCampaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className="p-3.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#1E1E24] truncate">
                            {camp.brand_name || camp.title}
                          </p>
                          <p className="text-[11px] text-[#52525B]">
                            {camp.product_service || camp.category} · {camp.region} · S/ {camp.estimated_budget}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate(`/campaign/${camp.id}/match`);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#ED1E79] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                        >
                          Ver creadores
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('entrepreneur');
                        onClose();
                        navigate('/negocio');
                      }}
                      className="flex-1 min-h-[44px] py-2.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold cursor-pointer"
                    >
                      Entrar a mi Panel de Marca
                    </button>
                    <button
                      type="button"
                      onClick={() => setFoundCampaigns(null)}
                      className="px-4 py-2.5 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
                    >
                      Otro número
                    </button>
                  </div>
                </div>
              ) : foundCreator ? (
                /* Found State: Creator Profile */
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                    <CheckCircle2 size={15} />
                    <span>¡Hola, {foundCreator.name}! Tu perfil está activo</span>
                  </div>
                  <div className="p-4 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] space-y-1">
                    <p className="text-sm font-extrabold text-[#1E1E24]">@{foundCreator.handle}</p>
                    <p className="text-xs text-[#52525B]">
                      {foundCreator.specialty} · {foundCreator.location}
                    </p>
                    <p className="text-xs font-bold text-[#5C2483]">
                      Tarifa: {foundCreator.priceRange || `S/ ${foundCreator.priceMin || 150}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('influencer');
                        onClose();
                        navigate('/creador');
                      }}
                      className="flex-1 min-h-[44px] py-2.5 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                    >
                      Entrar a mi Panel de Creador
                    </button>
                    <button
                      type="button"
                      onClick={() => setFoundCreator(null)}
                      className="px-4 py-2.5 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#52525B] cursor-pointer"
                    >
                      Cambiar
                    </button>
                  </div>
                </div>
              ) : forgotMode ? (
                <ForgotPasswordBox
                  role={tab}
                  onBack={() => {
                    setForgotMode(false);
                    setError(null);
                  }}
                />
              ) : (
                /* Login Form */
                <form onSubmit={handleLogin} className="space-y-3">
                  <GoogleSignInButton intent="auth-modal" onSuccess={handleGoogleLoginLookup} />

                  {googleWelcome && (
                    <div
                      className={`p-3 rounded-2xl border space-y-2 ${
                        isEntrepreneur
                          ? 'bg-[#FDF2F7] border-[#ED1E79]/25'
                          : 'bg-[#F5EFFA] border-[#5C2483]/25'
                      }`}
                    >
                      <p className="text-xs font-extrabold text-[#1E1E24]">
                        ¡Hola, {googleWelcome.name}! Tu cuenta Google ya está conectada.
                      </p>
                      <p className="text-[11px] text-[#52525B]">
                        {isEntrepreneur
                          ? `Aún no tienes campañas con ${googleWelcome.email}.`
                          : `Aún no tienes perfil de creador con ${googleWelcome.email}.`}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (isEntrepreneur) onRegisterPyme();
                          else onRegisterCreator();
                        }}
                        className={`w-full min-h-[40px] py-2 rounded-full text-white text-xs font-bold cursor-pointer ${
                          isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                        }`}
                      >
                        {isEntrepreneur
                          ? 'Lanzar mi primera campaña →'
                          : 'Completar mi perfil gratis →'}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-[11px] font-semibold text-[#71717A]">
                    <div className="flex-1 h-[1px] bg-[#E5E7EB]" />
                    <span>o ingresa con tu correo o número</span>
                    <div className="flex-1 h-[1px] bg-[#E5E7EB]" />
                  </div>

                  <div>
                    <label htmlFor="auth-identifier" className="block text-xs font-bold text-[#1E1E24] mb-1">
                      Correo electrónico o WhatsApp
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                      />
                      <input
                        id="auth-identifier"
                        name="identifier"
                        type="text"
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={isEntrepreneur ? 'hola@tunegocio.com o 984 123 456' : 'tu@correo.com o 984 123 456'}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 ${
                          isEntrepreneur
                            ? 'focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]'
                            : 'focus:ring-[#5C2483]/20 focus:border-[#5C2483]'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label htmlFor="auth-password" className="block text-xs font-bold text-[#1E1E24]">
                        Contraseña
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setForgotMode(true);
                        }}
                        className={`text-[11px] font-bold hover:underline cursor-pointer ${
                          isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
                        }`}
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                      />
                      <input
                        id="auth-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Tu contraseña"
                        className={`w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 ${
                          isEntrepreneur
                            ? 'focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]'
                            : 'focus:ring-[#5C2483]/20 focus:border-[#5C2483]'
                        }`}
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

                  {error && (
                    <div role="alert" className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold space-y-1.5">
                      <p>{error}</p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (isEntrepreneur) onRegisterPyme();
                          else onRegisterCreator();
                        }}
                        className={`font-extrabold underline cursor-pointer ${
                          isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
                        }`}
                      >
                        {isEntrepreneur
                          ? 'Crear mi primera campaña ahora →'
                          : 'Registrar mi perfil gratis ahora →'}
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-full text-white text-sm font-bold flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-50 cursor-pointer ${
                      isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                    }`}
                  >
                    <span>{loading ? 'Ingresando...' : 'Ingresar'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </div>

            {/* Footer Links */}
            <div className="mt-4 pt-3 border-t border-[#F1F1F4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71717A]">
              <div className="flex items-center gap-2.5">
                <a href="/terminos" target="_blank" rel="noreferrer" className="hover:text-[#1E1E24] underline">
                  Términos
                </a>
                <span>·</span>
                <a href="/privacidad" target="_blank" rel="noreferrer" className="hover:text-[#1E1E24] underline">
                  Privacidad
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/admin');
                }}
                className="inline-flex items-center gap-1 text-[#71717A] hover:text-[#1E1E24] font-semibold cursor-pointer"
              >
                <Lock size={12} />
                <span>Equipo Lánzate</span>
              </button>
            </div>
          </div>

          {/* Right: Visual Role Card */}
          <div
            className={`hidden md:flex md:col-span-5 p-8 text-white flex-col justify-between relative overflow-hidden ${
              isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
            }`}
          >
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider mb-4">
                {isEntrepreneur ? 'Para Emprendimientos' : 'Para Creadores'}
              </span>
              <h3 className="text-2xl font-black text-white leading-tight mb-3">
                {isEntrepreneur
                  ? 'Conecta con creadores reales de tu ciudad'
                  : 'Monetiza tu talento con marcas locales'}
              </h3>
              <p className="text-xs text-white/85 leading-relaxed">
                {isEntrepreneur
                  ? 'Recibe perfiles seleccionados en menos de 24 horas directo a tu WhatsApp.'
                  : 'Accede a campañas pagadas cerca de ti sin intermediarios ni contratos largos.'}
              </p>
            </div>

            <div className="relative z-10 space-y-3 pt-6 border-t border-white/20 text-xs font-semibold">
              <div className="flex items-center gap-2.5">
                <Sparkles size={15} />
                <span>{isEntrepreneur ? 'Creadores pre-filtrados' : 'Campañas semanales'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock size={15} />
                <span>{isEntrepreneur ? 'Propuesta en menos de 24h' : 'Respuesta rápida por WhatsApp'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={15} />
                <span>{isEntrepreneur ? 'Revisión antes de publicar' : 'Pagos directos y claros'}</span>
              </div>
            </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

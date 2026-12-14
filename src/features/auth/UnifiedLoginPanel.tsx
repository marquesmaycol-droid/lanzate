import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Video,
} from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import ForgotPasswordBox from '@features/auth/ForgotPasswordBox';
import LegalDocumentModal, { LegalDocKind } from '@shared/ui/LegalDocumentModal';
import { fetchWithTimeout } from '@shared/lib/fetchWithTimeout';
import { OAuthIntent } from '@shared/lib/supabaseAuth';

interface UnifiedLoginPanelProps {
  initialRole?: UserRole;
  lockRoleSelector?: boolean;
  oauthIntent?: OAuthIntent;
  onSuccess?: (targetPath: '/negocio' | '/creador') => void;
  onRequestRegister?: (role: UserRole) => void;
  showHomeLink?: boolean;
}

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

export default function UnifiedLoginPanel({
  initialRole,
  lockRoleSelector = false,
  oauthIntent,
  onSuccess,
  onRequestRegister,
  showHomeLink = false,
}: UnifiedLoginPanelProps) {
  const navigate = useNavigate();
  const storeRole = useAppStore((s) => s.role);
  const authNotice = useAppStore((s) => s.authNotice);
  const setAuthNotice = useAppStore((s) => s.setAuthNotice);
  const setRole = useAppStore((s) => s.setRole);
  const setBusinessAccount = useAppStore((s) => s.setBusinessAccount);
  const setCreatorAccount = useAppStore((s) => s.setCreatorAccount);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole ?? storeRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrongRoleTarget, setWrongRoleTarget] = useState<UserRole | null>(null);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);
  const [legalDocModal, setLegalDocModal] = useState<LegalDocKind | null>(null);
  const lastGoogleLookupRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialRole) {
      setSelectedRole(initialRole);
    }
  }, [initialRole]);

  const isBrand = selectedRole === 'entrepreneur';
  const resolvedIntent: OAuthIntent =
    oauthIntent || (isBrand ? 'business-portal' : 'creator-portal');

  const accentBg = isBrand ? 'bg-[#ED1E79] hover:bg-[#D41669]' : 'bg-[#5C2483] hover:bg-[#4A1C6B]';
  const accentText = isBrand ? 'text-[#ED1E79]' : 'text-[#5C2483]';
  const accentSoft = isBrand
    ? 'bg-[#FDF2F7] border-[#ED1E79]/25'
    : 'bg-[#F5EFFA] border-[#5C2483]/25';
  const focusRing = isBrand
    ? 'focus:ring-[#ED1E79]/20 focus:border-[#ED1E79]'
    : 'focus:ring-[#5C2483]/20 focus:border-[#5C2483]';

  const switchRoleTab = (next: UserRole) => {
    if (lockRoleSelector) return;
    setSelectedRole(next);
    setError(null);
    setWrongRoleTarget(null);
    setForgotMode(false);
    setGoogleWelcome(null);
    lastGoogleLookupRef.current = null;
  };

  const handleRegisterAction = () => {
    setAuthNotice(null);
    if (onRequestRegister) {
      onRequestRegister(selectedRole);
      return;
    }
    if (isBrand) {
      navigate('/create-campaign');
    } else {
      navigate('/creador?register=1');
    }
  };

  const handleGoogleLookup = useCallback(
    async (user: { name: string; email: string; accessToken?: string }) => {
      const emailKey = (user.email || '').trim().toLowerCase();
      if (!emailKey) return;
      const lookupKey = `${selectedRole}:${emailKey}`;
      if (lastGoogleLookupRef.current === lookupKey) return;
      lastGoogleLookupRef.current = lookupKey;

      setLoading(true);
      setError(null);
      setWrongRoleTarget(null);
      setGoogleWelcome(null);
      setAuthTransitioning(true);
      let completed = false;

      try {
        const res = await fetchWithTimeout('/api/auth/lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: selectedRole,
            email: emailKey,
            oauthAccessToken: user.accessToken,
          }),
        });
        const json = await res.json();

        if (!res.ok || !json?.success) {
          setError(json?.error || 'No pudimos validar tu cuenta con Google.');
          return;
        }

        if (isBrand) {
          const matches = Array.isArray(json?.data) ? json.data : [];
          if (matches.length > 0 && json.token) {
            const first = matches[0];
            completed = true;
            setRole('entrepreneur');
            setBusinessAccount({
              brandName: first.brand_name || first.title || user.name,
              whatsapp: first.contact_whatsapp || '',
              email: user.email,
              latestCampaignId: first.id,
              token: json.token,
            });
            if (onSuccess) onSuccess('/negocio');
            else navigate('/negocio', { replace: true });
          } else {
            setGoogleWelcome({ name: user.name, email: user.email });
          }
        } else {
          const match = json?.data || null;
          if (match && json.token) {
            completed = true;
            setRole('influencer');
            setCreatorAccount({
              ...match,
              email: user.email,
              token: json.token,
            });
            if (onSuccess) onSuccess('/creador');
            else navigate('/creador', { replace: true });
          } else {
            setGoogleWelcome({ name: user.name, email: user.email });
          }
        }
      } catch (err: any) {
        setError(
          err?.name === 'AbortError'
            ? 'La conexión tardó demasiado. Intenta nuevamente.'
            : 'Error de conexión al iniciar sesión con Google.'
        );
      } finally {
        setLoading(false);
        if (!completed) {
          setAuthTransitioning(false);
        }
      }
    },
    [
      isBrand,
      navigate,
      onSuccess,
      selectedRole,
      setAuthTransitioning,
      setBusinessAccount,
      setCreatorAccount,
      setRole,
    ]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setWrongRoleTarget(null);
    setAuthNotice(null);

    const rawId = identifier.trim();
    const isEmail = rawId.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawId);
    const phoneKey = !rawId.startsWith('@') ? normalizePhone(rawId) : '';

    if (!isEmail && phoneKey.length < 6) {
      setError('Ingresa un correo electrónico válido o tu número de WhatsApp (9 dígitos).');
      return;
    }
    if (!password.trim()) {
      setError('Ingresa tu contraseña para continuar.');
      return;
    }

    setLoading(true);
    setAuthTransitioning(true);
    let completed = false;

    try {
      const res = await fetchWithTimeout('/api/auth/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole,
          identifier: rawId,
          password,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json?.success) {
        if (json?.code === 'WRONG_ROLE_ACCOUNT' && json?.registeredRole) {
          setWrongRoleTarget(json.registeredRole as UserRole);
        }
        setError(json?.error || 'Credenciales incorrectas. Verifica tus datos.');
        return;
      }

      if (isBrand) {
        const matches = Array.isArray(json?.data) ? json.data : [];
        if (matches.length === 0 || !json?.token) {
          setError('No encontramos ninguna cuenta de Marca registrada con esos datos.');
          return;
        }
        const first = matches[0];
        completed = true;
        setRole('entrepreneur');
        setBusinessAccount({
          brandName: first.brand_name || first.title || 'Mi Marca',
          whatsapp: isEmail ? '' : rawId,
          email: isEmail ? rawId.toLowerCase() : undefined,
          latestCampaignId: first.id,
          token: json.token,
        });
        if (onSuccess) onSuccess('/negocio');
        else navigate('/negocio', { replace: true });
      } else {
        const match = json?.data || null;
        if (!match || !json?.token) {
          setError('No encontramos ningún perfil de Creador registrado con esos datos.');
          return;
        }
        completed = true;
        setRole('influencer');
        setCreatorAccount({
          ...match,
          token: json.token,
          ...(isEmail ? { email: rawId.toLowerCase() } : { whatsapp: rawId }),
        });
        if (onSuccess) onSuccess('/creador');
        else navigate('/creador', { replace: true });
      }
    } catch (err: any) {
      setError(
        err?.name === 'AbortError'
          ? 'La conexión con el servidor tardó demasiado. Intenta nuevamente.'
          : 'No pudimos conectar con el servidor. Revisa tu internet e intenta otra vez.'
      );
    } finally {
      setLoading(false);
      if (!completed) {
        setAuthTransitioning(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Role Selector (only when role isn't locked by URL like /negocio or /creador) */}
      {!lockRoleSelector && (
        <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Tipo de cuenta">
          <button
            type="button"
            role="tab"
            aria-selected={isBrand}
            onClick={() => switchRoleTab('entrepreneur')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              isBrand
                ? 'bg-[#FDF2F7] border-[#ED1E79] ring-2 ring-[#ED1E79]/15'
                : 'bg-white border-[#E5E7EB] hover:border-[#D1D5DB]'
            }`}
          >
            <div className="flex items-center gap-2 mb-0.5">
              <Building2 size={15} className={isBrand ? 'text-[#ED1E79]' : 'text-[#52525B]'} />
              <span className={`text-xs font-black ${isBrand ? 'text-[#ED1E79]' : 'text-[#1E1E24]'}`}>
                Soy Marca
              </span>
            </div>
            <p className="text-[11px] text-[#52525B] leading-snug">
              Gestiono campañas y pagos
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={!isBrand}
            onClick={() => switchRoleTab('influencer')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              !isBrand
                ? 'bg-[#F5EFFA] border-[#5C2483] ring-2 ring-[#5C2483]/15'
                : 'bg-white border-[#E5E7EB] hover:border-[#D1D5DB]'
            }`}
          >
            <div className="flex items-center gap-2 mb-0.5">
              <Video size={15} className={!isBrand ? 'text-[#5C2483]' : 'text-[#52525B]'} />
              <span className={`text-xs font-black ${!isBrand ? 'text-[#5C2483]' : 'text-[#1E1E24]'}`}>
                Soy Creador
              </span>
            </div>
            <p className="text-[11px] text-[#52525B] leading-snug">
              Postulo y envío mis videos
            </p>
          </button>
        </div>
      )}

      {authNotice && !error && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-900"
        >
          <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-700" />
          <span>{authNotice}</span>
        </div>
      )}

      {forgotMode ? (
        <ForgotPasswordBox
          role={selectedRole}
          onBack={() => {
            setForgotMode(false);
            setError(null);
          }}
        />
      ) : (
        <div className="space-y-3.5">
          <GoogleSignInButton
            intent={resolvedIntent}
            role={selectedRole}
            label="Continuar con Google"
            onSuccess={handleGoogleLookup}
          />

          {googleWelcome && (
            <div className={`p-3.5 rounded-2xl border space-y-2 ${accentSoft}`}>
              <p className="text-xs font-extrabold text-[#1E1E24]">
                ¡Hola, {googleWelcome.name}!
              </p>
              <p className="text-[11px] text-[#52525B] leading-relaxed">
                Aún no tienes cuenta de <strong>{isBrand ? 'Marca' : 'Creador'}</strong> con{' '}
                <strong>{googleWelcome.email}</strong>.
              </p>
              <button
                type="button"
                onClick={handleRegisterAction}
                className={`w-full min-h-[40px] py-2 rounded-full text-white text-xs font-bold cursor-pointer transition-colors ${accentBg}`}
              >
                {isBrand ? 'Crear mi campaña ahora' : 'Completar mi perfil gratis'}
              </button>
            </div>
          )}

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[#E5E7EB]" />
            <span className="shrink mx-3 text-[11px] font-semibold text-[#71717A]">
              o ingresa con correo o WhatsApp
            </span>
            <div className="flex-grow border-t border-[#E5E7EB]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <label
                htmlFor={`login-identifier-${selectedRole}`}
                className="block text-xs font-bold text-[#1E1E24] mb-1"
              >
                Correo electrónico o WhatsApp
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  id={`login-identifier-${selectedRole}`}
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={isBrand ? 'hola@tunegocio.com o 984 123 456' : 'tu@correo.com o 984 123 456'}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 ${focusRing}`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor={`login-password-${selectedRole}`}
                  className="block text-xs font-bold text-[#1E1E24]"
                >
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setWrongRoleTarget(null);
                    setForgotMode(true);
                  }}
                  className={`text-[11px] font-bold hover:underline cursor-pointer ${accentText}`}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  id={`login-password-${selectedRole}`}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Tu contraseña"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 ${focusRing}`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#1E1E24] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-semibold space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{error}</span>
                </div>
                {wrongRoleTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!lockRoleSelector) {
                        switchRoleTab(wrongRoleTarget);
                      } else {
                        navigate(wrongRoleTarget === 'entrepreneur' ? '/negocio' : '/creador');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E1E24] underline cursor-pointer pl-5"
                  >
                    <span>
                      {wrongRoleTarget === 'entrepreneur'
                        ? 'Ir al acceso de Marca →'
                        : 'Ir al acceso de Creador →'}
                    </span>
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full min-h-[44px] py-2.5 rounded-full text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${accentBg}`}
            >
              <span>{loading ? 'Iniciando sesión...' : 'Iniciar sesión'}</span>
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Clean single-line footer */}
      <div className="pt-3 border-t border-[#F1F1F4] flex flex-col gap-2 text-center">
        <p className="text-xs text-[#52525B]">
          ¿Aún no tienes cuenta?{' '}
          <button
            type="button"
            onClick={handleRegisterAction}
            className={`font-extrabold hover:underline cursor-pointer ${accentText}`}
          >
            {isBrand ? 'Crear campaña como Marca' : 'Registrarme gratis como Creador'}
          </button>
        </p>
        <p className="text-[11px] text-[#71717A] leading-snug">
          Al continuar, aceptas nuestros{' '}
          <button
            type="button"
            onClick={() => setLegalDocModal('terms')}
            className="hover:text-[#1E1E24] underline font-semibold cursor-pointer"
          >
            Términos
          </button>{' '}
          y{' '}
          <button
            type="button"
            onClick={() => setLegalDocModal('privacy')}
            className="hover:text-[#1E1E24] underline font-semibold cursor-pointer"
          >
            Política de Privacidad
          </button>
          {showHomeLink && (
            <>
              {' · '}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="hover:text-[#1E1E24] font-semibold cursor-pointer"
              >
                Volver al inicio
              </button>
            </>
          )}
        </p>
      </div>

      <LegalDocumentModal
        isOpen={legalDocModal !== null}
        initialDoc={legalDocModal ?? 'terms'}
        onClose={() => setLegalDocModal(null)}
      />
    </div>
  );
}

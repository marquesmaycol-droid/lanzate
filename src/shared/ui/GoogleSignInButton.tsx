import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, LogOut } from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';
import {
  GoogleAuthUser,
  OAuthIntent,
  startGoogleOAuth,
} from '@shared/lib/supabaseAuth';

interface GoogleSignInButtonProps {
  label?: string;
  intent?: OAuthIntent;
  role?: UserRole;
  onBeforeRedirect?: () => void;
  onSuccess?: (user: GoogleAuthUser) => void;
}

/**
 * Google OAuth button backed by Supabase Auth (`/auth/v1/authorize`).
 * Automatically displays the connected Google profile once signed in
 * and triggers `onSuccess` to autofill forms or search accounts.
 */
export default function GoogleSignInButton({
  label = 'Continuar con Google',
  intent = 'auth-modal',
  role: propRole,
  onBeforeRedirect,
  onSuccess,
}: GoogleSignInButtonProps) {
  const storeRole = useAppStore((s) => s.role);
  const effectiveRole = propRole ?? storeRole;
  const googleUser = useAppStore((s) => s.googleUser);
  const setGoogleUser = useAppStore((s) => s.setGoogleUser);
  const oauthError = useAppStore((s) => s.oauthError);
  const setOAuthError = useAppStore((s) => s.setOAuthError);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);

  const [notice, setNotice] = useState(false);
  const lastFiredEmailRef = useRef<string | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    const email = googleUser?.email || null;
    if (!email) {
      lastFiredEmailRef.current = null;
      return;
    }
    if (googleUser && onSuccessRef.current && lastFiredEmailRef.current !== email) {
      lastFiredEmailRef.current = email;
      onSuccessRef.current(googleUser);
    }
  }, [googleUser]);

  const handleClick = () => {
    setOAuthError(null);
    onBeforeRedirect?.();
    setAuthTransitioning(true);
    const started = startGoogleOAuth(intent, effectiveRole);
    if (!started) {
      setAuthTransitioning(false);
      setNotice(true);
      return;
    }
    // Safety net in case the browser blocks or cancels external navigation
    window.setTimeout(() => setAuthTransitioning(false), 10000);
  };

  if (googleUser) {
    return (
      <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {googleUser.avatar ? (
            <img
              src={googleUser.avatar}
              alt={googleUser.name}
              className="w-7 h-7 rounded-full object-cover border border-emerald-200 shrink-0"
            />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#1E1E24] truncate">
              {googleUser.name}
            </p>
            <p className="text-[11px] font-medium text-emerald-800 truncate">
              {googleUser.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGoogleUser(null)}
          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-[11px] font-bold text-[#52525B] hover:text-[#1E1E24] px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] shrink-0 cursor-pointer"
        >
          <LogOut className="w-3 h-3" />
          <span>Cambiar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-[44px] py-3 px-4 rounded-full bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:border-[#D4D4D8] text-[#1E1E24] text-xs font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>{label}</span>
      </button>
      {oauthError && (
        <p className="text-[11px] text-rose-600 font-semibold text-center">
          {oauthError}
        </p>
      )}
      {notice && (
        <p className="text-[11px] text-[#5C2483] font-semibold text-center">
          El acceso con Google no está disponible ahora; completa tus datos abajo en 30 segundos.
        </p>
      )}
    </div>
  );
}

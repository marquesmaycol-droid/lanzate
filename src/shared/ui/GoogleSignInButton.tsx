import { useState } from 'react';

interface GoogleSignInButtonProps {
  label?: string;
  onSuccess?: (user: { name: string; email: string; avatar?: string }) => void;
}

/**
 * Clean Google OAuth trigger button.
 * Ready to connect to Supabase Auth (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`)
 * once configured in environment variables.
 */
export default function GoogleSignInButton({
  label = 'Continuar con Google',
}: GoogleSignInButtonProps) {
  const [notice, setNotice] = useState(false);

  const handleClick = () => {
    const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      setNotice(true);
      return;
    }
    // When Supabase is configured, redirect to Google OAuth endpoint
    window.location.href = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(window.location.origin)}`;
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleClick}
        className="w-full py-3 px-4 rounded-full bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:border-[#D4D4D8] text-[#1E1E24] text-xs font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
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
      {notice && (
        <p className="text-[11px] text-[#5C2483] font-semibold text-center">
          Acceso con Google listo para activar con Supabase. Completa tus datos abajo en 30 segundos.
        </p>
      )}
    </div>
  );
}

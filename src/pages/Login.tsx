import { Navigate } from 'react-router-dom';
import BrandLogo from '@shared/ui/BrandLogo';
import { useAppStore } from '@entities/store';
import UnifiedLoginPanel from '@features/auth/UnifiedLoginPanel';

export default function Login() {
  const businessAccount = useAppStore((s) => s.businessAccount);
  const creatorAccount = useAppStore((s) => s.creatorAccount);

  if (businessAccount) {
    return <Navigate to="/negocio" replace />;
  }
  if (creatorAccount) {
    return <Navigate to="/creador" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <BrandLogo size="sm" />
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F7F7F9] text-[#52525B]">
            Acceso seguro
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-black text-[#1E1E24] tracking-tight mb-1">
            Inicia sesión en Lánzate
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B]">
            Elige tu tipo de cuenta para entrar a tu panel.
          </p>
        </div>

        <UnifiedLoginPanel oauthIntent="auth-modal" showHomeLink />
      </div>
    </div>
  );
}

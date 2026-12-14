import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Building2, Video } from 'lucide-react';
import BrandLogo from '@shared/ui/BrandLogo';
import { useAppStore } from '@entities/store';
import { clearStoredRecoveryToken, getStoredRecoveryToken } from '@shared/lib/supabaseAuth';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const businessAccount = useAppStore((s) => s.businessAccount);
  const creatorAccount = useAppStore((s) => s.creatorAccount);
  const lockedRole = businessAccount ? 'entrepreneur' : creatorAccount ? 'influencer' : null;
  const queryRole = searchParams.get('role');
  const initialRole: 'entrepreneur' | 'influencer' =
    lockedRole ?? (queryRole === 'influencer' || queryRole === 'creator' ? 'influencer' : 'entrepreneur');

  const resetToken = searchParams.get('token') || '';
  const oauthRecoveryToken = getStoredRecoveryToken();

  const [role, setRole] = useState<'entrepreneur' | 'influencer'>(initialRole);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const hasValidLink = Boolean(resetToken || oauthRecoveryToken);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hasValidLink) {
      setError('Este enlace de recuperación expiró o está incompleto. Solicita uno nuevo.');
      return;
    }
    if (newPassword.trim().length < 6) {
      setError('Tu nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          newPassword: newPassword.trim(),
          ...(oauthRecoveryToken ? { oauthAccessToken: oauthRecoveryToken } : { resetToken }),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.error || 'No pudimos actualizar tu contraseña.');
        return;
      }
      clearStoredRecoveryToken();
      setDoneMessage(json.message || 'Contraseña actualizada correctamente.');
    } catch {
      setError('Error de conexión con el servidor. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <BrandLogo size="sm" />
          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483]">
            Nueva contraseña
          </span>
        </div>

        {doneMessage ? (
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>
            <h1 className="text-xl font-black text-[#1E1E24]">¡Contraseña actualizada!</h1>
            <p className="text-xs sm:text-sm text-[#52525B]">{doneMessage}</p>
            <button
              type="button"
              onClick={() => navigate(role === 'entrepreneur' ? '/negocio' : '/creador')}
              className="w-full min-h-[44px] py-3 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ir a iniciar sesión</span>
              <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight mb-1">
                Restablecer contraseña
              </h1>
              <p className="text-xs sm:text-sm text-[#52525B]">
                Elige tu tipo de cuenta e ingresa una nueva clave segura de mínimo 6 caracteres.
              </p>
            </div>

            {!lockedRole && (
              <div className="flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setRole('entrepreneur')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    role === 'entrepreneur' ? 'bg-[#ED1E79] text-white shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  <Building2 size={14} />
                  <span>Soy Marca</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('influencer')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    role === 'influencer' ? 'bg-[#5C2483] text-white shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  <Video size={14} />
                  <span>Soy Creador</span>
                </button>
              </div>
            )}

            {!hasValidLink && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
                No detectamos un token activo en este enlace. Si solicitaste recuperación, abre el enlace directamente desde tu correo.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Nueva contraseña *
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#1E1E24] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Confirmar contraseña *
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite tu contraseña"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                </div>
              </div>

              {error && <p role="alert" className="text-xs font-semibold text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting || !hasValidLink}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>{submitting ? 'Guardando...' : 'Guardar nueva contraseña'}</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="text-center pt-2 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-xs font-bold text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
              >
                Volver al inicio
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

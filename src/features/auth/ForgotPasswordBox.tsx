import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';

interface ForgotPasswordBoxProps {
  role: 'entrepreneur' | 'influencer';
  onBack: () => void;
}

export default function ForgotPasswordBox({ role, onBack }: ForgotPasswordBoxProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const isBrand = role === 'entrepreneur';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Ingresa el correo electrónico con el que te registraste.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, email: cleanEmail }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.error || 'No pudimos enviar el enlace de recuperación.');
        return;
      }
      setSentMessage(
        json.message || 'Si ese correo está registrado, te enviamos un enlace para restablecer tu contraseña.'
      );
      if (json.devResetUrl) {
        setDevResetUrl(json.devResetUrl);
      }
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Volver al inicio de sesión</span>
      </button>

      {sentMessage ? (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
            <CheckCircle2 size={15} />
            <span>Revisa tu correo electrónico</span>
          </div>
          <p className="text-xs text-emerald-900 leading-relaxed">{sentMessage}</p>
          {devResetUrl && (
            <button
              type="button"
              onClick={() => {
                onBack();
                navigate(devResetUrl);
              }}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#5C2483] underline cursor-pointer"
            >
              <span>Abrir enlace de recuperación local</span>
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <p className="text-sm font-black text-[#1E1E24] mb-0.5">
              Recuperar contraseña
            </p>
            <p className="text-xs text-[#52525B]">
              Te enviaremos un enlace seguro a tu correo para crear una nueva contraseña.
            </p>
          </div>

          <div>
            <label htmlFor={`forgot-email-${role}`} className="block text-xs font-bold text-[#1E1E24] mb-1">
              Tu correo electrónico registrado
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                id={`forgot-email-${role}`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isBrand ? 'hola@tunegocio.com' : 'tu@correo.com'}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
              />
            </div>
          </div>

          {error && <p role="alert" className="text-xs font-semibold text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={sending}
            className={`w-full min-h-[44px] py-2.5 rounded-full text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer ${
              isBrand ? 'bg-[#ED1E79] hover:bg-[#D41669]' : 'bg-[#5C2483] hover:bg-[#4A1C6B]'
            }`}
          >
            <span>{sending ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}</span>
            <ArrowRight size={15} />
          </button>
        </form>
      )}
    </div>
  );
}

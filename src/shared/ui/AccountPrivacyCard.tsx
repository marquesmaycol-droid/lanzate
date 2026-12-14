import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Trash2, AlertTriangle } from 'lucide-react';
import LegalDocumentModal, { LegalDocKind } from '@shared/ui/LegalDocumentModal';
import { LEGAL_CONFIG } from '@shared/config/legal';

interface AccountPrivacyCardProps {
  role: 'influencer' | 'entrepreneur';
  endpoint: string;
  token?: string;
  onDeleted: () => void;
}

export default function AccountPrivacyCard({
  role,
  endpoint,
  token,
  onDeleted,
}: AccountPrivacyCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legalModalDoc, setLegalModalDoc] = useState<LegalDocKind | null>(null);

  const handleDelete = async () => {
    if (!token || deleting) {
      setError('Vuelve a iniciar sesión para confirmar la eliminación de tu cuenta.');
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.error || 'No se pudo eliminar tu cuenta en este momento.');
        return;
      }
      onDeleted();
    } catch {
      setError('Error de conexión al intentar eliminar tu cuenta.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-[#1E1E24] flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#5C2483]" />
            <span>Privacidad, Derechos ARCO y Baja de cuenta</span>
          </h3>
          <p className="text-xs text-[#52525B] leading-relaxed">
            Conforme a la Ley N° 29733 (Perú), puedes consultar cómo tratamos tus datos o solicitar la cancelación definitiva de tu cuenta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <button
            type="button"
            onClick={() => setLegalModalDoc('privacy')}
            className="text-[#5C2483] hover:underline cursor-pointer"
          >
            Privacidad
          </button>
          <button
            type="button"
            onClick={() => setLegalModalDoc('terms')}
            className="text-[#5C2483] hover:underline cursor-pointer"
          >
            Términos
          </button>
          <Link to="/libro-reclamaciones" className="text-[#52525B] hover:underline">
            Libro de Reclamaciones
          </Link>
        </div>
      </div>

      {!confirming ? (
        <div className="pt-3 border-t border-[#F1F1F4] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-[#71717A]">
            Contacto ARCO: <strong className="text-[#1E1E24]">{LEGAL_CONFIG.privacyEmail}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setConfirming(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Eliminar mi cuenta y datos</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-900">
            <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {role === 'influencer'
                ? 'Esta acción eliminará permanentemente tu perfil de creador, foto, videos alojados y credenciales (salvo historial contable bloqueado si ya tuviste pagos verificados).'
                : 'Esta acción eliminará permanentemente tu cuenta de negocio y tus campañas sin pagos activos en garantía.'}
            </p>
          </div>
          {error && (
            <p role="alert" className="text-xs font-bold text-rose-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {deleting ? 'Eliminando...' : 'Sí, eliminar permanentemente'}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                setConfirming(false);
                setError(null);
              }}
              className="px-4 py-2 rounded-full bg-white border border-[#E5E7EB] text-[#1E1E24] text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <LegalDocumentModal
        isOpen={legalModalDoc !== null}
        initialDoc={legalModalDoc ?? 'privacy'}
        onClose={() => setLegalModalDoc(null)}
      />
    </div>
  );
}

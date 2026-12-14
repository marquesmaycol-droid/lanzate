import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, FileText, ShieldCheck, ExternalLink, Check } from 'lucide-react';
import { LEGAL_CONFIG } from '@shared/config/legal';

const LazyTermsContent = lazy(() =>
  import('@pages/legal/TermsOfUse').then((m) => ({ default: m.TermsOfUseContent }))
);
const LazyPrivacyContent = lazy(() =>
  import('@pages/legal/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicyContent }))
);

export type LegalDocKind = 'terms' | 'privacy';

interface LegalDocumentModalProps {
  isOpen: boolean;
  initialDoc?: LegalDocKind;
  onClose: () => void;
  onAccept?: () => void;
}

/**
 * Compact small-print popup modal (Meta / Tinder style) so users can read Terms
 * and Privacy directly over registration or login forms without losing progress.
 */
export default function LegalDocumentModal({
  isOpen,
  initialDoc = 'terms',
  onClose,
  onAccept,
}: LegalDocumentModalProps) {
  const [activeDoc, setActiveDoc] = useState<LegalDocKind>(initialDoc);

  useEffect(() => {
    if (isOpen) {
      setActiveDoc(initialDoc);
    }
  }, [isOpen, initialDoc]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeDoc === 'terms' ? 'Términos y Condiciones' : 'Política de Privacidad'}
      onClick={onClose}
      className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-[#E5E7EB] flex flex-col overflow-hidden"
      >
        {/* Header + Tabs */}
        <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-[#E5E7EB] bg-[#FAFAFC] space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C2483]">
                {LEGAL_CONFIG.brandName} · Versión {LEGAL_CONFIG.legalVersion}
              </p>
              <h3 className="text-sm sm:text-base font-black text-[#1E1E24]">
                {activeDoc === 'terms' ? 'Términos y Condiciones de Uso' : 'Política de Privacidad'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana legal"
              className="w-9 h-9 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex gap-1.5 bg-white p-1 rounded-full border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setActiveDoc('terms')}
              className={`flex-1 py-1.5 px-3 rounded-full text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeDoc === 'terms'
                  ? 'bg-[#1E1E24] text-white'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <FileText size={12} />
              <span>Términos y Condiciones</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('privacy')}
              className={`flex-1 py-1.5 px-3 rounded-full text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeDoc === 'privacy'
                  ? 'bg-[#5C2483] text-white'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <ShieldCheck size={12} />
              <span>Política de Privacidad</span>
            </button>
          </div>
        </div>

        {/* Small-print scrollable content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-white">
          <Suspense
            fallback={
              <p className="text-[11px] text-[#71717A] py-8 text-center">
                Cargando documento legal...
              </p>
            }
          >
            {activeDoc === 'terms' ? <LazyTermsContent compact /> : <LazyPrivacyContent compact />}
          </Suspense>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#E5E7EB] bg-[#FAFAFC] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <a
            href={activeDoc === 'terms' ? '/terminos' : '/privacidad'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#71717A] hover:text-[#1E1E24] underline"
          >
            <span>Abrir página completa</span>
            <ExternalLink size={11} />
          </a>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-white text-xs font-bold text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
            >
              Cerrar
            </button>
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="px-4 py-2 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check size={13} />
                <span>Aceptar y marcar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

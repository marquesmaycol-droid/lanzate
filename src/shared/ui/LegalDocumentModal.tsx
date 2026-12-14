import { lazy, Suspense, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, Check } from 'lucide-react';
import { LEGAL_CONFIG } from '@shared/config/legal';

export type LegalDocKind = 'terms' | 'privacy';

const LazyTermsContent = lazy(() =>
  import('@pages/legal/TermsOfUse').then((m) => ({ default: m.TermsOfUseContent }))
);
const LazyPrivacyContent = lazy(() =>
  import('@pages/legal/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicyContent }))
);

interface LegalDocumentModalProps {
  isOpen: boolean;
  initialDoc?: LegalDocKind;
  onClose: () => void;
  onAccept?: () => void;
}

/**
 * Compact, single-document fine-print popup modal (renders strictly Terms OR Privacy separately).
 */
export default function LegalDocumentModal({
  isOpen,
  initialDoc = 'terms',
  onClose,
  onAccept,
}: LegalDocumentModalProps) {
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

  const isTerms = initialDoc === 'terms';
  const title = isTerms ? 'Términos y Condiciones de Uso' : 'Política de Privacidad';
  const fullPath = isTerms ? '/terminos' : '/privacidad';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md max-h-[58vh] rounded-2xl shadow-2xl border border-[#E5E7EB] flex flex-col overflow-hidden"
      >
        {/* Minimal single-document header */}
        <div className="px-4 py-2.5 border-b border-[#E5E7EB] bg-[#FAFAFC] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#71717A]">
              {LEGAL_CONFIG.brandName} · v{LEGAL_CONFIG.legalVersion}
            </p>
            <h3 className="text-xs font-extrabold text-[#1E1E24] truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana legal"
            className="w-7 h-7 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>

        {/* Dense small-print scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 bg-white">
          <Suspense
            fallback={
              <p className="text-[10px] text-[#71717A] py-6 text-center">
                Cargando documento...
              </p>
            }
          >
            {isTerms ? <LazyTermsContent compact /> : <LazyPrivacyContent compact />}
          </Suspense>
        </div>

        {/* Compact footer */}
        <div className="px-4 py-2 border-t border-[#E5E7EB] bg-[#FAFAFC] flex items-center justify-between gap-2 shrink-0">
          <a
            href={fullPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#71717A] hover:text-[#1E1E24] underline"
          >
            <span>Ver completo</span>
            <ExternalLink size={10} />
          </a>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-full border border-[#E5E7EB] bg-white text-[10px] font-bold text-[#52525B] hover:text-[#1E1E24] cursor-pointer"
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
                className="px-3 py-1 rounded-full bg-[#1E1E24] hover:bg-black text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check size={11} />
                <span>Aceptar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

import { useState } from 'react';
import { LEGAL_CONFIG } from '@shared/config/legal';
import LegalDocumentModal, { LegalDocKind } from '@shared/ui/LegalDocumentModal';

interface LegalConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: 'creator' | 'business';
  error?: string | null;
}

/**
 * Compact small-print consent checkbox (Meta/Tinder style) compliant with Peru Law N° 29733 (Art. 13.5).
 * Opens Terms & Privacy in an inline popup modal without navigating away from the form.
 */
export default function LegalConsentCheckbox({
  id,
  checked,
  onChange,
  accent = 'creator',
  error,
}: LegalConsentCheckboxProps) {
  const [modalDoc, setModalDoc] = useState<LegalDocKind | null>(null);

  const accentColor = accent === 'business' ? 'text-[#ED1E79]' : 'text-[#5C2483]';
  const accentCheck = accent === 'business' ? 'accent-[#ED1E79]' : 'accent-[#5C2483]';

  return (
    <>
      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] px-3 py-2.5 space-y-1">
        <div className="flex items-start gap-2">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className={`mt-0.5 w-3.5 h-3.5 rounded border-[#D1D5DB] shrink-0 cursor-pointer ${accentCheck}`}
          />
          <label
            htmlFor={id}
            className="text-[11px] text-[#71717A] leading-snug cursor-pointer select-none"
          >
            Soy mayor de {LEGAL_CONFIG.minAge} años y acepto los{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setModalDoc('terms');
              }}
              className={`font-bold underline hover:opacity-80 cursor-pointer ${accentColor}`}
            >
              Términos y Condiciones
            </button>{' '}
            y la{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setModalDoc('privacy');
              }}
              className={`font-bold underline hover:opacity-80 cursor-pointer ${accentColor}`}
            >
              Política de Privacidad
            </button>{' '}
            (Ley N° 29733).
          </label>
        </div>
        {error && <p className="text-[11px] font-semibold text-rose-600 pl-5">{error}</p>}
      </div>

      <LegalDocumentModal
        isOpen={modalDoc !== null}
        initialDoc={modalDoc ?? 'terms'}
        onClose={() => setModalDoc(null)}
        onAccept={() => onChange(true)}
      />
    </>
  );
}

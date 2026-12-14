import { useEffect, useState } from 'react';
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
 * Dual fine-print consent checkboxes (Terms & Privacy separated, Meta/Tinder style).
 * Each link opens its own dedicated small-print popup modal without leaving the form.
 */
export default function LegalConsentCheckbox({
  id,
  checked,
  onChange,
  accent = 'creator',
  error,
}: LegalConsentCheckboxProps) {
  const [termsChecked, setTermsChecked] = useState(checked);
  const [privacyChecked, setPrivacyChecked] = useState(checked);
  const [modalDoc, setModalDoc] = useState<LegalDocKind | null>(null);

  useEffect(() => {
    if (!checked) {
      setTermsChecked(false);
      setPrivacyChecked(false);
    } else if (!termsChecked || !privacyChecked) {
      setTermsChecked(true);
      setPrivacyChecked(true);
    }
  }, [checked]);

  const updatePart = (nextTerms: boolean, nextPrivacy: boolean) => {
    setTermsChecked(nextTerms);
    setPrivacyChecked(nextPrivacy);
    onChange(nextTerms && nextPrivacy);
  };

  const accentColor = accent === 'business' ? 'text-[#ED1E79]' : 'text-[#5C2483]';
  const accentCheck = accent === 'business' ? 'accent-[#ED1E79]' : 'accent-[#5C2483]';

  return (
    <>
      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] px-3 py-2 space-y-1.5">
        <div className="flex items-start gap-2">
          <input
            id={`${id}-terms`}
            type="checkbox"
            checked={termsChecked}
            onChange={(e) => updatePart(e.target.checked, privacyChecked)}
            className={`mt-0.5 w-3.5 h-3.5 rounded border-[#D1D5DB] shrink-0 cursor-pointer ${accentCheck}`}
          />
          <label
            htmlFor={`${id}-terms`}
            className="text-[10px] text-[#71717A] leading-snug cursor-pointer select-none"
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
            de uso, anti-elusión y escrow.
          </label>
        </div>

        <div className="flex items-start gap-2">
          <input
            id={`${id}-privacy`}
            type="checkbox"
            checked={privacyChecked}
            onChange={(e) => updatePart(termsChecked, e.target.checked)}
            className={`mt-0.5 w-3.5 h-3.5 rounded border-[#D1D5DB] shrink-0 cursor-pointer ${accentCheck}`}
          />
          <label
            htmlFor={`${id}-privacy`}
            className="text-[10px] text-[#71717A] leading-snug cursor-pointer select-none"
          >
            Autorizo el tratamiento de mis datos bajo la{' '}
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

        {error && <p className="text-[10px] font-semibold text-rose-600 pl-5">{error}</p>}
      </div>

      <LegalDocumentModal
        isOpen={modalDoc !== null}
        initialDoc={modalDoc ?? 'terms'}
        onClose={() => setModalDoc(null)}
        onAccept={() => {
          if (modalDoc === 'terms') {
            updatePart(true, privacyChecked);
          } else {
            updatePart(termsChecked, true);
          }
        }}
      />
    </>
  );
}

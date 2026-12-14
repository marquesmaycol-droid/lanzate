import { LEGAL_CONFIG } from '@shared/config/legal';

interface LegalConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: 'creator' | 'business';
  error?: string | null;
}

/**
 * Unchecked-by-default informed consent checkbox compliant with Peru Law N° 29733 (Art. 13.5).
 */
export default function LegalConsentCheckbox({
  id,
  checked,
  onChange,
  accent = 'creator',
  error,
}: LegalConsentCheckboxProps) {
  const accentColor = accent === 'business' ? 'text-[#ED1E79]' : 'text-[#5C2483]';
  const ringColor =
    accent === 'business' ? 'focus:ring-[#ED1E79]/30 accent-[#ED1E79]' : 'focus:ring-[#5C2483]/30 accent-[#5C2483]';

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] p-3.5 space-y-1.5">
      <label htmlFor={id} className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className={`mt-0.5 w-4 h-4 rounded border-[#D1D5DB] shrink-0 cursor-pointer ${ringColor}`}
        />
        <span className="text-[11px] sm:text-xs text-[#3F3F46] leading-relaxed">
          Declaro ser mayor de {LEGAL_CONFIG.minAge} años y otorgo mi consentimiento previo, informado, expreso e
          inequívoco al aceptar los{' '}
          <a
            href="/terminos"
            target="_blank"
            rel="noreferrer"
            className={`font-bold underline hover:opacity-80 ${accentColor}`}
          >
            Términos y Condiciones
          </a>{' '}
          y la{' '}
          <a
            href="/privacidad"
            target="_blank"
            rel="noreferrer"
            className={`font-bold underline hover:opacity-80 ${accentColor}`}
          >
            Política de Privacidad
          </a>{' '}
          de {LEGAL_CONFIG.brandName}, autorizando el tratamiento y transferencia internacional de mis datos
          personales conforme a la Ley N° 29733.
        </span>
      </label>
      {error && <p className="text-xs font-semibold text-rose-600 pl-6">{error}</p>}
    </div>
  );
}

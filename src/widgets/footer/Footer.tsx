import { useState } from 'react';
import { Lock, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '@shared/ui/BrandLogo';
import LegalDocumentModal, { LegalDocKind } from '@shared/ui/LegalDocumentModal';
import { BRAND_CONFIG } from '@shared/config/brand';
import { LEGAL_CONFIG } from '@shared/config/legal';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  const [legalModalDoc, setLegalModalDoc] = useState<LegalDocKind | null>(null);

  return (
    <footer className="bg-white pt-12 pb-40 lg:pb-8 border-t border-[#E5E7EB]">
      <div className="container-custom px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2 text-left">
            <div className="mb-3">
              <BrandLogo size="sm" />
            </div>
            <p className="text-xs text-[#52525B] max-w-sm leading-relaxed mb-4 font-medium">
              Conectamos marcas locales en Perú con creadores de contenido verificados mediante campañas transparentes y acompañamiento directo.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1E1E24] mb-3">Plataforma</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-[#52525B]">
              <li><a href="#about-section" className="hover:text-[#1E1E24] transition-colors">¿Qué es Lánzate?</a></li>
              <li><a href="#how" className="hover:text-[#1E1E24] transition-colors">Cómo funciona</a></li>
              <li><a href="#success" className="hover:text-[#1E1E24] transition-colors">Casos de éxito</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1E1E24] mb-3">Contacto y Legal</h4>
            <div className="flex flex-col gap-2.5 text-xs text-[#52525B]">
              <a href={BRAND_CONFIG.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-[#1E1E24] transition-colors font-semibold">
                WhatsApp ({BRAND_CONFIG.whatsappDisplay})
              </a>
              <a href={`mailto:${LEGAL_CONFIG.privacyEmail}`} className="hover:text-[#1E1E24] transition-colors">
                Privacidad ARCO ({LEGAL_CONFIG.privacyEmail})
              </a>
              <Link
                to="/libro-reclamaciones"
                className="inline-flex items-center gap-1.5 font-bold text-[#5C2483] hover:underline"
              >
                <BookOpen size={13} />
                <span>Libro de Reclamaciones</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#71717A]">
          <p>
            © {new Date().getFullYear()} {LEGAL_CONFIG.operatorName} · {LEGAL_CONFIG.fiscalAddress}. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModalDoc('terms')}
              className="hover:text-[#1E1E24] transition-colors cursor-pointer"
            >
              Términos
            </button>
            <button
              type="button"
              onClick={() => setLegalModalDoc('privacy')}
              className="hover:text-[#1E1E24] transition-colors cursor-pointer"
            >
              Privacidad
            </button>
            <Link to="/libro-reclamaciones" className="hover:text-[#1E1E24] transition-colors">Reclamaciones</Link>
            <Link to="/admin" className="hover:text-[#5C2483] transition-colors inline-flex items-center gap-1">
              <Lock size={11} strokeWidth={1.75} />
              <span>Equipo</span>
            </Link>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-xs text-[#71717A] hover:text-[#5C2483] transition-colors cursor-pointer"
              >
                Ingresar
              </button>
            )}
          </div>
        </div>
      </div>

      <LegalDocumentModal
        isOpen={legalModalDoc !== null}
        initialDoc={legalModalDoc ?? 'terms'}
        onClose={() => setLegalModalDoc(null)}
      />
    </footer>
  );
}

import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '@shared/ui/BrandLogo';
import { BRAND_CONFIG } from '@shared/config/brand';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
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
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1E1E24] mb-3">Contacto</h4>
            <div className="flex flex-col gap-2.5 text-xs text-[#52525B]">
              <a href={BRAND_CONFIG.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-[#1E1E24] transition-colors font-semibold">
                WhatsApp ({BRAND_CONFIG.whatsappDisplay})
              </a>
              <a href="#about-section" className="hover:text-[#1E1E24] transition-colors">
                Cómo protegemos tu pago
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} Lánzate Perú. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <a href="#about-section" className="hover:text-[#1E1E24]">Términos</a>
            <a href="#about-section" className="hover:text-[#1E1E24]">Privacidad</a>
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
    </footer>
  );
}

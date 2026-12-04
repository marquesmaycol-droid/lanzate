import { Instagram, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '@shared/ui/BrandLogo';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-white pt-12 pb-8 border-t border-[#E5E7EB]">
      <div className="container-custom px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2 text-left">
            <div className="mb-3">
              <BrandLogo size="sm" />
            </div>
            <p className="text-xs text-[#52525B] max-w-sm leading-relaxed mb-4 font-medium">
              Conectamos marcas locales en Perú con creadores de contenido verificados mediante campañas transparentes y acompañamiento directo.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="#"
                aria-label="Instagram"
                className="p-2 hover:bg-[#F7F7F9] rounded-full transition-colors text-[#1E1E24]"
              >
                <Instagram size={16} strokeWidth={1.75} />
              </a>
              <a
                href="#"
                className="px-2.5 py-1 hover:bg-[#F7F7F9] rounded-full transition-colors text-[11px] font-bold text-[#1E1E24]"
              >
                TikTok
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1E1E24] mb-3">Plataforma</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-[#52525B]">
              <li><a href="#about-section" className="hover:text-[#1E1E24] transition-colors">Propuesta de valor</a></li>
              <li><a href="#how" className="hover:text-[#1E1E24] transition-colors">Cómo funciona</a></li>
              <li><a href="#success" className="hover:text-[#1E1E24] transition-colors">Casos de éxito</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1E1E24] mb-3">Acceso</h4>
            <div className="flex flex-col gap-2.5 text-xs text-[#52525B]">
              <a href="https://wa.me/51900000000" target="_blank" rel="noreferrer" className="hover:text-[#1E1E24] transition-colors">
                Soporte WhatsApp
              </a>
              <Link to="/admin" className="hover:text-[#5C2483] font-semibold transition-colors inline-flex items-center gap-1.5">
                <Lock size={12} strokeWidth={1.75} />
                <span>Panel de leads</span>
              </Link>
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-left text-xs text-[#5C2483] font-bold hover:underline cursor-pointer"
                >
                  Consola B2B
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} Lánzate Perú. Todos los derechos reservados.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-[#1E1E24]">Términos</a>
            <a href="#" className="hover:text-[#1E1E24]">Privacidad</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

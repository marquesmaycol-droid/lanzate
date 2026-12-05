import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Video,
  ArrowRight,
  ChevronDown,
  Lock,
  LayoutDashboard,
  MessageCircle,
  Compass,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import Button from '@shared/ui/Button';
import BrandLogo from '@shared/ui/BrandLogo';
import { UserRole } from '@entities/store';

interface HeaderProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  onLaunchCampaign: () => void;
  onOpenAdmin?: () => void;
}

/**
 * Minimalist Conversion-First Landing Header (Option C):
 * BrandLogo + Role Switcher (Entrepreneurs #ED1E79 | Creators #5C2483) + Primary CTA + Account Menu.
 */
export default function Header({ role, setRole, onLaunchCampaign, onOpenAdmin }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isEntrepreneur = role === 'entrepreneur';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md border-b ${
        isScrolled ? 'border-[#E5E7EB] shadow-xs' : 'border-[#F1F1F4]'
      }`}
    >
      <div className="container-custom h-16 flex items-center justify-between px-4 sm:px-6 gap-3">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer shrink-0 flex items-center"
        >
          <BrandLogo />
        </button>

        {/* Center: Clean Role Switcher (Desktop & Tablet) */}
        <div className="hidden sm:flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setRole('entrepreneur')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isEntrepreneur
                ? 'bg-[#ED1E79] text-white shadow-xs'
                : 'text-[#52525B] hover:text-[#1E1E24]'
            }`}
          >
            <Building2 size={14} strokeWidth={1.8} />
            <span>Negocios</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('influencer')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              !isEntrepreneur
                ? 'bg-[#5C2483] text-white shadow-xs'
                : 'text-[#52525B] hover:text-[#1E1E24]'
            }`}
          >
            <Video size={14} strokeWidth={1.8} />
            <span>Creadores</span>
          </button>
        </div>

        {/* Right: Primary CTA + Unified Account & Info Menu */}
        <div className="flex items-center gap-2 shrink-0 relative">
          <Button
            variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
            size="sm"
            onClick={onLaunchCampaign}
            className="hidden sm:inline-flex"
          >
            <span>{isEntrepreneur ? 'Lanzar campaña' : 'Postularme'}</span>
            <ArrowRight size={14} strokeWidth={2} />
          </Button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menú de cuenta"
              className="flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-full border border-[#E5E7EB] hover:border-[#1E1E24]/25 bg-white transition-colors cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center ${
                  isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                }`}
              >
                {isEntrepreneur ? 'N' : 'C'}
              </span>
              <span className="text-xs font-bold text-[#1E1E24] hidden md:inline">Menú</span>
              <ChevronDown size={14} className="text-[#52525B]" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl z-50 py-2 text-left">
                  <div className="px-4 py-2 border-b border-[#F1F1F4]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Explorar Lánzate
                    </p>
                    <p className="text-xs font-extrabold text-[#1E1E24]">
                      {isEntrepreneur ? 'Modo Negocios' : 'Modo Creadores'}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => scrollToSection('about-section')}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Sparkles size={14} className={isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'} />
                      <span>¿Qué es Lánzate?</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('how')}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <HelpCircle size={14} className="text-[#52525B]" />
                      <span>Cómo funciona</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('success')}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Compass size={14} className="text-[#52525B]" />
                      <span>Casos reales</span>
                    </button>
                  </div>

                  <div className="border-t border-[#F1F1F4] py-1">
                    {onOpenAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Lock size={14} className="text-[#5C2483]" />
                        <span>Iniciar sesión</span>
                      </button>
                    )}

                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5"
                    >
                      <LayoutDashboard size={14} className="text-[#52525B]" />
                      <span>Panel de leads</span>
                    </Link>

                    <a
                      href="https://wa.me/51900000000"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5"
                    >
                      <MessageCircle size={14} className="text-emerald-600" />
                      <span>Ayuda WhatsApp</span>
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

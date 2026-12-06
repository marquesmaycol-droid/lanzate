import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Video, ArrowRight, Lock, Menu, X } from 'lucide-react';
import Button from '@shared/ui/Button';
import BrandLogo from '@shared/ui/BrandLogo';
import { UserRole } from '@entities/store';

interface HeaderProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  onLaunchCampaign: () => void;
  onOpenAdmin?: () => void;
}

const SECTIONS = [
  { id: 'about-section', label: '¿Qué es?' },
  { id: 'how', label: 'Cómo funciona' },
  { id: 'success', label: 'Casos' },
];

/**
 * Self-explanatory Landing Header:
 * Visible section links + clear "Para Negocios / Para Creadores" switcher + Primary CTA + Login.
 */
export default function Header({ role, setRole, onLaunchCampaign, onOpenAdmin }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isEntrepreneur = role === 'entrepreneur';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md border-b ${
        isScrolled ? 'border-[#E5E7EB] shadow-xs' : 'border-[#F1F1F4]'
      }`}
    >
      <div className="container-custom h-16 flex items-center justify-between px-4 sm:px-6 gap-4">
        {/* Left: Brand Logo + Mobile Mode Indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer flex items-center"
          >
            <BrandLogo />
          </button>
          <span
            className={`lg:hidden px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              isEntrepreneur
                ? 'bg-[#FDF2F7] text-[#ED1E79]'
                : 'bg-[#F5EFFA] text-[#5C2483]'
            }`}
          >
            {isEntrepreneur ? 'Para Negocios' : 'Para Creadores'}
          </span>
        </div>

        {/* Center: Visible Navigation Links + Clear Role Switcher */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="flex items-center gap-5 text-xs font-bold text-[#52525B]">
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="hover:text-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap"
              >
                {sec.label}
              </button>
            ))}
          </nav>

          <div className="h-4 w-[1px] bg-[#E5E7EB]" />

          <div className="flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setRole('entrepreneur')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                isEntrepreneur
                  ? 'bg-[#ED1E79] text-white shadow-xs'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Building2 size={14} strokeWidth={1.8} />
              <span>Soy Negocio</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('influencer')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                !isEntrepreneur
                  ? 'bg-[#5C2483] text-white shadow-xs'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Video size={14} strokeWidth={1.8} />
              <span>Soy Creador</span>
            </button>
          </div>
        </div>

        {/* Right: Ingresar + Primary CTA (Desktop) / Hamburger (Mobile) */}
        <div className="flex items-center gap-3 shrink-0">
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] px-2.5 py-2 cursor-pointer"
            >
              <Lock size={13} />
              <span>Ingresar</span>
            </button>
          )}

          <Button
            variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
            size="sm"
            onClick={onLaunchCampaign}
            className="hidden lg:inline-flex"
          >
            <span>{isEntrepreneur ? 'Lanzar campaña' : 'Postularme'}</span>
            <ArrowRight size={14} strokeWidth={2} />
          </Button>

          <button
            type="button"
            aria-label="Abrir menú"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl border border-[#E5E7EB] text-[#1E1E24] hover:bg-[#F7F7F9]"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Simple Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E7EB] px-5 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="w-full text-left py-2 text-sm font-bold text-[#1E1E24] hover:text-[#ED1E79]"
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between gap-3">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="text-xs font-bold text-[#52525B] hover:text-[#1E1E24] inline-flex items-center gap-1.5"
              >
                <Lock size={13} />
                <span>Ingresar</span>
              </button>
            )}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="text-xs font-bold text-[#5C2483] hover:underline"
            >
              Panel de leads
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

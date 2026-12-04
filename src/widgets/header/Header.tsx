import { useState, useEffect } from 'react';
import { Menu, X, Building2, Video, ArrowRight, Lock } from 'lucide-react';
import Button from '@shared/ui/Button';
import BrandLogo from '@shared/ui/BrandLogo';
import { UserRole } from '@entities/store';

interface HeaderProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  onLaunchCampaign: () => void;
  onOpenAdmin?: () => void;
}

const NAV_LINKS = [
  { id: 'about-section', label: 'Propuesta' },
  { id: 'how', label: 'Cómo funciona' },
  { id: 'success', label: 'Casos de éxito' },
];

export default function Header({ role, setRole, onLaunchCampaign, onOpenAdmin }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md border-b ${
        isScrolled ? 'border-[#E5E7EB] shadow-xs' : 'border-[#F1F1F4]'
      }`}
    >
      <div className="container-custom h-16 flex items-center justify-between px-6 gap-4">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer shrink-0 flex items-center"
        >
          <BrandLogo />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#52525B]">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="hover:text-[#1E1E24] transition-colors py-1.5 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Desktop Role Switcher & Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div className="flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setRole('entrepreneur')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                role === 'entrepreneur'
                  ? 'bg-[#ED1E79] text-white shadow-xs'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Building2 size={14} strokeWidth={1.75} />
              <span>Negocios</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('influencer')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                role === 'influencer'
                  ? 'bg-[#5C2483] text-white shadow-xs'
                  : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Video size={14} strokeWidth={1.75} />
              <span>Creadores</span>
            </button>
          </div>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-3 py-2 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock size={13} strokeWidth={1.75} />
              <span>Ingresar</span>
            </button>
          )}

          <Button
            variant={role === 'entrepreneur' ? 'entrepreneur' : 'influencer'}
            size="sm"
            onClick={onLaunchCampaign}
          >
            <span>{role === 'entrepreneur' ? 'Lanzar campaña' : 'Postularme'}</span>
            <ArrowRight size={14} strokeWidth={2} />
          </Button>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <div className="flex bg-[#F7F7F9] p-0.5 rounded-full border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setRole('entrepreneur')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                role === 'entrepreneur' ? 'bg-[#ED1E79] text-white' : 'text-[#52525B]'
              }`}
            >
              Negocio
            </button>
            <button
              type="button"
              onClick={() => setRole('influencer')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                role === 'influencer' ? 'bg-[#5C2483] text-white' : 'text-[#52525B]'
              }`}
            >
              Creador
            </button>
          </div>

          <button
            type="button"
            aria-label="Abrir menú"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl border border-[#E5E7EB] text-[#1E1E24] hover:bg-[#F7F7F9]"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E7EB] px-6 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="w-full text-left py-2 text-sm font-bold text-[#1E1E24] hover:text-[#ED1E79]"
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-[#E5E7EB] flex flex-col gap-2">
            <Button
              variant={role === 'entrepreneur' ? 'entrepreneur' : 'influencer'}
              size="md"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                onLaunchCampaign();
              }}
            >
              {role === 'entrepreneur' ? 'Lanzar campaña' : 'Postularme'}
            </Button>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full py-2 text-xs font-bold text-[#52525B] hover:text-[#1E1E24]"
              >
                Ingresar al panel
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

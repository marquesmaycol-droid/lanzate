import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Video, ArrowRight, Lock, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import Button from '@shared/ui/Button';
import BrandLogo from '@shared/ui/BrandLogo';
import { UserRole, useAppStore } from '@entities/store';

interface HeaderProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  onLaunchCampaign: () => void;
  onOpenAdmin?: () => void;
}

const SECTIONS = [
  { id: 'about-section', label: 'Qué es y cómo funciona' },
  { id: 'success', label: 'Casos' },
];

/**
 * Self-explanatory Landing Header:
 * Visible section links + clear "Soy Negocio / Soy Creador" switcher + Primary CTA + Portal shortcut / Login.
 */
export default function Header({ role, setRole, onLaunchCampaign, onOpenAdmin }: HeaderProps) {
  const navigate = useNavigate();
  const businessAccount = useAppStore((s) => s.businessAccount);
  const creatorAccount = useAppStore((s) => s.creatorAccount);
  const signOutSession = useAppStore((s) => s.signOutSession);

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeSessionRole: UserRole | null = businessAccount
    ? 'entrepreneur'
    : creatorAccount
      ? 'influencer'
      : null;
  const effectiveRole: UserRole = activeSessionRole ?? role;
  const isEntrepreneur = effectiveRole === 'entrepreneur';
  const activePortalPath =
    activeSessionRole === 'entrepreneur'
      ? '/negocio'
      : activeSessionRole === 'influencer'
        ? '/creador'
        : null;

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
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer shrink-0 flex items-center"
        >
          <BrandLogo />
        </button>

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

          {activeSessionRole ? (
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                isEntrepreneur
                  ? 'bg-[#FDF2F7] text-[#ED1E79]'
                  : 'bg-[#F5EFFA] text-[#5C2483]'
              }`}
            >
              {isEntrepreneur ? <Building2 size={13} /> : <Video size={13} />}
              <span>{isEntrepreneur ? 'Sesión: Marca' : 'Sesión: Creador'}</span>
            </span>
          ) : (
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
          )}
        </div>

        {/* Right: Portal shortcut / Ingresar + Primary CTA (Desktop) / Hamburger (Mobile) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activePortalPath ? (
            <>
              <button
                type="button"
                onClick={() => navigate(activePortalPath)}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E1E24] bg-[#F7F7F9] hover:bg-[#EFEFF4] border border-[#E5E7EB] px-3.5 py-2 rounded-full cursor-pointer"
              >
                <LayoutDashboard size={13} className={activePortalPath === '/negocio' ? 'text-[#ED1E79]' : 'text-[#5C2483]'} />
                <span>Mi Panel</span>
              </button>
              <button
                type="button"
                onClick={signOutSession}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-[#71717A] hover:text-rose-600 px-2 py-2 cursor-pointer"
              >
                <LogOut size={13} />
                <span>Salir</span>
              </button>
            </>
          ) : (
            onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] px-2.5 py-2 cursor-pointer"
              >
                <Lock size={13} />
                <span>Ingresar</span>
              </button>
            )
          )}

          <div className="hidden lg:inline-flex">
            <Button
              variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
              size="sm"
              onClick={onLaunchCampaign}
            >
              <span>
                {isEntrepreneur
                  ? 'Lanzar campaña'
                  : creatorAccount
                    ? 'Ir a Oportunidades'
                    : 'Postularme'}
              </span>
              <ArrowRight size={14} strokeWidth={2} />
            </Button>
          </div>

          <button
            type="button"
            aria-label="Abrir menú"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-11 h-11 rounded-full border border-[#E5E7EB] text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center justify-center cursor-pointer"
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
                className="w-full text-left min-h-[44px] py-2 text-sm font-bold text-[#1E1E24] hover:text-[#ED1E79] cursor-pointer"
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#F1F1F4] flex flex-col gap-2">
            <Button
              variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
              size="md"
              onClick={() => {
                setMobileOpen(false);
                onLaunchCampaign();
              }}
              className="w-full min-h-[44px]"
            >
              <span>
                {isEntrepreneur
                  ? 'Lanzar campaña'
                  : creatorAccount
                    ? 'Ir a Oportunidades'
                    : 'Postularme'}
              </span>
              <ArrowRight size={14} strokeWidth={2} />
            </Button>

            {activePortalPath ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(activePortalPath);
                  }}
                  className="min-h-[44px] w-full rounded-full bg-[#F7F7F9] border border-[#E5E7EB] text-xs font-extrabold text-[#1E1E24] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LayoutDashboard size={14} className={activePortalPath === '/negocio' ? 'text-[#ED1E79]' : 'text-[#5C2483]'} />
                  <span>Entrar a Mi Panel</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOutSession();
                  }}
                  className="min-h-[44px] w-full rounded-full border border-rose-200 text-xs font-bold text-rose-600 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Cerrar sesión</span>
                </button>
              </>
            ) : (
              onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAdmin();
                  }}
                  className="min-h-[44px] text-xs font-bold text-[#52525B] hover:text-[#1E1E24] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock size={13} />
                  <span>Ingresar a mi cuenta</span>
                </button>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}

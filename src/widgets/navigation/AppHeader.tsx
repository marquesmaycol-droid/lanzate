import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  Video,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Lock,
  ShieldCheck,
  Activity,
  MessageCircle,
  LayoutDashboard,
  Home,
} from 'lucide-react';
import BrandLogo from '@shared/ui/BrandLogo';
import Button from '@shared/ui/Button';
import { useAppStore } from '@entities/store';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface AppHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  showBack?: boolean;
  onOpenManagementTab?: (tabId: 'seguimiento' | 'seguridad') => void;
  onPrimaryAction?: () => void;
  onOpenAdmin?: () => void;
}

/**
 * Unified top navigation bar shared across Landing and internal views.
 * Adapts primary CTA, active role switcher, and user menu for both
 * Entrepreneurs (#ED1E79) and Creators (#5C2483).
 */
export default function AppHeader({
  breadcrumbs,
  showBack = false,
  onOpenManagementTab,
  onPrimaryAction,
  onOpenAdmin,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const { role, setRole, setIsFormOpen, setIsAdminOpen } = useAppStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isEntrepreneur = role === 'entrepreneur';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePrimary = () => {
    if (onPrimaryAction) {
      onPrimaryAction();
      return;
    }
    if (isEntrepreneur) {
      navigate('/create-campaign');
    } else {
      navigate('/');
      setRole('influencer');
      setIsFormOpen(true);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleOpenSession = () => {
    setMenuOpen(false);
    if (onOpenAdmin) onOpenAdmin();
    else setIsAdminOpen(true);
  };

  return (
    <header
      className={`sticky top-0 left-0 right-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md border-b ${
        isScrolled ? 'border-[#E5E7EB] shadow-xs' : 'border-[#F1F1F4]'
      }`}
    >
      <div className="container-custom h-16 flex items-center justify-between px-4 sm:px-6 gap-3">
        {/* Left: Back + BrandLogo + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Volver"
              className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#1E1E24] hover:bg-[#F7F7F9] transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <Link to="/" className="shrink-0 flex items-center">
            <BrandLogo size="sm" />
          </Link>

          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="hidden md:flex items-center gap-1.5 text-xs text-[#71717A] pl-2 border-l border-[#E5E7EB] truncate"
            >
              {breadcrumbs.map((bc, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 truncate">
                  {idx > 0 && <span>/</span>}
                  {bc.to ? (
                    <Link to={bc.to} className="hover:text-[#1E1E24] font-semibold transition-colors">
                      {bc.label}
                    </Link>
                  ) : (
                    <span className="font-bold text-[#1E1E24] truncate">{bc.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
        </div>

        {/* Center: Clean Role Switcher */}
        <div className="hidden sm:flex bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB] shrink-0">
          <button
            type="button"
            onClick={() => setRole('entrepreneur')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              !isEntrepreneur
                ? 'bg-[#5C2483] text-white shadow-xs'
                : 'text-[#52525B] hover:text-[#1E1E24]'
            }`}
          >
            <Video size={14} strokeWidth={1.8} />
            <span>Creadores</span>
          </button>
        </div>

        {/* Right: Primary Contextual CTA + Unified Account Menu */}
        <div className="flex items-center gap-2 shrink-0 relative">
          <Button
            variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
            size="sm"
            onClick={handlePrimary}
            className="hidden sm:inline-flex"
          >
            <span>{isEntrepreneur ? 'Lanzar campaña' : 'Postularme'}</span>
            <ArrowRight size={14} strokeWidth={2} />
          </Button>

          {/* Unified User Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-full border border-[#E5E7EB] hover:border-[#1E1E24]/25 bg-white transition-colors cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center ${
                  isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                }`}
              >
                {isEntrepreneur ? 'N' : 'C'}
              </span>
              <span className="text-xs font-bold text-[#1E1E24] hidden md:inline">Cuenta</span>
              <ChevronDown size={14} className="text-[#52525B]" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl z-50 py-2 text-left">
                  <div className="px-4 py-2 border-b border-[#F1F1F4]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Modo activo
                    </p>
                    <p className="text-xs font-extrabold text-[#1E1E24]">
                      {isEntrepreneur ? 'Negocio / Emprendimiento' : 'Creador de Contenido'}
                    </p>
                  </div>

                  {/* Quick role switch inside menu for mobile */}
                  <div className="sm:hidden px-3 py-2 border-b border-[#F1F1F4] flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('entrepreneur');
                        setMenuOpen(false);
                      }}
                      className={`flex-1 py-1.5 rounded-full text-[11px] font-bold ${
                        isEntrepreneur ? 'bg-[#ED1E79] text-white' : 'bg-[#F7F7F9] text-[#52525B]'
                      }`}
                    >
                      Negocios
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRole('influencer');
                        setMenuOpen(false);
                      }}
                      className={`flex-1 py-1.5 rounded-full text-[11px] font-bold ${
                        !isEntrepreneur ? 'bg-[#5C2483] text-white' : 'bg-[#F7F7F9] text-[#52525B]'
                      }`}
                    >
                      Creadores
                    </button>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('/');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Home size={14} className="text-[#52525B]" />
                      <span>Inicio</span>
                    </button>

                    {onOpenManagementTab && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenManagementTab('seguimiento');
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Activity size={14} className={isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'} />
                          <span>{isEntrepreneur ? 'Seguimiento en vivo' : 'Mis postulaciones'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenManagementTab('seguridad');
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                        >
                          <ShieldCheck size={14} className="text-emerald-600" />
                          <span>{isEntrepreneur ? 'Garantía y Escrow' : 'Pagos protegidos'}</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={handleOpenSession}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Lock size={14} className="text-[#5C2483]" />
                      <span>Iniciar sesión</span>
                    </button>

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

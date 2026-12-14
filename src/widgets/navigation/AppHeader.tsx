import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  Lock,
  LogOut,
  MessageCircle,
  LayoutDashboard,
  Home,
  Compass,
  Activity,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '@shared/ui/BrandLogo';
import { useAppStore } from '@entities/store';
import { BRAND_CONFIG } from '@shared/config/brand';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface AppHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  showBack?: boolean;
  activeNav?: 'explore' | 'tracking' | 'security';
  onSelectNav?: (nav: 'explore' | 'tracking' | 'security') => void;
  onOpenAdmin?: () => void;
}

/**
 * Self-explanatory internal topbar:
 * Clear visible section tabs on desktop (Explorar, Seguimiento, Garantía)
 * + clean Account dropdown for secondary actions.
 */
export default function AppHeader({
  breadcrumbs,
  showBack = false,
  activeNav,
  onSelectNav,
  onOpenAdmin,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const { role, businessAccount, creatorAccount, signOutSession } = useAppStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeSessionRole = businessAccount
    ? 'entrepreneur'
    : creatorAccount
      ? 'influencer'
      : null;
  const effectiveRole = activeSessionRole ?? role;
  const isEntrepreneur = effectiveRole === 'entrepreneur';
  const portalPath =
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

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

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
    else navigate('/login');
  };

  const navItems: { id: 'explore' | 'tracking' | 'security'; label: string; icon: typeof Compass }[] = [
    {
      id: 'explore',
      label: isEntrepreneur ? 'Explorar creadores' : 'Oportunidades',
      icon: Compass,
    },
    {
      id: 'tracking',
      label: isEntrepreneur ? 'Seguimiento' : 'Mis postulaciones',
      icon: Activity,
    },
    {
      id: 'security',
      label: isEntrepreneur ? 'Garantía' : 'Pagos seguros',
      icon: ShieldCheck,
    },
  ];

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
              className="w-11 h-11 md:w-9 md:h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#1E1E24] hover:bg-[#F7F7F9] transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <Link to="/" className="shrink-0 flex items-center">
            <BrandLogo size="sm" />
          </Link>

          {breadcrumbs && breadcrumbs.length > 0 && !onSelectNav && (
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1.5 text-xs text-[#71717A] pl-2.5 border-l border-[#E5E7EB] truncate"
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

        {/* Center: Clear Visible Navigation Tabs on Desktop */}
        {onSelectNav && (
          <nav className="hidden md:flex items-center gap-1 bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? isEntrepreneur
                        ? 'bg-[#ED1E79] text-white shadow-xs'
                        : 'bg-[#5C2483] text-white shadow-xs'
                      : 'text-[#52525B] hover:text-[#1E1E24]'
                  }`}
                >
                  <item.icon size={14} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Single Account Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="min-h-[44px] md:min-h-0 flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full border border-[#E5E7EB] hover:border-[#1E1E24]/25 bg-white transition-colors cursor-pointer"
          >
            <span
              className={`w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center ${
                isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
              }`}
            >
              {isEntrepreneur ? 'N' : 'C'}
            </span>
            <span className="text-xs font-bold text-[#1E1E24]">Cuenta</span>
            <ChevronDown size={14} className="text-[#52525B]" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl z-50 py-2 text-left">
                <div className="px-4 py-2.5 border-b border-[#F1F1F4]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                    {activeSessionRole
                      ? activeSessionRole === 'entrepreneur'
                        ? 'Cuenta Marca'
                        : 'Cuenta Creador'
                      : 'Sin sesión iniciada'}
                  </p>
                  {businessAccount?.brandName && (
                    <p className="text-xs font-extrabold text-[#1E1E24] truncate mt-0.5">
                      {businessAccount.brandName}
                    </p>
                  )}
                  {creatorAccount?.handle && (
                    <p className="text-xs font-extrabold text-[#1E1E24] truncate mt-0.5">
                      @{creatorAccount.handle}
                    </p>
                  )}
                </div>

                <div className="py-1">
                  {portalPath && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate(portalPath);
                      }}
                      className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-extrabold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <LayoutDashboard
                        size={14}
                        className={portalPath === '/negocio' ? 'text-[#ED1E79]' : 'text-[#5C2483]'}
                      />
                      <span>Ir a mi Panel</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Home size={14} className="text-[#52525B]" />
                    <span>Ir al inicio</span>
                  </button>

                  {!activeSessionRole && (
                    <button
                      type="button"
                      onClick={handleOpenSession}
                      className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Lock size={14} className="text-[#5C2483]" />
                      <span>Iniciar sesión</span>
                    </button>
                  )}

                  <a
                    href={BRAND_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5"
                  >
                    <MessageCircle size={14} className="text-[#047857]" />
                    <span>Ayuda WhatsApp</span>
                  </a>

                  {activeSessionRole && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        signOutSession();
                        navigate('/');
                      }}
                      className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Cerrar sesión</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Home,
  MessageCircle,
  LogOut,
  LucideIcon,
} from 'lucide-react';
import BrandLogo from '@shared/ui/BrandLogo';
import { BRAND_CONFIG } from '@shared/config/brand';

export interface PortalTabItem<T extends string = string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface PortalHeaderProps<T extends string> {
  portalType: 'business' | 'creator';
  displayName: string;
  subtitle?: string;
  tabs: PortalTabItem<T>[];
  activeTab: T;
  onSelectTab: (tabId: T) => void;
  onSignOut: () => void;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
}

function getInitials(name: string, fallback: string): string {
  const words = name
    .replace(/^@/, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  if (words.length === 1) {
    return words[0][0].toUpperCase();
  }
  return fallback;
}

/**
 * Role-locked header for /negocio and /creador portals.
 * Keeps each user inside their own workspace without mixing roles.
 */
export default function PortalHeader<T extends string>({
  portalType,
  displayName,
  subtitle,
  tabs,
  activeTab,
  onSelectTab,
  onSignOut,
  primaryAction,
}: PortalHeaderProps<T>) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isBusiness = portalType === 'business';
  const accentBg = isBusiness ? 'bg-[#ED1E79]' : 'bg-[#5C2483]';
  const accentSoft = isBusiness
    ? 'bg-[#FDF2F7] text-[#ED1E79]'
    : 'bg-[#F5EFFA] text-[#5C2483]';
  const initials = getInitials(displayName, isBusiness ? 'M' : 'C');

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="container-custom h-16 flex items-center justify-between px-4 sm:px-6 gap-3">
        {/* Left: Brand Logo + Role Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="shrink-0 flex items-center">
            <BrandLogo size="sm" />
          </Link>
          <span
            className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide shrink-0 ${accentSoft}`}
          >
            {isBusiness ? 'Cuenta Marca' : 'Cuenta Creador'}
          </span>
        </div>

        {/* Center: Dedicated Portal Tabs on Desktop */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F7F7F9] p-1 rounded-full border border-[#E5E7EB]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  active ? `${accentBg} text-white shadow-xs` : 'text-[#52525B] hover:text-[#1E1E24]'
                }`}
              >
                <Icon size={14} strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Primary Action + Account Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className={`hidden sm:inline-flex items-center px-4 py-2 rounded-full text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity cursor-pointer ${accentBg}`}
            >
              {primaryAction.label}
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((p) => !p)}
              className="min-h-[44px] md:min-h-0 flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border border-[#E5E7EB] hover:border-[#1E1E24]/25 bg-white transition-colors cursor-pointer"
            >
              <span
                className={`w-7 h-7 rounded-full text-white text-[11px] font-black flex items-center justify-center ${accentBg}`}
              >
                {initials}
              </span>
              <span className="hidden sm:inline text-xs font-bold text-[#1E1E24] max-w-[120px] truncate">
                {displayName}
              </span>
              <ChevronDown size={14} className="text-[#52525B]" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl z-50 py-2 text-left">
                  <div className="px-4 py-2.5 border-b border-[#F1F1F4]">
                    <p className="text-xs font-extrabold text-[#1E1E24] truncate">{displayName}</p>
                    {subtitle && (
                      <p className="text-[11px] font-medium text-[#52525B] truncate">{subtitle}</p>
                    )}
                  </div>

                  <div className="py-1">
                    {primaryAction && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          primaryAction.onClick();
                        }}
                        className={`sm:hidden w-full min-h-[44px] text-left px-4 py-2 text-xs font-extrabold hover:bg-[#F7F7F9] flex items-center gap-2.5 cursor-pointer ${
                          isBusiness ? 'text-[#ED1E79]' : 'text-[#5C2483]'
                        }`}
                      >
                        <span>{primaryAction.label}</span>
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

                    <a
                      href={BRAND_CONFIG.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] flex items-center gap-2.5"
                    >
                      <MessageCircle size={14} className="text-emerald-600" />
                      <span>Ayuda por WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full min-h-[44px] md:min-h-0 text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Cerrar sesión</span>
                    </button>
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

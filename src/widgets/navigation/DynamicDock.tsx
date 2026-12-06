import { motion } from 'motion/react';
import { Building2, Video, ArrowRight, Compass, Activity, ShieldCheck, ArrowLeft, Home } from 'lucide-react';
import { UserRole } from '@entities/store';

export interface DockItem {
  id: string;
  label: string;
  icon: 'home' | 'explore' | 'tracking' | 'security' | 'back' | 'business' | 'creator';
  active?: boolean;
  onClick: () => void;
}

interface DynamicDockProps {
  role: UserRole;
  items: DockItem[];
  prefixLabel?: string;
  primaryLabel?: string;
  onPrimaryClick?: () => void;
}

const ICONS = {
  home: Home,
  explore: Compass,
  tracking: Activity,
  security: ShieldCheck,
  back: ArrowLeft,
  business: Building2,
  creator: Video,
};

/**
 * Floating contextual pill dock ("Dynamic Island" style) at the bottom center.
 * Keeps core actions within thumb reach on mobile and adapts to both
 * Entrepreneur (#ED1E79) and Creator (#5C2483) workflows.
 */
export default function DynamicDock({
  role,
  items,
  prefixLabel,
  primaryLabel,
  onPrimaryClick,
}: DynamicDockProps) {
  const isEntrepreneur = role === 'entrepreneur';

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-24px)]">
      <div className="flex items-center gap-1 p-1.5 rounded-full bg-[#1E1E24]/92 backdrop-blur-md text-white shadow-2xl shadow-black/25 border border-white/10">
        {prefixLabel && (
          <span className="text-[11px] font-bold text-zinc-300 pl-2.5 pr-1 whitespace-nowrap">
            {prefixLabel}
          </span>
        )}
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                item.active ? 'text-white' : 'text-zinc-300 hover:text-white'
              }`}
            >
              {item.active && (
                <motion.span
                  layoutId="dynamic-dock-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-full -z-10 ${
                    item.icon === 'business'
                      ? 'bg-[#ED1E79]'
                      : item.icon === 'creator'
                        ? 'bg-[#5C2483]'
                        : isEntrepreneur
                          ? 'bg-[#ED1E79]'
                          : 'bg-[#5C2483]'
                  }`}
                />
              )}
              <Icon size={14} strokeWidth={2} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {primaryLabel && onPrimaryClick && (
          <button
            type="button"
            onClick={onPrimaryClick}
            className="ml-1 px-4 py-2 rounded-full text-xs font-extrabold text-[#1E1E24] bg-white hover:bg-zinc-100 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>{primaryLabel}</span>
            <ArrowRight size={13} strokeWidth={2.3} />
          </button>
        )}
      </div>
    </div>
  );
}

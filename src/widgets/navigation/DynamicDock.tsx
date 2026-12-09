import { motion } from 'motion/react';
import {
  Building2,
  Video,
  ArrowRight,
  Compass,
  Activity,
  ShieldCheck,
  ArrowLeft,
  Home,
} from 'lucide-react';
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
 * Floating contextual pill dock at the bottom center.
 * Uses fluid width fitting within 360px+ viewports without horizontal overflow or clipping.
 */
export default function DynamicDock({
  role,
  items,
  primaryLabel,
  onPrimaryClick,
}: DynamicDockProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const useEvenSplit = !primaryLabel && items.length <= 4;

  return (
    <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-24px)] max-w-md flex justify-center pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-[#1E1E24]/95 backdrop-blur-md text-white shadow-2xl shadow-black/25 border border-white/10 overflow-hidden ${
          useEvenSplit ? 'w-full' : 'w-auto max-w-full'
        }`}
      >
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative min-h-[44px] px-2.5 sm:px-3 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap min-w-0 ${
                useEvenSplit ? 'flex-1' : ''
              } ${item.active ? 'text-white' : 'text-zinc-300 hover:text-white'}`}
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
              <Icon size={14} strokeWidth={2} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        {primaryLabel && onPrimaryClick && (
          <button
            type="button"
            onClick={onPrimaryClick}
            className="ml-0.5 min-h-[44px] px-3.5 py-2 rounded-full text-xs font-extrabold text-[#1E1E24] bg-white hover:bg-zinc-100 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{primaryLabel}</span>
            <ArrowRight size={13} strokeWidth={2.3} />
          </button>
        )}
      </div>
    </div>
  );
}

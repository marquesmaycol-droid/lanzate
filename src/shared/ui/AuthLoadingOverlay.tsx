import { AnimatePresence, motion } from 'motion/react';
import BrandLogo from '@shared/ui/BrandLogo';
import { UserRole } from '@entities/store';

interface AuthLoadingOverlayProps {
  visible: boolean;
  role?: UserRole;
  label?: string;
}

/**
 * Full-screen transition overlay shown during login, Google OAuth, and initial
 * portal data hydration. Uses the exact official palette (#FFFFFF, #1E1E24,
 * #52525B, #ED1E79, #5C2483, #E5E7EB) and Plus Jakarta Sans typography.
 */
export default function AuthLoadingOverlay({
  visible,
  role = 'entrepreneur',
  label = 'Cargando...',
}: AuthLoadingOverlayProps) {
  const accentBorderTop = role === 'influencer' ? 'border-t-[#5C2483]' : 'border-t-[#ED1E79]';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="fixed inset-0 z-[200] bg-[#FFFFFF] flex flex-col items-center justify-center p-6 font-sans select-none"
        >
          <div className="flex flex-col items-center justify-center gap-5 text-center">
            <motion.div
              animate={{ opacity: [0.85, 1, 0.85], scale: [0.985, 1.015, 0.985] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <BrandLogo size="md" />
            </motion.div>

            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-full border-2 border-[#E5E7EB] ${accentBorderTop} animate-spin`}
              />
              <span className="text-sm font-bold text-[#52525B] tracking-tight">
                {label}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { UserRole } from '@entities/store';

interface BackToTopProps {
  role?: UserRole;
}

/**
 * Floating scroll-to-top button on the bottom-right that appears after scrolling down.
 * Positioned at bottom-20 on mobile to sit cleanly above DynamicDock without overlapping.
 */
export default function BackToTop({ role = 'entrepreneur' }: BackToTopProps) {
  const [visible, setVisible] = useState(false);
  const isEntrepreneur = role === 'entrepreneur';

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Volver arriba"
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 10 }}
          transition={{ duration: 0.2 }}
          className={`fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-40 w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center transition-colors cursor-pointer ${
            isEntrepreneur
              ? 'bg-[#ED1E79] hover:bg-[#D41669] shadow-[#ED1E79]/25'
              : 'bg-[#5C2483] hover:bg-[#4A1C6B] shadow-[#5C2483]/25'
          }`}
        >
          <ArrowUp size={18} strokeWidth={2.4} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

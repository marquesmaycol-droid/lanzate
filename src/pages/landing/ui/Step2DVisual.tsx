import { motion } from 'motion/react';

interface Step2DVisualProps {
  stepIndex: number; // 0..3
  isEntrepreneur: boolean;
}

/**
 * Lightweight 2D vector micro-animations explaining each step visually.
 * Uses GPU-accelerated transforms with official palette (#ED1E79, #5C2483, #1E1E24, #FFFFFF).
 */
export default function Step2DVisual({ stepIndex, isEntrepreneur }: Step2DVisualProps) {
  const accent = isEntrepreneur ? '#ED1E79' : '#5C2483';
  const softBg = isEntrepreneur ? '#FDF2F7' : '#F5EFFA';

  return (
    <div
      className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full flex items-center justify-center relative overflow-hidden border border-[#E5E7EB] shadow-sm"
      style={{ backgroundColor: softBg }}
    >
      {stepIndex === 0 && (
        /* Step 1: 2D Animated Brief / Profile Card filling in */
        <svg viewBox="0 0 100 100" className="w-[74%] h-[74%]">
          <rect x="20" y="18" width="60" height="64" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <motion.rect
            x="28"
            y="28"
            width="18"
            height="7"
            rx="3.5"
            fill={accent}
            initial={{ width: 18 }}
            animate={{ width: [18, 44, 18] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.rect
            x="28"
            y="42"
            width="36"
            height="5"
            rx="2.5"
            fill="#1E1E24"
            opacity="0.2"
            animate={{ opacity: [0.15, 0.45, 0.15] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: 0.3 }}
          />
          <motion.rect
            x="28"
            y="53"
            width="28"
            height="5"
            rx="2.5"
            fill="#1E1E24"
            opacity="0.2"
            animate={{ opacity: [0.15, 0.45, 0.15] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: 0.6 }}
          />
          <motion.circle
            cx="66"
            cy="68"
            r="8"
            fill={accent}
            animate={{ scale: [0.85, 1.1, 0.85] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <path d="M62.5 68 L65 70.5 L69.5 65.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {stepIndex === 1 && (
        /* Step 2: 2D Radar Pulse + Creator Nodes matching */
        <svg viewBox="0 0 100 100" className="w-[74%] h-[74%]">
          <motion.circle
            cx="50"
            cy="50"
            r="26"
            fill="none"
            stroke={accent}
            strokeWidth="1.5"
            animate={{ scale: [0.7, 1.25], opacity: [0.7, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: '50px 50px' }}
          />
          <circle cx="50" cy="50" r="14" fill={accent} />
          <circle cx="50" cy="46" r="4" fill="#FFFFFF" />
          <path d="M43 57 C43 53, 57 53, 57 57" fill="#FFFFFF" />

          <motion.circle
            cx="24"
            cy="32"
            r="7"
            fill="#FFFFFF"
            stroke={accent}
            strokeWidth="2"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
          <motion.circle
            cx="76"
            cy="34"
            r="7"
            fill="#FFFFFF"
            stroke={accent}
            strokeWidth="2"
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: 0.5 }}
          />
          <motion.circle
            cx="72"
            cy="72"
            r="6"
            fill="#1E1E24"
            animate={{ scale: [0.9, 1.15, 0.9] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </svg>
      )}

      {stepIndex === 2 && (
        /* Step 3: 2D Mobile Video Frame + Play & Approve Check */
        <svg viewBox="0 0 100 100" className="w-[74%] h-[74%]">
          <rect x="30" y="16" width="40" height="68" rx="10" fill="#1E1E24" />
          <rect x="34" y="22" width="32" height="52" rx="6" fill="#FFFFFF" />
          <motion.circle
            cx="50"
            cy="46"
            r="10"
            fill={accent}
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ transformOrigin: '50px 46px' }}
          />
          <polygon points="48,42 55,46 48,50" fill="#FFFFFF" />
          <motion.g
            animate={{ y: [3, 0, 3], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            <circle cx="70" cy="26" r="9" fill="#10B981" />
            <path d="M66.5 26 L69 28.5 L73.5 23.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      )}

      {stepIndex === 3 && (
        /* Step 4: 2D Animated Growth Bars / Earnings */
        <svg viewBox="0 0 100 100" className="w-[74%] h-[74%]">
          <rect x="20" y="72" width="60" height="4" rx="2" fill="#1E1E24" opacity="0.2" />
          <motion.rect
            x="26"
            y="50"
            width="10"
            height="20"
            rx="4"
            fill="#1E1E24"
            opacity="0.35"
            animate={{ scaleY: [0.65, 1, 0.65] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          />
          <motion.rect
            x="45"
            y="38"
            width="10"
            height="32"
            rx="4"
            fill={accent}
            opacity="0.7"
            animate={{ scaleY: [0.65, 1, 0.65] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          />
          <motion.rect
            x="64"
            y="24"
            width="10"
            height="46"
            rx="4"
            fill={accent}
            animate={{ scaleY: [0.65, 1, 0.65] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          />
          <motion.path
            d="M28 42 L48 28 L68 18"
            fill="none"
            stroke="#1E1E24"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
        </svg>
      )}
    </div>
  );
}

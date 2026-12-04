interface BrandLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md';
}

/**
 * Official LANZATE brand mark:
 * Top-left magenta-red drop (#ED1E79) represents entrepreneurs;
 * bottom-right purple drop (#5C2483) represents creators.
 */
export default function BrandLogo({ showWordmark = true, size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 100 120" className={iconSize} aria-hidden="true">
        {/* Top-left magenta-red organic drop (Emprendedores) */}
        <path
          d="M42 12 C56 10, 62 24, 52 38 C43 49, 44 55, 50 58 C41 62, 26 57, 23 41 C20 25, 29 14, 42 12 Z"
          fill="#ED1E79"
        />
        {/* Bottom-right purple organic drop (Creadores) */}
        <path
          d="M58 108 C44 110, 38 96, 48 82 C57 71, 56 65, 50 62 C59 58, 74 63, 77 79 C80 95, 71 106, 58 108 Z"
          fill="#5C2483"
        />
        {/* Center white pivot */}
        <circle cx="50" cy="60" r="8.5" fill="#FFFFFF" />
      </svg>
      {showWordmark && (
        <span
          className={`${textSize} font-black tracking-[0.06em] uppercase leading-none text-gradient`}
        >
          LANZATE
        </span>
      )}
    </span>
  );
}

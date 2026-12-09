import { ReactNode } from 'react';
import { motion } from 'motion/react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'entrepreneur' | 'influencer' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

const INFLUENCER_CLASSES =
  'bg-[#5C2483] hover:bg-[#4A1C6B] text-white shadow-sm border border-transparent focus:ring-[#5C2483] disabled:bg-[#E5E7EB] disabled:text-[#52525B] disabled:shadow-none';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  type = 'button',
  disabled,
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-bold tracking-tight transition-all duration-200 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary:
      'lanzate-gradient hover:opacity-95 text-white shadow-sm border border-transparent focus:ring-[#ED1E79] disabled:bg-none disabled:bg-[#E5E7EB] disabled:text-[#52525B] disabled:shadow-none',
    entrepreneur:
      'bg-[#ED1E79] hover:bg-[#D41669] text-white shadow-sm border border-transparent focus:ring-[#ED1E79] disabled:bg-[#E5E7EB] disabled:text-[#52525B] disabled:shadow-none',
    influencer: INFLUENCER_CLASSES,
    secondary: INFLUENCER_CLASSES,
    outline:
      'border border-[#E5E7EB] text-[#1E1E24] hover:border-[#5C2483]/40 hover:bg-[#F7F7F9] bg-[#FFFFFF] focus:ring-[#5C2483] disabled:opacity-60',
    ghost: 'text-[#1E1E24] hover:bg-[#F7F7F9] focus:ring-[#5C2483] disabled:opacity-60',
  };

  const sizes = {
    sm: 'min-h-[44px] md:min-h-0 px-4 py-2 text-xs',
    md: 'min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm',
    lg: 'min-h-[48px] px-7 py-3.5 text-sm md:text-base',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}

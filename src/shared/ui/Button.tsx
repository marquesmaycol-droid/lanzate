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
    'inline-flex items-center justify-center gap-2 font-bold tracking-tight transition-all duration-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#5C2483] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'lanzate-gradient hover:opacity-95 text-white shadow-sm border border-transparent',
    entrepreneur: 'bg-[#ED1E79] hover:bg-[#D41669] text-white shadow-sm border border-transparent',
    influencer: 'bg-[#5C2483] hover:bg-[#4A1C6B] text-white shadow-sm border border-transparent',
    secondary: 'bg-[#5C2483] text-white hover:bg-[#4A1C6B] shadow-sm',
    outline: 'border border-[#E5E7EB] text-[#1E1E24] hover:border-[#5C2483]/40 hover:bg-[#F7F7F9] bg-[#FFFFFF]',
    ghost: 'text-[#1E1E24] hover:bg-[#F7F7F9]',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-sm md:text-base',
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

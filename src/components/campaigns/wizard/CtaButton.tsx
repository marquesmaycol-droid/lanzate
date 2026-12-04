import React from 'react';
import { ChevronRight } from 'lucide-react';

interface CtaButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean;
}

export default function CtaButton({ text, onClick, disabled }: CtaButtonProps) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className="w-full h-[52px] flex items-center justify-center gap-2 rounded-[16px] bg-[#1E1B4B] text-white font-bold text-[15px] shadow-sm hover:bg-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {text} <ChevronRight size={18} strokeWidth={2.5} />
    </button>
  );
}
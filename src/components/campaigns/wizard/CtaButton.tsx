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
      className="w-full h-[52px] flex items-center justify-center gap-2 rounded-full bg-[#ED1E79] hover:bg-[#D41669] text-white font-bold text-[15px] shadow-md shadow-[#ED1E79]/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
    >
      {text} <ChevronRight size={18} strokeWidth={2.5} />
    </button>
  );
}

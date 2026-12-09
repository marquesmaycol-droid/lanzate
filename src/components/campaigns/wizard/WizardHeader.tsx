import React from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WizardHeaderProps {
  step: number;
}

export default function WizardHeader({ step }: WizardHeaderProps) {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/');
  };

  return (
    <header className="w-full flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 bg-white sticky top-0 z-50 rounded-t-[32px] border-b border-[#F4F4F6]">
      <button
        type="button"
        onClick={handleClose}
        aria-label="Cerrar asistente"
        className="w-11 h-11 md:w-9 md:h-9 -ml-2 rounded-full hover:bg-[#F7F7F9] transition-colors text-[#1E1E24] flex items-center justify-center cursor-pointer"
      >
        <X size={20} strokeWidth={2.5} />
      </button>

      {/* ProgressBar + Step Indicator */}
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#52525B]">
          Paso {step} de 3
        </span>
        <div className="flex items-center gap-1.5">
          <div className={`h-1.5 w-8 rounded-full transition-colors ${step >= 1 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
          <div className={`h-1.5 w-8 rounded-full transition-colors ${step >= 2 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
          <div className={`h-1.5 w-8 rounded-full transition-colors ${step >= 3 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
        </div>
      </div>

      <div className="w-9" aria-hidden="true" />
    </header>
  );
}
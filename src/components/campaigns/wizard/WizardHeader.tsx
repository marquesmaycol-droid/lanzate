import React from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WizardHeaderProps {
  step: number;
}

export default function WizardHeader({ step }: WizardHeaderProps) {
  const navigate = useNavigate();

  const handleClose = () => {
    if (window.confirm('¿Descartar campaña?')) {
      navigate('/');
    }
  };

  return (
    <header className="w-full flex items-center justify-between px-6 pt-6 pb-2 bg-white sticky top-0 z-50 rounded-t-[32px]">
      <button onClick={handleClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-wizard-navy">
        <X size={20} strokeWidth={2.5} />
      </button>
      
      {/* ProgressBar */}
      <div className="flex items-center gap-1">
        <div className={`h-1 w-8 rounded-full ${step >= 1 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
        <div className={`h-1 w-8 rounded-full ${step >= 2 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
        <div className={`h-1 w-8 rounded-full ${step >= 3 ? 'bg-[#ED1E79]' : 'bg-[#E5E7EB]'}`} />
      </div>
      
      <div className="w-10"></div> {/* Spacer to center progress */}
    </header>
  );
}
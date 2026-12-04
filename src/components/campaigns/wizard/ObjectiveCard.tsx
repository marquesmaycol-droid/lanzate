import React from 'react';

interface ObjectiveCardProps {
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}

export default function ObjectiveCard({ icon, iconBgColor, iconColor, title, description, selected, onClick }: ObjectiveCardProps) {
  return (
    <button 
      onClick={onClick}
      className={`w-full text-left p-4 rounded-[20px] transition-all flex items-center gap-4 border-2 ${selected ? 'border-wizard-primary bg-white shadow-sm' : 'border-[#F4F4F5] bg-white hover:border-gray-200'}`}
    >
      <div 
        className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0" 
        style={{ backgroundColor: iconColor, color: '#FFFFFF' }}
      >
        {icon}
      </div>
      <div>
        <h4 className="text-[11px] font-black text-wizard-navy uppercase tracking-wider mb-0.5" style={{ letterSpacing: '0.05em' }}>{title}</h4>
        <p className="text-[11px] text-wizard-gray font-medium leading-tight">{description}</p>
      </div>
    </button>
  );
}
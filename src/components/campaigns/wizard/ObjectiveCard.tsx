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

export default function ObjectiveCard({
  icon,
  iconBgColor,
  iconColor,
  title,
  description,
  selected,
  onClick,
}: ObjectiveCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-3.5 sm:p-4 rounded-2xl transition-all flex items-center gap-3.5 sm:gap-4 border-2 cursor-pointer ${
        selected
          ? 'border-[#ED1E79] bg-[#FDF2F7]/50 shadow-xs'
          : 'border-[#E5E7EB] bg-white hover:border-[#ED1E79]/40'
      }`}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors"
        style={{
          backgroundColor: selected ? iconColor : iconBgColor,
          color: selected ? '#FFFFFF' : iconColor,
        }}
      >
        {icon}
      </div>
      <div>
        <h4 className="text-[11px] font-black text-[#1E1E24] uppercase tracking-wider mb-0.5">
          {title}
        </h4>
        <p className="text-[11px] text-[#52525B] font-medium leading-tight">{description}</p>
      </div>
    </button>
  );
}

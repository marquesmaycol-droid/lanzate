import React from 'react';

interface PlatformChipProps {
  platform: string;
  selected: boolean;
  onClick: () => void;
  key?: string | number;
}

export default function PlatformChip({ platform, selected, onClick }: PlatformChipProps) {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-2.5 rounded-full font-bold text-[13px] transition-all border-2 ${
        selected 
          ? 'bg-wizard-primary border-wizard-primary text-white shadow-md shadow-purple-200' 
          : 'bg-white border-gray-200 text-wizard-gray hover:border-gray-300'
      }`}
    >
      {platform}
    </button>
  );
}
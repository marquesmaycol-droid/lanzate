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
      type="button"
      onClick={onClick}
      className={`px-5 py-2.5 rounded-full font-bold text-[13px] transition-all border-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED1E79] focus-visible:ring-offset-2 ${
        selected
          ? 'bg-[#ED1E79] border-[#ED1E79] text-white shadow-sm shadow-[#ED1E79]/20'
          : 'bg-white border-[#E5E7EB] text-[#52525B] hover:border-[#ED1E79]/40 hover:text-[#1E1E24]'
      }`}
    >
      {platform}
    </button>
  );
}

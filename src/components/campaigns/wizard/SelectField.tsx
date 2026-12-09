import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectFieldProps {
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  id?: string;
}

export default function SelectField({
  icon,
  value,
  onChange,
  options,
  placeholder = 'Selecciona...',
  id,
}: SelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const [isFiltering, setIsFiltering] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value);
    setIsFiltering(false);
  }, [value]);

  const commitOrRevert = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setSearchTerm('');
      onChange('');
      return;
    }
    const exactMatch = options.find((opt) => opt.toLowerCase() === trimmed.toLowerCase());
    if (exactMatch) {
      setSearchTerm(exactMatch);
      onChange(exactMatch);
    } else {
      setSearchTerm(value);
    }
    setIsFiltering(false);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        commitOrRevert(searchTerm);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  });

  const filteredOptions =
    !isFiltering || !searchTerm.trim()
      ? options
      : options.filter((opt) => opt.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-wizard-gray pointer-events-none">
        {icon}
      </div>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        value={searchTerm}
        onChange={(e) => {
          const next = e.target.value;
          setSearchTerm(next);
          setIsFiltering(true);
          setIsOpen(true);
          if (!next.trim()) {
            onChange('');
          } else {
            const exact = options.find((opt) => opt.toLowerCase() === next.trim().toLowerCase());
            if (exact) onChange(exact);
          }
        }}
        onFocus={() => {
          setIsFiltering(false);
          setIsOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            if (isOpen) e.stopPropagation();
            setIsOpen(false);
            setSearchTerm(value);
            setIsFiltering(false);
          } else if (e.key === 'Enter' && isOpen && filteredOptions.length > 0) {
            e.preventDefault();
            const chosen = filteredOptions[0];
            setSearchTerm(chosen);
            onChange(chosen);
            setIsOpen(false);
            setIsFiltering(false);
          }
        }}
        placeholder={placeholder}
        className="w-full bg-[#F8F8F9] text-wizard-navy font-bold text-[14px] rounded-[16px] py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-[#ED1E79]/25 focus:border-[#ED1E79] transition-all border border-[#E5E7EB]/60 hover:border-[#D4D4D8] placeholder:text-[#71717A] placeholder:font-normal"
      />
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-wizard-gray pointer-events-none">
        <ChevronDown size={20} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-[16px] shadow-xl border border-[#E5E7EB] max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSearchTerm(opt);
                  onChange(opt);
                  setIsOpen(false);
                  setIsFiltering(false);
                }}
                className={`w-full text-left px-4 py-3 min-h-[44px] hover:bg-[#F8F8F9] cursor-pointer text-[14px] transition-colors ${
                  opt === value ? 'font-extrabold text-[#ED1E79] bg-[#FDF2F7]/60' : 'font-medium text-wizard-navy'
                }`}
              >
                {opt}
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-xs font-medium text-[#71717A]">
              No hay coincidencias. Elige una opción de la lista.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

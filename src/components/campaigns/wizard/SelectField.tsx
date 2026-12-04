import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectFieldProps {
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
}

export default function SelectField({ icon, value, onChange, options, placeholder = "Selecciona..." }: SelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Update search term if value changes externally
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // If they clicked away without selecting a valid option, revert to current valid value or keep what they typed
        if (!options.includes(searchTerm)) {
           // We'll let them keep what they typed so it's flexible, but ideally they pick an option.
           // You could optionally revert: setSearchTerm(value); 
           onChange(searchTerm); // Let's accept whatever they typed even if not in list
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef, searchTerm, onChange, options]);

  const filteredOptions = options.filter(opt => 
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-wizard-gray">
        {icon}
      </div>
      <input 
        type="text"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setIsOpen(true);
          onChange(e.target.value); // Optimistically update value as they type
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        className="w-full bg-[#F8F8F9] text-wizard-navy font-bold text-[14px] rounded-[16px] py-4 pl-12 pr-12 focus:outline-none focus:ring-1 focus:ring-wizard-primary transition-all border border-transparent hover:border-gray-200 placeholder:text-gray-400 placeholder:font-normal"
      />
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-wizard-gray pointer-events-none">
        <ChevronDown size={20} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-[16px] shadow-xl border border-gray-100 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
          {filteredOptions.map((opt) => (
            <div 
              key={opt}
              onClick={() => {
                setSearchTerm(opt);
                onChange(opt);
                setIsOpen(false);
              }}
              className="px-4 py-3 hover:bg-[#F8F8F9] cursor-pointer text-[14px] text-wizard-navy font-medium transition-colors"
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
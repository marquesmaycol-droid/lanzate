const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);

// 1. Inject Poppins and theme colors in index.css
const cssPath = path.join(root, 'src', 'app', 'styles', 'index.css');
let cssContent = fs.readFileSync(cssPath, 'utf8');

if (!cssContent.includes('Poppins')) {
  cssContent = "@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');\n" + cssContent;
  cssContent = cssContent.replace('@theme {', `@theme {
  --font-wizard: "Poppins", sans-serif;
  --color-wizard-primary: #7C3AED;
  --color-wizard-navy: #1E1B4B;
  --color-wizard-gray: #6B7280;
  --color-wizard-input: #F4F4F5;
  --color-wizard-selected: #F4F0FE;`);
  fs.writeFileSync(cssPath, cssContent);
}

// 2. Create Wizard Components
const wizardDir = path.join(root, 'src', 'components', 'campaigns', 'wizard');
if (!fs.existsSync(wizardDir)) fs.mkdirSync(wizardDir, { recursive: true });

// WizardHeader.tsx
const headerContent = `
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
    <header className="w-full flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100 sticky top-0 z-50">
      <button onClick={handleClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-wizard-navy">
        <X size={24} strokeWidth={2.5} />
      </button>
      
      {/* ProgressBar */}
      <div className="flex items-center gap-2">
        <div className={\`h-1.5 w-12 rounded-full \${step >= 1 ? 'bg-wizard-primary' : 'bg-gray-200'}\`} />
        <div className={\`h-1.5 w-12 rounded-full \${step >= 2 ? 'bg-wizard-primary' : 'bg-gray-200'}\`} />
      </div>
      
      <div className="w-10"></div> {/* Spacer to center progress */}
    </header>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'WizardHeader.tsx'), headerContent.trim());

// FieldLabel.tsx
const labelContent = `
import React from 'react';

interface FieldLabelProps {
  text: string;
}

export default function FieldLabel({ text }: FieldLabelProps) {
  return (
    <h3 className="text-[13px] font-bold text-wizard-navy uppercase tracking-wider mb-3">
      {text}
    </h3>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'FieldLabel.tsx'), labelContent.trim());

// SelectField.tsx
const selectContent = `
import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectFieldProps {
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
}

export default function SelectField({ icon, value, onChange, options, placeholder = "Selecciona..." }: SelectFieldProps) {
  return (
    <div className="relative w-full">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-wizard-gray">
        {icon}
      </div>
      <select 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-wizard-input text-wizard-navy font-semibold rounded-[16px] py-4 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-wizard-primary appearance-none transition-all"
      >
        <option value="" disabled className="text-gray-400">{placeholder}</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-wizard-gray pointer-events-none">
        <ChevronDown size={20} />
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'SelectField.tsx'), selectContent.trim());

// CtaButton.tsx
const ctaContent = `
import React from 'react';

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
      className="w-full h-[56px] rounded-[16px] bg-wizard-navy text-white font-bold text-[16px] shadow-sm hover:bg-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {text}
    </button>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'CtaButton.tsx'), ctaContent.trim());

console.log("Tokens and base UI components generated.");

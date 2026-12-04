const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const wizardDir = path.join(root, 'src', 'components', 'campaigns', 'wizard');
const pagesDir = path.join(root, 'src', 'pages');

// 1. ObjectiveCard.tsx - Horizontal layout matching image
const objCardContent = `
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
      className={\`w-full text-left p-4 rounded-[20px] transition-all flex items-center gap-4 border-2 \${selected ? 'border-wizard-primary bg-white shadow-sm' : 'border-[#F4F4F5] bg-white hover:border-gray-200'}\`}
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
`;
fs.writeFileSync(path.join(wizardDir, 'ObjectiveCard.tsx'), objCardContent.trim());

// 2. SelectField.tsx - Matching the light grey background style exactly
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
        className="w-full bg-[#F8F8F9] text-wizard-navy font-bold text-[14px] rounded-[16px] py-4 pl-12 pr-12 focus:outline-none focus:ring-1 focus:ring-wizard-primary appearance-none transition-all cursor-pointer border border-transparent hover:border-gray-200"
      >
        <option value="" disabled className="text-gray-400">{placeholder}</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'SelectField.tsx'), selectContent.trim());

// 3. FieldLabel.tsx - specific letter spacing and size
const labelContent = `
import React from 'react';

interface FieldLabelProps {
  text: string;
}

export default function FieldLabel({ text }: FieldLabelProps) {
  return (
    <h3 className="text-[11px] font-bold text-wizard-navy uppercase tracking-wider mb-2.5 ml-1" style={{ letterSpacing: '0.05em' }}>
      {text}
    </h3>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'FieldLabel.tsx'), labelContent.trim());

// 4. WizardHeader.tsx - adjust progress bar color to be precisely what was asked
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
    <header className="w-full flex items-center justify-between px-6 pt-6 pb-2 bg-white sticky top-0 z-50 rounded-t-[32px]">
      <button onClick={handleClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-wizard-navy">
        <X size={20} strokeWidth={2.5} />
      </button>
      
      {/* ProgressBar */}
      <div className="flex items-center gap-1">
        <div className={\`h-1 w-8 rounded-full \${step >= 1 ? 'bg-[#5B21B6]' : 'bg-[#F4F4F5]'}\`} />
        <div className={\`h-1 w-8 rounded-full \${step >= 2 ? 'bg-[#5B21B6]' : 'bg-[#F4F4F5]'}\`} />
      </div>
      
      <div className="w-10"></div> {/* Spacer to center progress */}
    </header>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'WizardHeader.tsx'), headerContent.trim());

// 5. CtaButton.tsx - Add ArrowRight icon
const ctaContent = `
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
      className="w-full h-[52px] flex items-center justify-center gap-2 rounded-[16px] bg-[#1E1B4B] text-white font-bold text-[15px] shadow-sm hover:bg-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {text} <ChevronRight size={18} strokeWidth={2.5} />
    </button>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'CtaButton.tsx'), ctaContent.trim());

// 6. CreateCampaign.tsx - Centered modal look
const createCampContent = `
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RUBROS, Rubro } from '../constants/rubros';
import { REGIONS, Region } from '../constants/regions';
import { ShoppingBag, MapPin, Rocket, DollarSign, Camera, Store } from 'lucide-react';
import WizardHeader from '../components/campaigns/wizard/WizardHeader';
import FieldLabel from '../components/campaigns/wizard/FieldLabel';
import SelectField from '../components/campaigns/wizard/SelectField';
import ObjectiveCard from '../components/campaigns/wizard/ObjectiveCard';
import CtaButton from '../components/campaigns/wizard/CtaButton';

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // STEP 1 STATE
  const [category, setCategory] = useState<Rubro | ''>('');
  const [region, setRegion] = useState<Region | ''>('');
  const [objective, setObjective] = useState<'awareness' | 'leads' | 'content' | 'local' | ''>('');

  const handleNext = () => {
    if (step === 1 && category && region && objective) {
      setStep(2);
    }
  };

  const isStep1Valid = category !== '' && region !== '' && objective !== '';

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-[32px] font-wizard font-extrabold text-[#1E1B4B] leading-tight mb-2 tracking-tight">Tu Negocio</h1>
        <p className="text-[14px] text-[#6B7280] font-wizard">Responde unas preguntas rápidas y te armamos tu campaña ideal.</p>
      </div>

      <div className="space-y-6 font-wizard">
        {/* Pregunta 1 */}
        <div>
          <FieldLabel text="1. ¿QUÉ PRODUCTO O SERVICIO DESEAS PROMOCIONAR?" />
          <SelectField 
            icon={<ShoppingBag size={18} />} 
            value={category} 
            onChange={(val) => setCategory(val as Rubro)} 
            options={[...RUBROS]} 
            placeholder="Ej. Moda y ropa"
          />
        </div>

        {/* Pregunta 2 */}
        <div>
          <FieldLabel text="2. ¿DÓNDE ESTÁS UBICADO?" />
          <SelectField 
            icon={<MapPin size={18} />} 
            value={region} 
            onChange={(val) => setRegion(val as Region)} 
            options={[...REGIONS]} 
            placeholder="Ej. Cusco"
          />
        </div>

        {/* Pregunta 3 */}
        <div className="pt-2">
          <FieldLabel text="3. ¿QUÉ QUIERES LOGRAR?" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            <ObjectiveCard 
              icon={<Rocket size={20} />}
              iconBgColor="#EFF6FF"
              iconColor="#0EA5E9"
              title="RECONOCIMIENTO"
              description={\`Que todo el \${region || 'país'} conozca tu marca hoy\`}
              selected={objective === 'awareness'}
              onClick={() => setObjective('awareness')}
            />
            <ObjectiveCard 
              icon={<DollarSign size={20} />}
              iconBgColor="#ECFDF5"
              iconColor="#10B981"
              title="ATRAER CLIENTES"
              description="Promover nuevos pedidos o reservas"
              selected={objective === 'leads'}
              onClick={() => setObjective('leads')}
            />
            <ObjectiveCard 
              icon={<Camera size={20} />}
              iconBgColor="#FDF2F8"
              iconColor="#F43F5E"
              title="MATERIAL VISUAL"
              description="Fotos y videos Pro para tus redes sociales"
              selected={objective === 'content'}
              onClick={() => setObjective('content')}
            />
            <ObjectiveCard 
              icon={<Store size={20} />}
              iconBgColor="#F5F3FF"
              iconColor="#7C3AED"
              title="VISITAS AL LOCAL"
              description="Llenar tu local con clientes de la zona"
              selected={objective === 'local'}
              onClick={() => setObjective('local')}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 font-wizard">
        <CtaButton text="Continuar" onClick={handleNext} disabled={!isStep1Valid} />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-[#94A3B8]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-[680px] min-h-[500px] rounded-[32px] shadow-2xl flex flex-col relative my-auto animate-in zoom-in-95 duration-200">
        <WizardHeader step={step} />
        <main className="flex-1 w-full px-6 sm:px-12 pt-2 pb-10">
          {step === 1 && renderStep1()}
          {step === 2 && <div>{/* PASO 2 EN SIGUIENTE ENTREGABLE */}</div>}
        </main>
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(pagesDir, 'CreateCampaign.tsx'), createCampContent.trim());

console.log("Design fix applied matching screenshot.");

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const wizardDir = path.join(root, 'src', 'components', 'campaigns', 'wizard');
const pagesDir = path.join(root, 'src', 'pages');

// 1. ObjectiveCard.tsx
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
      className={\`w-full text-left p-5 rounded-[16px] transition-all flex flex-col gap-4 border-2 \${selected ? 'border-wizard-primary bg-wizard-selected' : 'border-gray-100 bg-white hover:border-gray-200'}\`}
    >
      <div 
        className="w-12 h-12 rounded-[12px] flex items-center justify-center" 
        style={{ backgroundColor: iconBgColor, color: iconColor }}
      >
        {icon}
      </div>
      <div>
        <h4 className="text-[13px] font-bold text-wizard-navy uppercase tracking-wider mb-1">{title}</h4>
        <p className="text-[13px] text-wizard-gray font-medium leading-relaxed">{description}</p>
      </div>
    </button>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'ObjectiveCard.tsx'), objCardContent.trim());

// 2. Rewrite CreateCampaign.tsx for Step 1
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

  // STEP 2 STATE
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [budget, setBudget] = useState<number>(1200);

  const handleNext = () => {
    if (step === 1 && category && region && objective) {
      setStep(2);
    }
  };

  const isStep1Valid = category !== '' && region !== '' && objective !== '';

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-[40px] font-wizard font-bold text-wizard-navy leading-tight mb-2">Tu Negocio</h1>
        <p className="text-[17px] text-wizard-gray font-wizard">Responde unas preguntas rápidas y te armamos tu campaña ideal.</p>
      </div>

      <div className="space-y-8 font-wizard">
        {/* Pregunta 1 */}
        <div>
          <FieldLabel text="1. ¿QUÉ PRODUCTO O SERVICIO DESEAS PROMOCIONAR?" />
          <SelectField 
            icon={<ShoppingBag size={20} />} 
            value={category} 
            onChange={(val) => setCategory(val as Rubro)} 
            options={[...RUBROS]} 
            placeholder="Selecciona el rubro..."
          />
        </div>

        {/* Pregunta 2 */}
        <div>
          <FieldLabel text="2. ¿DÓNDE ESTÁS UBICADO?" />
          <SelectField 
            icon={<MapPin size={20} />} 
            value={region} 
            onChange={(val) => setRegion(val as Region)} 
            options={[...REGIONS]} 
            placeholder="Selecciona tu región..."
          />
        </div>

        {/* Pregunta 3 */}
        <div>
          <FieldLabel text="3. ¿QUÉ QUIERES LOGRAR?" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ObjectiveCard 
              icon={<Rocket size={24} />}
              iconBgColor="#EFF6FF"
              iconColor="#3B82F6"
              title="RECONOCIMIENTO"
              description={\`Que todo el \${region || 'país'} conozca tu marca hoy\`}
              selected={objective === 'awareness'}
              onClick={() => setObjective('awareness')}
            />
            <ObjectiveCard 
              icon={<DollarSign size={24} />}
              iconBgColor="#ECFDF5"
              iconColor="#10B981"
              title="ATRAER CLIENTES"
              description="Promover nuevos pedidos o reservas"
              selected={objective === 'leads'}
              onClick={() => setObjective('leads')}
            />
            <ObjectiveCard 
              icon={<Camera size={24} />}
              iconBgColor="#FDF2F8"
              iconColor="#EC4899"
              title="MATERIAL VISUAL"
              description="Fotos y videos Pro para tus redes sociales"
              selected={objective === 'content'}
              onClick={() => setObjective('content')}
            />
            <ObjectiveCard 
              icon={<Store size={24} />}
              iconBgColor="#F5F3FF"
              iconColor="#8B5CF6"
              title="VISITAS AL LOCAL"
              description="Llenar tu local con clientes de la zona"
              selected={objective === 'local'}
              onClick={() => setObjective('local')}
            />
          </div>
        </div>
      </div>

      <div className="mt-10 font-wizard">
        <CtaButton text="Continuar" onClick={handleNext} disabled={!isStep1Valid} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-wizard flex flex-col pb-12">
      <WizardHeader step={step} />
      <main className="flex-1 w-full max-w-[600px] mx-auto px-6 pt-6">
        {step === 1 && renderStep1()}
        {step === 2 && <div>{/* PASO 2 EN SIGUIENTE ENTREGABLE */}</div>}
      </main>
    </div>
  );
}
`;
fs.writeFileSync(path.join(pagesDir, 'CreateCampaign.tsx'), createCampContent.trim());

console.log("Phase 2 UI applied (Step 1 complete).");

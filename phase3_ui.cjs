const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const wizardDir = path.join(root, 'src', 'components', 'campaigns', 'wizard');
const pagesDir = path.join(root, 'src', 'pages');

// 1. PlatformChip.tsx
const chipContent = `
import React from 'react';

interface PlatformChipProps {
  platform: string;
  selected: boolean;
  onClick: () => void;
}

export default function PlatformChip({ platform, selected, onClick }: PlatformChipProps) {
  return (
    <button 
      onClick={onClick}
      className={\`px-6 py-2.5 rounded-full font-bold text-[13px] transition-all border-2 \${
        selected 
          ? 'bg-wizard-primary border-wizard-primary text-white shadow-md shadow-purple-200' 
          : 'bg-white border-gray-200 text-wizard-gray hover:border-gray-300'
      }\`}
    >
      {platform}
    </button>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'PlatformChip.tsx'), chipContent.trim());

// 2. BudgetSlider.tsx
const sliderContent = `
import React from 'react';

interface BudgetSliderProps {
  value: number;
  onChange: (val: number) => void;
}

export default function BudgetSlider({ value, onChange }: BudgetSliderProps) {
  return (
    <div className="w-full">
      {/* Header with Amount */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-[11px] font-bold text-wizard-navy uppercase tracking-wider ml-1" style={{ letterSpacing: '0.05em' }}>
            5. INVERSIÓN ESTIMADA
          </h3>
        </div>
        <div className="text-right flex flex-col items-end">
          <span className="text-[28px] font-extrabold text-wizard-navy leading-none">
            S/ {value.toLocaleString('es-PE')}
          </span>
          <span className="text-[10px] font-bold text-wizard-primary uppercase mt-1 tracking-wider bg-purple-50 px-2 py-0.5 rounded-full">
            Presupuesto Sugerido
          </span>
        </div>
      </div>

      {/* Slider */}
      <div className="relative w-full h-2 mb-8">
        <input 
          type="range" 
          min="50" 
          max="10000" 
          step="50" 
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full absolute top-0 left-0 h-2 appearance-none bg-gray-200 rounded-full outline-none z-10"
          style={{
            background: \`linear-gradient(to right, #7C3AED 0%, #7C3AED \${(value/10000)*100}%, #E5E7EB \${(value/10000)*100}%, #E5E7EB 100%)\`
          }}
        />
        <style dangerouslySetInnerHTML={{__html: \`
          input[type=range]::-webkit-slider-thumb {
            appearance: none;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #7C3AED;
            cursor: pointer;
            box-shadow: 0 0 0 4px #F4F0FE;
            transition: all 0.1s ease;
          }
          input[type=range]::-webkit-slider-thumb:hover {
            transform: scale(1.1);
          }
        \`}} />
      </div>

      {/* Reference Cards */}
      <div className="grid grid-cols-3 gap-3">
        <button onClick={() => onChange(50)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 50</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Mínimo</span>
        </button>
        <button onClick={() => onChange(1500)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 1,500</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Campaña Media</span>
        </button>
        <button onClick={() => onChange(10000)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 10,000</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Máximo Posible</span>
        </button>
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(wizardDir, 'BudgetSlider.tsx'), sliderContent.trim());

// 3. Rewrite CreateCampaign.tsx to support both steps and the final payload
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
import PlatformChip from '../components/campaigns/wizard/PlatformChip';
import BudgetSlider from '../components/campaigns/wizard/BudgetSlider';

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // STEP 1 STATE
  const [productService, setProductService] = useState<Rubro | ''>(''); // Renamed to productService internally
  const [region, setRegion] = useState<Region | ''>('');
  const [objective, setObjective] = useState<'awareness' | 'leads' | 'content' | 'local' | ''>('');

  // STEP 2 STATE
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [budget, setBudget] = useState<number>(1200);

  const isStep1Valid = productService !== '' && region !== '' && objective !== '';
  const isStep2Valid = platforms.length > 0;

  const handleNext = () => {
    if (step === 1 && isStep1Valid) setStep(2);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
  };

  const togglePlatform = (plat: string) => {
    setPlatforms(prev => 
      prev.includes(plat) ? prev.filter(p => p !== plat) : [...prev, plat]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    // PAYLOAD EXACTO DEL PROMPT (eliminando ideal_creator_description)
    const payload = {
      title: \`Campaña de \${productService}\`,
      product_service: productService, // Se agregó el nuevo campo
      category: productService, // Se conserva category para compatibilidad de matching engine anterior
      region,
      objective,
      target_platforms: platforms,
      estimated_budget: budget
      // Se eliminó intencionalmente ideal_creator_description y video_brief
    };

    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${localStorage.getItem('token')}\`
        },
        body: JSON.stringify(payload)
      });
      
      const json = await response.json();
      if (json.success) {
        navigate(\`/campaign/\${json.data.id}/match\`);
      } else {
        alert('Error al crear campaña: ' + json.error);
      }
    } catch (e) {
      console.error(e);
      alert('Error de red al crear la campaña.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="mb-8">
        <h1 className="text-[32px] font-wizard font-extrabold text-[#1E1B4B] leading-tight mb-2 tracking-tight">Tu Negocio</h1>
        <p className="text-[14px] text-[#6B7280] font-wizard">Responde unas preguntas rápidas y te armamos tu campaña ideal.</p>
      </div>

      <div className="space-y-6 font-wizard">
        <div>
          <FieldLabel text="1. ¿QUÉ PRODUCTO O SERVICIO DESEAS PROMOCIONAR?" />
          <SelectField 
            icon={<ShoppingBag size={18} />} 
            value={productService} 
            onChange={(val) => setProductService(val as Rubro)} 
            options={[...RUBROS]} 
            placeholder="Ej. Moda y ropa"
          />
        </div>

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

        <div className="pt-2">
          <FieldLabel text="3. ¿QUÉ QUIERES LOGRAR?" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            <ObjectiveCard 
              icon={<Rocket size={20} />} iconBgColor="#EFF6FF" iconColor="#0EA5E9"
              title="RECONOCIMIENTO" description={\`Que todo el \${region || 'país'} conozca tu marca hoy\`}
              selected={objective === 'awareness'} onClick={() => setObjective('awareness')}
            />
            <ObjectiveCard 
              icon={<DollarSign size={20} />} iconBgColor="#ECFDF5" iconColor="#10B981"
              title="ATRAER CLIENTES" description="Promover nuevos pedidos o reservas"
              selected={objective === 'leads'} onClick={() => setObjective('leads')}
            />
            <ObjectiveCard 
              icon={<Camera size={20} />} iconBgColor="#FDF2F8" iconColor="#F43F5E"
              title="MATERIAL VISUAL" description="Fotos y videos Pro para tus redes sociales"
              selected={objective === 'content'} onClick={() => setObjective('content')}
            />
            <ObjectiveCard 
              icon={<Store size={20} />} iconBgColor="#F5F3FF" iconColor="#7C3AED"
              title="VISITAS AL LOCAL" description="Llenar tu local con clientes de la zona"
              selected={objective === 'local'} onClick={() => setObjective('local')}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 font-wizard">
        <CtaButton text="Continuar" onClick={handleNext} disabled={!isStep1Valid} />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-in fade-in slide-in-from-right-8 duration-300 flex flex-col h-full">
      <div className="mb-8">
        <h1 className="text-[32px] font-wizard font-extrabold text-[#1E1B4B] leading-tight mb-2 tracking-tight">Estrategia y Presupuesto</h1>
        <p className="text-[14px] text-[#6B7280] font-wizard">Define cómo quieres brillar y cuánto invertir.</p>
      </div>

      <div className="space-y-8 font-wizard flex-1">
        <div>
          <FieldLabel text="4. REDES SOCIALES" />
          <div className="flex flex-wrap gap-2 mt-2">
            {['TikTok', 'Instagram', 'Facebook', 'YouTube'].map(plat => (
              <PlatformChip 
                key={plat} 
                platform={plat} 
                selected={platforms.includes(plat)} 
                onClick={() => togglePlatform(plat)} 
              />
            ))}
          </div>
        </div>

        <div>
          <BudgetSlider value={budget} onChange={setBudget} />
        </div>
      </div>

      <div className="mt-8 font-wizard flex flex-col gap-4">
        <CtaButton 
          text={loading ? "Calculando..." : "Ver Recomendaciones"} 
          onClick={handleSubmit} 
          disabled={!isStep2Valid || loading} 
        />
        <button 
          onClick={handleBack} 
          className="mx-auto text-[12px] font-bold text-[#6B7280] hover:text-[#1E1B4B] tracking-wider uppercase transition-colors py-2"
        >
          Volver
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-[#4B5563]/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-[680px] min-h-[540px] rounded-[32px] shadow-2xl shadow-black/20 flex flex-col relative my-auto animate-in zoom-in-95 duration-200 ring-1 ring-white/20">
        <WizardHeader step={step} />
        <main className="flex-1 w-full px-6 sm:px-12 pt-2 pb-10 flex flex-col">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
        </main>
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(pagesDir, 'CreateCampaign.tsx'), createCampContent.trim());

console.log("Phase 3 UI applied (Step 2 complete + Semi-transparent borders).");

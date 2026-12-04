const fs = require('fs');
const path = require('path');

const root = path.join(__dirname);
const pagesDir = path.join(root, 'src', 'pages');
const compDir = path.join(root, 'src', 'components', 'campaigns');

if (!fs.existsSync(compDir)) fs.mkdirSync(compDir, { recursive: true });

// 1. Stepper.tsx
const stepperContent = `
import React from 'react';
import { Check } from 'lucide-react';

interface StepperProps {
  currentStep: number;
  totalSteps: number;
}

export default function Stepper({ currentStep, totalSteps }: StepperProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0">
          <div 
            className="h-full bg-purple-600 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: \`\${((currentStep - 1) / (totalSteps - 1)) * 100}%\` }}
          />
        </div>
        
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === currentStep;
          const isPast = stepNumber < currentStep;
          
          return (
            <div key={stepNumber} className="relative z-10 flex flex-col items-center">
              <div className={\`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 \${isActive ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : isPast ? 'bg-purple-600 text-white' : 'bg-white text-gray-400 border-2 border-gray-200'}\`}>
                {isPast ? <Check size={18} strokeWidth={3} /> : stepNumber}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(compDir, 'Stepper.tsx'), stepperContent.trim());

// 2. CreateCampaign.tsx
const createCampContent = `
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Stepper from '@components/campaigns/Stepper';
import { RUBROS, Rubro } from '@constants/rubros';
import { REGIONS, Region } from '@constants/regions';
import { ArrowLeft, ArrowRight, CheckCircle, Sparkles, Building2, MapPin, Target, Wallet, UserSquare2 } from 'lucide-react';
import { useAuthStore } from '@entities/authStore'; // Assuming there is an authStore. Will mock brand_id if not.

// Elección de Estado Local justificada:
// Utilizamos estado local (useState) porque el Wizard es un proceso efímero. 
// Guardarlo en Zustand podría causar "stale data" si el usuario abandona la página a la mitad y vuelve días después.
// El estado se limpia naturalmente al desmontar el componente.

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState<Rubro | ''>('');
  const [region, setRegion] = useState<Region | ''>('');
  const [objective, setObjective] = useState<'awareness' | 'leads' | 'content' | 'local' | ''>('');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [budget, setBudget] = useState<number | ''>('');
  const [idealCreator, setIdealCreator] = useState<string>('');

  const handleNext = () => {
    if (step === 1 && !category) return;
    if (step === 2 && !region) return;
    if (step === 3 && !objective) return;
    if (step === 4 && (platforms.length === 0 || !budget)) return;
    setStep(prev => Math.min(5, prev + 1));
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    // Preparar payload
    const payload = {
      title: \`Campaña de \${category}\`,
      description: "Generado automáticamente por el Wizard",
      category,
      region,
      objective,
      target_platforms: platforms,
      estimated_budget: Number(budget),
      ideal_creator_description: idealCreator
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
        // Redirigir a la zona de matches
        navigate(\`/campaign/\${json.data.id}/match\`);
      } else {
        alert('Error al crear campaña: ' + json.error);
      }
    } catch (e) {
      console.error(e);
      alert('Error de red');
    } finally {
      setLoading(false);
    }
  };

  const togglePlatform = (plat: string) => {
    setPlatforms(prev => 
      prev.includes(plat) ? prev.filter(p => p !== plat) : [...prev, plat]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100 transition">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <h1 className="text-lg font-black text-gray-900">Lanzar Nueva Campaña</h1>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-8 flex flex-col">
        <Stepper currentStep={step} totalSteps={5} />
        
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mt-6 flex-1">
          {/* PASO 1 */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-6">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                  <Building2 size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">¿A qué rubro pertenece tu marca?</h2>
                <p className="text-gray-500 mt-2 font-medium">Esto nos ayuda a encontrar creadores con audiencias en tu nicho.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                {RUBROS.map(r => (
                  <button 
                    key={r}
                    onClick={() => setCategory(r)}
                    className={\`p-4 text-left rounded-xl border-2 transition-all font-bold text-sm \${category === r ? 'border-purple-600 bg-purple-50 text-purple-900' : 'border-gray-100 hover:border-gray-300 text-gray-700'}\`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PASO 2 */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-6">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-4">
                  <MapPin size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">¿En qué región deseas impactar?</h2>
                <p className="text-gray-500 mt-2 font-medium">Selecciona "Todo el Perú" si ofreces envíos nacionales o productos digitales.</p>
              </div>
              
              <select 
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
                className="w-full p-4 rounded-xl border-2 border-gray-200 font-bold text-gray-800 focus:outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-50 transition-all appearance-none bg-white"
              >
                <option value="" disabled>Selecciona una región...</option>
                {REGIONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          )}

          {/* PASO 3 */}
          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-6">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                  <Target size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">¿Cuál es tu objetivo principal?</h2>
                <p className="text-gray-500 mt-2 font-medium">Nuestro algoritmo priorizará las métricas del creador basadas en tu elección.</p>
              </div>
              
              <div className="space-y-4">
                {[
                  { id: 'awareness', title: 'Reconocimiento de marca', desc: 'Priorizamos creadores con audiencias masivas.' },
                  { id: 'leads', title: 'Atraer clientes (Ventas)', desc: 'Priorizamos alta interacción y conversión comprobada.' },
                  { id: 'content', title: 'Material visual para mi marca', desc: 'Priorizamos fotógrafos y perfiles con alta calidad de imagen.' },
                  { id: 'local', title: 'Visitas a local físico', desc: 'Priorizamos creadores locales y de rutas/reviews gastronómicos.' }
                ].map(obj => (
                  <button 
                    key={obj.id}
                    onClick={() => setObjective(obj.id as any)}
                    className={\`w-full p-5 text-left rounded-2xl border-2 transition-all flex flex-col \${objective === obj.id ? 'border-purple-600 bg-purple-50' : 'border-gray-100 hover:border-gray-300'}\`}
                  >
                    <span className={\`font-black text-lg \${objective === obj.id ? 'text-purple-900' : 'text-gray-900'}\`}>{obj.title}</span>
                    <span className="text-sm text-gray-500 font-medium mt-1">{obj.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PASO 4 */}
          {step === 4 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-6">
                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-4">
                  <Wallet size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Estrategia y Presupuesto</h2>
                <p className="text-gray-500 mt-2 font-medium">Selecciona dónde quieres publicitar y cuánto estás dispuesto a invertir en total.</p>
              </div>
              
              <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-3">Plataformas Objetivo (Multi-selección)</label>
                <div className="flex flex-wrap gap-3">
                  {['instagram', 'tiktok', 'youtube', 'facebook'].map(plat => (
                    <button 
                      key={plat}
                      onClick={() => togglePlatform(plat)}
                      className={\`px-5 py-3 rounded-xl border-2 font-bold capitalize transition-all \${platforms.includes(plat) ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'}\`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">Presupuesto Estimado (Soles S/.)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-black text-lg">S/.</span>
                  <input 
                    type="number"
                    value={budget}
                    onChange={e => setBudget(Number(e.target.value))}
                    placeholder="Ej. 1500"
                    className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 font-black text-xl text-gray-900 focus:outline-none focus:border-purple-600 transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PASO 5 */}
          {step === 5 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-6">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                  <UserSquare2 size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Describe a tu creador ideal</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-purple-100 text-purple-700 text-[10px] font-black uppercase px-2 py-1 rounded">IA Opcional</span>
                  <p className="text-gray-500 font-medium text-sm">Usa tus propias palabras. Extraeremos keywords clave.</p>
                </div>
              </div>
              
              <textarea 
                value={idealCreator}
                onChange={e => setIdealCreator(e.target.value)}
                placeholder="Ej. Busco una chica juvenil que cocine postres, que sea divertida y use cámara profesional para los acercamientos."
                className="w-full h-40 p-5 rounded-xl border-2 border-gray-200 font-medium text-gray-800 focus:outline-none focus:border-purple-600 transition-all resize-none bg-gray-50 focus:bg-white"
              />
            </div>
          )}
        </div>

        {/* CONTROLES FLOTANTES */}
        <div className="mt-8 flex items-center justify-between">
          <button 
            onClick={handleBack}
            className={\`px-6 py-3 rounded-xl font-bold transition-all \${step === 1 ? 'opacity-0 pointer-events-none' : 'text-gray-500 hover:bg-gray-200 bg-gray-100'}\`}
          >
            Atrás
          </button>
          
          {step < 5 ? (
            <button 
              onClick={handleNext}
              disabled={
                (step === 1 && !category) ||
                (step === 2 && !region) ||
                (step === 3 && !objective) ||
                (step === 4 && (platforms.length === 0 || !budget))
              }
              className="flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-xl font-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black transition-all shadow-md"
            >
              Siguiente Paso <ArrowRight size={18} />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-8 py-4 bg-purple-600 text-white rounded-xl font-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-700 transition-all shadow-md shadow-purple-200"
            >
              {loading ? 'Calculando match...' : 'Encontrar Creadores'} <Sparkles size={18} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
`;
fs.writeFileSync(path.join(pagesDir, 'CreateCampaign.tsx'), createCampContent.trim());

console.log("CreateCampaign UI files generated.");

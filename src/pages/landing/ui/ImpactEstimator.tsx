import { useState } from 'react';
import { ArrowRight, Sparkles, Rocket, Crown, Check } from 'lucide-react';
import Button from '@shared/ui/Button';
import { UserRole } from '@entities/store';

interface ImpactEstimatorProps {
  role: UserRole;
  onLaunchWithBudget: (budget: number) => void;
}

const ENTREPRENEUR_OPTIONS = [
  {
    id: 'starter',
    title: 'Impulso Local',
    budget: 500,
    priceLabel: 'Desde S/ 500',
    visual: '2 videos cortos',
    desc: 'Ideal para probar tu primera campaña con creadores de tu zona.',
    icon: Sparkles,
    featured: false,
  },
  {
    id: 'growth',
    title: 'Crecimiento',
    budget: 1200,
    priceLabel: 'Desde S/ 1,200',
    visual: '4 a 5 videos + historias',
    desc: 'La opción favorita para atraer clientes nuevos cada semana.',
    icon: Rocket,
    featured: true,
  },
  {
    id: 'full',
    title: 'Lanzamiento Full',
    budget: 2500,
    priceLabel: 'Desde S/ 2,500',
    visual: '8+ videos multi-creador',
    desc: 'Máxima visibilidad en tu ciudad para aperturas o fechas clave.',
    icon: Crown,
    featured: false,
  },
];

const CREATOR_OPTIONS = [
  {
    id: 'emerging',
    title: 'Estás empezando',
    followers: '1K – 5K seguidores',
    visual: 'Productos gratis + primeros pagos',
    desc: 'Ideal para ganar experiencia grabando para negocios de tu ciudad.',
    icon: Sparkles,
    featured: false,
  },
  {
    id: 'micro',
    title: 'Cuenta en crecimiento',
    followers: '5K – 30K seguidores',
    visual: 'Videos pagados cada semana',
    desc: 'El perfil más buscado por negocios locales con pagos directos.',
    icon: Rocket,
    featured: true,
  },
  {
    id: 'pro',
    title: 'Cuenta grande',
    followers: '+30K seguidores',
    visual: 'Trabajos frecuentes con marcas',
    desc: 'Acceso prioritario a negocios con presupuestos más altos.',
    icon: Crown,
    featured: false,
  },
];

export default function ImpactEstimator({ role, onLaunchWithBudget }: ImpactEstimatorProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const [selectedBudget, setSelectedBudget] = useState(1200);
  const [selectedCreatorTier, setSelectedCreatorTier] = useState('micro');

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div
          className={`rounded-[36px] p-6 sm:p-10 border transition-colors ${
            isEntrepreneur
              ? 'bg-gradient-to-br from-[#FDF2F7] via-white to-[#F5EFFA]/60 border-[#ED1E79]/20'
              : 'bg-gradient-to-br from-[#F5EFFA] via-white to-[#FDF2F7]/60 border-[#5C2483]/20'
          }`}
        >
          <div className="text-center max-w-xl mx-auto mb-8">
            <span
              className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2.5 ${
                isEntrepreneur
                  ? 'bg-[#ED1E79]/10 text-[#ED1E79]'
                  : 'bg-[#5C2483]/10 text-[#5C2483]'
              }`}
            >
              {isEntrepreneur ? 'Elige cómo empezar' : 'Según tu perfil'}
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-[#1E1E24] tracking-tight mb-2">
              {isEntrepreneur
                ? 'Opciones claras según tu etapa'
                : '¿En qué nivel estás hoy?'}
            </h2>
            <p className="text-sm text-[#52525B]">
              {isEntrepreneur
                ? 'Selecciona una referencia rápida para armar tu campaña sin complicaciones.'
                : 'Aceptamos talento en crecimiento y creadores consolidados de todo el Perú.'}
            </p>
          </div>

          {isEntrepreneur ? (
            <div className="grid md:grid-cols-3 gap-5 mb-7">
              {ENTREPRENEUR_OPTIONS.map((opt) => {
                const selected = selectedBudget === opt.budget;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedBudget(opt.budget)}
                    className={`text-left p-6 rounded-[28px] border transition-all cursor-pointer relative flex flex-col justify-between gap-4 bg-white ${
                      selected
                        ? 'border-[#ED1E79] ring-2 ring-[#ED1E79]/20 shadow-lg shadow-[#ED1E79]/10'
                        : 'border-[#E5E7EB] hover:border-[#ED1E79]/40'
                    }`}
                  >
                    {opt.featured && (
                      <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#ED1E79] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                        Más elegido
                      </span>
                    )}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            selected ? 'bg-[#ED1E79] text-white' : 'bg-[#FDF2F7] text-[#ED1E79]'
                          }`}
                        >
                          <opt.icon size={18} />
                        </div>
                        {selected && (
                          <span className="w-6 h-6 rounded-full bg-[#ED1E79] text-white flex items-center justify-center">
                            <Check size={14} strokeWidth={2.5} />
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-[#1E1E24]">{opt.title}</h3>
                      <p className="text-xl font-black text-[#ED1E79] mt-1 tabular-nums">
                        {opt.priceLabel}
                      </p>
                      <p className="text-xs font-bold text-[#1E1E24] mt-2 inline-block px-2.5 py-1 rounded-full bg-[#F9FAFB] border border-[#E5E7EB]">
                        {opt.visual}
                      </p>
                      <p className="text-xs text-[#52525B] mt-3 leading-relaxed">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-5 mb-7">
              {CREATOR_OPTIONS.map((opt) => {
                const selected = selectedCreatorTier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedCreatorTier(opt.id)}
                    className={`text-left p-6 rounded-[28px] border transition-all cursor-pointer relative flex flex-col justify-between gap-4 bg-white ${
                      selected
                        ? 'border-[#5C2483] ring-2 ring-[#5C2483]/20 shadow-lg shadow-[#5C2483]/10'
                        : 'border-[#E5E7EB] hover:border-[#5C2483]/40'
                    }`}
                  >
                    {opt.featured && (
                      <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#5C2483] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                        Más activo
                      </span>
                    )}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            selected ? 'bg-[#5C2483] text-white' : 'bg-[#F5EFFA] text-[#5C2483]'
                          }`}
                        >
                          <opt.icon size={18} />
                        </div>
                        {selected && (
                          <span className="w-6 h-6 rounded-full bg-[#5C2483] text-white flex items-center justify-center">
                            <Check size={14} strokeWidth={2.5} />
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-[#1E1E24]">{opt.title}</h3>
                      <p className="text-lg font-black text-[#5C2483] mt-1">{opt.followers}</p>
                      <p className="text-xs font-bold text-[#1E1E24] mt-2 inline-block px-2.5 py-1 rounded-full bg-[#F9FAFB] border border-[#E5E7EB]">
                        {opt.visual}
                      </p>
                      <p className="text-xs text-[#52525B] mt-3 leading-relaxed">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex justify-center">
            <Button
              variant={isEntrepreneur ? 'entrepreneur' : 'influencer'}
              size="lg"
              onClick={() => onLaunchWithBudget(selectedBudget)}
            >
              <span>
                {isEntrepreneur
                  ? `Empezar con S/ ${selectedBudget.toLocaleString('es-PE')}`
                  : 'Registrar mi perfil gratis'}
              </span>
              <ArrowRight size={16} strokeWidth={2.2} />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

import { motion } from 'motion/react';
import { UserRole } from '@entities/store';
import Step2DVisual from '@pages/landing/ui/Step2DVisual';

interface HowItWorksProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const entrepreneurSteps = [
  { title: '1. Cuéntanos qué vendes', desc: 'Eliges tu rubro, ciudad y presupuesto en 2 min' },
  { title: '2. Elegimos por ti', desc: 'Te enviamos personas reales listas en 24 horas' },
  { title: '3. Apruebas el video', desc: 'Lo revisas antes de que salga publicado' },
  { title: '4. Llegan clientes', desc: 'Más personas conocen y visitan tu negocio' },
];

const influencerSteps = [
  { title: '1. Crea tu perfil', desc: 'Pones tus redes, ciudad y cuánto cobras' },
  { title: '2. Revisamos tu cuenta', desc: 'Confirmamos que tus seguidores sean reales' },
  { title: '3. Grabas videos', desc: 'Para negocios locales con tu propio estilo' },
  { title: '4. Cobras seguro', desc: 'Recibes tu pago puntual al entregar' },
];

export default function HowItWorks({ role }: HowItWorksProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const steps = isEntrepreneur ? entrepreneurSteps : influencerSteps;

  return (
    <section id="how" className="section-padding bg-white overflow-hidden">
      <div className="container-custom">
        <div className="text-center mb-10">
          <span
            className={`text-[11px] font-bold uppercase tracking-[0.14em] block mb-1.5 ${
              isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
            }`}
          >
            En 4 pasos
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-[#1E1E24] tracking-tight">
            ¿Cómo funciona?
          </h2>
        </div>

        {/* Animated 2D Flow Timeline */}
        <div className="relative">
          <div className="hidden md:block absolute top-14 left-20 right-20 h-[2px] bg-[#E5E7EB] overflow-hidden rounded-full">
            <motion.div
              className="h-full w-32 lanzate-gradient rounded-full"
              animate={{ x: ['-150%', '700%'] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, i) => (
              <div key={`${role}-${i}`} className="flex flex-col items-center text-center group">
                <div className="relative mb-4 transition-transform duration-200 group-hover:-translate-y-1">
                  <Step2DVisual stepIndex={i} isEntrepreneur={isEntrepreneur} />
                  <span
                    className={`absolute -top-1 -right-1 w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center shadow-md tabular-nums ${
                      isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                    }`}
                  >
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#1E1E24]">{step.title}</h3>
                <p className="text-xs font-semibold text-[#52525B] mt-0.5">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

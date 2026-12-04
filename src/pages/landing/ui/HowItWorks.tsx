import { motion } from 'motion/react';
import { UserRole } from '@entities/store';
import Step2DVisual from '@pages/landing/ui/Step2DVisual';

interface HowItWorksProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const entrepreneurSteps = [
  { title: 'Define tu campaña', desc: 'Indica tu rubro, ciudad, objetivo y presupuesto en 2 minutos.' },
  { title: 'Recibe selección', desc: 'Te enviamos perfiles curados de tu zona listos para grabar.' },
  { title: 'Aprueba el video', desc: 'Revisas el guion y el contenido final antes de publicarlo.' },
  { title: 'Atrae clientes', desc: 'Lanza tus videos en redes y genera nuevas consultas reales.' },
];

const influencerSteps = [
  { title: 'Registra tu perfil', desc: 'Comparte tus redes sociales, nicho, ciudad y tarifa base.' },
  { title: 'Validación rápida', desc: 'Revisamos tu alcance y calidad de contenido orgánico.' },
  { title: 'Recibe propuestas', desc: 'Te contactamos cuando una marca local encaje con tu perfil.' },
  { title: 'Cobra seguro', desc: 'Recibe tu pago puntual al completar y entregar la campaña.' },
];

export default function HowItWorks({ role }: HowItWorksProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const steps = isEntrepreneur ? entrepreneurSteps : influencerSteps;

  return (
    <section id="how" className="section-padding bg-white overflow-hidden">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-[0.14em] block mb-1.5 ${
                isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
              }`}
            >
              Proceso en 4 pasos
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-[#1E1E24] tracking-tight">
              ¿Cómo funciona Lánzate?
            </h2>
          </div>
          <p className="text-sm text-[#52525B] max-w-md font-medium">
            {isEntrepreneur
              ? 'Sin burocracia ni contratos eternos: pasa de la idea a tus videos en días.'
              : 'Regístrate una sola vez y accede a colaboraciones con marcas de tu ciudad.'}
          </p>
        </div>

        {/* Animated 2D Flow Timeline */}
        <div className="relative">
          {/* Base connector line + animated traveling pulse */}
          <div className="hidden md:block absolute top-14 left-20 right-20 h-[2px] bg-[#E5E7EB] overflow-hidden rounded-full">
            <motion.div
              className="h-full w-32 lanzate-gradient rounded-full"
              animate={{ x: ['-150%', '700%'] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, i) => (
              <div key={`${role}-${i}`} className="flex flex-col items-center text-center group px-2">
                <div className="relative mb-5 transition-transform duration-200 group-hover:-translate-y-1">
                  <Step2DVisual stepIndex={i} isEntrepreneur={isEntrepreneur} />
                  <span
                    className={`absolute -top-1 -right-1 w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center shadow-md tabular-nums ${
                      isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                    }`}
                  >
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#1E1E24] mb-1.5">{step.title}</h3>
                <p className="text-xs text-[#52525B] leading-relaxed max-w-[230px]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

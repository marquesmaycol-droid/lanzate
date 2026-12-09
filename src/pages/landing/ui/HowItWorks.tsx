import { motion } from 'motion/react';
import { ShieldCheck, Target, TrendingUp } from 'lucide-react';
import { UserRole } from '@entities/store';
import BrandLogo from '@shared/ui/BrandLogo';
import Step2DVisual from '@pages/landing/ui/Step2DVisual';

interface HowItWorksProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const BRIDGE_COPY = {
  entrepreneur: {
    eyebrow: '¿Qué es Lánzate?',
    heading: 'El puente directo entre tu negocio y creadores reales',
    subtitle:
      'Sin agencias caras ni mensajes a ciegas: conectas con creadores de tu ciudad, con pago protegido y resultados medibles.',
    leftTitle: 'Tu negocio',
    leftSub: 'Rubro y ciudad',
    centerTitle: 'Lánzate',
    centerSub: 'Match + Escrow',
    rightTitle: 'Creador ideal',
    rightSub: 'Público que sí compra',
    pillars: [
      { icon: Target, label: 'Match hipersegmentado' },
      { icon: ShieldCheck, label: 'Pago protegido (Escrow)' },
      { icon: TrendingUp, label: 'Métricas reales' },
    ],
  },
  influencer: {
    eyebrow: '¿Qué es Lánzate?',
    heading: 'El puente directo entre tu talento y marcas locales',
    subtitle:
      'Sin intermediarios ni pagos en el aire: grabas para negocios afines a tu estilo con dinero asegurado antes de empezar.',
    leftTitle: 'Tu perfil',
    leftSub: 'Ciudad y estilo',
    centerTitle: 'Lánzate',
    centerSub: 'Match + Escrow',
    rightTitle: 'Marcas locales',
    rightSub: 'Trato directo y seguro',
    pillars: [
      { icon: Target, label: 'Marcas afines a ti' },
      { icon: ShieldCheck, label: 'Pago asegurado (Escrow)' },
      { icon: TrendingUp, label: 'Historial comprobado' },
    ],
  },
} as const;

const entrepreneurSteps = [
  { title: '1. Cuéntanos qué vendes', desc: 'Eliges tu rubro, ciudad y presupuesto en 2 min' },
  { title: '2. Elegimos por ti', desc: 'Te enviamos creadores reales listos en 24 horas' },
  { title: '3. Apruebas el video', desc: 'Lo revisas antes de liberar el pago' },
  { title: '4. Llegan clientes', desc: 'Mides vistas y visitas reales a tu negocio' },
];

const influencerSteps = [
  { title: '1. Crea tu perfil', desc: 'Pones tus redes, ciudad y cuánto cobras' },
  { title: '2. Revisamos tu cuenta', desc: 'Validamos que tu audiencia sea real y activa' },
  { title: '3. Grabas videos', desc: 'Para negocios locales con tu propio estilo' },
  { title: '4. Cobras seguro', desc: 'Recibes el pago protegido al entregar' },
];

function BridgeSideVisual({
  kind,
  accent,
  softBg,
}: {
  kind: 'business' | 'creator';
  accent: string;
  softBg: string;
}) {
  return (
    <div
      className="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full flex items-center justify-center relative overflow-hidden border border-[#E5E7EB] shadow-sm transition-transform duration-200 group-hover:-translate-y-1"
      style={{ backgroundColor: softBg }}
    >
      {kind === 'business' ? (
        <svg viewBox="0 0 100 100" className="w-[72%] h-[72%]" aria-hidden="true">
          {/* Storefront base */}
          <rect x="24" y="42" width="52" height="36" rx="8" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          {/* Storefront awning */}
          <path
            d="M20 42 C20 33, 27 28, 35 28 H65 C73 28, 80 33, 80 42 Z"
            fill={accent}
          />
          {/* Door + window */}
          <rect x="33" y="54" width="14" height="24" rx="4" fill={accent} opacity="0.2" />
          <rect x="53" y="52" width="14" height="12" rx="3.5" fill="#1E1E24" opacity="0.16" />
          {/* Subtle floating spark */}
          <motion.circle
            cx="72"
            cy="24"
            r="6"
            fill="#10B981"
            animate={{ scale: [0.9, 1.12, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '72px 24px' }}
          />
          <path d="M69.2 24 L71.2 26 L75 22.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 100 100" className="w-[72%] h-[72%]" aria-hidden="true">
          {/* Creator phone frame */}
          <rect x="31" y="18" width="38" height="64" rx="10" fill="#1E1E24" />
          <rect x="35" y="23" width="30" height="50" rx="6" fill="#FFFFFF" />
          {/* Creator avatar inside reel */}
          <circle cx="50" cy="41" r="8" fill={accent} opacity="0.18" />
          <circle cx="50" cy="39" r="3.8" fill={accent} />
          <path d="M43 49 C43 44.5, 57 44.5, 57 49" fill={accent} />
          {/* Reel play pill */}
          <motion.rect
            x="40"
            y="55"
            width="20"
            height="8"
            rx="4"
            fill={accent}
            animate={{ scale: [0.94, 1.06, 0.94] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50px 59px' }}
          />
          <polygon points="48.5,56.8 53,59 48.5,61.2" fill="#FFFFFF" />
          {/* Verified badge */}
          <motion.circle
            cx="71"
            cy="26"
            r="7.5"
            fill={accent}
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path d="M68 26 L70 28 L74 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

export default function HowItWorks({ role }: HowItWorksProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const bridge = BRIDGE_COPY[role];
  const steps = isEntrepreneur ? entrepreneurSteps : influencerSteps;

  const primary = isEntrepreneur ? '#ED1E79' : '#5C2483';
  const secondary = isEntrepreneur ? '#5C2483' : '#ED1E79';
  const softPrimary = isEntrepreneur ? '#FDF2F7' : '#F5EFFA';
  const softSecondary = isEntrepreneur ? '#F5EFFA' : '#FDF2F7';

  return (
    <section
      id="about-section"
      className="py-14 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#E5E7EB] scroll-mt-16 overflow-hidden"
    >
      <div className="w-full max-w-6xl mx-auto">
        {/* Part 1: What Lánzate is (Unified 2D Circular Bridge on White) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span
            className="text-xs font-bold uppercase tracking-[0.14em] block mb-2"
            style={{ color: primary }}
          >
            {bridge.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1E1E24] tracking-tight mb-3">
            {bridge.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
            {bridge.subtitle}
          </p>
        </div>

        <motion.div
          key={`bridge-${role}`}
          initial={{ opacity: 1, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3 }}
          className="max-w-4xl mx-auto mb-12 sm:mb-16"
        >
          <div className="relative">
            {/* Animated track line connecting the 3 circular nodes */}
            <div className="absolute top-10 sm:top-14 lg:top-16 left-[16%] right-[16%] h-[2px] bg-[#E5E7EB] overflow-hidden rounded-full">
              <motion.div
                className="h-full w-24 sm:w-32 lanzate-gradient rounded-full"
                animate={{ x: ['-150%', '650%'] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-8 relative z-10 items-start">
              {/* Left Node */}
              <div className="flex flex-col items-center text-center group pt-1">
                <div className="mb-3">
                  <BridgeSideVisual
                    kind={isEntrepreneur ? 'business' : 'creator'}
                    accent={primary}
                    softBg={softPrimary}
                  />
                </div>
                <h3 className="text-xs sm:text-base lg:text-lg font-extrabold text-[#1E1E24]">
                  {bridge.leftTitle}
                </h3>
                <p className="text-[11px] sm:text-xs font-semibold text-[#52525B] mt-0.5">
                  {bridge.leftSub}
                </p>
              </div>

              {/* Center Focal Node: Official Lánzate Brand Circle */}
              <div className="flex flex-col items-center text-center group">
                <div className="relative mb-3">
                  <motion.div
                    className="absolute inset-0 rounded-full lanzate-gradient opacity-20"
                    animate={{ scale: [1, 1.16, 1], opacity: [0.22, 0, 0.22] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="w-22 h-22 sm:w-30 sm:h-30 lg:w-34 lg:h-34 rounded-full p-[2.5px] lanzate-gradient shadow-md relative z-10 transition-transform duration-200 group-hover:-translate-y-1">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                      <div className="scale-110 sm:scale-125 lg:scale-150">
                        <BrandLogo showWordmark={false} size="md" />
                      </div>
                    </div>
                  </div>
                </div>
                <h3 className="text-sm sm:text-lg lg:text-xl font-black text-gradient">
                  {bridge.centerTitle}
                </h3>
                <p className="text-[11px] sm:text-xs font-semibold text-[#52525B] mt-0.5">
                  {bridge.centerSub}
                </p>
              </div>

              {/* Right Node */}
              <div className="flex flex-col items-center text-center group pt-1">
                <div className="mb-3">
                  <BridgeSideVisual
                    kind={isEntrepreneur ? 'creator' : 'business'}
                    accent={secondary}
                    softBg={softSecondary}
                  />
                </div>
                <h3 className="text-xs sm:text-base lg:text-lg font-extrabold text-[#1E1E24]">
                  {bridge.rightTitle}
                </h3>
                <p className="text-[11px] sm:text-xs font-semibold text-[#52525B] mt-0.5">
                  {bridge.rightSub}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Clean Pill Badges Matching Hero Style */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-7">
            {bridge.pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <span
                  key={pillar.label}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    isEntrepreneur
                      ? 'bg-[#FDF2F7] text-[#ED1E79]'
                      : 'bg-[#F5EFFA] text-[#5C2483]'
                  }`}
                >
                  <Icon size={13} strokeWidth={2.2} />
                  <span>{pillar.label}</span>
                </span>
              );
            })}
          </div>
        </motion.div>

        {/* Part 2: How it works step by step (Identical 2D circular language) */}
        <div id="how" className="pt-12 sm:pt-14 border-t border-[#F1F1F5] scroll-mt-24">
          <div className="text-center mb-9 sm:mb-11">
            <span
              className="text-xs font-bold uppercase tracking-[0.14em] block mb-1.5"
              style={{ color: primary }}
            >
              En 4 pasos
            </span>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#1E1E24] tracking-tight">
              ¿Cómo funciona paso a paso?
            </h3>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute top-14 lg:top-16 left-20 right-20 h-[2px] bg-[#E5E7EB] overflow-hidden rounded-full">
              <motion.div
                className="h-full w-32 lanzate-gradient rounded-full"
                animate={{ x: ['-150%', '700%'] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-7 lg:gap-8 relative z-10">
              {steps.map((step, i) => (
                <motion.div
                  key={`${role}-${i}`}
                  initial={{ opacity: 1, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="flex flex-col items-center text-center group"
                >
                  <div className="relative mb-4 transition-transform duration-200 group-hover:-translate-y-1">
                    <Step2DVisual stepIndex={i} isEntrepreneur={isEntrepreneur} />
                    <span
                      className={`absolute -top-1 -right-1 w-7 h-7 sm:w-8 sm:h-8 rounded-full text-white text-xs font-black flex items-center justify-center shadow-md tabular-nums ${
                        isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                      }`}
                    >
                      {i + 1}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base lg:text-lg font-extrabold text-[#1E1E24]">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-[#52525B] mt-1 leading-snug max-w-[230px]">
                    {step.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

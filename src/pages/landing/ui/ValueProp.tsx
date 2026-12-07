import { motion } from 'motion/react';
import {
  Target,
  ShieldCheck,
  BarChart3,
  MapPin,
  Tag,
  Users,
  CheckCircle2,
  Lock,
  Sparkles,
  TrendingUp,
  Eye,
  Award,
} from 'lucide-react';
import { UserRole } from '@entities/store';

interface ValuePropProps {
  role: UserRole;
}

const VALUE_COPY = {
  entrepreneur: {
    eyebrow: '¿Por qué Lánzate?',
    heading: 'Conexiones reales, pago seguro y resultados claros',
    subheading:
      'Diseñado para que tu marca encuentre al creador indicado sin riesgos ni métricas confusas.',
    match: {
      badge: 'Match exacto',
      title: 'El creador ideal para tu público',
      desc: 'No elegimos al azar: conectamos tu marca con creadores de tu ciudad y rubro cuya audiencia sí encaja con lo que vendes.',
      filters: [
        { icon: MapPin, label: 'Ciudad', value: 'Lima · Miraflores' },
        { icon: Tag, label: 'Rubro', value: 'Moda & Lifestyle' },
        { icon: Users, label: 'Público', value: 'Mujeres 22–34' },
      ],
      resultName: 'Creador verificado',
      resultMeta: 'Audiencia local · Alta afinidad',
      score: '98% ideal',
    },
    escrow: {
      badge: 'Pago protegido (Escrow)',
      title: 'Tu dinero seguro hasta aprobar',
      desc: 'Guardamos tu inversión en garantía y solo se libera al creador cuando revisas y apruebas el video final.',
      steps: [
        { icon: Lock, label: 'En garantía' },
        { icon: CheckCircle2, label: 'Apruebas video' },
        { icon: ShieldCheck, label: 'Pago liberado' },
      ],
    },
    metrics: {
      badge: 'Resultados medibles',
      title: 'Seguimiento real de tu campaña',
      desc: 'Sabes exactamente cómo rinde cada video con vistas, interacciones y clientes atraídos, sin adivinar.',
      statPrimaryLabel: 'Vistas reales',
      statPrimaryValue: '24.8K',
      statSecondaryLabel: 'Visitas al perfil',
      statSecondaryValue: '+38%',
      bars: [28, 42, 38, 60, 74, 92],
    },
  },
  influencer: {
    eyebrow: '¿Por qué Lánzate?',
    heading: 'Marcas afines a ti, cobro puntual y crecimiento real',
    subheading:
      'Pensado para que trabajes con negocios que conectan con tu comunidad y siempre cobres a tiempo.',
    match: {
      badge: 'Match ideal',
      title: 'Marcas hechas para tu audiencia',
      desc: 'Te conectamos con negocios de tu ciudad y estilo para que tus recomendaciones se sientan 100% naturales.',
      filters: [
        { icon: MapPin, label: 'Tu zona', value: 'Lima · Locales cerca' },
        { icon: Tag, label: 'Tu estilo', value: 'Café & Gastronomía' },
        { icon: Users, label: 'Tu comunidad', value: 'Audiencia 94% afín' },
      ],
      resultName: 'Marca compatible',
      resultMeta: 'Campaña lista para grabar',
      score: '98% ideal',
    },
    escrow: {
      badge: 'Pago protegido (Escrow)',
      title: 'Dinero asegurado antes de grabar',
      desc: 'La marca separa el pago antes de empezar; al entregar y aprobar tu video, cobras puntual y sin perseguir a nadie.',
      steps: [
        { icon: Lock, label: 'Pago reservado' },
        { icon: CheckCircle2, label: 'Video aprobado' },
        { icon: ShieldCheck, label: 'Cobro puntual' },
      ],
    },
    metrics: {
      badge: 'Tu historial',
      title: 'Muestra tu impacto real',
      desc: 'Cada campaña suma métricas y buenas reseñas a tu perfil para conseguir colaboraciones mejor pagadas.',
      statPrimaryLabel: 'Alcance promedio',
      statPrimaryValue: '19.4K',
      statSecondaryLabel: 'Campañas cerradas',
      statSecondaryValue: '+12',
      bars: [32, 45, 54, 66, 80, 95],
    },
  },
} as const;

export default function ValueProp({ role }: ValuePropProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const copy = VALUE_COPY[role];

  const primaryHex = isEntrepreneur ? '#ED1E79' : '#5C2483';
  const secondaryHex = isEntrepreneur ? '#5C2483' : '#ED1E79';
  const primarySoft = isEntrepreneur ? 'bg-[#FDF2F7] text-[#ED1E79]' : 'bg-[#F5EFFA] text-[#5C2483]';
  const secondarySoft = isEntrepreneur ? 'bg-[#F5EFFA] text-[#5C2483]' : 'bg-[#FDF2F7] text-[#ED1E79]';
  const primaryBorder = isEntrepreneur ? 'border-[#F7B8D4]' : 'border-[#D7BFE9]';
  const PrimaryStatIcon = isEntrepreneur ? Eye : Award;

  return (
    <section
      id="about-section"
      className="section-padding bg-gradient-to-br from-[#FDF2F7] via-white to-[#F5EFFA] border-y border-[#E5E7EB]"
    >
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#52525B] mb-2">
            {copy.eyebrow}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1E1E24] tracking-tight mb-3">
            {copy.heading}
          </h2>
          <p className="text-[#52525B] text-base md:text-lg leading-relaxed">
            {copy.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1 (Full-width Asymmetric Bento): Match exacto / Hipersegmentado */}
          <motion.div
            key={`match-${role}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2.5 mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${primarySoft}`}
                  >
                    <Target className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${primarySoft}`}
                  >
                    {copy.match.badge}
                  </span>
                </div>

                <h3 className="text-xl md:text-2xl font-bold text-[#1E1E24] mb-2.5">
                  {copy.match.title}
                </h3>
                <p className="text-sm md:text-base text-[#52525B] leading-relaxed">
                  {copy.match.desc}
                </p>
              </div>

              {/* Right Animated 2D Scene */}
              <div className="lg:col-span-7">
                <div className="relative bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 sm:gap-2 items-center">
                    {/* Hypersegmented Filter Nodes */}
                    <div className="sm:col-span-5 space-y-2.5">
                      {copy.match.filters.map((filter, idx) => {
                        const FilterIcon = filter.icon;
                        return (
                          <motion.div
                            key={filter.label}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35, delay: idx * 0.1 }}
                            className="flex items-center gap-2.5 bg-white border border-[#E5E7EB] rounded-xl px-3 py-2 shadow-2xs"
                          >
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${primarySoft}`}
                            >
                              <FilterIcon className="w-3.5 h-3.5" strokeWidth={2} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-[#52525B] leading-none mb-0.5">
                                {filter.label}
                              </p>
                              <p className="text-xs font-semibold text-[#1E1E24] truncate">
                                {filter.value}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Animated Connector SVG */}
                    <div className="hidden sm:flex sm:col-span-2 items-center justify-center">
                      <svg
                        viewBox="0 0 80 120"
                        className="w-full h-24 overflow-visible"
                        aria-hidden="true"
                      >
                        <path
                          d="M 4 20 C 38 20, 42 60, 76 60"
                          fill="none"
                          stroke="#E5E7EB"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M 4 60 L 76 60"
                          fill="none"
                          stroke="#E5E7EB"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M 4 100 C 38 100, 42 60, 76 60"
                          fill="none"
                          stroke="#E5E7EB"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <motion.circle
                          r="3.5"
                          fill={primaryHex}
                          initial={{ opacity: 0 }}
                          animate={{
                            cx: [6, 40, 74],
                            cy: [20, 40, 60],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 2.2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        />
                        <motion.circle
                          r="3.5"
                          fill={secondaryHex}
                          initial={{ opacity: 0 }}
                          animate={{
                            cx: [6, 40, 74],
                            cy: [100, 80, 60],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 2.2,
                            delay: 0.7,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        />
                      </svg>
                    </div>

                    {/* Matched Profile Card */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                      className={`sm:col-span-4 bg-white border ${primaryBorder} rounded-xl p-3.5 shadow-sm relative`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-white px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: primaryHex }}
                        >
                          <Sparkles className="w-3 h-3" strokeWidth={2.2} />
                          {copy.match.score}
                        </span>
                        <CheckCircle2
                          className="w-4 h-4 shrink-0"
                          style={{ color: primaryHex }}
                          strokeWidth={2.2}
                        />
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                          style={{
                            background: 'linear-gradient(135deg, #ED1E79 0%, #5C2483 100%)',
                          }}
                        >
                          {isEntrepreneur ? 'CR' : 'MK'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E1E24] truncate">
                            {copy.match.resultName}
                          </p>
                          <p className="text-[11px] text-[#52525B] truncate">
                            {copy.match.resultMeta}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#F3F4F6] flex items-center justify-between text-[11px] text-[#52525B]">
                        <span>Segmentación activa</span>
                        <span className="font-semibold text-[#1E1E24]">3/3 filtros</span>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2 (Bottom Left): Pago protegido (Escrow) */}
          <motion.div
            key={`escrow-${role}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${secondarySoft}`}
                >
                  <ShieldCheck className="w-5 h-5" strokeWidth={2} />
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${secondarySoft}`}
                >
                  {copy.escrow.badge}
                </span>
              </div>

              {/* Animated 3-step Escrow Flow Visual */}
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl p-4 mb-5">
                <div className="relative flex items-start justify-between gap-2">
                  {/* Connecting Track */}
                  <div
                    className="absolute top-5 left-8 right-8 h-0.5 bg-[#E5E7EB] overflow-hidden"
                    aria-hidden="true"
                  >
                    <motion.div
                      className="h-full w-1/2 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #ED1E79 0%, #5C2483 100%)',
                      }}
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{
                        duration: 2.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </div>

                  {copy.escrow.steps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isFinal = index === copy.escrow.steps.length - 1;
                    return (
                      <div
                        key={step.label}
                        className="relative z-10 flex flex-col items-center text-center flex-1"
                      >
                        <motion.div
                          initial={{ scale: 0.92 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.3, delay: index * 0.12 }}
                          className={`w-10 h-10 rounded-full border flex items-center justify-center mb-2 shadow-2xs ${
                            isFinal
                              ? 'text-white border-transparent'
                              : 'bg-white text-[#1E1E24] border-[#E5E7EB]'
                          }`}
                          style={
                            isFinal
                              ? { backgroundColor: secondaryHex }
                              : undefined
                          }
                        >
                          <StepIcon className="w-4 h-4" strokeWidth={2} />
                        </motion.div>
                        <span className="text-[11px] font-semibold text-[#1E1E24] leading-tight">
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-[#1E1E24] mb-2">
                {copy.escrow.title}
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {copy.escrow.desc}
              </p>
            </div>
          </motion.div>

          {/* Card 3 (Bottom Right): Resultados medibles */}
          <motion.div
            key={`metrics-${role}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F7F7F9] text-[#1E1E24]">
                  <BarChart3 className="w-5 h-5" strokeWidth={2} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F7F9] text-[#1E1E24]">
                  {copy.metrics.badge}
                </span>
              </div>

              {/* Animated 2D Chart + Metric Pills */}
              <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl p-4 mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1">
                    <PrimaryStatIcon
                      className="w-3.5 h-3.5"
                      style={{ color: primaryHex }}
                      strokeWidth={2}
                    />
                    <span className="text-xs font-bold text-[#1E1E24]">
                      {copy.metrics.statPrimaryValue}
                    </span>
                    <span className="text-[11px] text-[#52525B]">
                      {copy.metrics.statPrimaryLabel}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1">
                    <TrendingUp
                      className="w-3.5 h-3.5"
                      style={{ color: secondaryHex }}
                      strokeWidth={2}
                    />
                    <span
                      className="text-xs font-bold"
                      style={{ color: secondaryHex }}
                    >
                      {copy.metrics.statSecondaryValue}
                    </span>
                    <span className="text-[11px] text-[#52525B]">
                      {copy.metrics.statSecondaryLabel}
                    </span>
                  </div>
                </div>

                {/* Rising Bars */}
                <div
                  className="h-16 flex items-end gap-2 pt-2"
                  aria-hidden="true"
                >
                  {copy.metrics.bars.map((heightPercent, idx) => {
                    const isPeak = idx === copy.metrics.bars.length - 1;
                    return (
                      <div
                        key={idx}
                        className="flex-1 h-full flex items-end bg-[#F1F1F5] rounded-md overflow-hidden"
                      >
                        <motion.div
                          initial={{ height: '12%' }}
                          whileInView={{ height: `${heightPercent}%` }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.55,
                            delay: 0.1 + idx * 0.06,
                            ease: 'easeOut',
                          }}
                          className="w-full rounded-t-md"
                          style={{
                            background: isPeak
                              ? 'linear-gradient(180deg, #ED1E79 0%, #5C2483 100%)'
                              : primaryHex,
                            opacity: isPeak ? 1 : 0.35 + idx * 0.1,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-[#1E1E24] mb-2">
                {copy.metrics.title}
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {copy.metrics.desc}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

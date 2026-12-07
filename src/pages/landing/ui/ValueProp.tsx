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
  Play,
  MousePointerClick,
  Bookmark,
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
      'Todo visual, transparente y pensado para que vendas más sin perder tiempo.',
    match: {
      badge: 'Match exacto',
      title: 'El creador ideal para tu público',
      desc: 'Filtramos por ciudad, rubro y tipo de audiencia para que cada video llegue a quienes sí te pueden comprar.',
      panelTitle: 'Tu búsqueda',
      filters: [
        { icon: MapPin, label: 'Ciudad', value: 'Lima · Miraflores' },
        { icon: Tag, label: 'Rubro', value: 'Moda & Lifestyle' },
        { icon: Users, label: 'Público', value: 'Mujeres 22–34' },
      ],
      handle: '@camila.style',
      roleTag: 'Creadora verificada',
      overlapLabel: 'Afinidad con tu público',
      overlapPercent: 94,
      score: '98% match',
      initials: 'CS',
    },
    escrow: {
      badge: 'Pago protegido (Escrow)',
      title: 'Tu dinero seguro hasta aprobar',
      desc: 'Tu inversión queda en garantía y solo se entrega al creador cuando apruebas el video final.',
      videoTitle: 'Reel listo',
      videoSub: 'Esperando tu OK',
      vaultLabel: 'Garantía activa',
      vaultAmount: '100% protegido',
      steps: [
        { icon: Lock, label: 'En garantía' },
        { icon: CheckCircle2, label: 'Apruebas' },
        { icon: ShieldCheck, label: 'Se libera' },
      ],
    },
    metrics: {
      badge: 'Resultados medibles',
      title: 'Seguimiento real de tu campaña',
      desc: 'Mira en tiempo real las vistas, guardados y clics que genera cada video en tu negocio.',
      tooltipLabel: 'Pico del video',
      tooltipValue: '+420 clics',
      statPrimaryLabel: 'Vistas',
      statPrimaryValue: '24.8K',
      statSecondaryLabel: 'Visitas',
      statSecondaryValue: '+38%',
      breakdown: [
        { icon: Eye, label: 'Vistas', value: '24.8K' },
        { icon: Bookmark, label: 'Guardados', value: '1.2K' },
        { icon: MousePointerClick, label: 'Clics', value: '890' },
      ],
    },
  },
  influencer: {
    eyebrow: '¿Por qué Lánzate?',
    heading: 'Marcas afines a ti, cobro puntual y crecimiento real',
    subheading:
      'Trabaja con negocios que encajan con tu comunidad y recibe tu pago siempre a tiempo.',
    match: {
      badge: 'Match ideal',
      title: 'Marcas hechas para tu audiencia',
      desc: 'Te conectamos con negocios de tu ciudad y estilo para que tus recomendaciones se sientan 100% naturales.',
      panelTitle: 'Tu perfil',
      filters: [
        { icon: MapPin, label: 'Tu zona', value: 'Lima · Cerca de ti' },
        { icon: Tag, label: 'Tu estilo', value: 'Café & Planes' },
        { icon: Users, label: 'Comunidad', value: 'Público joven' },
      ],
      handle: 'Bruma Café',
      roleTag: 'Marca verificada',
      overlapLabel: 'Compatibilidad',
      overlapPercent: 96,
      score: '98% match',
      initials: 'BC',
    },
    escrow: {
      badge: 'Pago protegido (Escrow)',
      title: 'Dinero asegurado antes de grabar',
      desc: 'La marca separa el pago antes de empezar; al aprobarse tu video, cobras puntual y sin perseguir a nadie.',
      videoTitle: 'Tu entrega',
      videoSub: 'Aprobada por marca',
      vaultLabel: 'Pago reservado',
      vaultAmount: 'Cobro garantizado',
      steps: [
        { icon: Lock, label: 'Reservado' },
        { icon: CheckCircle2, label: 'Aprobado' },
        { icon: ShieldCheck, label: 'En tu cuenta' },
      ],
    },
    metrics: {
      badge: 'Tu historial',
      title: 'Muestra tu impacto real',
      desc: 'Cada campaña suma métricas reales y buenas reseñas para conseguir mejores colaboraciones.',
      tooltipLabel: 'Última campaña',
      tooltipValue: '+19.4K vistas',
      statPrimaryLabel: 'Alcance',
      statPrimaryValue: '19.4K',
      statSecondaryLabel: 'Campañas',
      statSecondaryValue: '+12',
      breakdown: [
        { icon: Eye, label: 'Alcance', value: '19.4K' },
        { icon: Bookmark, label: 'Guardados', value: '940' },
        { icon: Award, label: 'Reseñas', value: '5.0' },
      ],
    },
  },
} as const;

const DOT_GRID_STYLE = {
  backgroundImage: 'radial-gradient(#D4D4DD 1px, transparent 1px)',
  backgroundSize: '16px 16px',
};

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
          <span
            className={`text-[11px] font-bold uppercase tracking-[0.14em] block mb-1.5 ${
              isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
            }`}
          >
            {copy.eyebrow}
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-[#1E1E24] tracking-tight mb-2.5">
            {copy.heading}
          </h2>
          <p className="text-[#52525B] text-sm md:text-base leading-relaxed">
            {copy.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* CARD 1: Full-width Bento — Hipersegmentado Match Engine */}
          <motion.div
            key={`match-${role}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-6 md:p-7 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left concise copy (4 cols) */}
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2.5 mb-3.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${primarySoft}`}>
                    <Target className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${primarySoft}`}>
                    {copy.match.badge}
                  </span>
                </div>

                <h3 className="text-xl md:text-2xl font-extrabold text-[#1E1E24] tracking-tight mb-2">
                  {copy.match.title}
                </h3>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {copy.match.desc}
                </p>
              </div>

              {/* Right rich visual stage (8 cols) */}
              <div className="lg:col-span-8">
                <div
                  className="relative rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] p-4 sm:p-6 overflow-hidden"
                  style={DOT_GRID_STYLE}
                >
                  {/* Soft ambient glow behind match */}
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full blur-3xl opacity-20"
                    style={{ backgroundColor: primaryHex }}
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute -left-10 -bottom-10 w-44 h-44 rounded-full blur-3xl opacity-15"
                    style={{ backgroundColor: secondaryHex }}
                    aria-hidden="true"
                  />

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-2 items-center">
                    {/* Filter pills stack */}
                    <div className="sm:col-span-5 bg-white/95 backdrop-blur-xs border border-[#E5E7EB] rounded-2xl p-3.5 shadow-xs space-y-2">
                      <div className="flex items-center justify-between px-1 pb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#52525B]">
                          {copy.match.panelTitle}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full animate-pulse"
                          style={{ backgroundColor: primaryHex }}
                        />
                      </div>
                      {copy.match.filters.map((filter, idx) => {
                        const FilterIcon = filter.icon;
                        return (
                          <motion.div
                            key={filter.label}
                            initial={{ opacity: 0, x: -8 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35, delay: idx * 0.1 }}
                            className="flex items-center gap-2.5 bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl px-2.5 py-2"
                          >
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${primarySoft}`}
                            >
                              <FilterIcon className="w-3.5 h-3.5" strokeWidth={2.1} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold text-[#52525B] leading-none mb-0.5">
                                {filter.label}
                              </p>
                              <p className="text-xs font-bold text-[#1E1E24] truncate">
                                {filter.value}
                              </p>
                            </div>
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0 opacity-80"
                              style={{ color: primaryHex }}
                              strokeWidth={2.2}
                            />
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Center Match Engine Radar + Animated Streams */}
                    <div className="hidden sm:flex sm:col-span-2 flex-col items-center justify-center relative">
                      <svg
                        viewBox="0 0 90 120"
                        className="w-full h-28 overflow-visible"
                        aria-hidden="true"
                      >
                        <path
                          d="M 2 24 C 34 24, 34 60, 88 60"
                          fill="none"
                          stroke="#D4D4DD"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M 2 60 L 88 60"
                          fill="none"
                          stroke="#D4D4DD"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M 2 96 C 34 96, 34 60, 88 60"
                          fill="none"
                          stroke="#D4D4DD"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                        <motion.circle
                          r="4"
                          fill={primaryHex}
                          animate={{ cx: [4, 45, 86], cy: [24, 45, 60], opacity: [0, 1, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        />
                        <motion.circle
                          r="4"
                          fill={secondaryHex}
                          animate={{ cx: [4, 45, 86], cy: [96, 75, 60], opacity: [0, 1, 0] }}
                          transition={{ duration: 2, delay: 0.65, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      </svg>
                      <motion.div
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute w-9 h-9 rounded-full bg-white border border-[#E5E7EB] shadow-md flex items-center justify-center"
                      >
                        <Target className="w-4 h-4" style={{ color: primaryHex }} strokeWidth={2.2} />
                      </motion.div>
                    </div>

                    {/* Right Rich Creator / Brand Profile Card */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                      className={`sm:col-span-5 bg-white border ${primaryBorder} rounded-2xl p-4 shadow-md relative`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-white px-2.5 py-1 rounded-full shadow-xs"
                          style={{
                            background: 'linear-gradient(135deg, #ED1E79 0%, #5C2483 100%)',
                          }}
                        >
                          <Sparkles className="w-3 h-3" strokeWidth={2.2} />
                          {copy.match.score}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E1E24] bg-[#F7F7F9] px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" style={{ color: primaryHex }} strokeWidth={2.2} />
                          Verificado
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-4">
                        <div className="relative shrink-0">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-sm"
                            style={{
                              background: 'linear-gradient(135deg, #ED1E79 0%, #5C2483 100%)',
                            }}
                          >
                            {copy.match.initials}
                          </div>
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-xs">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: '#10B981' }}
                            />
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#1E1E24] truncate">
                            {copy.match.handle}
                          </p>
                          <p className="text-xs font-medium text-[#52525B] truncate">
                            {copy.match.roleTag}
                          </p>
                        </div>
                      </div>

                      {/* Animated Audience Overlap Bar */}
                      <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl p-2.5">
                        <div className="flex items-center justify-between text-[11px] mb-1.5">
                          <span className="font-semibold text-[#52525B]">
                            {copy.match.overlapLabel}
                          </span>
                          <span className="font-extrabold text-[#1E1E24] tabular-nums">
                            {copy.match.overlapPercent}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
                          <motion.div
                            initial={{ width: '15%' }}
                            whileInView={{ width: `${copy.match.overlapPercent}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{
                              background: 'linear-gradient(90deg, #ED1E79 0%, #5C2483 100%)',
                            }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* CARD 2: Bottom Left — Visual Escrow Vault + Video Approval */}
          <motion.div
            key={`escrow-${role}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${secondarySoft}`}>
                    <ShieldCheck className="w-4.5 h-4.5" strokeWidth={2} />
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${secondarySoft}`}>
                    {copy.escrow.badge}
                  </span>
                </div>
              </div>

              {/* Visual Stage: Video Approval + Escrow Vault */}
              <div
                className="relative rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] p-4 mb-5 overflow-hidden"
                style={DOT_GRID_STYLE}
              >
                <div
                  className="pointer-events-none absolute right-0 top-0 w-36 h-36 rounded-full blur-3xl opacity-15"
                  style={{ backgroundColor: secondaryHex }}
                  aria-hidden="true"
                />

                {/* Top visual duo: Mini video preview -> Shield Vault */}
                <div className="relative z-10 grid grid-cols-11 gap-2 items-center mb-4">
                  {/* Mini 9:16 Video Card */}
                  <div className="col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-2.5 shadow-xs flex items-center gap-2.5">
                    <div
                      className="w-10 h-12 rounded-lg flex items-center justify-center text-white shrink-0 relative overflow-hidden"
                      style={{
                        background: 'linear-gradient(155deg, #1E1E24 0%, #5C2483 100%)',
                      }}
                    >
                      <motion.div
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                        className="w-6 h-6 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center"
                      >
                        <Play className="w-3 h-3 fill-white text-white ml-0.5" />
                      </motion.div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1E1E24] truncate">
                        {copy.escrow.videoTitle}
                      </p>
                      <p className="text-[10px] font-medium text-[#52525B] truncate">
                        {copy.escrow.videoSub}
                      </p>
                    </div>
                  </div>

                  {/* Animated Arrow / Flow */}
                  <div className="col-span-1 flex justify-center">
                    <motion.div
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: secondaryHex }}
                    />
                  </div>

                  {/* Protected Vault Card */}
                  <div className="col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-2.5 shadow-xs flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: secondaryHex }}
                    >
                      <Lock className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#52525B] truncate">
                        {copy.escrow.vaultLabel}
                      </p>
                      <p className="text-xs font-extrabold text-[#1E1E24] truncate">
                        {copy.escrow.vaultAmount}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3-step Animated Status Track */}
                <div className="relative bg-white border border-[#E5E7EB] rounded-xl px-3 py-3">
                  <div
                    className="absolute top-[26px] left-10 right-10 h-0.5 bg-[#E5E7EB] overflow-hidden"
                    aria-hidden="true"
                  >
                    <motion.div
                      className="h-full w-1/2 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #ED1E79 0%, #5C2483 100%)',
                      }}
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>

                  <div className="relative z-10 grid grid-cols-3 gap-1">
                    {copy.escrow.steps.map((step, index) => {
                      const StepIcon = step.icon;
                      const isFinal = index === copy.escrow.steps.length - 1;
                      return (
                        <div key={step.label} className="flex flex-col items-center text-center">
                          <div
                            className={`w-7 h-7 rounded-full border flex items-center justify-center mb-1 ${
                              isFinal
                                ? 'text-white border-transparent shadow-xs'
                                : 'bg-white text-[#1E1E24] border-[#E5E7EB]'
                            }`}
                            style={isFinal ? { backgroundColor: secondaryHex } : undefined}
                          >
                            <StepIcon className="w-3.5 h-3.5" strokeWidth={2.1} />
                          </div>
                          <span className="text-[11px] font-bold text-[#1E1E24] leading-tight">
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#1E1E24] mb-1.5">
                {copy.escrow.title}
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {copy.escrow.desc}
              </p>
            </div>
          </motion.div>

          {/* CARD 3: Bottom Right — Visual Live Analytics & Area Chart */}
          <motion.div
            key={`metrics-${role}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#F7F7F9] text-[#1E1E24]">
                    <BarChart3 className="w-4.5 h-4.5" strokeWidth={2} />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F7F7F9] text-[#1E1E24]">
                    {copy.metrics.badge}
                  </span>
                </div>
              </div>

              {/* Visual Stage: Live Analytics Mockup */}
              <div
                className="relative rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] p-4 mb-5 overflow-hidden"
                style={DOT_GRID_STYLE}
              >
                <div
                  className="pointer-events-none absolute right-2 top-2 w-36 h-36 rounded-full blur-3xl opacity-15"
                  style={{ backgroundColor: primaryHex }}
                  aria-hidden="true"
                />

                <div className="relative z-10 bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-xs">
                  {/* Top KPI row + Peak Tooltip */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E1E24]">
                        <PrimaryStatIcon
                          className="w-3.5 h-3.5"
                          style={{ color: primaryHex }}
                          strokeWidth={2.2}
                        />
                        {copy.metrics.statPrimaryValue}
                      </span>
                      <span
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isEntrepreneur ? '#FDF2F7' : '#F5EFFA',
                          color: primaryHex,
                        }}
                      >
                        <TrendingUp className="w-3 h-3" strokeWidth={2.2} />
                        {copy.metrics.statSecondaryValue}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold text-white bg-[#1E1E24] px-2 py-0.5 rounded-md">
                      {copy.metrics.tooltipValue}
                    </span>
                  </div>

                  {/* Animated 2D Smooth Area Chart SVG */}
                  <svg
                    viewBox="0 0 260 72"
                    className="w-full h-20 overflow-visible mb-2.5"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`areaGrad-${role}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={primaryHex} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={primaryHex} stopOpacity="0.02" />
                      </linearGradient>
                      <linearGradient id={`lineGrad-${role}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={secondaryHex} />
                        <stop offset="100%" stopColor={primaryHex} />
                      </linearGradient>
                    </defs>

                    {/* Subtle baseline grid */}
                    <line x1="0" y1="22" x2="260" y2="22" stroke="#F1F1F5" strokeWidth="1" />
                    <line x1="0" y1="46" x2="260" y2="46" stroke="#F1F1F5" strokeWidth="1" />

                    {/* Area Fill */}
                    <motion.path
                      d="M 4 62 C 42 58, 62 42, 96 44 C 132 46, 154 24, 192 26 C 222 28, 236 12, 252 10 L 252 70 L 4 70 Z"
                      fill={`url(#areaGrad-${role})`}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.15 }}
                    />

                    {/* Rising Curve */}
                    <motion.path
                      d="M 4 62 C 42 58, 62 42, 96 44 C 132 46, 154 24, 192 26 C 222 28, 236 12, 252 10"
                      fill="none"
                      stroke={`url(#lineGrad-${role})`}
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                    />

                    {/* Pulsing Peak Dot */}
                    <motion.circle
                      cx="252"
                      cy="10"
                      r="7"
                      fill={primaryHex}
                      opacity="0.22"
                      animate={{ scale: [0.9, 1.45, 0.9], opacity: [0.3, 0.1, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ transformOrigin: '252px 10px' }}
                    />
                    <circle
                      cx="252"
                      cy="10"
                      r="4"
                      fill="#FFFFFF"
                      stroke={primaryHex}
                      strokeWidth="2.5"
                    />
                  </svg>

                  {/* Breakdown Chips */}
                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#F1F1F5]">
                    {copy.metrics.breakdown.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className="flex items-center justify-center gap-1 bg-[#FAFAFC] rounded-lg py-1.5 px-1.5"
                        >
                          <ItemIcon className="w-3 h-3 text-[#52525B]" strokeWidth={2} />
                          <span className="text-[11px] font-extrabold text-[#1E1E24] tabular-nums">
                            {item.value}
                          </span>
                          <span className="text-[10px] font-medium text-[#52525B] hidden sm:inline">
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#1E1E24] mb-1.5">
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

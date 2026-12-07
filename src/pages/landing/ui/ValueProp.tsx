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
  X,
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
      desc: 'Descartamos perfiles al azar y elegimos solo al creador de tu ciudad y rubro cuya audiencia sí compra lo que vendes.',
      chips: [
        { icon: MapPin, label: 'Lima' },
        { icon: Tag, label: 'Moda' },
        { icon: Users, label: 'Mujeres 22–34' },
      ],
      leftDiscarded: { initials: 'JR', score: '42%', reason: 'Otra ciudad' },
      rightDiscarded: { initials: 'AL', score: '56%', reason: 'Otro rubro' },
      winner: {
        initials: 'CS',
        handle: '@camila.style',
        sub: 'Creadora ideal',
        score: '98% Ideal',
      },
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
      desc: 'Filtramos negocios que no encajan contigo para conectarte solo con marcas de tu ciudad y estilo.',
      chips: [
        { icon: MapPin, label: 'Lima' },
        { icon: Tag, label: 'Café & Planes' },
        { icon: Users, label: 'Tu público' },
      ],
      leftDiscarded: { initials: 'FX', score: '38%', reason: 'Muy lejos' },
      rightDiscarded: { initials: 'GZ', score: '54%', reason: 'Otro estilo' },
      winner: {
        initials: 'BC',
        handle: 'Bruma Café',
        sub: 'Marca ideal',
        score: '98% Ideal',
      },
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

              {/* Right rich visual stage (8 cols) — Opción 2: Radar / Descarte visual */}
              <div className="lg:col-span-8">
                <div
                  className="relative rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] px-3 py-5 sm:px-6 sm:py-6 overflow-hidden"
                  style={DOT_GRID_STYLE}
                >
                  {/* Concentric animated radar rings behind winner */}
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <motion.div
                      animate={{ scale: [0.85, 1.35], opacity: [0.35, 0] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                      className="w-40 h-40 rounded-full border-2"
                      style={{ borderColor: primaryHex }}
                    />
                    <motion.div
                      animate={{ scale: [0.85, 1.35], opacity: [0.3, 0] }}
                      transition={{ duration: 2.4, delay: 1.2, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute w-40 h-40 rounded-full border-2"
                      style={{ borderColor: secondaryHex }}
                    />
                  </div>

                  {/* Ambient center glow */}
                  <div
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full blur-3xl opacity-20"
                    style={{ backgroundColor: primaryHex }}
                    aria-hidden="true"
                  />

                  {/* 3 Profiles Always Horizontal: 2 discarded + 1 highlighted winner */}
                  <div className="relative z-10 grid grid-cols-[1fr_1.45fr_1fr] gap-2 sm:gap-4 items-center max-w-xl mx-auto">
                    {/* Left Discarded Profile */}
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 0.65, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4 }}
                      className="bg-white/80 border border-[#E5E7EB] rounded-2xl p-2.5 sm:p-3 text-center -rotate-3 scale-95 select-none"
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="text-[10px] font-bold text-[#71717A] bg-[#F4F4F5] px-1.5 py-0.5 rounded-full tabular-nums">
                          {copy.match.leftDiscarded.score}
                        </span>
                        <X className="w-3.5 h-3.5 text-[#A1A1AA]" strokeWidth={2.2} />
                      </div>
                      <div className="w-8 h-8 sm:w-9 sm:h-9 mx-auto rounded-full bg-[#E4E4E7] text-[#52525B] font-bold text-[11px] flex items-center justify-center mb-1.5">
                        {copy.match.leftDiscarded.initials}
                      </div>
                      <p className="text-[10px] sm:text-[11px] font-semibold text-[#71717A] truncate">
                        {copy.match.leftDiscarded.reason}
                      </p>
                    </motion.div>

                    {/* Center Highlighted Winner */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: 0.12 }}
                      className={`bg-white border-2 ${primaryBorder} rounded-2xl p-3 sm:p-4 text-center shadow-lg relative z-20`}
                    >
                      <div className="flex justify-center mb-2.5">
                        <span
                          className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-extrabold text-white px-2.5 py-0.5 rounded-full shadow-xs whitespace-nowrap"
                          style={{
                            background: 'linear-gradient(135deg, #ED1E79 0%, #5C2483 100%)',
                          }}
                        >
                          <Sparkles className="w-3 h-3" strokeWidth={2.3} />
                          {copy.match.winner.score}
                        </span>
                      </div>

                      <div className="relative w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-2">
                        <div
                          className="w-full h-full rounded-2xl flex items-center justify-center text-white font-black text-sm sm:text-base shadow-sm"
                          style={{
                            background: 'linear-gradient(135deg, #ED1E79 0%, #5C2483 100%)',
                          }}
                        >
                          {copy.match.winner.initials}
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-xs">
                          <CheckCircle2
                            className="w-4 h-4"
                            style={{ color: primaryHex }}
                            strokeWidth={2.4}
                          />
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm font-extrabold text-[#1E1E24] truncate">
                        {copy.match.winner.handle}
                      </p>
                      <p className="text-[10px] sm:text-[11px] font-semibold text-[#52525B] truncate">
                        {copy.match.winner.sub}
                      </p>
                    </motion.div>

                    {/* Right Discarded Profile */}
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 0.65, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4 }}
                      className="bg-white/80 border border-[#E5E7EB] rounded-2xl p-2.5 sm:p-3 text-center rotate-3 scale-95 select-none"
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="text-[10px] font-bold text-[#71717A] bg-[#F4F4F5] px-1.5 py-0.5 rounded-full tabular-nums">
                          {copy.match.rightDiscarded.score}
                        </span>
                        <X className="w-3.5 h-3.5 text-[#A1A1AA]" strokeWidth={2.2} />
                      </div>
                      <div className="w-8 h-8 sm:w-9 sm:h-9 mx-auto rounded-full bg-[#E4E4E7] text-[#52525B] font-bold text-[11px] flex items-center justify-center mb-1.5">
                        {copy.match.rightDiscarded.initials}
                      </div>
                      <p className="text-[10px] sm:text-[11px] font-semibold text-[#71717A] truncate">
                        {copy.match.rightDiscarded.reason}
                      </p>
                    </motion.div>
                  </div>

                  {/* Single compact filter chip bar */}
                  <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-1.5">
                    {copy.match.chips.map((chip) => {
                      const ChipIcon = chip.icon;
                      return (
                        <span
                          key={chip.label}
                          className="inline-flex items-center gap-1 bg-white/95 border border-[#E5E7EB] rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#1E1E24] shadow-2xs"
                        >
                          <ChipIcon
                            className="w-3 h-3"
                            style={{ color: primaryHex }}
                            strokeWidth={2.1}
                          />
                          {chip.label}
                        </span>
                      );
                    })}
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

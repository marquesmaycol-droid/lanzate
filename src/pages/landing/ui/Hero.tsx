import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Button from '@shared/ui/Button';
import { ArrowRight, MapPin, Heart, Eye, Play, CheckCircle2 } from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';

interface HeroProps {
  role: UserRole;
  setRole?: (role: UserRole) => void;
  onLaunchCampaign: () => void;
  onExploreCreators: (query?: string | any) => void;
}

const ENTREPRENEUR_STORIES = [
  {
    id: 'cafe',
    name: 'Cusco Coffee',
    handle: '@cuscocoffee.pe',
    city: 'Cusco',
    metric: '24.8K vistas',
    badge: '+38% visitas',
    caption: 'Reel de lanzamiento con 3 creadores locales en menos de 48h.',
    avatar: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=75&w=650',
  },
  {
    id: 'moda',
    name: 'Estilo Warmi',
    handle: '@estilowarmi',
    city: 'Lima',
    metric: '41.2K vistas',
    badge: '112 mensajes',
    caption: 'Try-on haul de temporada grabado por microcreadoras de Lima.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=75&w=650',
  },
  {
    id: 'turismo',
    name: 'Inca Explorers',
    handle: '@incaexplorers',
    city: 'Arequipa',
    metric: '53.0K vistas',
    badge: '29 reservas',
    caption: 'Experiencia en ruta mostrada de forma auténtica y orgánica.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&q=75&w=650',
  },
];

const CREATOR_STORIES = [
  {
    id: 'c1',
    name: 'Camila R.',
    handle: '@camilafoodie',
    city: 'Lima',
    metric: 'S/ 1,500',
    badge: 'Cafetería',
    caption: 'Buscando 2 creadores para 1 Reel + 3 historias en Barranco.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=75&w=650',
  },
  {
    id: 'c2',
    name: 'Mateo V.',
    handle: '@mateoviaja',
    city: 'Cusco',
    metric: 'S/ 2,200',
    badge: 'Hotel Boutique',
    caption: 'Hotel boutique busca creador local para experiencia de fin de semana.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&q=75&w=650',
  },
  {
    id: 'c3',
    name: 'Valeria M.',
    handle: '@valeriastyle',
    city: 'Arequipa',
    metric: 'S/ 1,800',
    badge: 'Moda Local',
    caption: 'Marca de ropa busca reels dinámicos con entrega esta semana.',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=75&w=150',
    cover: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=75&w=650',
  },
];

export default function Hero({ role, onLaunchCampaign, onExploreCreators }: HeroProps) {
  const creatorAccount = useAppStore((s) => s.creatorAccount);
  const isEntrepreneur = role === 'entrepreneur';
  const stories = isEntrepreneur ? ENTREPRENEUR_STORIES : CREATOR_STORIES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveIndex(0);
  }, [role]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stories.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isPaused, stories.length]);

  const current = stories[activeIndex] || stories[0];
  const isLiked = !!likedIds[current.id];

  return (
    <section className="relative pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden bg-white">
      {/* Soft organic color blobs */}
      <div
        className={`absolute -top-20 left-1/4 w-[30rem] h-[30rem] rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${
          isEntrepreneur ? 'bg-[#ED1E79]/14' : 'bg-[#5C2483]/14'
        }`}
      />
      <div
        className={`absolute bottom-0 right-1/6 w-80 h-80 rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${
          isEntrepreneur ? 'bg-[#5C2483]/10' : 'bg-[#ED1E79]/12'
        }`}
      />

      <div className="container-custom px-6 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Balanced Persuasive Copy & CTA */}
          <div className="lg:col-span-7 text-left">
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold mb-5 ${
                isEntrepreneur
                  ? 'bg-[#FDF2F7] text-[#ED1E79]'
                  : 'bg-[#F5EFFA] text-[#5C2483]'
              }`}
            >
              <MapPin size={13} strokeWidth={2.2} />
              <span>Lima, Cusco, Arequipa y todo el Perú</span>
            </div>

            <motion.div
              key={role}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#1E1E24] mb-4 leading-[1.06] tracking-[-0.03em]">
                {isEntrepreneur ? (
                  <>
                    Haz crecer tu negocio con{' '}
                    <span className="text-gradient">videos reales</span>
                  </>
                ) : (
                  <>
                    Crea contenido para{' '}
                    <span className="text-gradient">marcas locales</span> y gana
                  </>
                )}
              </h1>

              <p className="text-base text-[#52525B] max-w-lg leading-relaxed font-medium mb-7">
                {isEntrepreneur
                  ? 'Te conectamos con personas de tu ciudad que hacen videos recomendando tu negocio, sin agencias caras.'
                  : 'Gana dinero grabando videos cortos para negocios de tu ciudad, con trato directo y pago seguro.'}
              </p>
            </motion.div>

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <Button variant="primary" size="lg" onClick={onLaunchCampaign}>
                <span>
                  {isEntrepreneur
                    ? 'Lanzar mi campaña'
                    : creatorAccount
                      ? 'Entrar a mi Panel de Creador'
                      : 'Registrar mi perfil gratis'}
                </span>
                <ArrowRight size={16} strokeWidth={2.2} />
              </Button>

              <Button variant="outline" size="lg" onClick={() => onExploreCreators()}>
                Ver cómo funciona
              </Button>
            </div>

            <div className="pt-5 border-t border-[#E5E7EB] flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold text-[#1E1E24]">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/100?u=peru${i + (isEntrepreneur ? 0 : 8)}`}
                      alt="Usuario verificado"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-xs bg-[#F7F7F9]"
                    />
                  ))}
                </div>
                <span>
                  {isEntrepreneur ? '+200 marcas locales activas' : '+500 creadores verificados'}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[#52525B]">
                <CheckCircle2
                  size={15}
                  className={isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'}
                />
                Propuesta personalizada en 24h
              </span>
            </div>
          </div>

          {/* Right: Organic Reel Showcase + Floating Pills */}
          <div
            className="lg:col-span-5 flex flex-col items-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Story Rings */}
            <div className="flex items-center justify-center gap-5 mb-4">
              {stories.map((story, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="flex flex-col items-center gap-1 cursor-pointer focus:outline-none group"
                  >
                    <div
                      className={`p-[2.5px] rounded-full transition-transform duration-200 ${
                        active ? 'lanzate-gradient scale-110' : 'bg-[#E5E7EB] group-hover:scale-105'
                      }`}
                    >
                      <div className="p-[2px] bg-white rounded-full">
                        <img
                          src={story.avatar}
                          alt={story.name}
                          onError={(e) => {
                            e.currentTarget.style.opacity = '0';
                          }}
                          className="w-11 h-11 rounded-full object-cover bg-[#F5EFFA]"
                        />
                      </div>
                    </div>
                    <span className={`text-[11px] font-bold ${active ? 'text-[#1E1E24]' : 'text-[#71717A]'}`}>
                      {story.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Organic Vertical Reel Frame */}
            <div className="relative w-full max-w-[360px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`metric-${current.id}`}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-2 sm:-left-5 top-11 z-20 px-3 sm:px-3.5 py-2 rounded-full bg-white border border-[#E5E7EB] text-[#1E1E24] text-xs font-extrabold shadow-lg inline-flex items-center gap-1.5 tabular-nums"
                >
                  <Eye size={14} className={isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'} />
                  <span>{current.metric}</span>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`badge-${current.id}`}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.2 }}
                  className={`absolute right-2 sm:-right-5 top-24 z-20 px-3 sm:px-3.5 py-2 rounded-full text-white text-xs font-extrabold shadow-lg ${
                    isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                  }`}
                >
                  {current.badge}
                </motion.div>
              </AnimatePresence>

              <div className="rounded-[38px] p-2 bg-white border border-[#E5E7EB] shadow-2xl shadow-[#5C2483]/15">
                <div className="relative rounded-[30px] overflow-hidden aspect-[4/5] bg-[#F7F7F9]">
                  {/* Story Progress Bars */}
                  <div className="absolute top-3 left-3 right-3 z-20 grid grid-cols-3 gap-1.5">
                    {stories.map((s, idx) => (
                      <div key={s.id} className="h-1 rounded-full bg-white/35 overflow-hidden">
                        <motion.div
                          key={`${s.id}-${activeIndex}-${isPaused}`}
                          initial={{ width: idx < activeIndex ? '100%' : '0%' }}
                          animate={{
                            width:
                              idx < activeIndex
                                ? '100%'
                                : idx === activeIndex
                                  ? isPaused
                                    ? '60%'
                                    : '100%'
                                  : '0%',
                          }}
                          transition={{
                            duration: idx === activeIndex && !isPaused ? 4 : 0.25,
                            ease: 'linear',
                          }}
                          className="h-full bg-white rounded-full"
                        />
                      </div>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {brokenCovers[current.id] ? (
                      <motion.div
                        key={`fallback-${current.id}`}
                        initial={{ opacity: 0.4 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0.4 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full lanzate-gradient opacity-85"
                      />
                    ) : (
                      <motion.img
                        key={current.id}
                        src={current.cover}
                        alt={current.name}
                        onError={() => setBrokenCovers((p) => ({ ...p, [current.id]: true }))}
                        initial={{ opacity: 0.4, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.4 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </AnimatePresence>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25 pointer-events-none" />

                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-[#1E1E24] shadow-md">
                      <Play size={18} className="ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Bottom overlay caption + handle + like */}
                  <div className="absolute bottom-4 left-4 right-4 z-20 text-white space-y-2.5">
                    <p className="text-xs text-white/95 font-medium leading-snug line-clamp-2">
                      {current.caption}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={current.avatar}
                          alt={current.name}
                          onError={(e) => {
                            e.currentTarget.style.opacity = '0';
                          }}
                          className="w-8 h-8 rounded-full border-2 border-white object-cover bg-white/20"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold truncate">{current.handle}</p>
                          <p className="text-[10px] text-white/80">{current.city}, Perú</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setLikedIds((p) => ({ ...p, [current.id]: !p[current.id] }))}
                        aria-label="Me gusta"
                        className="w-11 h-11 md:w-9 md:h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center hover:bg-white/30 transition-colors cursor-pointer"
                      >
                        <Heart
                          size={16}
                          className={isLiked ? 'fill-[#ED1E79] text-[#ED1E79]' : 'text-white'}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { motion } from 'motion/react';
import { Heart, Sparkles, Flame, Users } from 'lucide-react';
import { UserRole } from '@entities/store';

interface ValuePropProps {
  role: UserRole;
}

const EMOTIONAL_PILLARS = {
  entrepreneur: [
    {
      icon: Heart,
      title: 'Recomendación real',
      desc: 'No suena a anuncio frío: suena a un amigo recomendando tu negocio.',
    },
    {
      icon: Flame,
      title: 'Tu marca en boca de todos',
      desc: 'Videos con energía humana que despiertan curiosidad y ganas de visitarte.',
    },
    {
      icon: Users,
      title: 'Comunidad que vuelve',
      desc: 'Atraes clientes de tu propia ciudad que conectan con tu historia.',
    },
  ],
  influencer: [
    {
      icon: Heart,
      title: 'Tu estilo, sin guiones rígidos',
      desc: 'Las marcas te buscan por tu autenticidad y la cercanía con tu gente.',
    },
    {
      icon: Sparkles,
      title: 'Orgullo por lo local',
      desc: 'Impulsas proyectos reales de tu ciudad mientras vives de tu creatividad.',
    },
    {
      icon: Users,
      title: 'Relaciones a largo plazo',
      desc: 'Construye alianzas duraderas con negocios que valoran tu trabajo.',
    },
  ],
};

export default function ValueProp({ role }: ValuePropProps) {
  const items = EMOTIONAL_PILLARS[role];
  const isEntrepreneur = role === 'entrepreneur';

  return (
    <section
      id="about-section"
      className="section-padding bg-gradient-to-br from-[#FDF2F7] via-white to-[#F5EFFA] border-y border-[#E5E7EB] overflow-hidden"
    >
      <div className="container-custom">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-12">
          {/* Left: Emotional Story Copy */}
          <div className="lg:col-span-5 text-left">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold mb-4 ${
                isEntrepreneur
                  ? 'bg-[#ED1E79]/12 text-[#ED1E79]'
                  : 'bg-[#5C2483]/12 text-[#5C2483]'
              }`}
            >
              <Heart size={12} className="fill-current" />
              <span>¿Qué es Lánzate?</span>
            </span>

            <h2 className="text-3xl md:text-4xl font-black text-[#1E1E24] leading-[1.1] tracking-tight mb-4">
              {isEntrepreneur ? (
                <>
                  Tu negocio merece ser{' '}
                  <span className="text-gradient">recomendado con emoción</span>
                </>
              ) : (
                <>
                  Tu voz y tu cámara tienen{' '}
                  <span className="text-gradient">un valor enorme</span>
                </>
              )}
            </h2>

            <p className="text-base text-[#52525B] leading-relaxed font-medium">
              {isEntrepreneur
                ? 'Las personas no se enamoran de un logo: confían cuando ven a alguien real disfrutando tu producto, probando tu comida o entrando a tu tienda.'
                : 'No necesitas millones de seguidores para inspirar a tu ciudad. Conectamos tu autenticidad con emprendimientos que sueñan en grande igual que tú.'}
            </p>
          </div>

          {/* Right: Full-width Vibrant Visual Human Connection Scene */}
          <div className="lg:col-span-7">
            <div className="relative flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-4 py-4">
              {/* Background soft glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#ED1E79]/10 via-transparent to-[#5C2483]/12 rounded-[40px] blur-2xl pointer-events-none" />

              {/* Card 1: Entrepreneur / Brand Moment */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-full max-w-[260px] rounded-[34px] p-2 bg-white border border-[#ED1E79]/25 shadow-xl shadow-[#ED1E79]/10"
              >
                <div className="relative rounded-[26px] overflow-hidden aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=600"
                    alt="Emprendedora feliz atendiendo su negocio"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E24]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ED1E79] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                      Emprendedor
                    </span>
                    <p className="text-xs font-bold leading-snug">
                      “Ver gente nueva llegar diciendo que nos vio en un video no tiene precio.”
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Center Animated Emotional Connection Wave */}
              <div className="relative z-20 flex flex-col items-center shrink-0 -my-2 sm:my-0 sm:-mx-4">
                <motion.div
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-16 h-16 rounded-full lanzate-gradient text-white flex items-center justify-center shadow-xl shadow-[#ED1E79]/30 border-4 border-white"
                >
                  <Heart size={26} className="fill-white" />
                </motion.div>
                <motion.span
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                  className="mt-2 px-3 py-1 rounded-full bg-white border border-[#E5E7EB] shadow-md text-[11px] font-extrabold text-[#1E1E24] whitespace-nowrap"
                >
                  Conexión real
                </motion.span>
              </div>

              {/* Card 2: Creator Moment */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                className="relative w-full max-w-[260px] rounded-[34px] p-2 bg-white border border-[#5C2483]/25 shadow-xl shadow-[#5C2483]/10"
              >
                <div className="relative rounded-[26px] overflow-hidden aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=600"
                    alt="Creadora grabando contenido auténtico"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E24]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#5C2483] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                      Creador
                    </span>
                    <p className="text-xs font-bold leading-snug">
                      “Grabo con marcas que me inspiran y mi comunidad lo siente auténtico.”
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* 3 Emotional Pillars */}
        <div className="grid sm:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-[28px] border border-[#E5E7EB] shadow-xs flex items-start gap-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0 ${
                  isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                }`}
              >
                <item.icon size={19} strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#1E1E24] mb-1">{item.title}</h3>
                <p className="text-xs text-[#52525B] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

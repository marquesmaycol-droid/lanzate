import { motion } from 'motion/react';
import { Target, ShieldCheck, BarChart3 } from 'lucide-react';
import { UserRole } from '@entities/store';

interface ValuePropProps {
  role: UserRole;
}

const VALUE_CARDS = {
  entrepreneur: [
    {
      icon: Target,
      badge: 'Match exacto',
      title: 'El creador ideal para tu público',
      desc: 'No elegimos al azar: conectamos tu marca con creadores de tu ciudad y rubro cuya audiencia sí encaja con lo que vendes.',
      accent: 'bg-[#ED1E79]',
      soft: 'bg-[#FDF2F7] text-[#ED1E79]',
    },
    {
      icon: ShieldCheck,
      badge: 'Pago protegido (Escrow)',
      title: 'Tu dinero seguro hasta aprobar',
      desc: 'Guardamos tu inversión en garantía y solo se libera al creador cuando revisas y apruebas el video final.',
      accent: 'bg-[#5C2483]',
      soft: 'bg-[#F5EFFA] text-[#5C2483]',
    },
    {
      icon: BarChart3,
      badge: 'Resultados medibles',
      title: 'Seguimiento real de tu campaña',
      desc: 'Sabes exactamente cómo rinde cada video con vistas, interacciones y clientes atraídos, sin adivinar.',
      accent: 'bg-[#1E1E24]',
      soft: 'bg-[#F7F7F9] text-[#1E1E24]',
    },
  ],
  influencer: [
    {
      icon: Target,
      badge: 'Match ideal',
      title: 'Marcas hechas para tu audiencia',
      desc: 'Te conectamos con negocios de tu ciudad y estilo para que tus recomendaciones se sientan 100% naturales.',
      accent: 'bg-[#5C2483]',
      soft: 'bg-[#F5EFFA] text-[#5C2483]',
    },
    {
      icon: ShieldCheck,
      badge: 'Pago protegido (Escrow)',
      title: 'Dinero asegurado antes de grabar',
      desc: 'La marca separa el pago antes de empezar; al entregar y aprobar tu video, cobras puntual y sin perseguir a nadie.',
      accent: 'bg-[#ED1E79]',
      soft: 'bg-[#FDF2F7] text-[#ED1E79]',
    },
    {
      icon: BarChart3,
      badge: 'Tu historial',
      title: 'Muestra tu impacto real',
      desc: 'Cada campaña suma métricas y buenas reseñas a tu perfil para conseguir colaboraciones mejor pagadas.',
      accent: 'bg-[#1E1E24]',
      soft: 'bg-[#F7F7F9] text-[#1E1E24]',
    },
  ],
};

export default function ValueProp({ role }: ValuePropProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const cards = VALUE_CARDS[role];

  return (
    <section
      id="about-section"
      className="section-padding bg-gradient-to-br from-[#FDF2F7] via-white to-[#F5EFFA] border-y border-[#E5E7EB]"
    >
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span
            className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3 ${
              isEntrepreneur
                ? 'bg-[#ED1E79]/12 text-[#ED1E79]'
                : 'bg-[#5C2483]/12 text-[#5C2483]'
            }`}
          >
            ¿Por qué Lánzate?
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1E1E24] tracking-tight mb-3">
            {isEntrepreneur ? (
              <>
                Mucho más que buscar creadores:{' '}
                <span className="text-gradient">precisión y seguridad</span>
              </>
            ) : (
              <>
                Trabaja con marcas reales{' '}
                <span className="text-gradient">con respaldo total</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] font-medium leading-relaxed">
            {isEntrepreneur
              ? 'Unimos a tu negocio con el creador exacto para tu público, protegemos tu pago y medimos tus resultados.'
              : 'Conectamos tu perfil con negocios de tu ciudad, aseguramos tu pago por adelantado y valoramos tus resultados.'}
          </p>
        </div>

        {/* 3 Distinct Core Value Cards (No repeated steps) */}
        <div className="grid md:grid-cols-3 gap-5">
          {cards.map((card, idx) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
              className="bg-white rounded-[28px] p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 text-left"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-full ${card.accent} text-white flex items-center justify-center shadow-xs`}
                  >
                    <card.icon size={20} strokeWidth={2} />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${card.soft}`}>
                    {card.badge}
                  </span>
                </div>
                <h3 className="text-base font-black text-[#1E1E24] mb-2">{card.title}</h3>
                <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">{card.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

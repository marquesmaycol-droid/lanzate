import { UserRole } from '@entities/store';
import { Quote } from 'lucide-react';

interface TestimonialsProps {
  role: UserRole;
}

const entrepreneurTestimonials = [
  {
    content: 'El alcance en Cusco superó lo que esperábamos.',
    author: 'María Elena',
    role: 'Moda · Cusco',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
  },
  {
    content: 'Las visitas a la cafetería subieron desde la primera semana.',
    author: 'Jorge Ramírez',
    role: 'Cafetería · Lima',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  },
  {
    content: 'Creadores locales reales sin pagar agencias caras.',
    author: 'Lucía Mendoza',
    role: 'Orgánicos · Arequipa',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
  },
];

const influencerTestimonials = [
  {
    content: 'Negocios serios y comunicación directa desde el día uno.',
    author: 'Fabrizio T.',
    role: 'Vida diaria · Lima',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  },
  {
    content: 'Pagan a tiempo y respetan mi forma de grabar.',
    author: 'Ximena R.',
    role: 'Viajes · Cusco',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  },
  {
    content: 'Hice 3 videos seguidos para tiendas de mi propia ciudad.',
    author: 'Mateo S.',
    role: 'Tecnología · Trujillo',
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
  },
];

export default function Testimonials({ role }: TestimonialsProps) {
  const isEntrepreneur = role === 'entrepreneur';
  const testimonials = isEntrepreneur ? entrepreneurTestimonials : influencerTestimonials;

  return (
    <section
      id="success"
      className={`section-padding border-y transition-colors ${
        isEntrepreneur
          ? 'bg-[#FDF2F7]/70 border-[#ED1E79]/15'
          : 'bg-[#F5EFFA]/80 border-[#5C2483]/15'
      }`}
    >
      <div className="container-custom">
        <div className="text-center mb-8">
          <span
            className={`text-[11px] font-bold uppercase tracking-[0.14em] block mb-1.5 ${
              isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'
            }`}
          >
            Resultados reales
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-[#1E1E24]">
            {isEntrepreneur ? 'Negocios que ya crecieron' : 'Creadores en Lánzate'}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-[28px] border border-[#E5E7EB] shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-2.5">
                <Quote
                  size={16}
                  className={`shrink-0 mt-0.5 ${isEntrepreneur ? 'text-[#ED1E79]' : 'text-[#5C2483]'}`}
                  strokeWidth={2.2}
                />
                <p className="text-sm text-[#1E1E24] leading-snug font-semibold">
                  {t.content}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <img
                  src={t.image}
                  alt={t.author}
                  className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB]"
                />
                <div>
                  <h4 className="text-xs font-extrabold text-[#1E1E24]">{t.author}</h4>
                  <p className="text-[11px] text-[#52525B]">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

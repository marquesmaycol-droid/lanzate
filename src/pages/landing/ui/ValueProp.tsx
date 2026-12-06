import { motion } from 'motion/react';
import { Plus, Equal, TrendingUp, CheckCircle2, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { UserRole } from '@entities/store';

interface ValuePropProps {
  role: UserRole;
}

export default function ValueProp({ role }: ValuePropProps) {
  const isEntrepreneur = role === 'entrepreneur';

  return (
    <section
      id="about-section"
      className="section-padding bg-gradient-to-br from-[#FDF2F7] via-white to-[#F5EFFA] border-y border-[#E5E7EB] overflow-hidden"
    >
      <div className="container-custom">
        {/* Ultra-concise visual header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span
            className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3 ${
              isEntrepreneur
                ? 'bg-[#ED1E79]/12 text-[#ED1E79]'
                : 'bg-[#5C2483]/12 text-[#5C2483]'
            }`}
          >
            ¿Qué es Lánzate?
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1E1E24] tracking-tight">
            {isEntrepreneur ? (
              <>
                Así de simple funciona{' '}
                <span className="text-gradient">para tu negocio</span>
              </>
            ) : (
              <>
                Así de simple ganas{' '}
                <span className="text-gradient">con tu contenido</span>
              </>
            )}
          </h2>
        </div>

        {/* Visual Equation: [Negocio] + [Creador] = [Resultados] */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-5 mb-10">
          {/* Card 1: Negocio */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[270px] bg-white rounded-[32px] p-2.5 border border-[#ED1E79]/25 shadow-lg shadow-[#ED1E79]/8"
          >
            <div className="relative rounded-[24px] overflow-hidden aspect-[4/3] mb-3">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=500"
                alt="Tu Negocio"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#ED1E79] text-white text-[10px] font-extrabold uppercase tracking-wider">
                1. Tu Negocio
              </span>
            </div>
            <div className="px-2 pb-1.5 text-center">
              <p className="text-sm font-black text-[#1E1E24]">
                {isEntrepreneur ? 'Pides un video' : 'Marca local busca'}
              </p>
              <p className="text-[11px] font-semibold text-[#52525B]">En 2 minutos</p>
            </div>
          </motion.div>

          {/* Plus Operator */}
          <div className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] shadow-sm flex items-center justify-center text-[#1E1E24] shrink-0">
            <Plus size={18} strokeWidth={2.5} />
          </div>

          {/* Card 2: Creador */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[270px] bg-white rounded-[32px] p-2.5 border border-[#5C2483]/25 shadow-lg shadow-[#5C2483]/8"
          >
            <div className="relative rounded-[24px] overflow-hidden aspect-[4/3] mb-3">
              <img
                src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=500"
                alt="Creador Local"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#5C2483] text-white text-[10px] font-extrabold uppercase tracking-wider">
                2. Creador
              </span>
            </div>
            <div className="px-2 pb-1.5 text-center">
              <p className="text-sm font-black text-[#1E1E24]">
                {isEntrepreneur ? 'Graba un Reel real' : 'Tú grabas el Reel'}
              </p>
              <p className="text-[11px] font-semibold text-[#52525B]">Con estilo auténtico</p>
            </div>
          </motion.div>

          {/* Equal Operator */}
          <div className="w-10 h-10 rounded-full lanzate-gradient text-white shadow-md flex items-center justify-center shrink-0">
            <Equal size={18} strokeWidth={2.5} />
          </div>

          {/* Card 3: Resultado Visual */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[270px] bg-white rounded-[32px] p-5 border border-[#E5E7EB] shadow-lg shadow-[#5C2483]/8 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                3. Resultado
              </span>
              <TrendingUp size={18} className="text-emerald-600" />
            </div>

            <div className="space-y-2 py-1">
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3 py-2 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Nuevas visitas' : 'Pago directo'}</span>
                <span className="text-[#ED1E79]">
                  {isEntrepreneur ? '+38%' : 'Seguro'}
                </span>
              </div>
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3 py-2 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Mensajes reales' : 'Tu portafolio'}</span>
                <span className="text-[#5C2483]">
                  {isEntrepreneur ? '+112 DMs' : 'Crece'}
                </span>
              </div>
            </div>

            <p className="text-center text-xs font-extrabold text-[#1E1E24]">
              {isEntrepreneur ? 'Más clientes en tu ciudad' : 'Ingresos por tu talento'}
            </p>
          </motion.div>
        </div>

        {/* 4 Clear Value Pillars (Visual + Complete Value) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(isEntrepreneur
            ? [
                {
                  icon: Sparkles,
                  title: 'Cero búsqueda a ciegas',
                  desc: 'Olvídate de escribir a 50 perfiles por DM: filtramos creadores reales de tu ciudad.',
                },
                {
                  icon: Clock,
                  title: 'Propuesta lista en 24h',
                  desc: 'Envías tu objetivo en 2 minutos y recibes opciones listas para elegir.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Control y aprobación',
                  desc: 'Revisas y apruebas el enfoque del video antes de que salga publicado.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Sin costos de agencia',
                  desc: 'Pagas por videos reales que generan confianza y clientes en tu local.',
                },
              ]
            : [
                {
                  icon: Sparkles,
                  title: 'Sin millones de seguidores',
                  desc: 'Las marcas locales valoran tu cercanía y autenticidad en tu propia ciudad.',
                },
                {
                  icon: Clock,
                  title: 'Campañas directo a ti',
                  desc: 'No pierdas tiempo buscando clientes: te avisamos apenas encaje una marca.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Pagos claros y seguros',
                  desc: 'Acuerdos definidos desde el inicio y pago puntual al entregar tu video.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Libertad creativa',
                  desc: 'Grabas con tu propio estilo mientras haces crecer tu portafolio profesional.',
                },
              ]
          ).map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white p-5 rounded-[24px] border border-[#E5E7EB] shadow-2xs flex flex-col gap-2.5 text-left"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-white ${
                  isEntrepreneur ? 'bg-[#ED1E79]' : 'bg-[#5C2483]'
                }`}
              >
                <pillar.icon size={17} strokeWidth={2} />
              </div>
              <h3 className="text-sm font-extrabold text-[#1E1E24]">{pillar.title}</h3>
              <p className="text-xs text-[#52525B] leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { motion } from 'motion/react';
import {
  Plus,
  Equal,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Clock,
  ShieldCheck,
  MessageCircle,
  MapPin,
} from 'lucide-react';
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
        {/* Header */}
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

        {/* Propuesta B: 3 Clean UI Product Mini-Screens (no repeated photos) */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-5 mb-10">
          {/* Mini-Screen 1: Brief / Perfil en 2 min */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[290px] bg-white rounded-[28px] p-5 border border-[#ED1E79]/25 shadow-lg shadow-[#ED1E79]/8 text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79] text-[10px] font-extrabold uppercase tracking-wider">
                1. Tu pedido
              </span>
              <span className="text-[11px] font-bold text-[#71717A]">2 min</span>
            </div>

            <div className="bg-[#F9FAFB] rounded-2xl p-3 border border-[#E5E7EB] space-y-2">
              <p className="text-xs font-extrabold text-[#1E1E24]">
                {isEntrepreneur ? 'Quiero más clientes' : 'Mi perfil de creador'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-[10px] font-bold text-[#52525B] inline-flex items-center gap-1">
                  <MapPin size={10} className="text-[#ED1E79]" /> Cusco
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-[10px] font-bold text-[#52525B]">
                  Gastronomía
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FDF2F7] text-[10px] font-extrabold text-[#ED1E79]">
                  {isEntrepreneur ? 'S/ 1,200' : 'TikTok / IG'}
                </span>
              </div>
            </div>

            <p className="text-[11px] font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'Sin formularios eternos ni llamadas.'
                : 'Subes tus redes una sola vez.'}
            </p>
          </motion.div>

          {/* Plus */}
          <div className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] shadow-sm flex items-center justify-center text-[#1E1E24] shrink-0">
            <Plus size={18} strokeWidth={2.5} />
          </div>

          {/* Mini-Screen 2: WhatsApp / Propuesta Curada */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[290px] bg-white rounded-[28px] p-5 border border-[#5C2483]/25 shadow-lg shadow-[#5C2483]/8 text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483] text-[10px] font-extrabold uppercase tracking-wider">
                2. Selección en 24h
              </span>
              <MessageCircle size={15} className="text-emerald-600" />
            </div>

            <div className="bg-emerald-50/70 rounded-2xl p-3 border border-emerald-200/70 space-y-2">
              <p className="text-xs font-extrabold text-[#1E1E24]">
                {isEntrepreneur ? '3 creadores listos para ti' : 'Nueva marca en tu ciudad'}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/80?u=lanzate${i + 10}`}
                      alt="Creador"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <span className="text-[10px] font-extrabold text-emerald-700 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
                  {isEntrepreneur ? 'Aprobar por WhatsApp' : 'Aceptar campaña'}
                </span>
              </div>
            </div>

            <p className="text-[11px] font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'Nosotros filtramos y coordinamos todo.'
                : 'Propuestas claras directo a tu WhatsApp.'}
            </p>
          </motion.div>

          {/* Equal */}
          <div className="w-10 h-10 rounded-full lanzate-gradient text-white shadow-md flex items-center justify-center shrink-0">
            <Equal size={18} strokeWidth={2.5} />
          </div>

          {/* Mini-Screen 3: Resultados Reales */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[290px] bg-white rounded-[28px] p-5 border border-[#E5E7EB] shadow-lg shadow-[#5C2483]/8 text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                3. Resultado real
              </span>
              <TrendingUp size={16} className="text-emerald-600" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3 py-2 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Visitas al local' : 'Pago asegurado'}</span>
                <span className="text-[#ED1E79] font-extrabold">
                  {isEntrepreneur ? '+38%' : 'Puntual'}
                </span>
              </div>
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3 py-2 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Mensajes nuevos' : 'Tu portafolio'}</span>
                <span className="text-[#5C2483] font-extrabold">
                  {isEntrepreneur ? '+112 DMs' : 'Crece'}
                </span>
              </div>
            </div>

            <p className="text-[11px] font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'Videos auténticos que sí convierten.'
                : 'Cobras seguro al entregar tu Reel.'}
            </p>
          </motion.div>
        </div>

        {/* 4 Clear Value Pillars */}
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

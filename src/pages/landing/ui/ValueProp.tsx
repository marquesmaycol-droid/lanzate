import { motion } from 'motion/react';
import {
  Plus,
  Equal,
  TrendingUp,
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
        {/* Q1: 1 Clear Headline + 1 Simple Sentence */}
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
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1E1E24] tracking-tight mb-3">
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
          <p className="text-sm sm:text-base text-[#52525B] font-medium leading-relaxed">
            {isEntrepreneur
              ? 'Lánzate conecta tu negocio con personas de tu ciudad que graban videos reales recomendando lo que vendes.'
              : 'Lánzate conecta tu cámara con negocios reales de tu ciudad que pagan por videos auténticos.'}
          </p>
        </div>

        {/* Q1: Only 3 Spacious Visual Cards */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-6">
          {/* Card 1 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[310px] bg-white rounded-[28px] p-6 border border-[#ED1E79]/25 shadow-lg shadow-[#ED1E79]/8 text-left space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79] text-xs font-extrabold uppercase tracking-wider">
                1. Nos cuentas
              </span>
              <span className="text-xs font-bold text-[#71717A]">2 min</span>
            </div>

            <div className="bg-[#F9FAFB] rounded-2xl p-3.5 border border-[#E5E7EB] space-y-2">
              <p className="text-sm font-extrabold text-[#1E1E24]">
                {isEntrepreneur ? '¿Qué quieres promocionar?' : 'Creas tu perfil'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] text-[11px] font-bold text-[#52525B] inline-flex items-center gap-1">
                  <MapPin size={11} className="text-[#ED1E79]" /> Tu ciudad
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FDF2F7] text-[11px] font-extrabold text-[#ED1E79]">
                  {isEntrepreneur ? 'Tu presupuesto' : 'Cuánto cobras'}
                </span>
              </div>
            </div>

            <p className="text-xs font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'Sin formularios largos ni llamadas.'
                : 'Subes tus redes una sola vez.'}
            </p>
          </motion.div>

          {/* Plus */}
          <div className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] shadow-sm flex items-center justify-center text-[#1E1E24] shrink-0">
            <Plus size={18} strokeWidth={2.5} />
          </div>

          {/* Card 2 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[310px] bg-white rounded-[28px] p-6 border border-[#5C2483]/25 shadow-lg shadow-[#5C2483]/8 text-left space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483] text-xs font-extrabold uppercase tracking-wider">
                2. Elegimos en 24h
              </span>
              <MessageCircle size={16} className="text-emerald-600" />
            </div>

            <div className="bg-emerald-50/70 rounded-2xl p-3.5 border border-emerald-200/70 space-y-2.5">
              <p className="text-sm font-extrabold text-[#1E1E24]">
                {isEntrepreneur ? 'Opciones listas en tu WhatsApp' : 'Trabajos en tu WhatsApp'}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/80?u=lanzate${i + 10}`}
                      alt="Creador"
                      className="w-8 h-8 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-extrabold text-emerald-700 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
                  {isEntrepreneur ? 'Tú apruebas' : 'Tú aceptas'}
                </span>
              </div>
            </div>

            <p className="text-xs font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'No pierdes tiempo buscando uno por uno.'
                : 'Sin perseguir marcas para trabajar.'}
            </p>
          </motion.div>

          {/* Equal */}
          <div className="w-10 h-10 rounded-full lanzate-gradient text-white shadow-md flex items-center justify-center shrink-0">
            <Equal size={18} strokeWidth={2.5} />
          </div>

          {/* Card 3 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="w-full max-w-[310px] bg-white rounded-[28px] p-6 border border-[#E5E7EB] shadow-lg shadow-[#5C2483]/8 text-left space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase tracking-wider">
                3. Resultado real
              </span>
              <TrendingUp size={16} className="text-emerald-600" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Más visitas al local' : 'Pago asegurado'}</span>
                <span className="text-[#ED1E79] font-extrabold">
                  {isEntrepreneur ? '+38%' : 'Puntual'}
                </span>
              </div>
              <div className="flex items-center justify-between bg-[#F9FAFB] px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#1E1E24]">
                <span>{isEntrepreneur ? 'Mensajes nuevos' : 'Más experiencia'}</span>
                <span className="text-[#5C2483] font-extrabold">
                  {isEntrepreneur ? '+112 mensajes' : 'Creces'}
                </span>
              </div>
            </div>

            <p className="text-xs font-semibold text-[#52525B]">
              {isEntrepreneur
                ? 'Videos reales que atraen clientes.'
                : 'Cobras seguro al entregar tu video.'}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

import { PenLine, Star, Wallet, HeartHandshake, Rocket, Layout, Globe, Users, CheckCircle } from 'lucide-react';
import { UserRole } from '@entities/store';

interface BenefitsSectionProps {
  role: UserRole;
}

const entrepreneurBenefits = [
  { icon: Rocket, title: "Clientes Reales ", desc: "Tráfico real, no likes vacíos.", tag: "100% Efectivo" },
  { icon: Star, title: "Creadores Cusco ", desc: "Público cusqueño de confianza.", tag: "Local" },
  { icon: PenLine, title: "Gestión 24/7 ", desc: "Validamos cada video por ti.", tag: "Ahorra Tiempo" },
  { icon: HeartHandshake, title: "WhatsApp Directo ", desc: "Soporte comercial inmediato.", tag: "Chat 24/7" },
  { icon: Layout, title: "Cero Trámites ", desc: "Lanza hoy sin contratos largos.", tag: "Rápido" },
  { icon: Wallet, title: "Precios Justos S/.", desc: "Tarifas accesibles para PYMEs.", tag: "Presupuesto" },
];

const influencerBenefits = [
  { icon: Globe, title: "Marcas Serias ", desc: "Tratos con negocios formales.", tag: "Seguridad" },
  { icon: Users, title: "Marca Personal ", desc: "Multiplica tus seguidores.", tag: "Inbound" },
  { icon: CheckCircle, title: "Pago Seguro ", desc: "Cobro garantizado vía Escrow.", tag: "Sin Retrasos" },
  { icon: Star, title: "Libertad Creativa ", desc: "Crea contenido con tu propio estilo.", tag: "Auténtico" },
  { icon: HeartHandshake, title: "Reglas Claras ", desc: "Fácil, sin sorpresas ni demoras.", tag: "Transparente" },
  { icon: Rocket, title: "Crecimiento ", desc: "Mayores montos según tu nivel.", tag: "Escala" },
];

export default function BenefitsSection({ role }: BenefitsSectionProps) {
  const items = role === 'entrepreneur' ? entrepreneurBenefits : influencerBenefits;

  return (
    <section className="section-padding bg-gray-50 font-sans py-16">
      <div className="container-custom">
        <div className="mb-12 px-6">
          <h2 className="text-3xl md:text-4xl font-black text-airbnb-dark mb-4 tracking-tight">
            {role === 'entrepreneur' ? "Optimiza tu negocio en Perú" : "Lleva tu contenido al siguiente nivel"}
          </h2>
          <p className="text-gray-500 max-w-2xl text-base md:text-lg leading-relaxed font-bold">
            {role === 'entrepreneur' 
              ? "Todo lo que necesitas para que tu negocio sea el tema de conversación."
              : "La plataforma que respeta tu trabajo y te ayuda a crecer monetizando."}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 px-6">
          {items.map((benefit, i) => (
            <div key={`${role}-${i}`} className="bg-white p-6 rounded-2xl border border-gray-150/80 hover:shadow-md hover:border-[#7C3AED]/20 transition-all group flex items-start gap-4">
              <div className="w-12 h-12 bg-[#7C3AED]/5 text-[#7C3AED] rounded-xl flex items-center justify-center shrink-0 group-hover:bg-[#7C3AED] group-hover:text-white transition-all duration-300">
                <benefit.icon size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="text-sm md:text-base font-black text-airbnb-dark tracking-tight leading-none">{benefit.title}</h3>
                  {benefit.tag && (
                    <span className="inline-flex items-center text-[10px] font-black uppercase bg-[#7C3AED]/10 text-[#7C3AED] px-2 py-0.5 rounded-md leading-none">
                      {benefit.tag}
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-xs md:text-sm leading-snug font-bold mt-1">{benefit.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Scale, 
  HelpCircle, 
  AlertCircle, 
  Users, 
  Check, 
  ChevronRight, 
  Coins, 
  MessageCircle,
  FileCheck2,
  Clock,
  ShieldAlert
} from 'lucide-react';

interface SecuritySystemProps {
  businessData?: {
    category?: string;
    location?: string;
    budget?: number;
    selectedIds?: string[];
  };
}

export default function SecuritySystem({ businessData }: SecuritySystemProps) {
  const escrowDetails = useMemo(() => {
    const selectedCreatorIds = businessData?.selectedIds || [];
    if (selectedCreatorIds.length >0) {
      const selectedCreators = selectedCreatorIds.map(id => [].find(c =>c.id === id)).filter(Boolean);
      const totalCost = selectedCreators.reduce((acc, c) =>acc + (c?.priceMin || 0), 0);
      const namesText = selectedCreators.map(c =>c?.name).join(', ');
      
      return {
        fundsText: `S/. ${totalCost.toLocaleString()}`,
        creatorsText: `${selectedCreators.length} creador(es) (${namesText})`,
        isDemo: false
      };
    }
    
    return {
      fundsText: `S/. ${(businessData?.budget || 1500).toLocaleString()}`,
      creatorsText: 'Valeria Alatrista, Santi, Anto (Demo)',
      isDemo: true
    };
  }, [businessData]);

  const [selectedFaq, setSelectedFaq] = useState<number | null>(0);
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      title: 'Paso 1: Detalle del Briefing',
      desc: 'El creador de contenido de Lánzate.pe acepta tus condiciones, pautas de marca y plazos pactados en el briefing digital.',
      icon: '',
      status: 'completed'
    },
    {
      title: 'Paso 2: Depósito Seguro en Custodia',
      desc: 'Depositas de forma protegida el presupuesto acordado. Lánzate.pe retiene los fondos (escrow) y notifica al creador para que inicie la filmación.',
      icon: '',
      status: 'active'
    },
    {
      title: 'Paso 3: Grabación y Borrador',
      desc: 'El creador asiste a tu local o recibe el producto físico, graba el video y sube una versión borrador acá en tu panel de control.',
      icon: '',
      status: 'pending'
    },
    {
      title: 'Paso 4: Tu Aprobación y Modificaciones',
      desc: 'Revisas el video. Puedes solicitar cualquier ajuste de texto o tomas antes de que se publique en redes.',
      icon: '',
      status: 'pending'
    },
    {
      title: 'Paso 5: Publicación y Liquidación',
      desc: 'El creador publica el contenido de forma colaborativa. Nuestro sistema audita el enlace en vivo y, tras la confirmación, libera la recompensa.',
      icon: '',
      status: 'pending'
    }
  ];

  const faqs = [
    {
      q: '¿Qué es el "Pago Protegido"de Lánzate.pe?',
      a: 'Es un sistema de garantía escrow (depósito en garantía) donde los fondos que pagas se quedan custodiados por Lánzate.pe en cuentas seguras. El creador sabe que el presupuesto existe pero no puede retirarlo hasta que el video sea grabado, enviado en borrador, aprobado por ti y verificado técnicamente por nuestra API.'
    },
    {
      q: '¿Qué pasa si el creador no entrega el video a tiempo o incumple el briefing?',
      a: 'Tu inversión está 100% protegida. Si el creador de contenido no asiste, cancela, o se retrasa injustificadamente de los plazos límites indicados, nuestro equipo humano intercede. Si no se llega a un acuerdo rápido, te rembolsamos el 100% de tu dinero de manera inmediata a tu cuenta bancaria o Yape/Plin.'
    },
    {
      q: '¿Cómo se evitan los "creadores con seguidores inflados o bots"?',
      a: 'Todos los creadores recomendados en Lánzate.pe pasan por una rigurosa auditoría automatizada que mide la tasa de engagement orgánico en el Perú, el histórico de visualizaciones reales y la proporción de comentarios verdaderos. Solo un 12% de los aplicantes superan nuestro filtro de autenticidad.'
    },
    {
      q: '¿Existen cargos ocultos de seguridad?',
      a: 'Ninguno. El costo que apruebas al elegir creadores es el monto único final facturado que incluye el resguardo seguro del dinero, la auditoría del video y la cobertura del servicio.'
    }
  ];

  return (
    <div className="max-w-[1580px] mx-auto px-4 md:px-6 py-6 font-sans text-left pb-28">
      {/* Hero Banner Grid layout */}
      <div className="bg-white border border-[#EDEAE0] rounded-3xl p-6 md:p-8 shadow-3xs mb-8">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-8">
          
          {/* Headline info */}
          <div className="max-w-xl text-left space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">
              <ShieldCheck size={12} className="text-emerald-600" />Sistema de Transacciones Protegidas
            </div>
            
            <h1 className="text-2xl md:text-3xl font-black text-airbnb-dark leading-tight tracking-tight">
              Garantía de Seguridad y Confianza Lánzate.pe
            </h1>
            
            <p className="text-xs md:text-sm text-gray-500 font-semibold leading-relaxed">
              Trabajar con creadores de contenido en el Perú ya no es un riesgo. Con nuestro modelo de **Pago Retenido al 100%**, el creador recibe su tarifa únicamente cuando apruebas el video final. Sin sorpresas, estafas ni retrasos.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 rounded-xl border border-gray-150 text-[11px] font-bold text-airbnb-dark">
                <span>🇵🇪</span>Resguardo Legal DNI/RUC
              </div>
              <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 rounded-xl border border-gray-150 text-[11px] font-bold text-airbnb-dark">
                <span></span>Mediación Rápida &lt; 24h
              </div>
              <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 rounded-xl border border-emerald-100 text-[11px] font-black text-emerald-700">
                <span></span>Rembolso Directo Asegurado
              </div>
            </div>
          </div>

          {/* Secure Escrow Widget Illustration */}
          <div className="w-full lg:max-w-sm bg-gradient-to-br from-[#FAFAFC] to-[#FAF8F5] border border-[#EDEAE0] rounded-2xl p-5 shadow-3xs flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-gray-150 pb-3 mb-4">
              <span className="text-[11px] font-black text-airbnb-dark flex items-center gap-1.5">
                <Lock size={13} className="text-purple-600" />Estado de tu Ficha Escrow
              </span>
              <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${escrowDetails.isDemo ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                {escrowDetails.isDemo ? 'MODO DEMOSTRACIÓN' : 'ACTIVO Y RESGUARDADO'}
              </span>
            </div>

            <div className="space-y-3 pb-3 mb-3 border-b border-gray-150">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-semibold">Tus fondos custodiados:</span>
                <span className="font-mono font-black text-airbnb-dark">{escrowDetails.fundsText}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-semibold">Tasa transaccional de seguridad:</span>
                <span className="font-black text-emerald-600">S/. 0.00 (Gratuito)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-semibold">Creadores verificados vinculados:</span>
                <span className="font-black text-airbnb-dark text-right truncate max-w-[180px]"title={escrowDetails.creatorsText}>
                  {escrowDetails.creatorsText}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
              * El dinero se retiene de forma neutral en la cuenta recaudadora de Lánzate. El creador graba confiando en el fondo resguardado y tú apruebas con control absoluto.
            </p>
          </div>

        </div>
      </div>

      {/* Trust Metrics Rows */}
      <h3 className="text-base font-black text-airbnb-dark mb-5">Nuestros 3 pilares de protección</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        
        {/* Pilar 1 */}
        <div className="bg-white p-5 rounded-2xl border border-[#EDEAE0] shadow-3xs text-left">
          <div className="p-3 w-11 h-11 bg-rose-50 rounded-xl text-rose-500 flex items-center justify-center mb-4">
            <Lock size={20} />
          </div>
          <h4 className="text-sm font-black text-airbnb-dark mb-1 ml-0.5">Fondo en Custodia Recíproca</h4>
          <p className="text-xs text-gray-400 font-semibold leading-relaxed mt-1.5">
            Garantizamos la seguridad monetaria: el creador tiene la total tranquilidad de que el dinero existe, y tú tienes la garantía absoluta de que solo se liberará cuando veas el contenido final terminado de tu marca.
          </p>
        </div>

        {/* Pilar 2 */}
        <div className="bg-white p-5 rounded-2xl border border-[#EDEAE0] shadow-3xs text-left">
          <div className="p-3 w-11 h-11 bg-purple-50 rounded-xl text-purple-600 flex items-center justify-center mb-4">
            <FileCheck2 size={20} />
          </div>
          <h4 className="text-sm font-black text-airbnb-dark mb-1 ml-0.5">Auditoría Ética Anti-Fraude</h4>
          <p className="text-xs text-gray-400 font-semibold leading-relaxed mt-1.5">
            Auditamos cuentas sospechosas de bots usando la API de grafos de meta. Descartamos cuentas que tengan seguidores comprados, garantizando impresiones humanas de alta recordación en Cusco y el Perú comercial.
          </p>
        </div>

        {/* Pilar 3 */}
        <div className="bg-white p-5 rounded-2xl border border-[#EDEAE0] shadow-3xs text-left">
          <div className="p-3 w-11 h-11 bg-emerald-50 rounded-xl text-emerald-600 flex items-center justify-center mb-4">
            <Scale size={20} />
          </div>
          <h4 className="text-sm font-black text-airbnb-dark mb-1 ml-0.5">Mediación Ágil de Conflictos</h4>
          <p className="text-xs text-gray-400 font-semibold leading-relaxed mt-1.5">
            Si hay un desacuerdo estético o de comunicación en el video borrador, Lánzate intercederá en menos de 10 minutos a través de soporte premium de WhatsApp para ajustar el guion o iniciar el rembolso de la campaña.
          </p>
        </div>

      </div>

      {/* Interactive Process Flow Chart */}
      <div className="bg-[#FFFDF9] border border-[#EDEAE0] rounded-3xl p-6 md:p-8 mb-12">
        <h3 className="text-base md:text-lg font-black text-airbnb-dark mb-6 text-left flex items-center gap-2">
          <span></span>¿Cómo funciona el ciclo seguro de Lánzate? 
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6.5 relative">
          {steps.map((step, idx) => {
            return (
              <div key={idx} className="relative flex flex-col items-start text-left bg-white p-4.5 rounded-2xl border border-gray-150">
                <span className="text-3xl mb-3 block">{step.icon}</span>
                <h4 className="text-[11.5px] font-black text-airbnb-dark leading-tight mb-1.5">{step.title}</h4>
                <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">{step.desc}</p>
                <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center font-mono font-black text-[10px] bg-gray-50 border border-gray-150 text-gray-400">
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-4 text-left">
          <h3 className="text-xl font-black text-airbnb-dark tracking-tight">Preguntas Frecuentes de Seguridad</h3>
          <p className="text-xs md:text-sm text-gray-500 font-semibold leading-relaxed">
            ¿Tienes dudas adicionales sobre cómo funciona nuestra mediación o el depósito en garantía? Revisa estas aclaraciones rápidas o escríbenos directamente a través de WhatsApp.
          </p>
          <div className="bg-purple-100/30 border border-purple-200/50 rounded-2xl p-4 flex gap-3 text-left">
            <span className="text-xl shrink-0"></span>
            <div>
              <p className="text-xs font-black text-[#5B21B6] mb-0.5">¿Asistencia Inmediata?</p>
              <p className="text-[10.5px] text-gray-500 font-semibold">Chatea con una persona real del servicio de protección Lánzate hoy.</p>
              <a 
                href="https://wa.me/51900000000" 
                target="_blank" 
                rel="noreferrer" 
                className="mt-2 inline-flex items-center text-[10px] font-black text-[#5B21B6] uppercase tracking-wider hover:underline gap-1 select-none"
              >
                Escribir a Soporte <ChevronRight size={11} />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-3">
          {faqs.map((faq, idx) => {
            const isOpen = selectedFaq === idx;
            return (
              <div 
                key={idx} 
                className="bg-white rounded-2xl border border-[#EDEAE0] transition duration-200"
              >
                <button
                  type="button"
                  onClick={() =>setSelectedFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 cursor-pointer"
                >
                  <span className="text-xs md:text-sm font-black text-airbnb-dark leading-snug">{faq.q}</span>
                  <span className="text-slate-400 font-black shrink-0 text-sm">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                
                {isOpen && (
                  <div className="px-5 pb-5 pt-0 border-t border-gray-50 text-left text-[11px] md:text-xs text-slate-500 font-semibold leading-relaxed animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

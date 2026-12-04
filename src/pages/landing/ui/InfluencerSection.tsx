import Button from '@shared/ui/Button';

interface InfluencerSectionProps {
  onJoin: () => void;
}

export default function InfluencerSection({ onJoin }: InfluencerSectionProps) {
  return (
    <section id="creadores" className="section-padding bg-gray-50 overflow-hidden relative">
      {/* Decorative circle */}
      <div className="absolute top-1/2 -right-20 w-80 h-80 bg-turquoise-600/5 rounded-full blur-3xl -translate-y-1/2" />
      
      <div className="container-custom px-6 flex flex-col items-center text-center">
        <div className="inline-block px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-[10px] font-black uppercase tracking-wider mb-6">
          Comunidad de creadores
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#1F2438] mb-6">¿Eres creador de contenido?</h2>
        <p className="text-sm md:text-base text-airbnb-gray max-w-2xl mb-10 leading-relaxed">
          Encuentra marcas reales que quieren colaborar de forma profesional y pagan a tiempo. Únete a la red de creadores de contenido más confiable del Perú.
        </p>
        <Button 
          variant="primary" 
          size="md" 
          onClick={onJoin}
          className="shadow-lg px-10 rounded-full bg-purple-600 cursor-pointer"
        >
          Postularme como creador
        </Button>
        
        <div className="mt-16 flex flex-wrap justify-center gap-12 opacity-30 grayscale contrast-125">
          <span className="text-xl font-black tracking-tighter">NIKE</span>
          <span className="text-xl font-black tracking-tighter">SAMSUNG</span>
          <span className="text-xl font-black tracking-tighter">REDBULL</span>
          <span className="text-xl font-black tracking-tighter">LATAM</span>
        </div>
      </div>
    </section>
  );
}

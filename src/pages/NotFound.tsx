import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Rocket } from 'lucide-react';
import BrandLogo from '@shared/ui/BrandLogo';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-5 font-sans text-center">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-7 sm:p-9 shadow-sm space-y-5">
        <div className="flex justify-center">
          <BrandLogo size="sm" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FDF2F7] text-[#ED1E79] text-[11px] font-extrabold uppercase tracking-wider">
            Página no encontrada · 404
          </span>
          <h1 className="text-2xl font-black text-[#1E1E24] tracking-tight">
            Esta ruta no existe
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
            Es posible que el enlace esté desactualizado o mal escrito. Elige a dónde deseas ir:
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full min-h-[44px] py-2.5 rounded-full bg-[#1E1E24] hover:bg-black text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Volver al inicio</span>
            <ArrowRight size={15} />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/create-campaign')}
              className="min-h-[44px] px-3 py-2 rounded-full bg-[#FDF2F7] text-[#ED1E79] border border-[#ED1E79]/25 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Rocket size={13} />
              <span>Crear campaña</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/creador')}
              className="min-h-[44px] px-3 py-2 rounded-full bg-[#F5EFFA] text-[#5C2483] border border-[#5C2483]/25 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Compass size={13} />
              <span>Soy Creador</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

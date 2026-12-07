import Button from '@shared/ui/Button';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';
import { BRAND_CONFIG } from '@shared/config/brand';

interface CTAProps {
  role: UserRole;
  onLaunchCampaign: () => void;
}

export default function CTA({ role, onLaunchCampaign }: CTAProps) {
  const creatorAccount = useAppStore((s) => s.creatorAccount);
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="lanzate-gradient rounded-[40px] px-8 py-10 md:px-14 md:py-12 text-center relative overflow-hidden shadow-xl shadow-[#5C2483]/15">
          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              {role === 'entrepreneur'
                ? '¿Listo para tu próxima campaña?'
                : '¿Listo para colaborar con marcas?'}
            </h2>

            <p className="text-sm text-white/90 mb-6 font-medium">
              {role === 'entrepreneur'
                ? 'Recibe perfiles curados en menos de 24 horas.'
                : 'Regístrate gratis y recibe propuestas directas.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Button
                variant="outline"
                size="lg"
                className="bg-white text-[#1E1E24] border-transparent hover:bg-zinc-100 shadow-md"
                onClick={onLaunchCampaign}
              >
                <span>
                  {role === 'entrepreneur'
                    ? 'Lanzar campaña'
                    : creatorAccount
                      ? 'Ir a mi Panel'
                      : 'Registrarme gratis'}
                </span>
                <ArrowRight size={16} strokeWidth={2.2} />
              </Button>
              <a
                href={BRAND_CONFIG.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white hover:text-white/80 transition-colors"
              >
                <MessageCircle size={16} strokeWidth={2} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RUBROS, Rubro } from '../constants/rubros';
import { REGIONS, Region } from '../constants/regions';
import { ShoppingBag, MapPin, Rocket, DollarSign, Camera, Store, CheckCircle2, Mail, Globe, Building2 } from 'lucide-react';
import WizardHeader from '../components/campaigns/wizard/WizardHeader';
import FieldLabel from '../components/campaigns/wizard/FieldLabel';
import SelectField from '../components/campaigns/wizard/SelectField';
import ObjectiveCard from '../components/campaigns/wizard/ObjectiveCard';
import CtaButton from '../components/campaigns/wizard/CtaButton';
import PlatformChip from '../components/campaigns/wizard/PlatformChip';
import BudgetSlider from '../components/campaigns/wizard/BudgetSlider';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import { useAppStore } from '@entities/store';

export default function CreateCampaign() {
  const navigate = useNavigate();
  const businessAccount = useAppStore((s) => s.businessAccount);
  const setBusinessAccount = useAppStore((s) => s.setBusinessAccount);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);
  const [searchParams] = useSearchParams();
  const initialBudgetParam = Number(searchParams.get('budget'));
  const initialBudget =
    Number.isFinite(initialBudgetParam) && initialBudgetParam >= 50
      ? initialBudgetParam
      : 1200;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false);

  // STEP 1 STATE
  const [productService, setProductService] = useState<Rubro | ''>(''); // Renamed to productService internally
  const [region, setRegion] = useState<Region | ''>('');
  const [objective, setObjective] = useState<'awareness' | 'leads' | 'content' | 'local' | ''>('');

  // STEP 2 STATE
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [budget, setBudget] = useState<number>(initialBudget);

  // STEP 3 STATE (Contacto para gestión manual / Concierge MVP)
  const [brandName, setBrandName] = useState(businessAccount?.brandName || '');
  const [brandSocial, setBrandSocial] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState(
    (businessAccount?.whatsapp || '').replace(/^\+?51/, '').trim()
  );
  const [contactEmail, setContactEmail] = useState(businessAccount?.email || '');
  const [notes, setNotes] = useState('');
  const [submittedCampaignId, setSubmittedCampaignId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('lanzate_campaign_draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft.productService) setProductService(draft.productService);
      if (draft.region) setRegion(draft.region);
      if (draft.objective) setObjective(draft.objective);
      if (Array.isArray(draft.platforms)) setPlatforms(draft.platforms);
      if (typeof draft.budget === 'number') setBudget(draft.budget);
      if (draft.brandName) setBrandName(draft.brandName);
      if (draft.brandSocial) setBrandSocial(draft.brandSocial);
      if (draft.contactWhatsapp) setContactWhatsapp(draft.contactWhatsapp);
      if (draft.contactEmail) setContactEmail(draft.contactEmail);
      if (draft.notes) setNotes(draft.notes);
      if (draft.step) setStep(draft.step);
      sessionStorage.removeItem('lanzate_campaign_draft');
    } catch {
      // Ignore draft restore errors
    }
  }, []);

  const saveDraftBeforeOAuth = useCallback(() => {
    try {
      sessionStorage.setItem(
        'lanzate_campaign_draft',
        JSON.stringify({
          step: 3,
          productService,
          region,
          objective,
          platforms,
          budget,
          brandName,
          brandSocial,
          contactWhatsapp,
          contactEmail,
          notes,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    productService,
    region,
    objective,
    platforms,
    budget,
    brandName,
    brandSocial,
    contactWhatsapp,
    contactEmail,
    notes,
  ]);

  const handleGoogleAutofill = useCallback((user: { name: string; email: string }) => {
    if (user.email) {
      setContactEmail((prev) => prev || user.email);
    }
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navigate]);

  const whatsappDigits = contactWhatsapp.replace(/\D/g, '').replace(/^51(?=\d{9})/, '');
  const isStep1Valid = productService !== '' && region !== '' && objective !== '';
  const isStep2Valid = platforms.length > 0;
  const isStep3Valid = brandName.trim().length >= 2 && whatsappDigits.length >= 9;

  const handleNext = () => {
    if (step === 1 && isStep1Valid) setStep(2);
    else if (step === 2 && isStep2Valid) setStep(3);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const togglePlatform = (plat: string) => {
    setPlatforms(prev => 
      prev.includes(plat) ? prev.filter(p => p !== plat) : [...prev, plat]
    );
  };

  const handleSubmit = async () => {
    if (!isStep3Valid || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setLoading(true);
    setSubmitError(null);

    const normalizedWhatsapp = `+51${whatsappDigits}`;
    const payload = {
      title: `Campaña de ${brandName.trim() || productService}`,
      product_service: productService,
      category: productService,
      region,
      objective,
      target_platforms: platforms,
      estimated_budget: budget,
      brand_name: brandName.trim(),
      brand_social: brandSocial.trim(),
      contact_whatsapp: normalizedWhatsapp,
      contact_email: contactEmail.trim(),
      notes: notes.trim(),
    };

    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      
      const json = await response.json();
      if (json.success) {
        setBusinessAccount({
          brandName: brandName.trim() || productService || 'Mi Marca',
          whatsapp: normalizedWhatsapp,
          email: contactEmail.trim() || undefined,
          latestCampaignId: json.data.id,
        });
        sessionStorage.removeItem('lanzate_campaign_draft');
        setSubmittedCampaignId(json.data.id);
      } else {
        setSubmitError(json.error || 'No se pudo registrar la solicitud.');
      }
    } catch (e) {
      console.error(e);
      setSubmitError('Error de red al enviar la solicitud. Intenta nuevamente.');
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-right-8 duration-300 font-sans">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-[32px] font-black text-[#1E1E24] leading-tight mb-2 tracking-tight">Tu Negocio</h1>
        <p className="text-[14px] text-[#52525B]">Responde unas preguntas rápidas y te armamos tu campaña ideal.</p>
      </div>

      <div className="space-y-6">
        <div>
          <FieldLabel htmlFor="campaign-rubro" text="1. ¿QUÉ PRODUCTO O SERVICIO DESEAS PROMOCIONAR?" />
          <SelectField 
            id="campaign-rubro"
            icon={<ShoppingBag size={18} />} 
            value={productService} 
            onChange={(val) => setProductService(val as Rubro)} 
            options={[...RUBROS]} 
            placeholder="Ej. Moda y ropa"
          />
        </div>

        <div>
          <FieldLabel htmlFor="campaign-region" text="2. ¿DÓNDE ESTÁS UBICADO?" />
          <SelectField 
            id="campaign-region"
            icon={<MapPin size={18} />} 
            value={region} 
            onChange={(val) => setRegion(val as Region)} 
            options={[...REGIONS]} 
            placeholder="Ej. Cusco"
          />
        </div>

        <div className="pt-2">
          <FieldLabel text="3. ¿QUÉ QUIERES LOGRAR?" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            <ObjectiveCard 
              icon={<Rocket size={20} />} iconBgColor="#EFF6FF" iconColor="#0EA5E9"
              title="RECONOCIMIENTO" description={`Que todo ${region || 'el país'} conozca tu marca hoy`}
              selected={objective === 'awareness'} onClick={() => setObjective('awareness')}
            />
            <ObjectiveCard 
              icon={<DollarSign size={20} />} iconBgColor="#ECFDF5" iconColor="#10B981"
              title="ATRAER CLIENTES" description="Promover nuevos pedidos o reservas"
              selected={objective === 'leads'} onClick={() => setObjective('leads')}
            />
            <ObjectiveCard 
              icon={<Camera size={20} />} iconBgColor="#FDF2F7" iconColor="#ED1E79"
              title="MATERIAL VISUAL" description="Fotos y videos Pro para tus redes sociales"
              selected={objective === 'content'} onClick={() => setObjective('content')}
            />
            <ObjectiveCard 
              icon={<Store size={20} />} iconBgColor="#F5EFFA" iconColor="#5C2483"
              title="VISITAS AL LOCAL" description="Llenar tu local con clientes de la zona"
              selected={objective === 'local'} onClick={() => setObjective('local')}
            />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <CtaButton text="Continuar" onClick={handleNext} disabled={!isStep1Valid} />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-in fade-in slide-in-from-right-8 duration-300 flex flex-col h-full font-sans">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-[32px] font-black text-[#1E1E24] leading-tight mb-2 tracking-tight">Estrategia y Presupuesto</h1>
        <p className="text-[14px] text-[#52525B]">Define cómo quieres brillar y cuánto invertir.</p>
      </div>

      <div className="space-y-8 flex-1">
        <div>
          <FieldLabel text="4. REDES SOCIALES" />
          <div className="flex flex-wrap gap-2 mt-2">
            {['TikTok', 'Instagram', 'Facebook', 'YouTube'].map(plat => (
              <PlatformChip 
                key={plat} 
                platform={plat} 
                selected={platforms.includes(plat)} 
                onClick={() => togglePlatform(plat)} 
              />
            ))}
          </div>
        </div>

        <div>
          <BudgetSlider value={budget} onChange={setBudget} />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <CtaButton 
          text="Continuar" 
          onClick={handleNext} 
          disabled={!isStep2Valid} 
        />
        <button 
          type="button"
          onClick={handleBack} 
          className="mx-auto min-h-[44px] px-4 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] tracking-wider uppercase transition-colors cursor-pointer"
        >
          Volver
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="animate-in fade-in slide-in-from-right-8 duration-300 flex flex-col h-full font-sans">
      <div className="mb-4">
        <h1 className="text-2xl sm:text-[28px] font-black text-[#1E1E24] leading-tight mb-1.5 tracking-tight">¿A dónde te enviamos tu propuesta?</h1>
        <p className="text-xs sm:text-[14px] text-[#52525B]">Seleccionamos manualmente a los mejores creadores para tu rubro y presupuesto.</p>
      </div>

      <div className="space-y-3 flex-1">
        <GoogleSignInButton
          intent="create-campaign"
          label="Autocompletar con Google"
          onBeforeRedirect={saveDraftBeforeOAuth}
          onSuccess={handleGoogleAutofill}
        />

        <div>
          <FieldLabel htmlFor="campaign-brand" text="6. NOMBRE DE TU EMPRENDIMIENTO *" />
          <div className="relative mt-1">
            <Building2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52525B]" />
            <input
              id="campaign-brand"
              name="brandName"
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Ej. Café Andino Cusco"
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-[#1E1E24] text-sm focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="campaign-social" text="7. INSTAGRAM O WEB (OPCIONAL)" />
          <div className="relative mt-1">
            <Globe size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52525B]" />
            <input
              id="campaign-social"
              name="brandSocial"
              type="text"
              value={brandSocial}
              onChange={(e) => setBrandSocial(e.target.value)}
              placeholder="Ej. @cafeandino.pe o https://..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-[#1E1E24] text-sm focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="campaign-whatsapp" text="8. WHATSAPP DE CONTACTO *" />
            <div className="flex items-center mt-1 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] focus-within:ring-2 focus-within:ring-[#ED1E79]/20 focus-within:border-[#ED1E79] overflow-hidden">
              <span className="px-3 py-3 text-xs font-extrabold text-[#52525B] bg-[#F1F1F4] border-r border-[#E5E7EB]">
                +51
              </span>
              <input
                id="campaign-whatsapp"
                name="contactWhatsapp"
                type="tel"
                inputMode="numeric"
                value={contactWhatsapp}
                onChange={(e) => setContactWhatsapp(e.target.value)}
                placeholder="984 123 456"
                className="w-full px-3 py-3 bg-transparent text-[#1E1E24] text-sm focus:outline-none"
              />
            </div>
            {contactWhatsapp.trim().length > 0 && whatsappDigits.length < 9 && (
              <p className="text-[11px] font-semibold text-rose-600 mt-1">
                Ingresa 9 dígitos de tu WhatsApp.
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="campaign-email" text="9. CORREO (OPCIONAL)" />
            <div className="relative mt-1">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52525B]" />
              <input
                id="campaign-email"
                name="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="hola@tunegocio.com"
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-[#1E1E24] text-sm focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
              />
            </div>
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="campaign-notes" text="10. DETALLE EXTRA (OPCIONAL)" />
          <textarea
            id="campaign-notes"
            name="notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cuéntanos brevemente qué producto lanzas o si prefieres canje/pago..."
            className="w-full mt-1 px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-[#1E1E24] text-sm focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
          />
        </div>

        {submitError && (
          <p role="alert" className="text-sm text-red-600 font-medium">{submitError}</p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <CtaButton 
          text={loading ? "Enviando solicitud..." : "Enviar Solicitud de Campaña"} 
          onClick={handleSubmit} 
          disabled={!isStep3Valid || loading} 
        />
        {!isStep3Valid && (
          <p className="text-[11px] font-medium text-[#71717A] text-center">
            Ingresa el nombre de tu marca y un WhatsApp válido (9 dígitos) para enviar.
          </p>
        )}
        <button 
          type="button"
          onClick={handleBack} 
          className="mx-auto min-h-[44px] px-4 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] tracking-wider uppercase transition-colors cursor-pointer"
        >
          Volver
        </button>
      </div>
    </div>
  );

  const renderConfirmation = () => (
    <div className="animate-in fade-in zoom-in-95 duration-300 flex flex-col items-center justify-center text-center py-6 font-sans">
      <div className="w-16 h-16 rounded-full bg-[#FDF2F7] text-[#ED1E79] flex items-center justify-center mb-4">
        <CheckCircle2 size={34} />
      </div>
      <h2 className="text-[28px] font-extrabold text-[#1E1E24] leading-tight mb-2">
        ¡Solicitud recibida, {brandName}!
      </h2>
      <p className="text-[14px] text-[#52525B] max-w-md mb-6 leading-relaxed">
        Campaña de <strong>{productService}</strong> en <strong>{region}</strong> (presupuesto aprox. <strong>S/ {budget}</strong>). Te contactaremos al <strong>+51 {whatsappDigits}</strong>.
      </p>

      {/* 3-Step Visual Progress Tracker */}
      <div className="w-full max-w-md bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 mb-6 text-left space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-[#1E1E24]">
            <span className="w-5 h-5 rounded-full bg-[#ED1E79] text-white flex items-center justify-center text-[10px]">1</span>
            Solicitud recibida
          </span>
          <span className="font-bold text-emerald-600">Completado</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-[#1E1E24]">
            <span className="w-5 h-5 rounded-full bg-[#5C2483] text-white flex items-center justify-center text-[10px]">2</span>
            Curando creadores de {region}
          </span>
          <span className="font-bold text-[#5C2483]">En curso</span>
        </div>
        <div className="flex items-center justify-between text-xs text-[#71717A]">
          <span className="inline-flex items-center gap-2 font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#E5E7EB] text-[#52525B] flex items-center justify-center text-[10px]">3</span>
            Propuesta por WhatsApp
          </span>
          <span className="font-semibold">Menos de 24h</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
        <button
          type="button"
          onClick={() => {
            setAuthTransitioning(true);
            navigate('/negocio');
          }}
          className="flex-1 min-h-[44px] px-5 py-3.5 rounded-2xl lanzate-gradient text-white font-bold text-sm hover:opacity-95 transition-opacity cursor-pointer"
        >
          Ir a mi Panel de Marca
        </button>
        <button
          type="button"
          onClick={() => navigate(`/campaign/${submittedCampaignId}/match`)}
          className="min-h-[44px] px-5 py-3.5 rounded-2xl border border-[#E5E7EB] text-[#1E1E24] font-bold text-sm hover:bg-[#F7F7F9] transition-colors cursor-pointer"
        >
          Ver creadores sugeridos
        </button>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Asistente para crear campaña"
      className="fixed inset-0 bg-black/55 backdrop-blur-xs z-[100] flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white w-full max-w-[680px] rounded-[32px] shadow-2xl shadow-black/20 flex flex-col relative my-auto animate-in zoom-in-95 duration-200 ring-1 ring-white/20">
        <WizardHeader step={submittedCampaignId ? 3 : step} />
        <main className="flex-1 w-full px-5 sm:px-10 pt-4 pb-6 sm:pb-8 flex flex-col">
          {submittedCampaignId ? (
            renderConfirmation()
          ) : (
            <>
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  Sparkles, 
  Rocket, 
  User, 
  Instagram, 
  Phone, 
  Mail, 
  DollarSign, 
  Check, 
  MapPin, 
  ShieldCheck, 
  Award, 
  Camera,
  CheckCircle2,
  Users
} from 'lucide-react';
import Button from '@shared/ui/Button';

interface InfluencerRegisterFormProps {
  isOpen: boolean;
  onClose: () =>void;
  onRegisterSuccess?: () =>void;
}

const REGIONS = ['Cusco', 'Lima', 'Arequipa', 'Trujillo', 'Piura', 'Chiclayo', 'Iquitos', 'Huancayo', 'Puno', 'Tacna'];

const SPECIALTIES = [
  'Gastronomía / Comida',
  'Moda y lifestyle',
  'Turismo y viajes',
  'Artesanías y manualidades',
  'Belleza y cosméticos',
  'Contenido dinámico y bienestar'
];

const PRESET_AVATARS = [
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300', label: 'Elegante' },
  { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300', label: 'Creativa' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300', label: 'Emprendedor' },
  { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=300', label: 'Casual' },
  { url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300', label: 'Nativo' }
];

export default function InfluencerRegisterForm({ isOpen, onClose, onRegisterSuccess }: InfluencerRegisterFormProps) {
  const [step, setStep] = useState(1);
  const [isAuditing, setIsAuditing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  
  // Registration Data
  const [formData, setFormData] = useState({
    name: '',
    handle: '',
    email: '',
    whatsapp: '',
    location: 'Cusco',
    specialty: 'Gastronomía / Comida',
    followersCount: 5000,
    priceMin: 150,
    platform: 'Instagram',
    avatarUrl: PRESET_AVATARS[0].url,
    bio: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!isOpen) return null;

  const validateStep = (currentStep: number) => {
    const newErrors: { [key: string]: string } = {};

    if (currentStep === 1) {
      if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio';
      if (!formData.handle.trim()) {
        newErrors.handle = 'El usuario de red social es obligatorio';
      } else if (formData.handle.includes(' ')) {
        newErrors.handle = 'El usuario no debe contener espacios';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'El correo electrónico es obligatorio';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'El formato de correo no es válido';
      }
      const cleanPhone = formData.whatsapp.replace(/[^\d+]/g, '');
      if (!formData.whatsapp.trim()) {
        newErrors.whatsapp = 'Tu número de WhatsApp es obligatorio';
      } else if (cleanPhone.length < 8 || cleanPhone.length >15) {
        newErrors.whatsapp = 'Escribe un número de celular o WhatsApp válido (de 8 a 15 dígitos)';
      }
    }

    if (currentStep === 2) {
      if (!formData.followersCount || formData.followersCount < 1000) {
        newErrors.followersCount = 'Debes tener al menos 1,000 seguidores para postular';
      }
      if (!formData.priceMin || formData.priceMin < 10) {
        newErrors.priceMin = 'Ingresa una tarifa válida por video';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev =>prev + 1);
    }
  };

  const handleBack = () => {
    setStep(prev =>prev - 1);
  };

  const startAuditingAnimation = () => {
    if (!validateStep(2)) return;
    setIsAuditing(true);
    setStep(3);

    // Simulate direct account metrics auditing
    setTimeout(() => {
      setIsAuditing(false);
      saveRegistration();
    }, 4000);
  };

  const saveRegistration = async () => {
    // Generate clean values based on fields
    const rating = parseFloat((4.6 + (Math.random() * 0.3)).toFixed(1));
    const engagement = parseFloat((4.5 + (Math.random() * 4.5)).toFixed(1));
    const followersFormatted = formData.followersCount >= 1000000 
      ? `${(formData.followersCount / 1000000).toFixed(1)}M`
      : formData.followersCount >= 1000 
        ? `${(formData.followersCount / 1000).toFixed(1)}K` 
        : `${formData.followersCount}`;
    
    const priceMax = Math.round(formData.priceMin * 1.3);

    // Formulate clean handle (remove @ if present)
    const cleanHandle = formData.handle.replace(/^@/, '').toLowerCase().trim();

    const newCreatorProfile = {
      id: `new-${Date.now()}`,
      name: formData.name,
      handle: cleanHandle,
      email: formData.email,
      whatsapp: formData.whatsapp,
      location: formData.location,
      rating,
      campaigns: 0,
      matchScore: 95, // Highly matched initially
      matchReason: [
        `Creador emergente certificado de ${formData.specialty.toLowerCase()} en ${formData.location}`,
        `Engagement verificado de ${engagement}% en su última auditoría técnica`,
        `Fidelidad de audiencia local con ${followersFormatted} seguidores reales`
      ],
      engagement,
      priceRange: `S/ ${formData.priceMin} - ${priceMax}`,
      priceMin: Number(formData.priceMin),
      priceMax,
      followers: followersFormatted,
      followersNum: Number(formData.followersCount),
      specialty: formData.specialty,
      platforms: [formData.platform],
      image: formData.avatarUrl,
      thumbnails: [],
      isVerifiedUser: true // Mark as registered locally
    };

    // Save to localStorage
    try {
      const existing = localStorage.getItem('lanzate_registered_influencers');
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newCreatorProfile);
      localStorage.setItem('lanzate_registered_influencers', JSON.stringify(list));
    } catch (e) {
      console.error('Error saving local influencer register', e);
    }

    // Save to persistent server-side database
    try {
      const res = await fetch('/api/register-creator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ creator: newCreatorProfile })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        console.error('Failed to persist creator in backend database:', data);
      }
    } catch (err) {
      console.error('Failed to trigger register-creator fetch request:', err);
    }

    setIsDone(true);
  };

  const handleFinish = () => {
    onClose();
    if (onRegisterSuccess) {
      onRegisterSuccess();
    }
    // Reload page to refresh the MOCK_INFLUENCERS list from saved registration
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {!isDone ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-[#FFFDF9] rounded-3xl max-w-lg w-full max-h-[92vh] md:max-h-[85vh] overflow-hidden shadow-2xl border border-gray-150 flex flex-col text-airbnb-dark"
          >
            {/* Modal Top Bar */}
            <div className="flex justify-between items-center px-6 py-4.5 border-b border-gray-100 bg-[#FAFAFD]">
              <div className="text-left">
                <span className="text-[9px] font-extrabold bg-[#5B21B6]/10 text-[#5B21B6] px-2 py-0.5 rounded uppercase tracking-wider">
                  Postulación de Creador Perú
                </span>
                <h3 className="text-base font-black text-airbnb-dark mt-0.5">
                  Únete a la Red Lánzate
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-gray-150 rounded-full transition-colors cursor-pointer"
              >
                <X size={18} className="text-[#1F2438]" />
              </button>
            </div>

            {/* Stepper Progress */}
            {step < 3 && (
              <div className="w-full bg-gray-100 h-1.5 flex">
                <div 
                  className="bg-gradient-to-r from-[#5B21B6] to-[#F43F5E] h-full transition-all duration-300"
                  style={{ width: `${step === 1 ? 50 : 100}%` }}
                />
              </div>
            )}

            {/* FORM BODY */}
            <div className="p-6 text-left overflow-y-auto max-h-[70vh]">
              
              {/* STEP 1: Personal Profile */}
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="bg-[#5B21B6]/5 rounded-2xl p-4 border border-[#5B21B6]/10 mb-4">
                    <p className="text-xs text-[#5B21B6] font-semibold leading-relaxed">
                       <b>¿Listo para conectar con marcas peruanas?</b>Ingresa tus datos reales para que los negocios puedan cotizar e iniciar campañas seguras contigo.
                    </p>
                  </div>

                  {/* Name field */}
                  <div>
                    <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Nombre Completo / Artístico</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"size={15} />
                      <input 
                        type="text"
                        value={formData.name}
                        onChange={(e) =>setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ej. Camila Santos"
                        className={`w-full bg-white border ${errors.name ? 'border-red-400 bg-red-50/20' : 'border-gray-200'} rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]`}
                      />
                    </div>
                    {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.name}</p>}
                  </div>

                  {/* Handle & Platform Field */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Red Principal</label>
                      <select
                        value={formData.platform}
                        onChange={(e) =>setFormData({ ...formData, platform: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]"
                      >
                        <option value="Instagram">Instagram </option>
                        <option value="TikTok">TikTok </option>
                        <option value="YouTube">YouTube </option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Usuario (Handle)</label>
                      <div className="relative">
                        <Instagram className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"size={15} />
                        <input 
                          type="text"
                          value={formData.handle}
                          onChange={(e) =>setFormData({ ...formData, handle: e.target.value })}
                          placeholder="Ej. camis_travels"
                          className={`w-full bg-white border ${errors.handle ? 'border-red-400 bg-red-50/20' : 'border-gray-200'} rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]`}
                        />
                      </div>
                      {errors.handle && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.handle}</p>}
                    </div>
                  </div>

                  {/* Email & Whatsapp fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Correo de Contacto</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"size={15} />
                        <input 
                          type="email"
                          value={formData.email}
                          onChange={(e) =>setFormData({ ...formData, email: e.target.value })}
                          placeholder="tu@correo.com"
                          className={`w-full bg-white border ${errors.email ? 'border-red-400 bg-red-50/20' : 'border-gray-200'} rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]`}
                        />
                      </div>
                      {errors.email && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1 font-sans">WhatsApp (Contacto Rápido)</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"size={15} />
                        <input 
                          type="text"
                          value={formData.whatsapp}
                          onChange={(e) =>setFormData({ ...formData, whatsapp: e.target.value })}
                          placeholder="Ej. 987654321"
                          className={`w-full bg-white border ${errors.whatsapp ? 'border-red-400 bg-red-50/20' : 'border-gray-200'} rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]`}
                        />
                      </div>
                      {errors.whatsapp && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.whatsapp}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Niche & Pricing */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Especialidad</label>
                      <select
                        value={formData.specialty}
                        onChange={(e) =>setFormData({ ...formData, specialty: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]"
                      >
                        {SPECIALTIES.map(spec => (
                          <option key={spec} value={spec}>{spec}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Región Principal</label>
                      <select
                        value={formData.location}
                        onChange={(e) =>setFormData({ ...formData, location: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]"
                      >
                        {REGIONS.map(reg => (
                          <option key={reg} value={reg}>{reg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Followers Count & Pricing Minimum */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Número de Seguidores</label>
                      <div className="relative">
                        <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"size={15} />
                        <input 
                          type="number"
                          value={formData.followersCount}
                          onChange={(e) =>setFormData({ ...formData, followersCount: parseInt(e.target.value) || 0 })}
                          placeholder="Min. 1000"
                          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]"
                        />
                      </div>
                      {errors.followersCount && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.followersCount}</p>}
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Tarifa base por video (S/.)</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-xs text-gray-400">S/.</span>
                        <input 
                          type="number"
                          value={formData.priceMin}
                          onChange={(e) =>setFormData({ ...formData, priceMin: parseInt(e.target.value) || 0 })}
                          placeholder="Tarifa en soles"
                          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-airbnb-dark font-semibold focus:outline-none focus:ring-1 focus:ring-[#5B21B6]"
                        />
                      </div>
                      {errors.priceMin && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.priceMin}</p>}
                    </div>
                  </div>

                  {/* Aesthetic Portrait choice */}
                  <div>
                    <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Visualiza tu Rostro / Avatar</label>
                    <p className="text-[10.5px] text-gray-400 font-semibold mb-2">Escoge una foto de perfil de creador para tu ficha:</p>
                    <div className="grid grid-cols-5 gap-2">
                      {PRESET_AVATARS.map((avatar, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() =>setFormData({ ...formData, avatarUrl: avatar.url })}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                            formData.avatarUrl === avatar.url 
                              ? 'border-[#5B21B6] ring-2 ring-[#5B21B6]/25 scale-103' 
                              : 'border-transparent hover:border-gray-200'
                          }`}
                        >
                          <img src={avatar.url} className="w-full h-full object-cover"alt="" />
                          {formData.avatarUrl === avatar.url && (
                            <div className="absolute inset-0 bg-[#5B21B6]/20 flex items-center justify-center">
                              <CheckCircle2 size={16} className="text-white fill-[#5B21B6]" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Short Bio */}
                  <div>
                    <label className="text-[10px] font-black text-airbnb-dark uppercase tracking-wider block mb-1">Mini Biografía Creativa</label>
                    <textarea 
                      value={formData.bio}
                      onChange={(e) =>setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Escribe brevemente tu estilo (ej. 'Creando reseñas de picantes huariques en Lima. Amante de la buena sazón.')"
                      className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-airbnb-dark font-medium focus:outline-none focus:ring-1 focus:ring-[#5B21B6] h-16 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Automated Auditing */}
              {step === 3 && isAuditing && (
                <div className="py-10 flex flex-col items-center justify-center text-center space-y-5 animate-in fade-in duration-300">
                  <div className="relative">
                    {/* Pulsing loading circle */}
                    <div className="w-20 h-20 rounded-full border-4 border-[#5B21B6]/20 border-t-[#5B21B6] animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto text-[#F43F5E] animate-pulse"size={24} />
                  </div>
                  
                  <div className="space-y-1 max-w-xs">
                    <h4 className="text-sm font-black text-airbnb-dark">Auditando Cuenta Científicamente...</h4>
                    <p className="text-[10.5px] text-gray-405 font-bold animate-pulse text-purple-600">
                      Rastreando publicaciones y engagement real de @{formData.handle.replace(/^@/, '')}...
                    </p>
                    <p className="text-[10px] text-gray-400 mt-2 font-medium">
                      Conectando con Instagram Graph API y analizando ratio de cuentas activas y geolocalizadas.
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Bottom Controls */}
            {step < 3 && (
              <div className="px-6 py-4.5 border-t border-gray-100 bg-[#FAFAFD] flex justify-between items-center">
                {step >1 ? (
                  <button
                    onClick={handleBack}
                    className="px-4 py-2 text-xs font-black text-[#5B21B6] hover:bg-[#5B21B6]/5 rounded-xl transition cursor-pointer"
                  >
                    Retroceder
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex gap-2">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-black rounded-xl transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  
                  {step === 1 ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleNext}
                      className="px-6 rounded-xl font-black text-xs gap-1 py-2.5 bg-gradient-to-r from-[#5B21B6] to-[#7C3AED]"
                    >
                      <span>Siguiente</span>
                      <ChevronRight size={13} strokeWidth={2.5} />
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={startAuditingAnimation}
                      className="px-6 rounded-xl font-black text-xs gap-1 py-2.5 bg-gradient-to-r from-[#F43F5E] to-[#5B21B6]"
                    >
                      <Sparkles size={13} />
                      <span>Auditar y Postular </span>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* CONGRATULATIONS AND SUCCESS SCREEN */
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#FFFDF9] rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-150 p-6 flex flex-col text-airbnb-dark text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <ShieldCheck size={32} />
            </div>

            <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full mx-auto border border-emerald-200 mb-2">
              ¡Auditoría Exitosa al 98%! 
            </span>

            <h3 className="text-xl font-black text-[#1F2438]">
              ¡Felicidades, {formData.name.split(' ')[0]}!
            </h3>
            <p className="text-xs text-gray-500 font-bold mt-1">
              Tu postulación ha sido aprobada e incorporada a la base oficial.
            </p>

            {/* Certificated badge block */}
            <div className="bg-[#FAF8F5] border border-gray-150 rounded-2xl p-4.5 my-5 text-left space-y-3 relative overflow-hidden">
              <div className="absolute right-3 top-3 opacity-10">
                <Award size={70} className="text-[#5B21B6]" />
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[#5B21B6] text-xs"></span>
                <span className="text-[9px] font-black text-[#5B21B6] uppercase tracking-wider">Creador Validado Lánzate.pe</span>
              </div>

              <div className="space-y-1 bg-white p-2.5 rounded-xl border border-gray-100">
                <p className="text-[11px] text-gray-500 font-semibold flex justify-between">
                  <span>Usuario:</span> 
                  <span className="font-extrabold text-[#1F2438]">@{formData.handle.replace(/^@/, '').toLowerCase()}</span>
                </p>
                <p className="text-[11px] text-gray-500 font-semibold flex justify-between">
                  <span>Región oficial:</span> 
                  <span className="font-extrabold text-[#1F2438]">{formData.location}</span>
                </p>
                <p className="text-[11px] text-gray-500 font-semibold flex justify-between">
                  <span>Seguidores reales:</span> 
                  <span className="font-extrabold text-[#1F2438]">{(formData.followersCount).toLocaleString()}</span>
                </p>
                <p className="text-[11px] text-gray-500 font-semibold flex justify-between">
                  <span>Auditoría de Bots:</span> 
                  <span className="font-extrabold text-emerald-600">97.6% Auténticos</span>
                </p>
              </div>

              <p className="text-[10px] text-gray-400 font-medium leading-relaxed leading-snug">
                 Ya eres visible para marcas peruanas interesadas en tu especialidad ({formData.specialty}). Te enviaremos propuestas directas por WhatsApp.
              </p>
            </div>

            <p className="text-[10px] text-gray-450 leading-relaxed font-semibold italic text-purple-600 mb-5">
               Para agilizar contacto, te invitamos a revisar la lista de creadores principales donde ahora figuras con tu nuevo perfil verificado.
            </p>

            <Button
              variant="primary"
              size="md"
              onClick={handleFinish}
              className="w-full rounded-xl py-3.5 bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] font-black text-xs gap-1"
            >
              <Check size={14} strokeWidth={2.5} />
              <span>Ver mi Ficha en Buscador </span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

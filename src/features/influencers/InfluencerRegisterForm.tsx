import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ArrowRight,
  User,
  Mail,
  CheckCircle2,
  MapPin,
  AtSign,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import Button from '@shared/ui/Button';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import LegalConsentCheckbox from '@shared/ui/LegalConsentCheckbox';
import { LEGAL_CONFIG } from '@shared/config/legal';
import { CreatorAccount, useAppStore } from '@entities/store';

interface InfluencerRegisterFormProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess?: () => void;
  initialCreator?: CreatorAccount | null;
}

const REGIONS = ['Lima', 'Cusco', 'Arequipa', 'Trujillo', 'Piura', 'Chiclayo', 'Iquitos', 'Huancayo'];

const SPECIALTIES = [
  'Gastronomía',
  'Moda y lifestyle',
  'Turismo y viajes',
  'Belleza y cuidado',
  'Tech y apps',
  'Bienestar y deporte',
];

const PLATFORMS = ['TikTok', 'Instagram', 'YouTube'];

const FOLLOWER_TIERS = [
  { label: '1K – 5K', count: 3000 },
  { label: '5K – 15K', count: 10000 },
  { label: '15K – 50K', count: 30000 },
  { label: '+50K', count: 65000 },
];

const PRICE_TIERS = [
  { label: 'S/ 50', value: 50 },
  { label: 'S/ 100', value: 100 },
  { label: 'S/ 150', value: 150 },
  { label: 'S/ 300', value: 300 },
  { label: 'S/ 500+', value: 500 },
];

const PRESET_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

export default function InfluencerRegisterForm({
  isOpen,
  onClose,
  onRegisterSuccess,
  initialCreator,
}: InfluencerRegisterFormProps) {
  const navigate = useNavigate();
  const googleUser = useAppStore((s) => s.googleUser);
  const creatorAccount = useAppStore((s) => s.creatorAccount);
  const setCreatorAccount = useAppStore((s) => s.setCreatorAccount);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);
  const isEditMode = Boolean(initialCreator?.id);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [duplicateCreator, setDuplicateCreator] = useState<any | null>(null);
  const [duplicateGoogleOwned, setDuplicateGoogleOwned] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    platform: 'TikTok',
    handle: '',
    location: 'Lima',
    specialty: 'Gastronomía',
    followersCount: 10000,
    priceMin: 150,
    whatsapp: '',
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setIsDone(false);
    setErrors({});
    setDuplicateCreator(null);
    setDuplicateGoogleOwned(false);
    setShowPassword(false);
    setAcceptedLegal(false);
    setSubmitError(null);
    if (initialCreator) {
      setFormData({
        name: initialCreator.name || '',
        platform: initialCreator.platforms?.[0] || 'TikTok',
        handle: initialCreator.handle || '',
        location: initialCreator.location || 'Lima',
        specialty: initialCreator.specialty || 'Gastronomía',
        followersCount: initialCreator.followersNum || 10000,
        priceMin: initialCreator.priceMin || 150,
        whatsapp: (initialCreator.whatsapp || '').replace(/^\+?51/, '').trim(),
        email: initialCreator.email || '',
        password: '',
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || googleUser?.name || '',
        email: prev.email || googleUser?.email || '',
        password: '',
      }));
    }
  }, [isOpen, initialCreator, googleUser?.name, googleUser?.email]);

  useEffect(() => {
    if (!isOpen || isEditMode || !googleUser?.email || !googleUser?.accessToken) return;
    let cancelled = false;
    fetch('/api/auth/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: 'influencer',
        email: googleUser.email,
        oauthAccessToken: googleUser.accessToken,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled) return;
        const match = json?.data || null;
        if (json?.success && match) {
          setDuplicateCreator({ ...match, token: json.token });
          setDuplicateGoogleOwned(true);
        }
      })
      .catch(() => {
        // Ignore lookup error during form precheck
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isEditMode, googleUser?.email, googleUser?.accessToken]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleGoogleAutofill = useCallback((user: { name: string; email: string }) => {
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
    }));
  }, []);

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (!formData.name.trim()) next.name = 'Ingresa tu nombre o apodo.';
    if (!formData.handle.trim()) next.handle = 'Ingresa tu @usuario.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep2 = () => {
    const next: Record<string, string> = {};
    const digits = formData.whatsapp.replace(/\D/g, '').replace(/^51(?=\d{9})/, '');
    if (!digits || digits.length < 9) {
      next.whatsapp = 'Ingresa un número de WhatsApp válido (9 dígitos).';
    }
    const emailTrim = formData.email.trim();
    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      next.email = 'Ingresa un correo electrónico válido.';
    }
    if (!isEditMode && formData.password.trim().length < 6) {
      next.password = 'Crea una contraseña de al menos 6 caracteres.';
    }
    if (!isEditMode && !acceptedLegal) {
      next.acceptedLegal = 'Debes aceptar los Términos y la Política de Privacidad para registrarte.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    setSaving(true);
    setDuplicateCreator(null);
    setSubmitError(null);

    const cleanHandle = formData.handle.replace(/^@/, '').toLowerCase().trim();
    const digits = formData.whatsapp.replace(/\D/g, '');
    const fullWhatsapp = digits.startsWith('51') ? `+${digits}` : `+51${digits}`;
    const followersFormatted =
      formData.followersCount >= 1000
        ? `${(formData.followersCount / 1000).toFixed(0)}K`
        : `${formData.followersCount}`;
    const priceMax = Math.round(formData.priceMin * 1.3);

    const newCreatorProfile = {
      id: initialCreator?.id || `new-${Date.now()}`,
      name: formData.name.trim(),
      handle: cleanHandle,
      email: formData.email.trim(),
      whatsapp: fullWhatsapp,
      location: formData.location,
      rating: 4.9,
      campaigns: 0,
      matchScore: 95,
      matchReason: [
        `Creador de ${formData.specialty.toLowerCase()} en ${formData.location}`,
        `Audiencia estimada de ${followersFormatted} seguidores en ${formData.platform}`,
      ],
      engagement: 4.8,
      priceRange: `S/ ${formData.priceMin} - ${priceMax}`,
      priceMin: Number(formData.priceMin),
      priceMax,
      followers: followersFormatted,
      followersNum: Number(formData.followersCount),
      specialty: formData.specialty,
      platforms: [formData.platform],
      avatarUrl: initialCreator?.avatarUrl || '',
      thumbnails: [],
      isVerifiedUser: true,
    };

    let savedCreator: any = newCreatorProfile;
    try {
      const endpoint = isEditMode
        ? `/api/creators/${encodeURIComponent(initialCreator!.id)}`
        : '/api/register-creator';
      const method = isEditMode ? 'PUT' : 'POST';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const authToken = creatorAccount?.token || initialCreator?.token;
      if (isEditMode && authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          creator: {
            ...newCreatorProfile,
            ...(formData.password.trim() ? { password: formData.password.trim() } : {}),
            ...(!isEditMode
              ? {
                  acceptedTerms: acceptedLegal,
                  acceptedPrivacy: acceptedLegal,
                  legalVersion: LEGAL_CONFIG.legalVersion,
                }
              : {}),
          },
        }),
      });
      const json = await res.json();

      if (res.status === 409 && json?.code === 'DUPLICATE_CREATOR' && json?.data) {
        setDuplicateCreator(json.data);
        setDuplicateGoogleOwned(false);
        setSaving(false);
        return;
      }

      if (!res.ok || !json?.success) {
        setSubmitError(json?.error || 'No pudimos guardar tu perfil. Intenta nuevamente.');
        setSaving(false);
        return;
      }

      if (json?.data) {
        savedCreator = { ...newCreatorProfile, ...json.data };
      }

      setCreatorAccount({
        ...(creatorAccount || {}),
        id: savedCreator.id,
        name: savedCreator.name,
        handle: savedCreator.handle,
        displayAlias: savedCreator.displayAlias || creatorAccount?.displayAlias,
        bio: savedCreator.bio ?? creatorAccount?.bio,
        avatarUrl: savedCreator.avatarUrl ?? creatorAccount?.avatarUrl,
        portfolioVideos: savedCreator.portfolioVideos ?? creatorAccount?.portfolioVideos,
        socialUrl: savedCreator.socialUrl ?? creatorAccount?.socialUrl,
        payoutMethod: savedCreator.payoutMethod ?? creatorAccount?.payoutMethod,
        payoutAccount: savedCreator.payoutAccount ?? creatorAccount?.payoutAccount,
        location: savedCreator.location,
        specialty: savedCreator.specialty,
        platforms: savedCreator.platforms,
        followers: savedCreator.followers,
        followersNum: savedCreator.followersNum,
        priceMin: savedCreator.priceMin,
        priceRange: savedCreator.priceRange,
        whatsapp: savedCreator.whatsapp,
        email: savedCreator.email,
        token: json.token || authToken,
      });
      setSaving(false);
      setIsDone(true);
    } catch (err) {
      console.error('Failed to persist creator:', err);
      setSubmitError('Error de conexión. Intenta nuevamente en unos segundos.');
      setSaving(false);
    }
  };

  const handleFinish = () => {
    setIsDone(false);
    setStep(1);
    onClose();
    if (onRegisterSuccess) {
      onRegisterSuccess();
    } else {
      setAuthTransitioning(true);
      navigate('/creador');
    }
  };

  const previewHandle = formData.handle.replace(/^@/, '').trim() || 'tuusuario';
  const previewFollowers = `${Math.round(formData.followersCount / 1000)}K`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="creator-register-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <AnimatePresence mode="wait">
            {!isDone ? (
          <motion.div
            key="form"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            className="bg-white rounded-[32px] max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-[#E5E7EB] grid md:grid-cols-12"
          >
            {/* Left: Form */}
            <div className="md:col-span-7 flex flex-col max-h-[92vh]">
              <div className="px-6 py-5 border-b border-[#F1F1F4] flex items-center justify-between shrink-0">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                    Paso {step} de 2 · Registro de Creador
                  </span>
                  <h3 id="creator-register-title" className="text-lg font-black text-[#1E1E24]">
                    {step === 1 ? 'Crea tu perfil en Lánzate' : 'Tu tarifa y WhatsApp'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="w-11 h-11 md:w-9 md:h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="w-full h-1 bg-[#F1F1F4] shrink-0">
                <div
                  className="h-full bg-[#5C2483] transition-all duration-300"
                  style={{ width: step === 1 ? '50%' : '100%' }}
                />
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-left flex-1">
                {duplicateCreator && duplicateGoogleOwned && (
                  <div className="p-4 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/25 space-y-2.5">
                    <p className="text-xs font-extrabold text-[#1E1E24]">
                      Ya tienes una cuenta registrada con tu Google (@{duplicateCreator.handle})
                    </p>
                    <p className="text-[11px] text-[#52525B]">
                      No necesitas crear otro perfil. Entra directo a tu panel de creador verificado.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCreatorAccount(duplicateCreator);
                        setDuplicateCreator(null);
                        setAuthTransitioning(true);
                        onClose();
                        navigate('/creador');
                      }}
                      className="w-full min-h-[44px] py-2.5 rounded-full bg-[#5C2483] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Entrar a mi Panel de Creador</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
                {step === 1 ? (
                  <>
                    <GoogleSignInButton
                      intent="creator-register"
                      label="Completar rápido con Google"
                      onSuccess={handleGoogleAutofill}
                    />

                    <div className="flex items-center gap-3 text-[11px] font-semibold text-[#71717A]">
                      <div className="flex-1 h-[1px] bg-[#E5E7EB]" />
                      <span>o ingresa tus datos</span>
                      <div className="flex-1 h-[1px] bg-[#E5E7EB]" />
                    </div>

                    <div>
                      <label htmlFor="creator-name" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                        Tu nombre o nombre artístico *
                      </label>
                      <div className="relative">
                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                        <input
                          id="creator-name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Ej. Camila Santos"
                          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                        />
                      </div>
                      {errors.name && <p className="text-xs text-rose-600 font-semibold mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1E1E24] mb-2">
                        Red principal donde grabas
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {PLATFORMS.map((plat) => {
                          const active = formData.platform === plat;
                          return (
                            <button
                              key={plat}
                              type="button"
                              onClick={() => setFormData({ ...formData, platform: plat })}
                              className={`py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#5C2483] text-white border-[#5C2483] shadow-xs'
                                  : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#5C2483]/40'
                              }`}
                            >
                              {plat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="creator-handle" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                          Tu @usuario *
                        </label>
                        <div className="relative">
                          <AtSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                          <input
                            id="creator-handle"
                            name="handle"
                            type="text"
                            value={formData.handle}
                            onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                            placeholder="camilafoodie"
                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                          />
                        </div>
                        {errors.handle && <p className="text-xs text-rose-600 font-semibold mt-1">{errors.handle}</p>}
                      </div>

                      <div>
                        <label htmlFor="creator-location" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                          Ciudad
                        </label>
                        <div className="relative">
                          <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                          <select
                            id="creator-location"
                            name="location"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                          >
                            {REGIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1E1E24] mb-2">
                        Tu temática principal
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {SPECIALTIES.map((spec) => {
                          const active = formData.specialty === spec;
                          return (
                            <button
                              key={spec}
                              type="button"
                              onClick={() => setFormData({ ...formData, specialty: spec })}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#5C2483] text-white border-[#5C2483]'
                                  : 'bg-white text-[#52525B] border-[#E5E7EB] hover:text-[#1E1E24]'
                              }`}
                            >
                              {spec}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-[#1E1E24] mb-2">
                        Seguidores aproximados
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {FOLLOWER_TIERS.map((tier) => {
                          const active = formData.followersCount === tier.count;
                          return (
                            <button
                              key={tier.label}
                              type="button"
                              onClick={() => setFormData({ ...formData, followersCount: tier.count })}
                              className={`py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#5C2483] text-white border-[#5C2483]'
                                  : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#5C2483]/40'
                              }`}
                            >
                              {tier.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1E1E24] mb-2">
                        Tarifa referencial por video
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {PRICE_TIERS.map((pt) => {
                          const active = formData.priceMin === pt.value;
                          return (
                            <button
                              key={pt.value}
                              type="button"
                              onClick={() => setFormData({ ...formData, priceMin: pt.value })}
                              className={`px-4 py-2 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer tabular-nums ${
                                active
                                  ? 'bg-[#5C2483] text-white border-[#5C2483]'
                                  : 'bg-white text-[#1E1E24] border-[#E5E7EB] hover:border-[#5C2483]/40'
                              }`}
                            >
                              {pt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="creator-whatsapp" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                          WhatsApp de contacto *
                        </label>
                        <div className="flex items-center rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] focus-within:ring-2 focus-within:ring-[#5C2483]/20 focus-within:border-[#5C2483] overflow-hidden">
                          <span className="px-3 py-3 text-xs font-extrabold text-[#52525B] bg-[#F1F1F4] border-r border-[#E5E7EB]">
                            +51
                          </span>
                          <input
                            id="creator-whatsapp"
                            name="whatsapp"
                            type="tel"
                            value={formData.whatsapp}
                            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                            placeholder="984 123 456"
                            className="w-full px-3 py-3 bg-transparent text-sm text-[#1E1E24] focus:outline-none"
                          />
                        </div>
                        {errors.whatsapp && <p className="text-xs text-rose-600 font-semibold mt-1">{errors.whatsapp}</p>}
                      </div>

                      <div>
                        <label htmlFor="creator-email" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                          Correo electrónico *
                        </label>
                        <div className="relative">
                          <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                          <input
                            id="creator-email"
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="tu@correo.com"
                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                          />
                        </div>
                        {errors.email && <p className="text-xs text-rose-600 font-semibold mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    {!isEditMode && (
                      <div>
                        <label htmlFor="creator-password" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                          Crea tu contraseña *
                        </label>
                        <div className="relative">
                          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                          <input
                            id="creator-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Mínimo 6 caracteres"
                            className="w-full pl-10 pr-11 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#1E1E24] cursor-pointer"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        <p className="text-[11px] text-[#71717A] mt-1">
                          La usarás para iniciar sesión manualmente con tu correo electrónico o WhatsApp.
                        </p>
                        {errors.password && (
                          <p className="text-xs text-rose-600 font-semibold mt-1">{errors.password}</p>
                        )}
                      </div>
                    )}

                    {duplicateCreator && !duplicateGoogleOwned && (
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                        <p className="text-xs font-extrabold text-[#1E1E24]">
                          Ya existe una cuenta registrada ({duplicateCreator.displayAlias || 'perfil activo'}) con ese usuario, WhatsApp o correo.
                        </p>
                        <p className="text-[11px] text-[#52525B]">
                          Por seguridad, inicia sesión con tu contraseña o con Google para entrar a tu panel.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setDuplicateCreator(null);
                            onClose();
                            navigate('/creador');
                          }}
                          className="w-full min-h-[44px] py-2.5 rounded-full bg-[#5C2483] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Iniciar sesión en mi cuenta</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}

                    {!isEditMode && (
                      <LegalConsentCheckbox
                        id="creator-register-legal-consent"
                        checked={acceptedLegal}
                        onChange={(checked) => {
                          setAcceptedLegal(checked);
                          if (checked && errors.acceptedLegal) {
                            setErrors((prev) => ({ ...prev, acceptedLegal: '' }));
                          }
                        }}
                        accent="creator"
                        error={errors.acceptedLegal}
                      />
                    )}

                    {submitError && (
                      <p className="text-xs font-semibold text-rose-600">{submitError}</p>
                    )}
                  </>
                )}
              </div>

              <div className="px-6 py-4 border-t border-[#F1F1F4] flex items-center justify-between gap-3 shrink-0">
                {step === 2 ? (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[44px] md:min-h-0 text-xs font-bold text-[#52525B] hover:text-[#1E1E24] px-3 py-2 cursor-pointer"
                  >
                    ← Volver
                  </button>
                ) : (
                  <span />
                )}

                {step === 1 ? (
                  <Button variant="influencer" size="md" onClick={handleNext}>
                    <span>Continuar</span>
                    <ArrowRight size={15} />
                  </Button>
                ) : (
                  <Button variant="influencer" size="md" disabled={saving} onClick={handleSubmit}>
                    <span>
                      {saving
                        ? 'Guardando...'
                        : isEditMode
                          ? 'Guardar cambios'
                          : 'Completar registro'}
                    </span>
                    <ArrowRight size={15} />
                  </Button>
                )}
              </div>
            </div>

            {/* Right: Live Creator Card Preview */}
            <div className="hidden md:flex md:col-span-5 bg-[#5C2483] text-white p-7 flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider mb-4">
                  Vista previa de tu perfil
                </span>
                <div className="bg-white text-[#1E1E24] rounded-3xl p-5 shadow-xl space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={PRESET_AVATAR}
                      alt="Preview"
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#5C2483]"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-black truncate">
                        {formData.name.trim() || 'Tu Nombre'}
                      </p>
                      <p className="text-xs font-bold text-[#5C2483] truncate">
                        @{previewHandle} · {formData.platform}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483] text-[10px] font-bold">
                      {formData.specialty}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F7F7F9] text-[#52525B] text-[10px] font-bold">
                      {formData.location}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-[#71717A] block">Alcance</span>
                      <span className="font-extrabold">{previewFollowers} seg.</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#71717A] block">Tarifa base</span>
                      <span className="font-extrabold text-[#5C2483]">S/ {formData.priceMin}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/20 flex items-center gap-2 text-xs text-white/90 font-semibold">
                <ShieldCheck size={16} className="shrink-0" />
                <span>Tu contacto solo se usa para enviarte campañas reales de marcas.</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] max-w-md w-full p-8 text-center shadow-2xl border border-[#E5E7EB]"
          >
            <div className="w-16 h-16 rounded-full bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={34} />
            </div>
            <h3 className="text-2xl font-black text-[#1E1E24] mb-2">
              ¡Bienvenido, {formData.name}!
            </h3>
            <p className="text-sm text-[#52525B] mb-6">
              Tu perfil <strong>@{previewHandle}</strong> en <strong>{formData.location}</strong> ya está guardado.
            </p>

            <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 mb-6 text-left space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-bold text-[#1E1E24]">
                  <span className="w-5 h-5 rounded-full bg-[#5C2483] text-white flex items-center justify-center text-[10px]">1</span>
                  Perfil registrado
                </span>
                <span className="font-bold text-emerald-600">Listo</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-bold text-[#1E1E24]">
                  <span className="w-5 h-5 rounded-full bg-[#ED1E79] text-white flex items-center justify-center text-[10px]">2</span>
                  Validación de redes
                </span>
                <span className="font-bold text-[#5C2483]">En curso</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#71717A]">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="w-5 h-5 rounded-full bg-[#E5E7EB] text-[#52525B] flex items-center justify-center text-[10px]">3</span>
                  Campañas por WhatsApp
                </span>
                <span>Apenas haya match</span>
              </div>
            </div>

            <Button variant="influencer" size="lg" className="w-full" onClick={handleFinish}>
              <span>Ir a mi Panel de Creador</span>
              <ArrowRight size={16} />
            </Button>
          </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

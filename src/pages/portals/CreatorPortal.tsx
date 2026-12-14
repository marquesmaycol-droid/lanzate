import { useState, useEffect, useMemo, useCallback, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Briefcase,
  User,
  MapPin,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  Mail,
  Video,
  Lock,
  ExternalLink,
  ShieldCheck,
  Send,
  Eye,
  EyeOff,
  Camera,
  Upload,
  Trash2,
  Wallet,
  Link2,
} from 'lucide-react';
import { useAppStore } from '@entities/store';
import PortalHeader, { PortalTabItem } from '@widgets/navigation/PortalHeader';
import DynamicDock from '@widgets/navigation/DynamicDock';
import GoogleSignInButton from '@shared/ui/GoogleSignInButton';
import InfluencerRegisterForm from '@features/influencers/InfluencerRegisterForm';
import ForgotPasswordBox from '@features/auth/ForgotPasswordBox';
import BrandLogo from '@shared/ui/BrandLogo';
import PortfolioVideoPlayer from '@shared/ui/PortfolioVideoPlayer';
import AccountPrivacyCard from '@shared/ui/AccountPrivacyCard';
import { fetchWithTimeout } from '@shared/lib/fetchWithTimeout';
import {
  MAX_AVATAR_BYTES,
  MAX_AVATAR_MB,
  MAX_PORTFOLIO_VIDEOS,
  MAX_VIDEO_BYTES,
  MAX_VIDEO_MB,
  MAX_VIDEO_SECONDS,
  MAX_VIDEO_SECONDS_GRACE,
  appendPosterToVideoUrl,
  compressAvatarImage,
  extractVideoMetadataAndPoster,
} from '@shared/lib/media';
import { buildDisplayAlias, validateAntiContactText } from '@shared/lib/privacy';

type CreatorTab = 'oportunidades' | 'trabajos' | 'perfil';

interface CollaborationItem {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandName: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  agreedPrice: number;
  status: 'applied' | 'selected' | 'submitted' | 'changes_requested' | 'approved';
  escrowStatus: 'pending' | 'pending_payment' | 'reserved' | 'verified' | 'released';
  videoUrl?: string;
  feedbackNote?: string;
  applicationMessage?: string;
  paymentReference?: string;
}

const OBJECTIVE_LABELS: Record<string, string> = {
  awareness: 'Alcance y reconocimiento',
  leads: 'Atraer clientes y ventas',
  content: 'Contenido UGC / material visual',
  local: 'Visitas al local físico',
};

function normalizePhone(val?: string): string {
  return (val || '').replace(/\D/g, '').slice(-9);
}

const CREATOR_TABS: PortalTabItem<CreatorTab>[] = [
  { id: 'oportunidades', label: 'Ofertas', icon: Compass },
  { id: 'trabajos', label: 'Trabajos y Cobros', icon: Briefcase },
  { id: 'perfil', label: 'Perfil', icon: User },
];

export default function CreatorPortal() {
  const navigate = useNavigate();
  const {
    creatorAccount,
    setCreatorAccount,
    businessAccount,
    signOutSession,
    setAuthTransitioning,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<CreatorTab>('oportunidades');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [collaborations, setCollaborations] = useState<CollaborationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [filterMode, setFilterMode] = useState<'recommended' | 'all'>('all');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [videoInputs, setVideoInputs] = useState<Record<string, string>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [applyingCampId, setApplyingCampId] = useState<string | null>(null);
  const [pitchInputs, setPitchInputs] = useState<Record<string, string>>({});
  const [applyError, setApplyError] = useState<string | null>(null);

  // Extended private + portfolio profile draft
  const [bioDraft, setBioDraft] = useState(creatorAccount?.bio || '');
  const [avatarDraft, setAvatarDraft] = useState(creatorAccount?.avatarUrl || '');
  const [videosDraft, setVideosDraft] = useState<string[]>(creatorAccount?.portfolioVideos || []);
  const [socialUrlDraft, setSocialUrlDraft] = useState(creatorAccount?.socialUrl || '');
  const [payoutMethodDraft, setPayoutMethodDraft] = useState(creatorAccount?.payoutMethod || 'Yape');
  const [payoutAccountDraft, setPayoutAccountDraft] = useState(creatorAccount?.payoutAccount || '');
  const [uploadingKind, setUploadingKind] = useState<'avatar' | 'video' | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const sessionUploadedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!creatorAccount) return;
    setBioDraft(creatorAccount.bio || '');
    setAvatarDraft(creatorAccount.avatarUrl || '');
    setVideosDraft(Array.isArray(creatorAccount.portfolioVideos) ? creatorAccount.portfolioVideos : []);
    setSocialUrlDraft(creatorAccount.socialUrl || '');
    setPayoutMethodDraft(creatorAccount.payoutMethod || 'Yape');
    setPayoutAccountDraft(creatorAccount.payoutAccount || '');
  }, [
    creatorAccount?.id,
    creatorAccount?.bio,
    creatorAccount?.avatarUrl,
    creatorAccount?.socialUrl,
    creatorAccount?.payoutMethod,
    creatorAccount?.payoutAccount,
    creatorAccount?.portfolioVideos,
  ]);

  const profileChecklist = useMemo(() => {
    const items = [
      { key: 'avatar', label: 'Foto real', done: Boolean(avatarDraft.trim()) },
      { key: 'bio', label: 'Bio corta', done: bioDraft.trim().length >= 10 },
      { key: 'social', label: 'Red privada', done: /^https:\/\/.+/i.test(socialUrlDraft.trim()) },
      { key: 'video', label: 'Video MP4', done: videosDraft.length >= 1 },
      {
        key: 'payout',
        label: 'Método cobro',
        done: Boolean(payoutMethodDraft.trim() && payoutAccountDraft.trim()),
      },
    ];
    const doneCount = items.filter((i) => i.done).length;
    return {
      items,
      percent: Math.round((doneCount / items.length) * 100),
    };
  }, [avatarDraft, bioDraft, socialUrlDraft, videosDraft, payoutMethodDraft, payoutAccountDraft]);

  const liveBioCheck = useMemo(() => validateAntiContactText(bioDraft), [bioDraft]);

  // Inline login state when entering /creador directly
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [checkingLogin, setCheckingLogin] = useState(false);
  const [googleWelcome, setGoogleWelcome] = useState<{ name: string; email: string } | null>(null);
  const lastGoogleLookupRef = useRef<string | null>(null);

  const handleGoogleLookup = useCallback(
    async (user: { name: string; email: string; accessToken?: string }) => {
      const emailKey = (user.email || '').trim().toLowerCase();
      if (!emailKey || lastGoogleLookupRef.current === emailKey) return;
      lastGoogleLookupRef.current = emailKey;

      setCheckingLogin(true);
      setLoginError(null);
      setAuthTransitioning(true);
      let foundAccount = false;

      try {
        const res = await fetchWithTimeout('/api/auth/lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'influencer',
            email: emailKey,
            oauthAccessToken: user.accessToken,
          }),
        });
        const json = await res.json();
        const match = json?.data || null;
        if (match) {
          foundAccount = true;
          setCreatorAccount({ ...match, email: user.email, token: json.token });
        } else {
          setGoogleWelcome({ name: user.name, email: user.email });
        }
      } catch (err: any) {
        setLoginError(
          err?.name === 'AbortError'
            ? 'La conexión tardó demasiado. Intenta nuevamente.'
            : 'No pudimos consultar tu perfil. Intenta con tu correo electrónico o WhatsApp.'
        );
      } finally {
        setCheckingLogin(false);
        if (!foundAccount) {
          setAuthTransitioning(false);
        }
      }
    },
    [setAuthTransitioning, setCreatorAccount]
  );

  useEffect(() => {
    if (!creatorAccount) {
      setHydrated(false);
      return;
    }
    let active = true;
    setLoading(true);
    setAuthTransitioning(true);
    Promise.all([
      fetchWithTimeout('/api/campaigns').then((r) => r.json()).catch(() => ({ data: [] })),
      creatorAccount.token
        ? fetchWithTimeout(`/api/collaborations?creatorId=${encodeURIComponent(creatorAccount.id)}`, {
            headers: { Authorization: `Bearer ${creatorAccount.token}` },
          })
            .then((r) => r.json())
            .catch(() => ({ data: [] }))
        : Promise.resolve({ data: [] }),
    ])
      .then(([campJson, colJson]) => {
        if (!active) return;
        setCampaigns(Array.isArray(campJson?.data) ? campJson.data : []);
        setCollaborations(Array.isArray(colJson?.data) ? colJson.data : []);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setHydrated(true);
          setAuthTransitioning(false);
        }
      });

    return () => {
      active = false;
    };
  }, [creatorAccount, setAuthTransitioning]);

  const rankedCampaigns = useMemo(() => {
    if (!creatorAccount) return [];
    const city = (creatorAccount.location || '').toLowerCase();
    const spec = (creatorAccount.specialty || '').toLowerCase();

    return campaigns
      .map((camp) => {
        const campCity = String(camp.region || '').toLowerCase();
        const campCat = String(camp.category || camp.product_service || '').toLowerCase();
        const cityMatch = city && (campCity.includes(city) || campCity.includes('todo'));
        const catMatch =
          spec &&
          (campCat.includes(spec.split(' ')[0]) || spec.includes(campCat.split(' ')[0]));
        const isRecommended = Boolean(cityMatch || catMatch);
        return { ...camp, isRecommended };
      })
      .sort((a, b) => Number(b.isRecommended) - Number(a.isRecommended));
  }, [campaigns, creatorAccount]);

  const visibleCampaigns = useMemo(
    () =>
      filterMode === 'recommended'
        ? rankedCampaigns.filter((c) => c.isRecommended)
        : rankedCampaigns,
    [rankedCampaigns, filterMode]
  );

  const reservedSum = useMemo(
    () =>
      collaborations
        .filter((c) => c.escrowStatus === 'verified' || c.escrowStatus === 'reserved')
        .reduce((sum, c) => sum + Number(c.agreedPrice || 0), 0),
    [collaborations]
  );

  const releasedSum = useMemo(
    () =>
      collaborations
        .filter((c) => c.escrowStatus === 'released')
        .reduce((sum, c) => sum + Number(c.agreedPrice || 0), 0),
    [collaborations]
  );

  const handleApply = async (camp: any) => {
    if (!creatorAccount || busyId === camp.id) return;
    if (collaborations.some((c) => c.campaignId === camp.id)) return;

    const rawPitch = (pitchInputs[camp.id] || '').trim();
    const pitchCheck = validateAntiContactText(rawPitch);
    if (!pitchCheck.ok) {
      setApplyError(pitchCheck.error || 'No incluyas contactos externos en tu mensaje.');
      return;
    }

    setBusyId(camp.id);
    setActionNotice(null);
    setApplyError(null);
    try {
      const res = await fetch('/api/collaborations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(creatorAccount.token ? { Authorization: `Bearer ${creatorAccount.token}` } : {}),
        },
        body: JSON.stringify({
          campaignId: camp.id,
          creatorId: creatorAccount.id,
          applicationMessage: pitchCheck.clean || undefined,
          initiatedBy: 'creator',
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        setCollaborations((prev) => [json.data, ...prev]);
        setApplyingCampId(null);
        setActionNotice(`¡Listo! Postulaste a ${camp.brand_name || camp.title}.`);
      } else {
        setApplyError(json?.error || 'No se pudo enviar tu postulación.');
      }
    } catch {
      setApplyError('Error de conexión al enviar tu postulación.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitVideo = async (collabId: string) => {
    const url = (videoInputs[collabId] || '').trim();
    if (!url) {
      setActionNotice('Pega el enlace de tu video borrador (TikTok, Drive o Instagram).');
      return;
    }
    if (busyId === collabId) return;
    setBusyId(collabId);
    setActionNotice(null);
    try {
      const res = await fetch(`/api/collaborations/${encodeURIComponent(collabId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(creatorAccount?.token ? { Authorization: `Bearer ${creatorAccount.token}` } : {}),
        },
        body: JSON.stringify({ action: 'submit_video', videoUrl: url }),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        setCollaborations((prev) =>
          prev.map((c) => (c.id === collabId ? json.data : c))
        );
        setActionNotice('Video enviado a revisión de la marca.');
      } else {
        setActionNotice(json?.error || 'No pudimos guardar el enlace.');
      }
    } catch {
      setActionNotice('Error de red al enviar tu video.');
    } finally {
      setBusyId(null);
    }
  };

  const cleanupUnsavedMedia = async (urls: string[]) => {
    if (!creatorAccount?.token) return;
    const unsaved = urls.filter((u) => sessionUploadedUrlsRef.current.has(u));
    if (unsaved.length === 0) return;

    unsaved.forEach((u) => sessionUploadedUrlsRef.current.delete(u));
    try {
      await fetch(`/api/creators/${encodeURIComponent(creatorAccount.id)}/media`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorAccount.token}`,
        },
        body: JSON.stringify({ urls: unsaved }),
      });
    } catch {
      // Non-blocking cleanup for unsaved session uploads
    }
  };

  const uploadSingleMediaFile = async (
    kind: 'avatar' | 'video' | 'poster',
    file: File
  ): Promise<{ ok: true; publicUrl: string } | { ok: false; error: string }> => {
    if (!creatorAccount?.token) {
      return { ok: false, error: 'Vuelve a iniciar sesión para autorizar la subida segura de archivos.' };
    }

    const signRes = await fetch(
      `/api/creators/${encodeURIComponent(creatorAccount.id)}/upload-url`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorAccount.token}`,
        },
        body: JSON.stringify({
          kind,
          fileName: file.name,
          contentType: file.type,
          sizeBytes: file.size,
        }),
      }
    );
    const signJson = await signRes.json();
    if (!signRes.ok || !signJson?.success || !signJson.data) {
      return { ok: false, error: signJson?.error || 'No se pudo autorizar la subida.' };
    }

    const { mode, signedUrl, publicUrl } = signJson.data;
    const uploadHeaders: Record<string, string> = {
      'Content-Type': file.type,
    };
    if (mode === 'local') {
      uploadHeaders['Authorization'] = `Bearer ${creatorAccount.token}`;
    } else {
      uploadHeaders['x-upsert'] = 'true';
    }

    const putRes = await fetch(signedUrl, {
      method: 'PUT',
      headers: uploadHeaders,
      body: file,
    });

    if (!putRes.ok) {
      return { ok: false, error: 'Falló la subida del archivo. Intenta nuevamente.' };
    }

    return { ok: true, publicUrl };
  };

  const handleUploadMedia = async (kind: 'avatar' | 'video', file?: File | null) => {
    if (!file || !creatorAccount) return;
    setProfileError(null);
    setProfileNotice(null);

    if (!creatorAccount.token) {
      setProfileError('Vuelve a iniciar sesión para autorizar la subida segura de archivos.');
      return;
    }

    let fileToUpload = file;
    let posterFile: File | null = null;

    if (kind === 'avatar') {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setProfileError('Sube una foto JPG, PNG o WebP.');
        return;
      }
      fileToUpload = await compressAvatarImage(file);
      if (fileToUpload.size > MAX_AVATAR_BYTES) {
        setProfileError(`La foto debe pesar máximo ${MAX_AVATAR_MB} MB.`);
        return;
      }
    } else {
      if (videosDraft.length >= MAX_PORTFOLIO_VIDEOS) {
        setProfileError(
          `Ya tienes el máximo de ${MAX_PORTFOLIO_VIDEOS} videos en tu portafolio. Quita uno si deseas reemplazarlo.`
        );
        return;
      }
      if (!['video/mp4', 'video/webm'].includes(file.type)) {
        setProfileError('El video debe estar en formato MP4 o WebM sin marca de agua.');
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setProfileError(`El video no puede superar los ${MAX_VIDEO_MB} MB.`);
        return;
      }
      const metadata = await extractVideoMetadataAndPoster(file);
      if (metadata.duration > MAX_VIDEO_SECONDS_GRACE) {
        setProfileError(
          `Sube clips cortos de máximo ${MAX_VIDEO_SECONDS} segundos para mostrar tu estilo sin consumir espacio extra.`
        );
        return;
      }
      posterFile = metadata.posterFile;
    }

    setUploadingKind(kind);
    try {
      const mainUpload = await uploadSingleMediaFile(kind, fileToUpload);
      if ('error' in mainUpload) {
        setProfileError(mainUpload.error);
        return;
      }

      if (kind === 'avatar') {
        if (avatarDraft && sessionUploadedUrlsRef.current.has(avatarDraft)) {
          void cleanupUnsavedMedia([avatarDraft]);
        }
        sessionUploadedUrlsRef.current.add(mainUpload.publicUrl);
        setAvatarDraft(mainUpload.publicUrl);
        setProfileNotice('Foto optimizada y cargada. Presiona "Guardar perfil y portafolio" para publicar.');
      } else {
        let finalVideoUrl = mainUpload.publicUrl;
        if (posterFile) {
          const posterUpload = await uploadSingleMediaFile('poster', posterFile);
          if (posterUpload.ok) {
            finalVideoUrl = appendPosterToVideoUrl(mainUpload.publicUrl, posterUpload.publicUrl);
          }
        }
        sessionUploadedUrlsRef.current.add(finalVideoUrl);
        setVideosDraft((prev) => [...prev, finalVideoUrl]);
        setProfileNotice('Video subido al portafolio. Recuerda guardar tus cambios.');
      }
    } catch {
      setProfileError('Error de conexión al subir archivo.');
    } finally {
      setUploadingKind(null);
    }
  };

  const handleSaveExtendedProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!creatorAccount) return;
    setProfileError(null);
    setProfileNotice(null);

    if (!creatorAccount.token) {
      setProfileError('Tu sesión expiró. Vuelve a iniciar sesión para guardar tu perfil.');
      return;
    }

    if (!liveBioCheck.ok) {
      setProfileError(liveBioCheck.error || 'Revisa tu bio: no incluyas contactos externos.');
      return;
    }

    const socialTrim = socialUrlDraft.trim();
    if (socialTrim && !/^https:\/\/.+/i.test(socialTrim)) {
      setProfileError('Tu enlace privado de TikTok o Instagram debe empezar con https://');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`/api/creators/${encodeURIComponent(creatorAccount.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorAccount.token}`,
        },
        body: JSON.stringify({
          creator: {
            bio: liveBioCheck.clean,
            avatarUrl: avatarDraft.trim(),
            portfolioVideos: videosDraft,
            socialUrl: socialTrim,
            payoutMethod: payoutMethodDraft,
            payoutAccount: payoutAccountDraft.trim(),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success || !json.data) {
        setProfileError(json?.error || 'No se pudo guardar tu perfil.');
        return;
      }

      sessionUploadedUrlsRef.current.clear();
      setCreatorAccount({
        ...creatorAccount,
        ...json.data,
        token: creatorAccount.token,
      });
      setProfileNotice('¡Perfil y portafolio guardados correctamente!');
    } catch {
      setProfileError('Error de conexión al guardar tu perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleQuickLogin = async (e: FormEvent) => {
    e.preventDefault();
    const rawId = loginIdentifier.trim();
    const isEmail = rawId.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawId);
    const phoneKey = !rawId.startsWith('@') ? normalizePhone(rawId) : '';

    if (!isEmail && phoneKey.length < 6) {
      setLoginError('Ingresa un correo electrónico válido o número de WhatsApp.');
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError('Ingresa tu contraseña para entrar a tu panel.');
      return;
    }

    setCheckingLogin(true);
    setLoginError(null);
    setAuthTransitioning(true);
    let foundAccount = false;

    try {
      const res = await fetchWithTimeout('/api/auth/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'influencer',
          identifier: rawId,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setLoginError(json?.error || 'Credenciales incorrectas.');
        return;
      }
      const match = json?.data || null;

      if (!match) {
        setLoginError('No encontramos un perfil con ese correo o WhatsApp todavía.');
      } else {
        foundAccount = true;
        setCreatorAccount({
          ...match,
          token: json.token,
          ...(isEmail ? { email: rawId.toLowerCase() } : { whatsapp: rawId }),
        });
      }
    } catch (err: any) {
      setLoginError(
        err?.name === 'AbortError'
          ? 'La conexión tardó demasiado. Intenta nuevamente.'
          : 'No pudimos conectar con el servidor. Intenta nuevamente.'
      );
    } finally {
      setCheckingLogin(false);
      if (!foundAccount) {
        setAuthTransitioning(false);
      }
    }
  };

  // Portal Gate if no Creator Session
  if (!creatorAccount) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex flex-col items-center justify-center p-4 sm:p-5 font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <BrandLogo size="sm" />
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483]">
              Portal Creadores
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight mb-1">
            Ingresa a tu Panel de Creador
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] mb-4">
            Postula a marcas de tu ciudad y revisa tus cobros protegidos.
          </p>

          {/* Visible register CTA above the fold */}
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/25 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1E1E24]">
              ¿Aún no tienes cuenta?
            </span>
            <button
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#5C2483] text-white text-xs font-bold shrink-0 cursor-pointer hover:bg-[#4A1C6B]"
            >
              <span>Registrarme gratis</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {businessAccount && (
            <div className="mb-4 p-3 rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/20 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#ED1E79]">Sesión activa como Marca</p>
                <p className="text-[11px] text-[#52525B] truncate">{businessAccount.brandName}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/negocio')}
                className="px-3 py-1.5 rounded-full bg-[#ED1E79] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Ir a mi Panel de Marca
              </button>
            </div>
          )}

          <div className="space-y-3">
            <GoogleSignInButton
              intent="creator-portal"
              label="Entrar con Google"
              onSuccess={handleGoogleLookup}
            />

            {googleWelcome && (
              <div className="p-3.5 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/25 space-y-2">
                <p className="text-xs font-extrabold text-[#1E1E24]">
                  ¡Hola, {googleWelcome.name}!
                </p>
                <p className="text-[11px] text-[#52525B]">
                  Aún no tienes perfil creado con <strong>{googleWelcome.email}</strong>. Regístrate en 1 minuto (tu nombre y correo ya quedan listos).
                </p>
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(true)}
                  className="w-full min-h-[40px] py-2 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                >
                  Completar mi perfil gratis
                </button>
              </div>
            )}

            {forgotMode ? (
              <ForgotPasswordBox
                role="influencer"
                onBack={() => {
                  setForgotMode(false);
                  setLoginError(null);
                }}
              />
            ) : (
            <form onSubmit={handleQuickLogin} className="space-y-3">
              <div>
                <label htmlFor="creator-login-identifier" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Correo electrónico o WhatsApp
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="creator-login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="tu@correo.com o 984 123 456"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="creator-login-password" className="block text-xs font-bold text-[#1E1E24]">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError(null);
                      setForgotMode(true);
                    }}
                    className="text-[11px] font-bold text-[#5C2483] hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    id="creator-login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#1E1E24] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}

              <button
                type="submit"
                disabled={checkingLogin}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{checkingLogin ? 'Ingresando...' : 'Entrar a mi panel'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E5E7EB] text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs font-bold text-[#52525B] hover:text-[#1E1E24] py-1 cursor-pointer"
            >
              Volver al inicio
            </button>
          </div>
        </div>

        <InfluencerRegisterForm
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
        />
      </div>
    );
  }

  if (!hydrated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1E24] font-sans pb-32 lg:pb-12">
      <PortalHeader
        portalType="creator"
        displayName={creatorAccount.name}
        subtitle={`@${creatorAccount.handle} · ${creatorAccount.location}`}
        tabs={CREATOR_TABS}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={() => {
          signOutSession();
          navigate('/');
        }}
        primaryAction={{
          label: 'Ver ficha pública',
          onClick: () => navigate(`/creator/${creatorAccount.id}`),
        }}
      />

      <main className="container-custom px-4 sm:px-6 py-6 space-y-5">
        {actionNotice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              {actionNotice}
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-emerald-700 hover:underline cursor-pointer shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* TAB 1: OFERTAS */}
        {activeTab === 'oportunidades' && (
          <div className="space-y-4">
            {profileChecklist.percent < 100 && (
              <div className="bg-white border border-[#5C2483]/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1E1E24]">
                    <span>Perfil completo al {profileChecklist.percent}%</span>
                    <span className="text-[#5C2483]">Completa tu foto, portafolio y cobro</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F1F1F4] overflow-hidden">
                    <div
                      className="h-full bg-[#5C2483] transition-all duration-300"
                      style={{ width: `${profileChecklist.percent}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('perfil')}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Completar perfil</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1E1E24]">
                  Campañas buscando creadores
                </h1>
                <p className="text-xs sm:text-sm text-[#52525B]">
                  Tu zona: <strong className="text-[#1E1E24]">{creatorAccount.location}</strong> · Postula con 1 toque.
                </p>
              </div>

              <div className="flex bg-white border border-[#E5E7EB] p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    filterMode === 'all' ? 'bg-[#5C2483] text-white' : 'text-[#52525B]'
                  }`}
                >
                  Todas ({rankedCampaigns.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('recommended')}
                  className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    filterMode === 'recommended' ? 'bg-[#5C2483] text-white' : 'text-[#52525B]'
                  }`}
                >
                  Para ti
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-44 rounded-2xl bg-zinc-200/70 animate-pulse" />
                ))}
              </div>
            ) : visibleCampaigns.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center max-w-xl mx-auto">
                <p className="text-base font-extrabold text-[#1E1E24] mb-1">
                  No hay campañas nuevas con este filtro
                </p>
                <p className="text-xs text-[#52525B] mb-4">
                  Prueba ver todas las campañas disponibles en Perú.
                </p>
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                >
                  Ver todas las campañas
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {visibleCampaigns.map((camp) => {
                  const existingCollab = collaborations.find((c) => c.campaignId === camp.id);
                  const isApplied = Boolean(existingCollab);
                  const isComposing = applyingCampId === camp.id && !isApplied;
                  const currentPitch = pitchInputs[camp.id] || '';
                  const livePitchCheck = validateAntiContactText(currentPitch);
                  const objectiveLabel =
                    OBJECTIVE_LABELS[String(camp.objective || '')] ||
                    camp.objective ||
                    'Promoción de marca';

                  return (
                    <div
                      key={camp.id}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {camp.isRecommended && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483]">
                                <Sparkles size={11} />
                                Para tu perfil
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F9] text-[#52525B]">
                              <MapPin size={11} />
                              {camp.region}
                            </span>
                          </div>
                          <span className="text-xs font-black text-[#1E1E24] bg-[#F7F7F9] px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                            S/ {Number(camp.estimated_budget || 0).toLocaleString('es-PE')}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-[#1E1E24] mb-0.5">
                            {camp.brand_name || camp.title}
                          </h3>
                          <p className="text-xs text-[#52525B]">
                            Rubro: <strong>{camp.category || camp.product_service}</strong>
                          </p>
                        </div>

                        {/* Brief completo de campaña */}
                        <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3.5 text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[#5C2483]">
                              Brief de campaña
                            </span>
                            <span className="text-[11px] font-bold text-[#1E1E24]">
                              {objectiveLabel}
                            </span>
                          </div>
                          <p className="text-[#52525B] leading-relaxed">
                            {camp.notes
                              ? camp.notes
                              : 'La marca busca videos auténticos en formato vertical destacando su producto o servicio.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(camp.target_platforms) &&
                            camp.target_platforms.map((plat: string) => (
                              <span
                                key={plat}
                                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FDF2F7] text-[#ED1E79]"
                              >
                                <Video size={11} />
                                {plat}
                              </span>
                            ))}
                        </div>
                      </div>

                      {isComposing ? (
                        <div className="pt-3 border-t border-[#F1F1F4] space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`pitch-${camp.id}`}
                              className="text-[11px] font-bold text-[#1E1E24]"
                            >
                              Mensaje breve para la marca (opcional)
                            </label>
                            <span className="text-[10px] text-[#71717A] tabular-nums">
                              {currentPitch.length}/280
                            </span>
                          </div>
                          <textarea
                            id={`pitch-${camp.id}`}
                            rows={2}
                            maxLength={280}
                            value={currentPitch}
                            onChange={(e) => {
                              setApplyError(null);
                              setPitchInputs((prev) => ({
                                ...prev,
                                [camp.id]: e.target.value,
                              }));
                            }}
                            placeholder="Ej. Vivo en la zona y grabo con iluminación natural en 48 horas..."
                            className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-xs text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                          />
                          {!livePitchCheck.ok ? (
                            <p role="alert" className="text-[11px] font-semibold text-rose-600">
                              {livePitchCheck.error}
                            </p>
                          ) : applyError ? (
                            <p role="alert" className="text-[11px] font-semibold text-rose-600">
                              {applyError}
                            </p>
                          ) : (
                            <p className="text-[10px] text-[#71717A]">
                              Sin contactos externos (@, enlaces, teléfonos o redes).
                            </p>
                          )}
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setApplyingCampId(null);
                                setApplyError(null);
                              }}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#52525B] hover:bg-[#F7F7F9] cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              disabled={busyId === camp.id || !livePitchCheck.ok}
                              onClick={() => void handleApply(camp)}
                              className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                            >
                              <Send size={12} />
                              <span>{busyId === camp.id ? 'Enviando...' : 'Enviar postulación'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-[#F1F1F4] flex items-center justify-between gap-2">
                          {isApplied ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 size={15} />
                              {existingCollab?.status === 'selected'
                                ? 'Seleccionado'
                                : existingCollab?.status === 'approved'
                                  ? 'Completado'
                                  : 'Postulado'}
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#71717A] inline-flex items-center gap-1">
                              <ShieldCheck size={12} className="text-[#5C2483]" />
                              Pago protegido
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (isApplied) {
                                setActiveTab('trabajos');
                              } else {
                                setApplyError(null);
                                setApplyingCampId(camp.id);
                              }
                            }}
                            disabled={busyId === camp.id}
                            className={`min-h-[44px] md:min-h-0 px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isApplied
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-[#5C2483] hover:bg-[#4A1C6B] text-white'
                            }`}
                          >
                            <span>{isApplied ? 'Ver estado' : 'Postularme'}</span>
                            {!isApplied && <ArrowRight size={13} />}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRABAJOS Y COBROS UNIFICADO */}
        {activeTab === 'trabajos' && (
          <div className="max-w-3xl space-y-5">
            {/* Compact Earnings & Escrow Strip */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center shrink-0">
                  <Lock size={18} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#52525B]">
                    Asegurado por marcas
                  </p>
                  <p className="text-xl font-black text-[#1E1E24] tabular-nums">
                    S/ {reservedSum.toLocaleString('es-PE')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[#71717A] block">Tu tarifa</span>
                  <span className="font-extrabold text-[#5C2483] tabular-nums">
                    S/ {creatorAccount.priceMin || 150}
                  </span>
                </div>
                <div>
                  <span className="text-[#71717A] block">Cobrado</span>
                  <span className="font-extrabold text-emerald-700 tabular-nums">
                    S/ {releasedSum.toLocaleString('es-PE')}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
                Tus trabajos y postulaciones ({collaborations.length})
              </h2>

              {collaborations.length === 0 ? (
                <div className="bg-white border border-[#E5E7EB] rounded-3xl p-7 text-center">
                  <p className="text-base font-extrabold text-[#1E1E24] mb-1">
                    Todavía no has postulado a ninguna campaña
                  </p>
                  <p className="text-xs text-[#52525B] mb-5">
                    Elige una oferta compatible para que la marca reserve tu pago en garantía antes de grabar.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('oportunidades')}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#5C2483] text-white text-xs font-bold cursor-pointer"
                  >
                    Ver ofertas disponibles
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {collaborations.map((col) => (
                    <div
                      key={col.id}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#1E1E24]">
                            {col.brandName}
                          </h3>
                          <p className="text-xs text-[#52525B]">
                            Tarifa acordada: <strong className="text-[#1E1E24]">S/ {col.agreedPrice}</strong>
                          </p>
                          {col.applicationMessage && (
                            <p className="mt-1.5 text-xs text-[#52525B] italic">
                              Tu mensaje: "{col.applicationMessage}"
                            </p>
                          )}
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                            col.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : col.escrowStatus === 'pending_payment'
                                ? 'bg-amber-50 text-amber-800'
                                : col.status === 'selected' || col.status === 'changes_requested'
                                  ? 'bg-[#FDF2F7] text-[#ED1E79]'
                                  : 'bg-[#F5EFFA] text-[#5C2483]'
                          }`}
                        >
                          <Clock size={11} />
                          {col.status === 'applied' && 'En revisión'}
                          {col.status === 'selected' &&
                            col.escrowStatus === 'pending_payment' &&
                            'Seleccionado · Validando pago'}
                          {col.status === 'selected' &&
                            (col.escrowStatus === 'verified' || col.escrowStatus === 'reserved') &&
                            'Pago verificado · Sube tu video'}
                          {col.status === 'changes_requested' && 'Ajustes solicitados'}
                          {col.status === 'submitted' && 'Video enviado · Esperando OK'}
                          {col.status === 'approved' && 'Aprobado · Pago liberado'}
                        </span>
                      </div>

                      {col.status === 'selected' && col.escrowStatus === 'pending_payment' && (
                        <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                          La marca te eligió y está completando el depósito en garantía. Aún no grabes: apenas Lánzate confirme el pago se habilitará la entrega de tu video.
                        </p>
                      )}

                      {(col.escrowStatus === 'verified' || col.escrowStatus === 'reserved') &&
                        (col.status === 'selected' || col.status === 'changes_requested') && (
                        <div className="pt-2 border-t border-[#F1F1F4] space-y-2.5">
                          {col.status === 'changes_requested' && col.feedbackNote && (
                            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                              Nota de la marca: {col.feedbackNote}
                            </p>
                          )}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="url"
                              value={videoInputs[col.id] ?? col.videoUrl ?? ''}
                              onChange={(e) =>
                                setVideoInputs((prev) => ({
                                  ...prev,
                                  [col.id]: e.target.value,
                                }))
                              }
                              placeholder="Pega el link de tu video borrador (Drive, TikTok, Reel)..."
                              className="flex-1 px-3.5 py-2.5 rounded-full border border-[#E5E7EB] bg-[#F7F7F9] text-xs text-[#1E1E24] focus:outline-none focus:border-[#5C2483]"
                            />
                            <button
                              type="button"
                              disabled={busyId === col.id}
                              onClick={() => void handleSubmitVideo(col.id)}
                              className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Send size={13} />
                              <span>{busyId === col.id ? 'Enviando...' : 'Enviar video'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {col.status === 'submitted' && col.videoUrl && (
                        <a
                          href={col.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C2483] hover:underline"
                        >
                          <span>Ver enlace enviado</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MI PERFIL + PORTAFOLIO ALOJADO Y PRIVACIDAD */}
        {activeTab === 'perfil' && (
          <div className="max-w-3xl space-y-5">
            {/* Identity & Summary Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h2 className="text-xl font-black text-[#1E1E24]">{creatorAccount.name}</h2>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5EFFA] text-[#5C2483]">
                      <CheckCircle2 size={10} />
                      Activo
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#5C2483]">@{creatorAccount.handle}</p>
                  <p className="text-[11px] text-[#52525B] mt-1 inline-flex items-center gap-1">
                    <Lock size={11} className="text-[#5C2483]" />
                    <span>
                      Alias público para marcas:{' '}
                      <strong>
                        {creatorAccount.displayAlias || buildDisplayAlias(creatorAccount.name, creatorAccount.id)}
                      </strong>
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/creator/${creatorAccount.id}`)}
                    className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Ver ficha pública</span>
                    <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegisterOpen(true)}
                    className="min-h-[44px] md:min-h-0 px-4 py-2 rounded-full bg-[#F5EFFA] text-[#5C2483] text-xs font-bold hover:bg-[#ECE0F7] cursor-pointer"
                  >
                    Editar ciudad / tarifa
                  </button>
                </div>
              </div>

              {/* Completion Progress */}
              <div className="p-4 rounded-2xl bg-[#FAFAFC] border border-[#E5E7EB] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#1E1E24]">
                    Perfil completo al {profileChecklist.percent}%
                  </span>
                  <span className="text-[11px] font-bold text-[#5C2483]">
                    {profileChecklist.percent === 100 ? '¡Listo para marcas!' : 'Completa todos los pasos'}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                  <div
                    className="h-full bg-[#5C2483] transition-all duration-300"
                    style={{ width: `${profileChecklist.percent}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {profileChecklist.items.map((item) => (
                    <span
                      key={item.key}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        item.done
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-white text-[#52525B] border border-[#E5E7EB]'
                      }`}
                    >
                      <CheckCircle2 size={11} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3">
                  <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Ciudad</p>
                  <p className="font-extrabold text-[#1E1E24] truncate">{creatorAccount.location}</p>
                </div>
                <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3">
                  <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Especialidad</p>
                  <p className="font-extrabold text-[#1E1E24] truncate">{creatorAccount.specialty}</p>
                </div>
                <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3">
                  <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Plataformas</p>
                  <p className="font-extrabold text-[#1E1E24] truncate">
                    {(creatorAccount.platforms || []).join(', ') || 'TikTok'}
                  </p>
                </div>
                <div className="bg-[#FAFAFC] border border-[#E5E7EB] rounded-2xl p-3">
                  <p className="text-[#71717A] font-bold uppercase text-[10px] mb-1">Tarifa base</p>
                  <p className="font-extrabold text-[#5C2483] tabular-nums">
                    {creatorAccount.priceRange || `S/ ${creatorAccount.priceMin || 150}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Extended Profile + Privacy + Hosted Portfolio Form */}
            <form
              onSubmit={handleSaveExtendedProfile}
              className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 space-y-6"
            >
              <div>
                <h3 className="text-lg font-black text-[#1E1E24]">
                  Portafolio, bio y datos privados de cobro
                </h3>
                <p className="text-xs text-[#52525B]">
                  Tu identidad real (@usuario y foto nítida) se protege frente a marcas hasta confirmar el pago en Escrow.
                </p>
              </div>

              {/* 1. Foto de perfil */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#1E1E24]">
                  1. Tu foto de perfil real
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F5EFFA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    {avatarDraft ? (
                      <img src={avatarDraft} alt="Tu foto" className="w-full h-full object-cover" />
                    ) : (
                      <Camera size={22} className="text-[#5C2483]" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-[#5C2483]/30 bg-[#F5EFFA] text-[#5C2483] text-xs font-bold hover:bg-[#ECE0F7] cursor-pointer">
                      <Upload size={14} />
                      <span>{uploadingKind === 'avatar' ? 'Subiendo foto...' : 'Subir foto (JPG/PNG)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingKind !== null}
                        onChange={(e) => {
                          void handleUploadMedia('avatar', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-[11px] text-[#71717A]">
                      Las marcas la ven difuminada hasta que Lánzate valida su pago (máx. {MAX_AVATAR_MB} MB · optimizada automáticamente).
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Bio corta anti-contacto */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="creator-bio" className="block text-xs font-bold text-[#1E1E24]">
                    2. Bio corta (pública para marcas)
                  </label>
                  <span className="text-[11px] text-[#71717A] tabular-nums">
                    {bioDraft.length}/240
                  </span>
                </div>
                <textarea
                  id="creator-bio"
                  rows={3}
                  maxLength={240}
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  placeholder="Ej. Grabo reseñas gastronómicas dinámicas con iluminación natural y storytelling en Lima..."
                  className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                />
                {!liveBioCheck.ok ? (
                  <p className="text-xs font-semibold text-rose-600">{liveBioCheck.error}</p>
                ) : (
                  <p className="text-[11px] text-[#71717A]">
                    No incluyas @usuarios, teléfonos, enlaces ni menciones a redes externas.
                  </p>
                )}
              </div>

              {/* 3. Portafolio MP4 alojado */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-bold text-[#1E1E24]">
                      3. Tus videos de muestra ({videosDraft.length}/{MAX_PORTFOLIO_VIDEOS})
                    </label>
                    <p className="text-[11px] text-[#71717A]">
                      Sube hasta {MAX_PORTFOLIO_VIDEOS} videos MP4 o WebM sin marca de agua (máx. {MAX_VIDEO_SECONDS}s y {MAX_VIDEO_MB} MB). Solo se descargan al dar Play en Lánzate.
                    </p>
                  </div>
                  {videosDraft.length < MAX_PORTFOLIO_VIDEOS && (
                    <label className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-[#5C2483] text-white text-xs font-bold hover:bg-[#4A1C6B] cursor-pointer">
                      <Upload size={14} />
                      <span>{uploadingKind === 'video' ? 'Subiendo video...' : 'Subir video MP4'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        disabled={uploadingKind !== null}
                        onChange={(e) => {
                          void handleUploadMedia('video', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                {videosDraft.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {videosDraft.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-black relative group"
                      >
                        <PortfolioVideoPlayer url={url} title={`Tu muestra ${idx + 1}`} />
                        <button
                          type="button"
                          onClick={() => {
                            setVideosDraft((prev) => prev.filter((_, i) => i !== idx));
                            void cleanupUnsavedMedia([url]);
                          }}
                          aria-label="Eliminar video"
                          className="absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-black/75 text-white text-[11px] font-bold inline-flex items-center gap-1 hover:bg-rose-600 cursor-pointer"
                        >
                          <Trash2 size={11} />
                          <span>Quitar</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Privado: Red social real */}
              <div className="p-4 rounded-2xl bg-[#FAFAFC] border border-[#E5E7EB] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="creator-social-url" className="text-xs font-bold text-[#1E1E24] inline-flex items-center gap-1.5">
                    <Link2 size={14} className="text-[#5C2483]" />
                    <span>4. Link de tu TikTok o Instagram real</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    <Lock size={10} />
                    Privado
                  </span>
                </div>
                <input
                  id="creator-social-url"
                  type="url"
                  value={socialUrlDraft}
                  onChange={(e) => setSocialUrlDraft(e.target.value)}
                  placeholder="https://www.tiktok.com/@tuusuario"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-white text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                />
                <p className="text-[11px] text-[#71717A]">
                  Solo lo ve el equipo Lánzate para validar tus métricas y la marca una vez confirmado su pago en garantía.
                </p>
              </div>

              {/* 5. Privado: Método de cobro */}
              <div className="p-4 rounded-2xl bg-[#FAFAFC] border border-[#E5E7EB] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#1E1E24] inline-flex items-center gap-1.5">
                    <Wallet size={14} className="text-[#5C2483]" />
                    <span>5. Método de cobro (Yape / Plin / CCI)</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    <Lock size={10} />
                    Solo Lánzate
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['Yape', 'Plin', 'CCI'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPayoutMethodDraft(method)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                        payoutMethodDraft === method
                          ? 'bg-[#5C2483] text-white border-[#5C2483]'
                          : 'bg-white text-[#52525B] border-[#E5E7EB]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
                <input
                  id="creator-payout-account"
                  type="text"
                  inputMode="numeric"
                  value={payoutAccountDraft}
                  onChange={(e) => setPayoutAccountDraft(e.target.value)}
                  placeholder={
                    payoutMethodDraft === 'CCI'
                      ? 'Ingresa tu CCI de 20 dígitos'
                      : `Número de ${payoutMethodDraft || 'Yape'} (9 dígitos)`
                  }
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-white text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
                />
              </div>

              {profileError && (
                <p role="alert" className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5">
                  {profileError}
                </p>
              )}
              {profileNotice && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5">
                  {profileNotice}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile || uploadingKind !== null || !liveBioCheck.ok}
                className="w-full sm:w-auto min-h-[44px] px-7 py-3 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-xs sm:text-sm font-bold disabled:opacity-50 cursor-pointer"
              >
                {savingProfile ? 'Guardando...' : 'Guardar perfil y portafolio'}
              </button>
            </form>

            <AccountPrivacyCard
              role="influencer"
              endpoint={`/api/creators/${encodeURIComponent(creatorAccount.id)}`}
              token={creatorAccount.token}
              onDeleted={() => {
                signOutSession();
                navigate('/');
              }}
            />
          </div>
        )}
      </main>

      <InfluencerRegisterForm
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        initialCreator={creatorAccount}
      />

      {/* Mobile Bottom Dock — 3 clean evenly distributed tabs */}
      <div className="lg:hidden">
        <DynamicDock
          role="influencer"
          items={[
            {
              id: 'oportunidades',
              label: 'Ofertas',
              icon: 'explore',
              active: activeTab === 'oportunidades',
              onClick: () => setActiveTab('oportunidades'),
            },
            {
              id: 'trabajos',
              label: 'Trabajos',
              icon: 'tracking',
              active: activeTab === 'trabajos',
              onClick: () => setActiveTab('trabajos'),
            },
            {
              id: 'perfil',
              label: 'Perfil',
              icon: 'creator',
              active: activeTab === 'perfil',
              onClick: () => setActiveTab('perfil'),
            },
          ]}
        />
      </div>
    </div>
  );
}

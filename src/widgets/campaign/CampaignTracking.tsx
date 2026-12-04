import { useState, useMemo } from 'react';
import { 
  Play, 
  CheckCircle2, 
  Clock, 
  Hourglass, 
  Eye, 
  TrendingUp, 
  MessageSquare, 
  Video, 
  Heart, 
  Share2, 
  Bookmark, 
  AlertTriangle, 
  Check, 
  Info,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface CampaignTrackingProps {
  businessData?: {
    category?: string;
    location?: string;
    budget?: number;
    goals?: string[];
    contentDescription?: string;
    selectedIds?: string[];
  };
}

interface CampaignItem {
  id: string;
  creatorName: string;
  creatorHandle: string;
  avatar: string;
  title: string;
  platform: 'Instagram' | 'TikTok';
  status: 'draft' | 'production' | 'review' | 'published';
  statusLabel: string;
  progressPercent: number;
  price: number;
  metrics?: {
    views: number;
    likes: number;
    comments: number;
    saves: number;
    ctr: string;
  };
  milestones: {
    label: string;
    date: string;
    isCompleted: boolean;
    isCurrent: boolean;
    icon: string;
    desc: string;
  }[];
  videoUrl?: string;
}

export default function CampaignTracking({ businessData }: CampaignTrackingProps) {
  const [filter, setFilter] = useState<'all' | 'production' | 'review' | 'published'>('all');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('camp-1');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Re-load customized campaign items depending on the business's current industry or selections
  const campaignList = useMemo<CampaignItem[]>(() => {
    const categoryName = businessData?.category || 'Gastronomía';
    const locName = businessData?.location || 'Cusco';
    const selectedCreatorIds = businessData?.selectedIds || [];

    if (selectedCreatorIds.length >0) {
      return selectedCreatorIds.map((id, index) => {
        const creator = [].find(c =>c.id === id);
        if (!creator) return null;

        // Distribute statuses realistically so the user can experience all campaign states:
        // index 0 ->review (allows testing video approvals!)
        // index 1 ->production (demonstrates filming stage & details)
        // index 2 ->published (shows complete metrics and analytics)
        // index 3+ ->loops
        const statuses: ('draft' | 'production' | 'review' | 'published')[] = ['review', 'production', 'published'];
        const status = statuses[index % statuses.length];
        
        let statusLabel = 'En Producción de Video';
        let progressPercent = 40;
        let videoUrl = undefined;
        let metrics = undefined;

        if (status === 'review') {
          statusLabel = 'En Revisión de Marca';
          progressPercent = 75;
          videoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-girl-eating-spaghetti-at-a-restaurant-41443-large.mp4';
        } else if (status === 'published') {
          statusLabel = 'Publicado y Activo';
          progressPercent = 100;
          metrics = {
            views: Math.round(creator.followersNum * 0.45 + 1500),
            likes: Math.round(creator.followersNum * 0.05 + 240),
            comments: Math.round(creator.followersNum * 0.005 + 18),
            saves: Math.round(creator.followersNum * 0.008 + 22),
            ctr: `${(creator.engagement * 0.95).toFixed(1)}%`
          };
        }

        const platform: 'Instagram' | 'TikTok' = creator.platforms.includes('TikTok') ? 'TikTok' : 'Instagram';

        return {
          id: creator.id,
          creatorName: creator.name,
          creatorHandle: `@${creator.handle.split('.')[0]}`,
          avatar: creator.image,
          title: `Campaña Especial de ${categoryName} con ${creator.name}`,
          platform,
          status,
          statusLabel,
          progressPercent,
          price: creator.priceMin,
          videoUrl,
          metrics,
          milestones: [
            { label: 'Propuesta Aceptada', date: 'Hace 2 días', isCompleted: true, isCurrent: false, icon: '', desc: 'Acuerdo cerrado y verificado por Lánzate.' },
            { label: 'Garantía Depositada', date: 'Hace 2 días', isCompleted: true, isCurrent: false, icon: '', desc: `Fondo de S/. ${creator.priceMin} amortizado en custodia escrow.` },
            { label: 'Guion Guardado', date: 'Ayer', isCompleted: status !== 'production', isCurrent: status === 'production', icon: '', desc: 'Estilo narrativo y pautas aprobadas.' },
            { label: 'Revisión de Video', date: status === 'review' ? 'Hoy' : status === 'published' ? 'Hace 1 día' : 'Pendiente', isCompleted: status === 'published', isCurrent: status === 'review', icon: '', desc: status === 'review' ? 'Revisa el video borrador adjunto.' : 'Espera el borrador multimedia.' },
            { label: 'Publicación Final', date: status === 'published' ? 'Hoy' : 'Pendiente', isCompleted: status === 'published', isCurrent: false, icon: '', desc: status === 'published' ? 'Publicado con tag colaborativo activo.' : 'La liquidación final se liberará tras la subida.' }
          ]
        };
      }).filter(Boolean) as CampaignItem[];
    }

    // Default Fallback campaigns if no creators selected yet
    return [
      {
        id: 'camp-1',
        creatorName: 'Valeria Alatrista',
        creatorHandle: '@valeatristaa.food',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        title: `Video Promocional: Especial de ${categoryName} en ${locName}`,
        platform: 'Instagram',
        status: 'review',
        statusLabel: 'En Revisión de Marca',
        progressPercent: 75,
        price: 240,
        milestones: [
          { label: 'Propuesta Aceptada', date: '24 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Acuerdo cerrado y verificado por Lánzate.' },
          { label: 'Garantía Depositada', date: '24 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Fondo amortizado de forma segura en cuentas escrow.' },
          { label: 'Guion Guardado', date: '25 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Estructura narrativa del video aprobada para la producción.' },
          { label: 'Revisión de Video', date: 'Hoy', isCompleted: false, isCurrent: true, icon: '', desc: 'El creador de contenido subió el video borrador para tu aprobación.' },
          { label: 'Publicación Final', date: 'Pendiente', isCompleted: false, isCurrent: false, icon: '', desc: 'Subida final a redes con tag colaborativo y trackeo activo.' }
        ],
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-eating-spaghetti-at-a-restaurant-41443-large.mp4'
      },
      {
        id: 'camp-2',
        creatorName: 'Santi Goicochea',
        creatorHandle: '@santi.viajes.pe',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
        title: `Reel de Experiencia: ¿Qué hacer en ${locName} en 24h?`,
        platform: 'TikTok',
        status: 'production',
        statusLabel: 'En Producción de Video',
        progressPercent: 40,
        price: 180,
        milestones: [
          { label: 'Propuesta Aceptada', date: '23 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Acuerdo cerrado y verificado por Lánzate.' },
          { label: 'Garantía Depositada', date: '23 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Fondo amortizado de forma segura en cuentas escrow.' },
          { label: 'Guion Guardado', date: 'Planeado para hoy', isCompleted: false, isCurrent: true, icon: '', desc: 'El creador está definiendo el ángulo visual según tus pautas.' },
          { label: 'Revisión de Video', date: 'Pendiente', isCompleted: false, isCurrent: false, icon: '', desc: 'Espera el borrador multimedia en los próximos 2 días.' },
          { label: 'Publicación Final', date: 'Pendiente', isCompleted: false, isCurrent: false, icon: '', desc: 'Subida final a redes con tag colaborativo y trackeo activo.' }
        ]
      },
      {
        id: 'camp-3',
        creatorName: 'Anto del Cusco',
        creatorHandle: '@antocreativa',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
        title: `Recomendación Honest: Descubriendo este rincón en ${locName}`,
        platform: 'Instagram',
        status: 'published',
        statusLabel: 'Publicado y Activo',
        progressPercent: 100,
        price: 320,
        metrics: {
          views: 14500,
          likes: 1240,
          comments: 88,
          saves: 154,
          ctr: '4.8%'
        },
        milestones: [
          { label: 'Propuesta Aceptada', date: '18 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Acuerdo cerrado y verificado por Lánzate.' },
          { label: 'Garantía Depositada', date: '18 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Fondo amortizado de forma segura en cuentas escrow.' },
          { label: 'Guion Guardado', date: '19 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Estilo narrativo aprobado para máxima captación.' },
          { label: 'Revisión de Video', date: '20 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Contenido multimedia revisado y aprobado por ti.' },
          { label: 'Publicación Final', date: '21 May, 2026', isCompleted: true, isCurrent: false, icon: '', desc: 'Publicado con éxito. Se han liberado las recompensas tras la inspección técnica.' }
        ]
      }
    ];
  }, [businessData]);

  // Filtering list
  const filteredCampaigns = campaignList.filter(item => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  const selectedCampaign = campaignList.find(c =>c.id === selectedCampaignId) || campaignList[0];

  const triggerToast = (text: string) => {
    setShowNotification(text);
    setTimeout(() => {
      setShowNotification(null);
    }, 3000);
  };

  const handleApproveVideo = () => {
    triggerToast(`¡Excelente! Has aprobado el video de ${selectedCampaign.creatorName}. Se liberará la tarifa una vez que esté publicado en redes de modo colaborativo. `);
  };

  const handleRequestRevision = () => {
    triggerToast(`Solicitud de revisión enviada a ${selectedCampaign.creatorName}. El creador tiene 24 horas para ajustar el contenido según tus sugerencias. `);
  };

  // Dynamic stats calculation
  const totalBudgetProtected = useMemo(() => {
    return campaignList.reduce((acc, c) =>acc + c.price, 0);
  }, [campaignList]);

  const activeCreatorsCount = campaignList.length;
  const reviewCreatorsCount = campaignList.filter(c =>c.status === 'review').length;

  const metricsStats = useMemo(() => {
    const publishedCampaigns = campaignList.filter(c =>c.status === 'published');
    if (publishedCampaigns.length === 0) {
      return { views: '14.5K', ctr: '4.8%' };
    }
    const totalViews = publishedCampaigns.reduce((acc, c) =>acc + (c.metrics?.views || 0), 0);
    let avgCtr = 4.8;
    try {
      const ctrs = publishedCampaigns.map(c =>parseFloat(c.metrics?.ctr || '4.8'));
      if (ctrs.length >0) {
        avgCtr = ctrs.reduce((sum, v) =>sum + v, 0) / ctrs.length;
      }
    } catch (e) {}
    
    return {
      views: totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}K` : totalViews.toString(),
      ctr: `${avgCtr.toFixed(1)}%`
    };
  }, [campaignList]);

  const hasSelectedRealCreators = businessData?.selectedIds && businessData.selectedIds.length >0;

  return (
    <div className="max-w-[1580px] mx-auto px-4 md:px-6 py-6 font-sans text-left pb-28">
      {/* Dynamic Toast */}
      {showNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[250] bg-airbnb-dark text-white text-xs font-black px-6 py-3.5 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-2 animate-in slide-in-from-top duration-300">
          <span></span> {showNotification}
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#F43F5E] rounded-3xl p-6 md:p-8 text-white mb-8 relative overflow-hidden shadow-md">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-1/4 top-1/4 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-wider mb-3 border border-white/20">
            <Zap size={10} className="text-amber-300 animate-pulse" /> 
            {hasSelectedRealCreators 
              ? 'Sincronizado: Mostrando tus creadores reales' 
              : 'Demostración activa: Panel de Pruebas'}
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
            Seguimiento de Campañas Activas
          </h1>
          <p className="text-xs md:text-sm text-purple-100 font-semibold mt-2 leading-relaxed">
            {hasSelectedRealCreators 
              ? `Estás siguiendo el progreso en vivo de los creadores de contenido elegidos para tu negocio de ${businessData?.category} en ${businessData?.location}.`
              : 'Monitorea el progreso de tus creadores en tiempo real. Desde el depósito en garantía (escrow) seguro de Lánzate.pe hasta la publicación final verificada y análisis de visitas directas.'}
          </p>
        </div>
      </div>

      {/* Quick Statistics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4.5 mb-8">
        <div className="bg-white p-4.5 rounded-2xl border border-[#EDEAE0] shadow-3xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-wider">Creadores Activos</span>
            <span className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl text-xs"></span>
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-airbnb-dark">{activeCreatorsCount}</span>
            <span className="text-[10px] font-bold text-gray-400 block mt-0.5">Participando en tu marca</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-[#EDEAE0] shadow-3xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-wider">Fondos Protegidos</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs"></span>
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-emerald-600">S/. {totalBudgetProtected.toLocaleString()}</span>
            <span className="text-[10px] font-bold text-emerald-500 block mt-0.5">En custodia segura</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-[#EDEAE0] shadow-3xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-wider">Videos en Revisión</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl text-xs"></span>
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-[#7C3AED]">{reviewCreatorsCount}</span>
            <span className="text-[10px] font-bold text-[#7C3AED] block mt-0.5">Listo para dar feedback</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-[#EDEAE0] shadow-3xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-wider">Views Conseguidos</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl text-xs"></span>
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-airbnb-dark">{metricsStats.views}</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">CTR promedio de {metricsStats.ctr}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left column: Campaign List Sidebar (5 cols desktop, 12 cols mobile) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#EDEAE0] pb-2">
            <h3 className="text-base font-black text-airbnb-dark">Contenidos del Negocio</h3>
            
            {/* Filter Toggle Pill */}
            <div className="flex items-center bg-gray-50 p-1 rounded-lg border border-gray-150">
              <button 
                onClick={() =>setFilter('all')} 
                className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${filter === 'all' ? 'bg-white text-airbnb-dark shadow-3xs font-black' : 'text-gray-400'}`}
              >
                Todos
              </button>
              <button 
                onClick={() =>setFilter('review')} 
                className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${filter === 'review' ? 'bg-white text-airbnb-dark shadow-3xs font-black' : 'text-gray-400'}`}
              >
                Revisión
              </button>
              <button 
                onClick={() =>setFilter('published')} 
                className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${filter === 'published' ? 'bg-white text-airbnb-dark shadow-3xs font-black' : 'text-gray-400'}`}
              >
                Vistos
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {filteredCampaigns.map((item) => {
              const isSelected = item.id === selectedCampaignId;
              
              return (
                <div 
                  key={item.id}
                  onClick={() =>setSelectedCampaignId(item.id)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-purple-55/40 border-[#7C3AED] shadow-sm ring-1 ring-[#7C3AED]/20' 
                      : 'bg-white border-[#EDEAE0] hover:border-gray-300 hover:bg-gray-50/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <img 
                      src={item.avatar} 
                      className="w-8 h-8 rounded-full border border-gray-100 object-cover shrink-0" 
                      referrerPolicy="no-referrer"
                      alt={item.creatorName} 
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-black text-airbnb-dark truncate">{item.creatorName}</span>
                        <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                          item.status === 'published' ? 'bg-emerald-50 text-emerald-700' :
                          item.status === 'review' ? 'bg-purple-100 text-[#7C3AED]' :
                          'bg-amber-50 text-amber-700'
                        }`}>
                          {item.status === 'published' ? 'Publicado' :
                           item.status === 'review' ? 'En Revisión' : 'Producción'}
                        </span>
                      </div>
                      <span className="text-[9.5px] font-bold text-gray-400 block truncate">{item.creatorHandle}</span>
                    </div>
                  </div>

                  <h4 className="text-xs font-black text-airbnb-dark leading-snug line-clamp-1 mb-2">
                    {item.title}
                  </h4>

                  {/* Progress info */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[9.5px] font-bold text-gray-400">
                      <span>{item.statusLabel}</span>
                      <span className="font-mono text-airbnb-dark">{item.progressPercent}%</span>
                    </div>
                    <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.status === 'published' ? 'bg-emerald-500' :
                          item.status === 'review' ? 'bg-purple-600' :
                          'bg-amber-400'
                        }`} 
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredCampaigns.length === 0 && (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-400">
                <p className="text-xs font-semibold">No se encontraron contenidos con este filtro.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Selected Content Tracking Space (8 cols desktop, 12 cols mobile) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white rounded-3xl border border-[#EDEAE0] p-5 md:p-6 shadow-3xs">
            {/* Header Identity */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDEAE0] mb-6">
              <div className="flex items-center gap-3.5">
                <img 
                  src={selectedCampaign.avatar} 
                  className="w-12 h-12 rounded-full border-2 border-white shadow-md object-cover shrink-0" 
                  referrerPolicy="no-referrer"
                  alt={selectedCampaign.creatorName} 
                />
                <div className="text-left">
                  <span className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F43F5E] to-[#5B21B6] uppercase tracking-widest leading-none block mb-1">
                    {selectedCampaign.creatorHandle}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base md:text-lg font-black text-airbnb-dark tracking-tight leading-none">
                      {selectedCampaign.creatorName}
                    </h2>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-gray-50 border border-gray-150 text-gray-500">
                      {selectedCampaign.platform}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0 bg-purple-55/60 p-2.5 rounded-2xl border border-[#7C3AED]/12 text-left">
                <ShieldCheck size={18} className="text-purple-600 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[8.5px] font-extrabold uppercase text-[#7C3AED]/80 tracking-widest leading-none mb-0.5">Pago Protegido Lánzate</span>
                  <span className="text-[11px] font-black text-airbnb-dark leading-none">S/. {selectedCampaign.price} Custodiado</span>
                </div>
              </div>
            </div>

            {/* Campaign info details */}
            <div className="mb-6">
              <h3 className="text-sm font-black text-airbnb-dark mb-1">Proyecto de Contenido</h3>
              <p className="text-xs md:text-sm font-bold text-gray-500 leading-snug">{selectedCampaign.title}</p>
            </div>

            {/* Interactive Section if reviewing content */}
            {selectedCampaign.status === 'review' && (
              <div className="bg-gradient-to-br from-[#5B21B6]/3 to-[#F43F5E]/3 border border-[#7C3AED]/12 rounded-2xl p-4 md:p-5 mb-8 text-left">
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-2xl shrink-0 p-1.5 bg-purple-100 rounded-xl leading-none"></span>
                  <div>
                    <h4 className="text-xs md:text-sm font-black text-airbnb-dark">¡Video listo para tu aprobación!</h4>
                    <p className="text-[11.5px] md:text-xs text-gray-500 font-semibold mt-1 leading-snug">
                      Revisa el borrador que subió el creador. Si todo está correcto, presiona &ldquo;Aprobar&rdquo; para autorizar la publicación. Si necesitas algún ajuste de ritmo, música o texto, presiona &ldquo;Solicitar Corrección&rdquo;.
                    </p>
                  </div>
                </div>

                {/* Simulated Video Player */}
                <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/90 relative group mb-4.5 border border-purple-100">
                  <video 
                    src={selectedCampaign.videoUrl}
                    className="w-full h-full object-cover"
                    controls
                    playsInline
                    muted
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none flex items-end p-4">
                    <span className="text-[10px] text-white font-bold opacity-80">Vista Previa - Solo para marcas corporativas en Lánzate</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button 
                    type="button" 
                    onClick={handleApproveVideo}
                    className="flex-1 px-5 py-3.5 bg-[#5B21B6] hover:bg-purple-800 text-white text-xs font-black rounded-xl flex items-center justify-center gap-2 shadow-sm transition active:scale-97 cursor-pointer"
                  >
                    <CheckCircle2 size={14} />Aprobar Video y Agendar
                  </button>
                  <button 
                    type="button" 
                    onClick={handleRequestRevision}
                    className="flex-1 px-5 py-3.5 border border-gray-200 hover:border-[#F43F5E] text-airbnb-dark hover:text-[#F43F5E] bg-white hover:bg-rose-50/20 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 transition active:scale-97 cursor-pointer"
                  >
                    <MessageSquare size={13} />Solicitar Corrección
                  </button>
                </div>
              </div>
            )}

            {/* Campaign Metrics Section if published */}
            {selectedCampaign.status === 'published' && selectedCampaign.metrics && (
              <div className="bg-emerald-50/40 border border-emerald-100 rounded-3xl p-5 mb-8 text-left">
                <div className="flex items-center gap-2.5 mb-4 border-b border-emerald-100/50 pb-2.5">
                  <TrendingUp size={16} className="text-emerald-600" />
                  <h4 className="text-xs md:text-sm font-black text-emerald-800">Métricas Consolidadas de Cobertura</h4>
                  <span className="ml-auto text-[9px] font-black bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Publicado En Redes</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 text-center">
                  <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                    <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider block mb-1">Visualizaciones</span>
                    <span className="text-base font-black text-[#1F2438]">{selectedCampaign.metrics.views.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                    <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider block mb-1">Me gusta</span>
                    <span className="text-base font-black text-[#1F2438]">{selectedCampaign.metrics.likes.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                    <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider block mb-1">Comentarios</span>
                    <span className="text-base font-black text-[#1F2438]">{selectedCampaign.metrics.comments}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-100/50">
                    <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider block mb-1">Guardados</span>
                    <span className="text-base font-black text-[#1F2438]">{selectedCampaign.metrics.saves}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-100/50 col-span-2 sm:col-span-1">
                    <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider block mb-1">Clics en Enlace</span>
                    <span className="text-base font-black text-[#7C3AED]">{selectedCampaign.metrics.ctr}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[10.5px] font-bold text-emerald-700 bg-white border border-emerald-100 p-2.5 rounded-xl">
                  <span className="flex items-center gap-1.5"><Info size={13} />Post en vivo en la cuenta del creador:</span>
                  <a 
                    href="https://instagram.com" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-0.5 text-[#5B21B6] hover:underline"
                  >
                    Ver publicación real <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}

            {/* In-Production info box */}
            {selectedCampaign.status === 'production' && (
              <div className="bg-amber-50/20 border border-amber-100 rounded-2xl p-4 md:p-5 mb-8 text-left flex items-start gap-3">
                <span className="text-2xl shrink-0 p-1.5 bg-amber-100 text-amber-800 rounded-xl leading-none"></span>
                <div>
                  <h4 className="text-xs md:text-sm font-black text-airbnb-dark">Creador en proceso de grabación</h4>
                  <p className="text-[11.5px] md:text-xs text-gray-500 font-semibold mt-1 leading-snug">
                    Santi Goicochea se encuentra actualmente en la fase de filmación en Cusco. En menos de 48 horas subirá el guion/borrador del Reel. Tus fondos están guardados de forma segura en Lánzate.pe.
                  </p>
                </div>
              </div>
            )}

            {/* Campaign Milestone Milestones */}
            <div className="text-left">
              <h3 className="text-sm font-black text-airbnb-dark mb-4 pl-1 flex items-center gap-2">
                <span></span>Línea de Tiempo del Contenido ({selectedCampaign.progressPercent}% completado)
              </h3>
              
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
                {selectedCampaign.milestones.map((milestone, idx) => {
                  return (
                    <div key={idx} className="relative">
                      {/* Milestone Icon Bullet */}
                      <span className={`absolute -left-[30px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-3xs border z-10 ${
                        milestone.isCompleted 
                          ? 'bg-purple-100 border-[#7C3AED]/20 text-[#7C3AED]' 
                          : milestone.isCurrent
                            ? 'bg-purple-600 border-[#7C3AED] text-white animate-pulse'
                            : 'bg-white border-gray-150 text-gray-300'
                      }`}>
                        {milestone.isCompleted ? '✓' : milestone.isCurrent ? '●' : idx + 1}
                      </span>

                      {/* Milestone details */}
                      <div className="text-left pl-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-black text-airbnb-dark flex items-center gap-1">
                            <span>{milestone.icon}</span> {milestone.label}
                          </span>
                          <span className={`text-[9px] font-black px-1.5 py-0.25 rounded-md ${
                            milestone.isCompleted ? 'bg-emerald-50 text-emerald-700' :
                            milestone.isCurrent ? 'bg-purple-100 text-[#7C3AED] font-black' :
                            'bg-gray-50 text-gray-400'
                          }`}>
                            {milestone.date}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 font-semibold mt-1 leading-relaxed">
                          {milestone.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

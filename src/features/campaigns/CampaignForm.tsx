import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  Sparkles, 
  Rocket, 
  DollarSign, 
  Heart, 
  MapPin, 
  Gift, 
  Plus, 
  ShoppingBag, 
  Coffee, 
  Music, 
  Brush, 
  Leaf, 
  Compass,
  UtensilsCrossed,
  Info
} from 'lucide-react';
import Button from '@shared/ui/Button';

interface CampaignFormProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
  initialData?: any;
}

const CATEGORIES = [
  { id: 'Moda', label: 'Moda y ropa', icon: ShoppingBag },
  { id: 'Gastronomía', label: 'Gastronomía / Comida', icon: UtensilsCrossed },
  { id: 'Belleza', label: 'Belleza y cosméticos', icon: Sparkles },
  { id: 'Artesanías', label: 'Artesanías y manualidades', icon: Brush },
  { id: 'Natural', label: 'Productos naturales / Salud', icon: Leaf },
  { id: 'Turismo', label: 'Turismo y viajes', icon: Compass },
  { id: 'Servicios', label: 'Servicios profesionales', icon: Plus },
  { id: 'Cafetería', label: 'Cafetería y postres', icon: Coffee },
  { id: 'Otros', label: 'Otros rubros', icon: Plus },
];

const LOCATIONS = ['Cusco', 'Lima', 'Arequipa', 'Trujillo', 'Chiclayo', 'Iquitos', 'Piura', 'Puno', 'Tacna', 'Todo el Perú'];

const SOCIAL_PLATFORMS = [
  "TikTok",
  "Instagram",
  "Facebook",
  "YouTube"
];

const GOALS = [
  { id: 'visibility', title: 'Reconocimiento', desc: 'Que todo el Cusco conozca tu marca hoy', icon: Rocket, color: 'from-blue-500 to-cyan-400' },
  { id: 'sales', title: 'Atraer Clientes', desc: 'Promover nuevos pedidos o reservas', icon: DollarSign, color: 'from-emerald-500 to-teal-400' },
  { id: 'content', title: 'Material Visual', desc: 'Fotos y videos Pro para tus redes sociales', icon: UtensilsCrossed, color: 'from-rose-500 to-pink-400' },
  { id: 'store', title: 'Visitas al Local', desc: 'Llenar tu local con clientes de la zona', icon: MapPin, color: 'from-purple-500 to-indigo-400' },
];

const CONTENT_TYPES = [
  "Reels / Videos cortos",
  "Stories",
  "Fotos estéticas",
  "Videos más largos (15-60s)",
  "Lives / Transmisiones",
  "Contenido con mi producto en uso",
  "No estoy seguro"
];

const BUDGET_CHIPS = [
  { value: 50, label: 'S/ 50', sub: 'Mínimo' },
  { value: 1500, label: 'S/ 1,500', sub: 'Campaña Media' },
  { value: 10000, label: 'S/ 10,000', sub: 'Máximo posible' },
  { value: 15000, label: 'S/ 15,000', sub: 'Premium' },
];

export default function CampaignForm({ isOpen, onClose, onComplete, initialData }: CampaignFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [showCategorySuggestions, setShowCategorySuggestions] = useState(false);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefining, setIsRefining] = useState<{ [key: string]: boolean }>({});
  const [quotaWarning, setQuotaWarning] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    category: '',
    otherCategory: '',
    location: 'Cusco',
    goals: [] as string[],
    contentTypes: [] as string[],
    platforms: [] as string[],
    targetAudience: '',
    targetAudienceSystemRefined: '',
    idealInfluencer: '',
    idealInfluencerSystemRefined: '',
    contentDescription: '',
    contentDescriptionSystemRefined: '',
    budget: 1200,
  });

  useEffect(() => {
    if (initialData && isOpen) {
      setFormData({
        category: initialData.category || '',
        otherCategory: initialData.otherCategory || '',
        location: initialData.location || 'Cusco',
        goals: initialData.goals || [],
        contentTypes: initialData.contentTypes || [],
        platforms: initialData.platforms || [],
        targetAudience: initialData.targetAudience || '',
        targetAudienceSystemRefined: initialData.targetAudienceSystemRefined || '',
        idealInfluencer: initialData.idealInfluencer || '',
        idealInfluencerSystemRefined: initialData.idealInfluencerSystemRefined || '',
        contentDescription: initialData.contentDescription || '',
        contentDescriptionSystemRefined: initialData.contentDescriptionSystemRefined || '',
        budget: initialData.budget || 1200,
      });
      setCategorySearch(initialData.category || '');
      setLocationSearch(initialData.location || 'Cusco');
    } else if (!isOpen) {
      // Reset back to step 1 when the modal is closed
      setStep(1);
    }
  }, [initialData, isOpen]);

  const analyzeCampaign = async (input: string) => {
    if (!input || input.length < 4) return;
    
    setIsAnalyzing(true);
    setQuotaWarning(null);
    try {
      const response = await fetch('/api/analyze-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Auto-match category if possible
        if (data.category) {
          const aiCat = data.category.toLowerCase();
          const match = CATEGORIES.find(c => 
            aiCat.includes(c.id.toLowerCase()) || 
            aiCat.includes(c.label.toLowerCase()) ||
            c.label.toLowerCase().includes(aiCat)
          );
          
          if (match) {
            setFormData(prev => ({
              ...prev,
              category: match.label,
              targetAudience: prev.targetAudience || data.suggestedAudience,
              idealInfluencer: prev.idealInfluencer || data.suggestedInfluencer,
              contentDescription: prev.contentDescription || data.suggestedContent,
              platforms: prev.platforms.length === 0 ? data.socialPlatforms : prev.platforms
            }));
            setCategorySearch(match.label);
          } else {
            setFormData(prev => ({
              ...prev,
              category: data.category, // Keep the AI's category if no match
              targetAudience: prev.targetAudience || data.suggestedAudience,
              idealInfluencer: prev.idealInfluencer || data.suggestedInfluencer,
              contentDescription: prev.contentDescription || data.suggestedContent,
              platforms: prev.platforms.length === 0 ? data.socialPlatforms : prev.platforms
            }));
            setCategorySearch(data.category);
          }
        }
      } else if (response.status === 429) {
        const data = await response.json();
        setQuotaWarning(data.error || "No se pudo procesar de forma automática. Por favor, reintenta en un momento.");
      }
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const refineText = async (type: 'audience' | 'influencer' | 'content', text: string) => {
    if (!text || text.length < 5) return;
    
    setIsRefining(prev => ({ ...prev, [type]: true }));
    setQuotaWarning(null);
    try {
       const response = await fetch('/api/refine-text', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
           text,
           type,
           category: formData.category || categorySearch 
         }),
       });
       
       if (response.ok) {
         const data = await response.json();
         setFormData(prev => {
           const updates: any = {};
           if (type === 'audience') {
             updates.targetAudience = data.clientText || data.refinedText;
             updates.targetAudienceSystemRefined = data.refinedText;
           }
           if (type === 'influencer') {
             updates.idealInfluencer = data.clientText || data.refinedText;
             updates.idealInfluencerSystemRefined = data.refinedText;
           }
           if (type === 'content') {
             updates.contentDescription = data.clientText || data.refinedText;
             updates.contentDescriptionSystemRefined = data.refinedText;
           }
           return { ...prev, ...updates };
         });
       } else if (response.status === 429) {
         const data = await response.json();
         setQuotaWarning(data.error || "No se pudo optimizar la redacción. Reintenta en unos instantes.");
       }
    } catch (error) {
       console.error("Refinement failed", error);
    } finally {
       setIsRefining(prev => ({ ...prev, [type]: false }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.relative')) {
        setShowCategorySuggestions(false);
        setShowLocationSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Only analyze if it's long enough and was typed by the user (not just selected from menu)
    const timer = setTimeout(() => {
      const isTyped = categorySearch && categorySearch !== formData.category;
      const isLongEnough = categorySearch && categorySearch.trim().length > 3;
      
      if (isTyped && isLongEnough && !isAnalyzing) {
        analyzeCampaign(categorySearch.trim());
      }
    }, 4500);
    return () => clearTimeout(timer);
  }, [categorySearch]);

  const toggleSelection = (field: 'goals' | 'contentTypes' | 'platforms', value: string) => {

    setFormData(prev => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  const filteredLocations = LOCATIONS.filter(loc => 
    loc.toLowerCase().includes(locationSearch.toLowerCase())
  );

  const filteredCategories = CATEGORIES.filter(cat => 
    cat.label.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) {
      setStep(step + 1);
    } else {
      setLoading(true);
      setTimeout(() => {
        onComplete(formData);
        onClose();
        setLoading(false);
        setStep(1);
      }, 2500);
    }
  };

  if (loading) {
    return (
      <AnimatePresence>
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-white">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="relative w-24 h-24 mx-auto mb-8">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-4 border-gray-100 border-t-purple-600"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                 <Sparkles className="text-purple-600 w-8 h-8" />
              </div>
            </div>
            <h3 className="text-2xl font-black text-airbnb-dark mb-2">Buscando los mejores matches...</h3>
            <p className="text-airbnb-gray font-bold text-sm">Analizando tu estrategia de {formData.category || 'creadores'}...</p>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-6 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-airbnb-dark/40 backdrop-blur-[2px]"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 40 }}
            className="relative bg-white w-full max-w-2xl md:rounded-[40px] shadow-2xl h-full md:h-auto max-h-[100vh] md:max-h-[95vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-8 pt-8 pb-4 flex items-center justify-between border-b border-gray-50">
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} className="text-airbnb-dark" />
              </button>
              <div className="flex items-center gap-3">
                 <div className="flex gap-1">
                    {[1, 2].map((s) => (
                      <div key={s} className={`h-1.5 w-6 rounded-full transition-all duration-500 ${step >= s ? 'bg-purple-600 w-10' : 'bg-gray-100'}`} />
                    ))}
                 </div>
              </div>
              <div className="w-10" />
            </div>

            <div className="flex-1 overflow-y-auto px-8 md:px-12 py-10 custom-scrollbar">
              <AnimatePresence>
                {quotaWarning && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-8 bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-start gap-3"
                  >
                    <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-bold text-amber-700 leading-relaxed">
                      {quotaWarning}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-12">
                {step === 1 && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-10"
                  >
                    <div className="space-y-3">
                      <h2 className="text-3xl md:text-4xl font-black text-airbnb-dark leading-tight tracking-tight">
                        Tu Negocio
                      </h2>
                      <p className="text-airbnb-gray text-lg font-medium">
                        Responde unas preguntas rápidas y te armamos tu campaña ideal.
                      </p>
                    </div>

                    <div className="space-y-10">
                      <div className="space-y-4">
                        <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest pl-1">1. ¿Qué producto o servicio deseas promocionar?</label>
                        
                        <div className="relative">
                          <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100 focus-within:border-purple-600 transition-colors relative">
                            {isAnalyzing ? (
                              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                                <Sparkles size={20} className="text-purple-600" />
                              </motion.div>
                            ) : (
                              <ShoppingBag size={20} className="text-gray-400" />
                            )}
                            <input 
                              type="text"
                              placeholder="Ej: Ropa, Café, Joyería..."
                              className="bg-transparent flex-1 outline-none text-sm font-bold text-airbnb-dark"
                              value={categorySearch}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCategorySearch(val);
                                setShowCategorySuggestions(true);
                                setFormData(prev => ({ ...prev, category: val }));
                              }}
                              onFocus={() => {
                                setShowCategorySuggestions(true);
                                if (!categorySearch && formData.category) {
                                  setCategorySearch(formData.category);
                                }
                              }}
                            />
                            {isAnalyzing && (
                              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2 py-1 rounded-md">Analizando...</span>
                              </div>
                            )}
                          </div>

                          <AnimatePresence>
                            {showCategorySuggestions && (
                              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute z-20 left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto">
                                {filteredCategories.length > 0 ? (
                                  filteredCategories.map((cat) => (
                                    <button key={cat.id} type="button" className="w-full text-left px-5 py-3 flex items-center gap-3 hover:bg-purple-50 transition-colors border-b border-gray-50 last:border-0"
                                      onClick={() => {
                                        setFormData({...formData, category: cat.label});
                                        setCategorySearch(cat.label);
                                        setShowCategorySuggestions(false);
                                      }}>
                                      <cat.icon size={16} className="text-purple-600" />
                                      <span className="text-sm font-bold text-airbnb-dark">{cat.label}</span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-5 py-4 text-center">
                                    <div className="text-xs text-gray-400 font-bold mb-1">Rubro personalizado detectado</div>
                                    <div className="text-[10px] text-purple-600 font-black uppercase tracking-widest">Nuestro algoritmo adaptará la campaña</div>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest pl-1">2. ¿Dónde estás ubicado?</label>
                        <div className="relative">
                          <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100 focus-within:border-purple-600 transition-colors">
                            <MapPin size={20} className="text-gray-400" />
                            <input 
                              type="text"
                              placeholder="Ej: Cusco, Lima..."
                              className="bg-transparent flex-1 outline-none text-sm font-bold text-airbnb-dark"
                              value={locationSearch}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocationSearch(val);
                                setFormData(prev => ({ ...prev, location: val }));
                                setShowLocationSuggestions(true);
                              }}
                              onFocus={() => {
                                setShowLocationSuggestions(true);
                                if (!locationSearch && formData.location) {
                                  setLocationSearch(formData.location);
                                }
                              }}
                            />
                          </div>

                          <AnimatePresence>
                            {showLocationSuggestions && (
                              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute z-20 left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto">
                                {filteredLocations.length > 0 ? (
                                  filteredLocations.map((loc) => (
                                    <button
                                      key={loc}
                                      type="button"
                                      className="w-full text-left px-5 py-3 text-sm font-bold text-airbnb-dark hover:bg-purple-50 transition-colors border-b border-gray-50 last:border-0"
                                      onClick={() => {
                                        setFormData({...formData, location: loc});
                                        setLocationSearch(loc);
                                        setShowLocationSuggestions(false);
                                      }}
                                    >
                                      {loc}
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-5 py-3 text-xs text-gray-400 font-bold">No se encontraron ciudades, pero usaremos la que escribiste.</div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest pl-1">3. ¿Qué quieres lograr?</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {GOALS.map((goal) => (
                            <button 
                              key={goal.id} 
                              type="button" 
                              onClick={() => toggleSelection('goals', goal.title)}
                              className={`p-4 rounded-3xl border-2 text-left flex items-center gap-4 transition-all relative overflow-hidden ${
                                formData.goals.includes(goal.title) 
                                  ? 'border-purple-600 bg-purple-50 shadow-md ring-1 ring-purple-100' 
                                  : 'bg-white border-gray-100 hover:border-purple-200'
                              }`}
                            >
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm bg-gradient-to-br ${goal.color} text-white`}>
                                 <goal.icon size={20} />
                              </div>
                              <div className="space-y-0.5">
                                <span className={`text-xs font-black uppercase tracking-tight leading-tight block ${formData.goals.includes(goal.title) ? 'text-purple-700' : 'text-airbnb-dark'}`}>{goal.title}</span>
                                <span className="text-[10px] font-bold text-gray-400 block">{goal.desc}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-10"
                  >
                    <div className="space-y-3">
                      <h2 className="text-3xl md:text-4xl font-black text-airbnb-dark leading-tight tracking-tight">
                        Estrategia y Presupuesto
                      </h2>
                      <p className="text-airbnb-gray text-lg font-medium">Define cómo quieres brillar y cuánto invertir.</p>
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-4">
                        <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest pl-1">4. Redes sociales</label>
                        <div className="flex flex-wrap gap-2">
                           {SOCIAL_PLATFORMS.map((plat) => (
                             <button key={plat} type="button" onClick={() => toggleSelection('platforms', plat)}
                               className={`px-4 py-2 rounded-full border-2 transition-all text-xs font-bold ${
                                 formData.platforms.includes(plat) ? 'bg-purple-600 border-purple-600 text-white shadow-lg' : 'bg-white border-gray-100 text-gray-400'
                               }`}>
                               {plat}
                             </button>
                           ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between pl-1">
                          <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest">5. ¿Cómo sería tu creador ideal?</label>
                          <button type="button" onClick={() => refineText('influencer', formData.idealInfluencer)}
                            disabled={isRefining['influencer'] || formData.idealInfluencer.length < 5}
                            className={`flex items-center gap-1.5 px-3 py-1 bg-white border-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                              isRefining['influencer'] ? 'text-purple-300 border-purple-50' : 'text-purple-600 border-purple-100 hover:bg-purple-50'
                            }`}>
                             {isRefining['influencer'] ? <Sparkles size={12} className="animate-spin" /> : <Sparkles size={12} />}
                             <span>{isRefining['influencer'] ? 'Mejorando...' : 'Optimizar Redacción'}</span>
                          </button>
                        </div>
                        <textarea 
                          placeholder="Ej: Alguien carismático, joven, que le guste el deporte..."
                          className="w-full bg-gray-50 rounded-2xl p-4 border border-gray-100 focus:border-purple-600 outline-none text-sm font-bold text-airbnb-dark min-h-[60px] resize-none transition-all"
                          value={formData.idealInfluencer}
                          onChange={(e) => setFormData({...formData, idealInfluencer: e.target.value})}
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between pl-1">
                          <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest">6. ¿Cómo te gustaría que sea el video?</label>
                          <button type="button" onClick={() => refineText('content', formData.contentDescription)}
                            disabled={isRefining['content'] || formData.contentDescription.length < 5}
                            className={`flex items-center gap-1.5 px-3 py-1 bg-white border-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                              isRefining['content'] ? 'text-purple-300 border-purple-50' : 'text-purple-600 border-purple-100 hover:bg-purple-50'
                            }`}>
                             {isRefining['content'] ? <Sparkles size={12} className="animate-spin" /> : <Sparkles size={12} />}
                             <span>{isRefining['content'] ? 'Mejorando...' : 'Optimizar Redacción'}</span>
                          </button>
                        </div>
                        <textarea 
                          placeholder="Ej: Quiero que muestren cómo preparan el café y lo rico que es..."
                          className="w-full bg-gray-50 rounded-2xl p-4 border border-gray-100 focus:border-purple-600 outline-none text-sm font-bold text-airbnb-dark min-h-[60px] resize-none transition-all shadow-sm"
                          value={formData.contentDescription}
                          onChange={(e) => setFormData({...formData, contentDescription: e.target.value})}
                        />
                      </div>

                      <div className="space-y-5">
                        <div className="flex justify-between items-end pl-1">
                          <label className="text-xs font-black text-airbnb-dark uppercase tracking-widest">7. Inversión estimada</label>
                          <div className="text-right">
                             <div className="text-3xl font-black text-airbnb-dark">S/ {formData.budget.toLocaleString()}</div>
                             <div className="text-[8px] font-black uppercase text-purple-600 tracking-widest">Presupuesto sugerido</div>
                          </div>
                        </div>
                        <div className="relative h-2 bg-gray-100 rounded-full group">
                           <input type="range" min="50" max="10000" step="50" className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
                            value={formData.budget} onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value)})} />
                           <div className="absolute top-0 left-0 h-full bg-purple-600 rounded-full" style={{ width: `${((formData.budget - 50) / 9950) * 100}%` }} />
                           <div className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-4 border-purple-600 rounded-full shadow-lg" style={{ left: `calc(${((formData.budget - 50) / 9950) * 100}% - 10px)` }} />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                           {BUDGET_CHIPS.slice(0, 3).map((chip) => (
                             <button key={chip.value} type="button" onClick={() => setFormData({...formData, budget: chip.value})}
                               className={`py-2 px-1 rounded-xl border-2 transition-all text-center ${
                                 formData.budget === chip.value ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-gray-50 text-gray-400'
                               }`}>
                               <div className="text-[11px] font-black">{chip.label}</div>
                               <div className="text-[7px] font-black uppercase tracking-tighter opacity-70">{chip.sub}</div>
                             </button>
                           ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="pt-4 space-y-4">
                  <button 
                    type="submit"
                    disabled={
                      step === 1 ? (!formData.category || !formData.location || formData.goals.length === 0) : step === 2 && formData.platforms.length === 0
                    }
                    className="w-full h-14 rounded-2xl bg-airbnb-dark text-white font-black text-base shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:grayscale"
                  >
                    {step === 1 ? 'Continuar' : 'Ver Recomendaciones'}
                    <ChevronRight size={20} />
                  </button>
                  
                  {step > 1 && (
                    <button type="button" onClick={() => setStep(step - 1)}
                      className="w-full text-airbnb-gray font-black text-xs uppercase tracking-widest hover:text-airbnb-dark transition-colors">
                      Volver
                    </button>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

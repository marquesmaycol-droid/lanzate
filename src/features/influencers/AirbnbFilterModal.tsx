import React, { useState, useEffect } from 'react';
import { X, Star, Check } from 'lucide-react';

interface AirbnbFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredCount: number;
  
  // Filter States
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  
  priceMin: number;
  setPriceMin: (price: number) => void;
  priceMax: number;
  setPriceMax: (price: number) => void;
  
  selectedPlatform: string[];
  setSelectedPlatform: (plat: string[]) => void;
  
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  
  selectedSpecialty: string;
  setSelectedSpecialty: (spec: string) => void;
  
  selectedMinRating: string;
  setSelectedMinRating: (rat: string) => void;
  
  selectedEngagement: string;
  setSelectedEngagement: (eng: string) => void;
  
  selectedMinCampaigns: string;
  setSelectedMinCampaigns: (camp: string) => void;
  
  onClearAll: () => void;
}

export default function AirbnbFilterModal({
  isOpen,
  onClose,
  filteredCount,
  
  selectedSize,
  setSelectedSize,
  
  priceMin,
  setPriceMin,
  priceMax,
  setPriceMax,
  
  selectedPlatform,
  setSelectedPlatform,
  
  selectedLocation,
  setSelectedLocation,
  
  selectedSpecialty,
  setSelectedSpecialty,
  
  selectedMinRating,
  setSelectedMinRating,
  
  selectedEngagement,
  setSelectedEngagement,
  
  selectedMinCampaigns,
  setSelectedMinCampaigns,
  
  onClearAll
}: AirbnbFilterModalProps) {
  
  // Temporary states for saving on "Mostrar resultados" click
  const [tempParams, setTempParams] = useState({
    size: selectedSize,
    pMin: priceMin,
    pMax: priceMax,
    plat: selectedPlatform, // now string[]
    loc: selectedLocation,
    spec: selectedSpecialty,
    rat: selectedMinRating,
    eng: selectedEngagement,
    camp: selectedMinCampaigns
  });

  // Sync temp variables with state when opening
  useEffect(() => {
    if (isOpen) {
      setTempParams({
        size: selectedSize,
        pMin: priceMin,
        pMax: priceMax,
        plat: selectedPlatform,
        loc: selectedLocation,
        spec: selectedSpecialty,
        rat: selectedMinRating,
        eng: selectedEngagement,
        camp: selectedMinCampaigns
      });
    }
  }, [isOpen, selectedPlatform, selectedSize, priceMin, priceMax, selectedLocation, selectedSpecialty, selectedMinRating, selectedEngagement, selectedMinCampaigns]);

  if (!isOpen) return null;

  const handleApply = () => {
    setSelectedSize(tempParams.size);
    setPriceMin(tempParams.pMin);
    setPriceMax(tempParams.pMax);
    setSelectedPlatform(tempParams.plat);
    setSelectedLocation(tempParams.loc);
    setSelectedSpecialty(tempParams.spec);
    setSelectedMinRating(tempParams.rat);
    setSelectedEngagement(tempParams.eng);
    setSelectedMinCampaigns(tempParams.camp);
    onClose();
  };

  const handleClear = () => {
    setTempParams({
      size: 'Todos',
      pMin: 50,
      pMax: 1000,
      plat: ['Todas'],
      loc: 'Todas',
      spec: 'Todas',
      rat: 'Todos',
      eng: 'Todos',
      camp: 'Todos'
    });
    // Triggers immediate clear of applied logic too
    onClearAll();
  };

  // Pre-calculated distribution height percentages for the price histogram
  // Representing a beautiful bell curve curve of pricing distribution (like in Airbnb)
  const histogramHeights = [
    5, 12, 18, 25, 40, 52, 60, 78, 88, 95, 
    92, 84, 76, 68, 55, 48, 38, 28, 20, 15, 
    10, 8, 5, 4, 3, 2, 1, 1
  ];

  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full h-[90vh] md:h-auto md:max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in-50 zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-150 flex items-center justify-between">
          <button 
            type="button"
            onClick={onClose}
            className="p-1 px-1.5 hover:bg-gray-100 rounded-full transition-colors text-airbnb-dark"
          >
            <X size={18} />
          </button>
          <span className="text-sm font-black text-airbnb-dark tracking-tight">Filtros</span>
          <div className="w-8" /> {/* Balance */}
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Section 1: Tipo de creador (Alojamiento) */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-airbnb-dark">Tipo de creador</h3>
            <p className="text-xs font-semibold text-gray-400">Selecciona el tamaño de audiencia que buscas para tu campaña.</p>
            <div className="grid grid-cols-3 border border-gray-200 rounded-xl overflow-hidden divide-x divide-gray-200 bg-gray-50/50 p-1">
              {[
                { key: 'Todos', label: 'Cualquier tipo' },
                { key: 'Micro (<30k)', label: 'Creador Micro' },
                { key: 'Macro (>100k)', label: 'Creador Macro' }
              ].map((item) => {
                const isActive = tempParams.size === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTempParams(prev => ({ ...prev, size: item.key }))}
                    className={`py-3 text-xs font-bold transition-all text-center rounded-lg ${
                      isActive 
                        ? 'bg-white text-airbnb-dark shadow-sm font-black border border-gray-100' 
                        : 'text-gray-500 hover:text-airbnb-dark hover:bg-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-gray-150" />

          {/* Section 2: Price range with beautiful Airbnb histogram */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-airbnb-dark">Rango de precios</h3>
            <p className="text-xs font-semibold text-gray-400">Precio del contrato (incluye todas las tarifas de publicación e impuestos).</p>
            
            {/* Histogram visualization */}
            <div className="relative pt-6 h-24 flex items-end">
              <div className="w-full flex items-end justify-between px-2 h-16">
                {histogramHeights.map((ht, idx) => {
                  // Calculate corresponding price at this column index
                  const colPrice = 50 + (idx * 34); // S/.50 to S/.1000
                  const isHighlighted = colPrice >= tempParams.pMin && colPrice <= tempParams.pMax;
                  return (
                    <div 
                      key={idx} 
                      className={`flex-1 mx-[1px] rounded-t-xs transition-colors duration-200`}
                      style={{ 
                        height: `${ht}%`,
                        backgroundColor: isHighlighted ? '#F43F5E' : '#E4E4E4'
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Slider control inputs - Stacked row sliders for precise touch/tablet control */}
            <div className="space-y-4 pt-3 pb-2 font-sans">
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center pr-1">
                  <span className="text-xs font-black text-airbnb-dark uppercase tracking-wider">Tarifa de Inicio Mínima:</span>
                  <span className="text-xs font-black text-[#F43F5E] bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">S/. {tempParams.pMin.toLocaleString()}</span>
                </div>
                <input 
                  type="range"
                  min="50"
                  max="5000"
                  step="50"
                  className="w-full select-none accent-[#F43F5E] cursor-pointer h-2 bg-gray-100 rounded-lg appearance-none"
                  value={tempParams.pMin}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setTempParams(prev => ({ ...prev, pMin: Math.min(val, prev.pMax - 50) }));
                  }}
                />
              </div>

              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center pr-1">
                  <span className="text-xs font-black text-airbnb-dark uppercase tracking-wider">Tarifa de Cobertura Máxima:</span>
                  <span className="text-xs font-black text-[#5B21B6] bg-violet-50 px-2 py-0.5 rounded-full border border-violet-100">S/. {tempParams.pMax.toLocaleString()}</span>
                </div>
                <input 
                  type="range"
                  min="50"
                  max="10000"
                  step="50"
                  className="w-full select-none accent-[#5B21B6] cursor-pointer h-2 bg-gray-100 rounded-lg appearance-none"
                  value={tempParams.pMax}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setTempParams(prev => ({ ...prev, pMax: Math.max(val, prev.pMin + 50) }));
                  }}
                />
              </div>
            </div>

            {/* Formatted Text boxes converted into real, interactive inputs for Min / Max prices styled like Airbnb */}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="border border-gray-200 rounded-2xl p-3 flex flex-col text-left focus-within:border-black focus-within:ring-1 focus-within:ring-black transition bg-white">
                <label className="text-[9px] font-black uppercase text-gray-400 tracking-wider block mb-0.5">Mínimo S/.</label>
                <div className="flex items-center gap-1 text-airbnb-dark font-black">
                  <span className="text-xs text-gray-400 select-none font-bold">S/.</span>
                  <input
                    type="number"
                    min="50"
                    max="10000"
                    step="50"
                    value={tempParams.pMin}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value) || 0);
                      setTempParams(prev => ({ ...prev, pMin: Math.min(val, prev.pMax - 50) }));
                    }}
                    className="w-full bg-transparent outline-none border-0 text-sm font-black p-0 focus:ring-0 focus:outline-none"
                  />
                </div>
              </div>
              <div className="border border-gray-200 rounded-2xl p-3 flex flex-col text-left focus-within:border-black focus-within:ring-1 focus-within:ring-black transition bg-white">
                <label className="text-[9px] font-black uppercase text-gray-400 tracking-wider block mb-0.5">Máximo S/.</label>
                <div className="flex items-center gap-1 text-airbnb-dark font-black">
                  <span className="text-xs text-gray-400 select-none font-bold">S/.</span>
                  <input
                    type="number"
                    min="50"
                    max="15000"
                    step="50"
                    value={tempParams.pMax}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value) || 0);
                      setTempParams(prev => ({ ...prev, pMax: Math.max(val, prev.pMin + 50) }));
                    }}
                    className="w-full bg-transparent outline-none border-0 text-sm font-black p-0 focus:ring-0 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-150" />

          {/* Section 3: Redes / Plataformas */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-airbnb-dark">Plataformas activas</h3>
            <div className="flex flex-wrap gap-2">
              {['Todas', 'TikTok', 'Instagram', 'YouTube', 'Facebook'].map((p) => {
                const isActive = tempParams.plat.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setTempParams(prev => {
                        let nextPlats = [...prev.plat];
                        if (p === 'Todas') {
                          nextPlats = ['Todas'];
                        } else {
                          // Remove 'Todas' if present
                          nextPlats = nextPlats.filter(item => item !== 'Todas');
                          if (nextPlats.includes(p)) {
                            // Toggle off
                            nextPlats = nextPlats.filter(item => item !== p);
                          } else {
                            // Toggle on
                            nextPlats.push(p);
                          }
                          // If nothing is selected, default back to 'Todas'
                          if (nextPlats.length === 0) {
                            nextPlats = ['Todas'];
                          }
                        }
                        return { ...prev, plat: nextPlats };
                      });
                    }}
                    className={`px-4 py-2 text-xs font-bold rounded-full transition-all border flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-black text-white border-black font-black'
                        : 'bg-white text-airbnb-gray border-gray-200 hover:border-airbnb-dark'
                    }`}
                  >
                    {isActive && p !== 'Todas' && <Check size={12} className="text-white" />}
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-gray-150" />

          {/* Section 4: Categoría / Especialidad */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-airbnb-dark">Ubicación y especialidad</h3>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Zona / Ubicación</label>
              <div className="flex flex-wrap gap-2">
                {['Todas', 'Cusco', 'Lima', 'Arequipa', 'Trujillo', 'Piura', 'Chiclayo', 'Iquitos', 'Huancayo', 'Puno', 'Tacna'].map((l) => {
                  const isActive = tempParams.loc === l;
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setTempParams(prev => ({ ...prev, loc: l }))}
                      className={`px-4 py-2 text-xs font-bold rounded-full transition-all border ${
                        isActive
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-airbnb-gray border-gray-200 hover:border-airbnb-dark'
                      }`}
                    >
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Categoría de contenido</label>
              <div className="flex flex-wrap gap-2">
                {['Todas', 'Moda', 'Comida', 'Artesanías', 'Turismo', 'Belleza', 'Bienestar'].map((s) => {
                  const isActive = tempParams.spec === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setTempParams(prev => ({ ...prev, spec: s }))}
                      className={`px-4 py-2 text-xs font-bold rounded-full transition-all border ${
                        isActive
                          ? 'bg-[#F43F5E] text-white border-[#F43F5E]'
                          : 'bg-white text-airbnb-gray border-gray-200 hover:border-airbnb-dark'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-150" />

          {/* Section 5: Calificación mínima star rating & metrics */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-airbnb-dark">Métricas de calidad</h3>
            
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Calificación Mínima</span>
              <div className="flex flex-wrap gap-1.5">
                {['Todos', '4.6', '4.7', '4.8', '4.9'].map((rat) => {
                  const isActive = tempParams.rat === rat;
                  return (
                    <button 
                      key={rat}
                      type="button"
                      onClick={() => setTempParams(prev => ({ ...prev, rat }))}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                        isActive 
                          ? 'bg-black text-white border-black font-black' 
                          : 'bg-gray-50 border-gray-100 text-airbnb-gray hover:border-gray-200'
                      }`}
                    >
                      {rat === 'Todos' ? rat : `${rat} ★`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Tasa de Engagement</span>
              <div className="flex flex-wrap gap-1.5">
                {['Todos', 'Alto (6%-8%)', 'Excelente (>8%)', 'Inigualable (>10%)'].map((eng) => {
                  const isActive = tempParams.eng === eng;
                  return (
                    <button 
                      key={eng}
                      type="button"
                      onClick={() => setTempParams(prev => ({ ...prev, eng }))}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                        isActive 
                          ? 'bg-[#F43F5E] text-white border-[#F43F5E] font-black' 
                          : 'bg-gray-50 border-gray-100 text-airbnb-gray hover:border-gray-200'
                      }`}
                    >
                      {eng}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-4 md:px-6 py-4 border-t border-gray-150 flex items-center justify-between bg-white bg-opacity-95">
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-black underline hover:text-[#F43F5E] text-airbnb-gray transition shrink-0"
          >
            Limpiar filtros
          </button>
          
          <button
            type="button"
            onClick={handleApply}
            className="px-4 md:px-6 py-3 md:py-3.5 lanzate-gradient text-white text-[10px] sm:text-xs font-black uppercase tracking-wider rounded-xl shadow-lg hover:opacity-95 transition active:scale-97"
          >
            Ver {filteredCount} {filteredCount === 1 ? 'perfil' : 'perfiles'}
          </button>
        </div>

      </div>
    </div>
  );
}

import React from 'react';

interface BudgetSliderProps {
  value: number;
  onChange: (val: number) => void;
}

export default function BudgetSlider({ value, onChange }: BudgetSliderProps) {
  return (
    <div className="w-full">
      {/* Header with Amount */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-[11px] font-bold text-wizard-navy uppercase tracking-wider ml-1" style={{ letterSpacing: '0.05em' }}>
            5. INVERSIÓN ESTIMADA
          </h3>
        </div>
        <div className="text-right flex flex-col items-end">
          <span className="text-[28px] font-extrabold text-wizard-navy leading-none">
            S/ {value.toLocaleString('es-PE')}
          </span>
          <span className="text-[10px] font-bold text-wizard-primary uppercase mt-1 tracking-wider bg-purple-50 px-2 py-0.5 rounded-full">
            Presupuesto Sugerido
          </span>
        </div>
      </div>

      {/* Slider */}
      <div className="relative w-full h-2 mb-8">
        <input 
          type="range" 
          min="50" 
          max="10000" 
          step="50" 
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full absolute top-0 left-0 h-2 appearance-none bg-gray-200 rounded-full outline-none z-10"
          style={{
            background: `linear-gradient(to right, #7C3AED 0%, #7C3AED ${(value/10000)*100}%, #E5E7EB ${(value/10000)*100}%, #E5E7EB 100%)`
          }}
        />
        <style dangerouslySetInnerHTML={{__html: `
          input[type=range]::-webkit-slider-thumb {
            appearance: none;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #7C3AED;
            cursor: pointer;
            box-shadow: 0 0 0 4px #F4F0FE;
            transition: all 0.1s ease;
          }
          input[type=range]::-webkit-slider-thumb:hover {
            transform: scale(1.1);
          }
        `}} />
      </div>

      {/* Reference Cards */}
      <div className="grid grid-cols-3 gap-3">
        <button onClick={() => onChange(50)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 50</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Mínimo</span>
        </button>
        <button onClick={() => onChange(1500)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 1,500</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Campaña Media</span>
        </button>
        <button onClick={() => onChange(10000)} className="p-3 border border-gray-200 rounded-2xl text-center hover:border-wizard-primary hover:bg-purple-50 transition-colors">
          <span className="block text-[14px] font-bold text-wizard-navy">S/ 10,000</span>
          <span className="block text-[10px] font-semibold text-wizard-gray uppercase mt-1">Máximo Posible</span>
        </button>
      </div>
    </div>
  );
}
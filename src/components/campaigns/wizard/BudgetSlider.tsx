import React from 'react';

interface BudgetSliderProps {
  value: number;
  onChange: (val: number) => void;
}

/**
 * Balanced non-linear price steps from S/ 50 up to > S/ 5,000.
 * Gives fine-grained control in lower ranges (50, 100, 150...) without
 * cramming them into the first 5% of the slider track.
 */
const PRICE_STEPS = [
  50, 100, 150, 250, 400, 600, 900, 1200, 1800, 2500, 3500, 5000, 6000,
];

const QUICK_PRESETS = [
  { value: 100, label: 'Video inicial' },
  { value: 600, label: 'Pack ligero' },
  { value: 1800, label: 'Campaña media' },
  { value: 6000, label: 'Gran alcance', display: 'Más de S/ 5,000' },
];

function getClosestStepIndex(val: number): number {
  let closestIdx = 0;
  let minDiff = Infinity;
  PRICE_STEPS.forEach((step, idx) => {
    const diff = Math.abs(step - val);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = idx;
    }
  });
  return closestIdx;
}

function formatPriceLabel(val: number): string {
  if (val > 5000) return 'Más de S/ 5,000';
  return `S/ ${val.toLocaleString('es-PE')}`;
}

export default function BudgetSlider({ value, onChange }: BudgetSliderProps) {
  const stepIndex = getClosestStepIndex(value);
  const maxIndex = PRICE_STEPS.length - 1;
  const percent = (stepIndex / maxIndex) * 100;

  return (
    <div className="w-full">
      {/* Header with Amount */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3
            className="text-[11px] font-bold text-[#1E1E24] uppercase tracking-wider ml-1"
            style={{ letterSpacing: '0.05em' }}
          >
            5. INVERSIÓN ESTIMADA
          </h3>
        </div>
        <div className="text-right flex flex-col items-end ml-auto">
          <span className="text-2xl sm:text-[26px] font-extrabold text-[#1E1E24] leading-none tabular-nums">
            {formatPriceLabel(PRICE_STEPS[stepIndex])}
          </span>
          <span className="text-[10px] font-bold text-[#ED1E79] uppercase mt-1.5 tracking-wider bg-[#FDF2F7] px-2.5 py-0.5 rounded-full whitespace-nowrap">
            Presupuesto sugerido
          </span>
        </div>
      </div>

      {/* Stepped Smooth Slider */}
      <div className="relative w-full h-2 mb-7">
        <input
          type="range"
          min={0}
          max={maxIndex}
          step={1}
          value={stepIndex}
          onChange={(e) => onChange(PRICE_STEPS[Number(e.target.value)])}
          className="w-full absolute top-0 left-0 h-2 appearance-none bg-[#E5E7EB] rounded-full outline-none z-10 cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ED1E79 0%, #5C2483 ${percent}%, #E5E7EB ${percent}%, #E5E7EB 100%)`,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
          input[type=range]::-webkit-slider-thumb {
            appearance: none;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: #ED1E79;
            cursor: pointer;
            box-shadow: 0 0 0 4px #FDF2F7;
            transition: transform 0.12s ease;
          }
          input[type=range]::-webkit-slider-thumb:hover {
            transform: scale(1.1);
          }
        `,
          }}
        />
      </div>

      {/* Balanced Reference Presets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {QUICK_PRESETS.map((preset) => {
          const active = PRICE_STEPS[stepIndex] === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onChange(preset.value)}
              className={`p-3 rounded-2xl text-center transition-all cursor-pointer border ${
                active
                  ? 'border-[#ED1E79] bg-[#FDF2F7] shadow-xs'
                  : 'border-[#E5E7EB] bg-white hover:border-[#ED1E79]/40 hover:bg-[#FDF2F7]/40'
              }`}
            >
              <span className="block text-[13px] font-extrabold text-[#1E1E24] tabular-nums">
                {preset.display || `S/ ${preset.value.toLocaleString('es-PE')}`}
              </span>
              <span className="block text-[10px] font-semibold text-[#52525B] mt-0.5">
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { Check } from 'lucide-react';

interface StepperProps {
  currentStep: number;
  totalSteps: number;
}

export default function Stepper({ currentStep, totalSteps }: StepperProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0">
          <div 
            className="h-full bg-purple-600 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          />
        </div>
        
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === currentStep;
          const isPast = stepNumber < currentStep;
          
          return (
            <div key={stepNumber} className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${isActive ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : isPast ? 'bg-purple-600 text-white' : 'bg-white text-gray-400 border-2 border-gray-200'}`}>
                {isPast ? <Check size={18} strokeWidth={3} /> : stepNumber}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
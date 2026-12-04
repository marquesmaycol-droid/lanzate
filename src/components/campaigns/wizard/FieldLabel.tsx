import React from 'react';

interface FieldLabelProps {
  text: string;
}

export default function FieldLabel({ text }: FieldLabelProps) {
  return (
    <h3 className="text-[11px] font-bold text-wizard-navy uppercase tracking-wider mb-2.5 ml-1" style={{ letterSpacing: '0.05em' }}>
      {text}
    </h3>
  );
}
interface FieldLabelProps {
  text: string;
  htmlFor?: string;
}

export default function FieldLabel({ text, htmlFor }: FieldLabelProps) {
  const classes =
    'block text-[11px] font-bold text-wizard-navy uppercase tracking-wider mb-2.5 ml-1';

  if (htmlFor) {
    return (
      <label htmlFor={htmlFor} className={classes} style={{ letterSpacing: '0.05em' }}>
        {text}
      </label>
    );
  }

  return (
    <h3 className={classes} style={{ letterSpacing: '0.05em' }}>
      {text}
    </h3>
  );
}

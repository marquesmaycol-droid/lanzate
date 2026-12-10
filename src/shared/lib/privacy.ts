/**
 * Client-side mirror of privacy & anti-contact validation helpers.
 */

const CONTACT_BLOCK_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /@/i, reason: 'No incluyas usuarios (@) en este campo.' },
  {
    pattern: /(https?:\/\/|www\.|\.(com|pe|net|org|io|lat|ly|link|me)\b)/i,
    reason: 'No incluyas enlaces ni sitios web externos (http, .com, .lat).',
  },
  {
    pattern: /\b\d(?:[\s\-().]*\d){6,10}\b/,
    reason: 'No incluyas números telefónicos ni de WhatsApp (7 a 11 dígitos).',
  },
  {
    pattern: /\b(instagram|insta|ig|tiktok|tik\s*tok|whatsapp|wsp|wasap|celular|cel|tel[eé]fono|n[uú]mero|escr[ií]beme|cont[aá]ctame)\b/i,
    reason: 'Evita mencionar redes sociales o contacto externo (Instagram, IG, TikTok, WhatsApp, celular).',
  },
];

export function validateAntiContactText(text?: string): { ok: boolean; error?: string; clean: string } {
  const clean = (text || '').trim();
  if (!clean) return { ok: true, clean: '' };

  for (const rule of CONTACT_BLOCK_PATTERNS) {
    if (rule.pattern.test(clean)) {
      return { ok: false, error: rule.reason, clean };
    }
  }
  return { ok: true, clean };
}

export function buildDisplayAlias(fullName?: string, id?: string): string {
  const cleanName = (fullName || '').trim().replace(/\s+/g, ' ');
  const parts = cleanName.split(' ').filter(Boolean);
  const shortTag = String(id || '0000')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(-4)
    .toUpperCase()
    .padStart(4, '0');

  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1][0].toUpperCase()}. · Creador #${shortTag}`;
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return `${parts[0]} · Creador #${shortTag}`;
  }
  return `Creador #${shortTag}`;
}

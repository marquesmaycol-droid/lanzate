import { BRAND_CONFIG } from './brand';

export const LEGAL_CONFIG = {
  brandName: 'Lánzate Perú',
  legalVersion: '2026-12-14-v1',
  lastUpdatedDisplay: '14 de diciembre de 2026',
  // Completa razón social, RUC y dirección exacta antes de emitir comprobantes o iniciar operaciones comerciales formales.
  operatorName: 'Lánzate Perú (Titular del Banco de Datos Personales)',
  ruc: 'En trámite / Por asignar',
  fiscalAddress: 'Lima Metropolitana, República del Perú',
  privacyEmail: 'privacidad@lanzateperu.com',
  legalEmail: 'legal@lanzateperu.com',
  supportWhatsappDisplay: BRAND_CONFIG.whatsappDisplay,
  supportWhatsappUrl: BRAND_CONFIG.whatsappUrl,
  escrowAccountDisplay: 'Yape / Plin oficial: 930 947 612',
  minAge: 18,
  brandReviewDays: 5,
  claimResponseBusinessDays: 15,
  jurisdiction: 'Leyes de la República del Perú · Distrito Judicial de Lima',
  anpdAuthority: 'Autoridad Nacional de Protección de Datos Personales (MINJUSDH — Perú)',
  indecopiAuthority: 'Instituto Nacional de Defensa de la Competencia y de la Protección de la Propiedad Intelectual (INDECOPI)',
} as const;

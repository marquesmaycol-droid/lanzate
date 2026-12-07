export const BRAND_CONFIG = {
  whatsappPhone: '51930947612',
  whatsappDisplay: '+51 930 947 612',
  whatsappUrl: 'https://wa.me/51930947612',
};

export function getWhatsAppSupportUrl(message?: string): string {
  if (!message) return BRAND_CONFIG.whatsappUrl;
  return `${BRAND_CONFIG.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

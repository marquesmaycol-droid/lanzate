/**
 * Decoupled notification service for new creator and campaign leads.
 * Reads optional WEBHOOK_URL (Make, n8n, Google Apps Script) and
 * TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID from environment variables.
 * Never throws so lead capture succeeds even if external channels fail.
 */

async function postWebhook(event: string, data: Record<string, any>): Promise<void> {
  const webhookUrl = process.env.WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        timestamp: new Date().toISOString(),
        data,
      }),
    });
    if (!res.ok) {
      console.warn(`[notificationService] Webhook responded with ${res.status}`);
    }
  } catch (err) {
    console.warn('[notificationService] Failed to send webhook:', err);
  }
}

async function sendTelegramMessage(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });
    if (!res.ok) {
      console.warn(`[notificationService] Telegram responded with ${res.status}`);
    }
  } catch (err) {
    console.warn('[notificationService] Failed to send Telegram message:', err);
  }
}

function sanitizeForNotification(record: Record<string, any>): Record<string, any> {
  const {
    password_hash: _ph,
    payoutAccount: _pa,
    payout_account: _pa2,
    payoutMethod: _pm,
    payout_method: _pm2,
    ...safe
  } = record || {};
  return safe;
}

export const notificationService = {
  notifyNewCreator(creator: Record<string, any>): void {
    const platforms = Array.isArray(creator.platforms) ? creator.platforms.join(', ') : '-';
    const message = [
      'Nuevo Creador Registrado',
      `Nombre: ${creator.name || '-'} (@${creator.handle || '-'})`,
      `Region: ${creator.location || '-'} | Nicho: ${creator.specialty || '-'}`,
      `Plataformas: ${platforms} | Seguidores: ${creator.followers || '-'}`,
      `Tarifa: ${creator.priceRange || '-'}`,
    ].join('\n');

    void postWebhook('creator.registered', sanitizeForNotification(creator));
    void sendTelegramMessage(message);
  },

  notifyNewCampaign(campaign: Record<string, any>): void {
    const platforms = Array.isArray(campaign.target_platforms)
      ? campaign.target_platforms.join(', ')
      : '-';
    const message = [
      'Nueva Solicitud de Campana',
      `Negocio: ${campaign.brand_name || 'Sin nombre'} (${campaign.brand_social || '-'})`,
      `Rubro: ${campaign.product_service || campaign.category || '-'} | Region: ${campaign.region || '-'}`,
      `Objetivo: ${campaign.objective || '-'} | Presupuesto: S/ ${campaign.estimated_budget ?? '-'}`,
      `Plataformas: ${platforms}`,
    ].join('\n');

    void postWebhook('campaign.created', sanitizeForNotification(campaign));
    void sendTelegramMessage(message);
  },

  notifyNewLegalClaim(claim: Record<string, any>): void {
    const message = [
      'Nuevo Registro - Libro de Reclamaciones',
      `Codigo: ${claim.claimCode || '-'} (${String(claim.claimType || 'reclamo').toUpperCase()})`,
      `Servicio: ${claim.serviceDescription || '-'}`,
      `Fecha: ${claim.createdAt || '-'}`,
    ].join('\n');

    void postWebhook('legal.claim_created', {
      id: claim.id,
      claimCode: claim.claimCode,
      claimType: claim.claimType,
      serviceDescription: claim.serviceDescription,
      createdAt: claim.createdAt,
    });
    void sendTelegramMessage(message);
  },
};


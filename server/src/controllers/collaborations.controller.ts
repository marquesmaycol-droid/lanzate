import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { collaborationsRepository, CollaborationRecord } from '../repositories/collaborations.repository.js';
import { leadsRepository } from '../repositories/leads.repository.js';
import { buildDisplayAlias, validateAntiContactText } from '../lib/privacy.js';

async function getOwnedBrandCampaigns(user: NonNullable<AuthRequest['user']>): Promise<any[]> {
  return leadsRepository.lookupBusinessCampaigns({
    campaignId: user.id,
    whatsapp: user.whatsapp,
    email: user.email,
  });
}

function maskCollabForBrand(col: CollaborationRecord, creatorRecord?: any) {
  const unlocked =
    col.escrowStatus === 'verified' ||
    col.escrowStatus === 'released';
  if (unlocked) {
    return {
      ...col,
      creatorName: creatorRecord?.name || col.creatorName,
      creatorDisplayName: creatorRecord?.name || col.creatorName,
      creatorHandle: creatorRecord?.handle || col.creatorHandle,
      creatorSocialUrl: creatorRecord?.socialUrl || '',
      creatorAvatarUrl: creatorRecord?.avatarUrl || '',
      identityProtected: false,
    };
  }
  const alias = buildDisplayAlias(col.creatorName, col.creatorId);
  return {
    ...col,
    creatorName: alias,
    creatorDisplayName: alias,
    creatorHandle: '',
    creatorSocialUrl: undefined,
    creatorAvatarUrl: creatorRecord?.avatarUrl || '',
    identityProtected: true,
  };
}

export const listCollaborations = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: 'Autenticación requerida.' });
    }

    const creatorId = typeof req.query.creatorId === 'string' ? req.query.creatorId.trim() : '';
    const campaignIdsRaw =
      typeof req.query.campaignIds === 'string' ? req.query.campaignIds.trim() : '';

    if (creatorId) {
      if (user.role !== 'influencer' || user.id !== creatorId) {
        return res.status(403).json({
          success: false,
          error: 'No tienes permiso para ver las postulaciones de otro creador.',
        });
      }
      const data = await collaborationsRepository.listByCreatorId(creatorId);
      return res.json({ success: true, data });
    }

    if (campaignIdsRaw) {
      if (user.role !== 'entrepreneur') {
        return res.status(403).json({
          success: false,
          error: 'Solo la marca propietaria puede consultar sus colaboraciones.',
        });
      }
      const requestedIds = campaignIdsRaw
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      const owned = await getOwnedBrandCampaigns(user);
      const ownedSet = new Set(owned.map((c) => c.id));
      const allowedIds = requestedIds.filter((id) => ownedSet.has(id));
      if (allowedIds.length === 0 && requestedIds.length > 0) {
        return res.status(403).json({
          success: false,
          error: 'No tienes acceso a esas campañas.',
        });
      }
      const [data, creators] = await Promise.all([
        collaborationsRepository.listByCampaignIds(allowedIds),
        leadsRepository.listCreators(),
      ]);
      const creatorMap = new Map(creators.map((c: any) => [c.id, c]));
      return res.json({
        success: true,
        data: data.map((col) => maskCollabForBrand(col, creatorMap.get(col.creatorId))),
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Se requiere creatorId o campaignIds para consultar colaboraciones.',
    });
  } catch (err) {
    next(err);
  }
};

export const createCollaboration = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: 'Inicia sesión para continuar.' });
    }

    const { campaignId, creatorId, initiatedBy, applicationMessage, message } = req.body || {};

    if (user.role === 'influencer') {
      if (initiatedBy === 'business') {
        return res.status(403).json({ success: false, error: 'Acción solo disponible para marcas.' });
      }
      const targetCreatorId = String(creatorId || user.id);
      if (targetCreatorId !== user.id) {
        return res.status(403).json({
          success: false,
          error: 'No puedes postular en nombre de otro creador.',
        });
      }
      if (!campaignId) {
        return res.status(400).json({ success: false, error: 'Selecciona una campaña válida.' });
      }

      const rawPitch = typeof applicationMessage === 'string'
        ? applicationMessage
        : typeof message === 'string'
          ? message
          : '';
      if (rawPitch.trim().length > 280) {
        return res.status(400).json({
          success: false,
          error: 'Tu nota de postulación no debe superar los 280 caracteres.',
        });
      }
      const pitchCheck = validateAntiContactText(rawPitch);
      if (!pitchCheck.ok) {
        return res.status(400).json({
          success: false,
          error: pitchCheck.error,
        });
      }

      const [creator, campaign] = await Promise.all([
        leadsRepository.getCreatorById(user.id),
        leadsRepository.getCampaignById(String(campaignId)),
      ]);
      if (!creator || !campaign) {
        return res.status(404).json({ success: false, error: 'Campaña o creador no encontrado.' });
      }

      const result = await collaborationsRepository.createOrInvite({
        campaignId: campaign.id,
        campaignTitle: campaign.title || campaign.brand_name || 'Campaña',
        brandName: campaign.brand_name || campaign.title || 'Marca',
        creatorId: creator.id,
        creatorName: creator.name,
        creatorHandle: creator.handle || 'creador',
        creatorSpecialty: creator.specialty,
        creatorLocation: creator.location,
        agreedPrice: Number(creator.priceMin || 150),
        applicationMessage: pitchCheck.clean || undefined,
        initiatedBy: 'creator',
      });

      return res.status(result.created ? 201 : 200).json({
        success: true,
        data: result.record,
      });
    }

    if (user.role === 'entrepreneur') {
      if (!campaignId || !creatorId) {
        return res.status(400).json({
          success: false,
          error: 'Faltan datos de campaña o creador.',
        });
      }

      const owned = await getOwnedBrandCampaigns(user);
      const campaign = owned.find((c) => c.id === campaignId);
      if (!campaign) {
        return res.status(403).json({
          success: false,
          error: 'No puedes asignar creadores a una campaña que no te pertenece.',
        });
      }

      const creator = await leadsRepository.getCreatorById(String(creatorId));
      if (!creator) {
        return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
      }

      const result = await collaborationsRepository.createOrInvite({
        campaignId: campaign.id,
        campaignTitle: campaign.title || campaign.brand_name || 'Campaña',
        brandName: campaign.brand_name || campaign.title || 'Marca',
        creatorId: creator.id,
        creatorName: creator.name,
        creatorHandle: creator.handle || 'creador',
        creatorSpecialty: creator.specialty,
        creatorLocation: creator.location,
        agreedPrice: Number(creator.priceMin || 150),
        initiatedBy: 'business',
      });

      return res.status(result.created ? 201 : 200).json({
        success: true,
        data: maskCollabForBrand(result.record, creator),
      });
    }

    return res.status(403).json({ success: false, error: 'Rol no autorizado.' });
  } catch (err) {
    next(err);
  }
};

export const updateCollaborationAction = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: 'Autenticación requerida.' });
    }

    const id = req.params.id;
    const { action, videoUrl, feedbackNote, paymentReference, paymentProofUrl } = req.body || {};

    if (!id || !action) {
      return res.status(400).json({ success: false, error: 'Acción inválida.' });
    }

    const existing = await collaborationsRepository.getById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Colaboración no encontrada.' });
    }

    if (action === 'submit_video') {
      if (user.role !== 'influencer' || existing.creatorId !== user.id) {
        return res.status(403).json({
          success: false,
          error: 'Solo el creador asignado puede enviar el video de esta colaboración.',
        });
      }
      if (existing.escrowStatus !== 'verified' && existing.escrowStatus !== 'reserved') {
        return res.status(400).json({
          success: false,
          error: 'El pago en garantía de la marca aún está pendiente de validación por Lánzate.',
        });
      }
      if (!videoUrl || typeof videoUrl !== 'string' || !videoUrl.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Pega el enlace de tu video borrador antes de enviarlo.',
        });
      }
      const updated = await collaborationsRepository.updateById(id, {
        status: 'submitted',
        videoUrl: videoUrl.trim(),
        feedbackNote: null,
      });
      return res.json({ success: true, data: updated });
    }

    if (
      action === 'select' ||
      action === 'submit_payment_proof' ||
      action === 'request_changes' ||
      action === 'approve_release'
    ) {
      if (user.role !== 'entrepreneur') {
        return res.status(403).json({
          success: false,
          error: 'Solo la marca puede ejecutar esta acción.',
        });
      }
      const owned = await getOwnedBrandCampaigns(user);
      if (!owned.some((c) => c.id === existing.campaignId)) {
        return res.status(403).json({
          success: false,
          error: 'No tienes permiso sobre esta colaboración.',
        });
      }

      let updated: CollaborationRecord | undefined;
      if (action === 'select') {
        updated = await collaborationsRepository.updateById(id, {
          status: 'selected',
          escrowStatus:
            existing.escrowStatus === 'verified' || existing.escrowStatus === 'released'
              ? existing.escrowStatus
              : 'pending_payment',
        });
      } else if (action === 'submit_payment_proof') {
        const ref = typeof paymentReference === 'string' ? paymentReference.trim() : '';
        const proofUrl = typeof paymentProofUrl === 'string' ? paymentProofUrl.trim() : '';
        if (ref.length < 4 && !proofUrl) {
          return res.status(400).json({
            success: false,
            error: 'Ingresa el código de operación Yape/Plin/transferencia o enlace de tu comprobante.',
          });
        }
        updated = await collaborationsRepository.updateById(id, {
          status: existing.status === 'applied' ? 'selected' : existing.status,
          escrowStatus: 'pending_payment',
          paymentReference: ref || undefined,
          paymentProofUrl: proofUrl || undefined,
        });
      } else if (action === 'request_changes') {
        if (
          existing.escrowStatus !== 'verified' &&
          existing.escrowStatus !== 'reserved' &&
          existing.status !== 'submitted'
        ) {
          return res.status(400).json({
            success: false,
            error: 'Solo puedes pedir ajustes una vez enviado el borrador.',
          });
        }
        updated = await collaborationsRepository.updateById(id, {
          status: 'changes_requested',
          feedbackNote: (feedbackNote || 'Por favor revisa los ajustes solicitados.').trim(),
        });
      } else {
        if (existing.escrowStatus !== 'verified' && existing.escrowStatus !== 'reserved') {
          return res.status(400).json({
            success: false,
            error: 'No puedes liberar un pago que aún no ha sido verificado en garantía.',
          });
        }
        updated = await collaborationsRepository.updateById(id, {
          status: 'approved',
          escrowStatus: 'released',
        });
      }

      if (!updated) {
        return res.status(404).json({ success: false, error: 'Colaboración no encontrada.' });
      }
      const creatorRecord = await leadsRepository.getCreatorById(updated.creatorId);
      return res.json({ success: true, data: maskCollabForBrand(updated, creatorRecord) });
    }

    return res.status(400).json({ success: false, error: 'Acción no reconocida.' });
  } catch (err) {
    next(err);
  }
};

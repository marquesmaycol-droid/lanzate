import { Request, Response, NextFunction } from 'express';
import { collaborationsRepository } from '../repositories/collaborations.repository.js';

export const listCollaborations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const creatorId = typeof req.query.creatorId === 'string' ? req.query.creatorId.trim() : '';
    const campaignIdsRaw =
      typeof req.query.campaignIds === 'string' ? req.query.campaignIds.trim() : '';

    if (creatorId) {
      const data = await collaborationsRepository.listByCreatorId(creatorId);
      return res.json({ success: true, data });
    }

    if (campaignIdsRaw) {
      const ids = campaignIdsRaw
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      const data = await collaborationsRepository.listByCampaignIds(ids);
      return res.json({ success: true, data });
    }

    return res.status(400).json({
      success: false,
      error: 'Se requiere creatorId o campaignIds para consultar colaboraciones.',
    });
  } catch (err) {
    next(err);
  }
};

export const createCollaboration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      campaignId,
      campaignTitle,
      brandName,
      creatorId,
      creatorName,
      creatorHandle,
      creatorSpecialty,
      creatorLocation,
      agreedPrice,
      initiatedBy,
    } = req.body || {};

    if (!campaignId || !creatorId || !creatorName || !creatorHandle) {
      return res.status(400).json({
        success: false,
        error: 'Faltan datos de campaña o creador para crear la colaboración.',
      });
    }

    const result = await collaborationsRepository.createOrInvite({
      campaignId,
      campaignTitle: campaignTitle || brandName || 'Campaña',
      brandName,
      creatorId,
      creatorName,
      creatorHandle,
      creatorSpecialty,
      creatorLocation,
      agreedPrice: Number(agreedPrice || 150),
      initiatedBy: initiatedBy === 'business' ? 'business' : 'creator',
    });

    res.status(result.created ? 201 : 200).json({
      success: true,
      data: result.record,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCollaborationAction = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const { action, videoUrl, feedbackNote } = req.body || {};

    if (!id || !action) {
      return res.status(400).json({ success: false, error: 'Acción inválida.' });
    }

    let updated;
    if (action === 'select') {
      updated = await collaborationsRepository.updateById(id, {
        status: 'selected',
        escrowStatus: 'reserved',
      });
    } else if (action === 'submit_video') {
      if (!videoUrl || typeof videoUrl !== 'string' || !videoUrl.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Pega el enlace de tu video borrador antes de enviarlo.',
        });
      }
      updated = await collaborationsRepository.updateById(id, {
        status: 'submitted',
        videoUrl: videoUrl.trim(),
        feedbackNote: null,
      });
    } else if (action === 'request_changes') {
      updated = await collaborationsRepository.updateById(id, {
        status: 'changes_requested',
        feedbackNote: (feedbackNote || 'Por favor revisa los ajustes solicitados.').trim(),
      });
    } else if (action === 'approve_release') {
      updated = await collaborationsRepository.updateById(id, {
        status: 'approved',
        escrowStatus: 'released',
      });
    } else {
      return res.status(400).json({ success: false, error: 'Acción no reconocida.' });
    }

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Colaboración no encontrada.' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { leadsRepository, sanitizeCampaignPublic, sanitizeCreatorPublic } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';
import { getMatchesForCampaign } from '../services/matchingEngine.js';

export const getAllCampaigns = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await leadsRepository.listCampaigns();
    res.json({ success: true, data: data.map(sanitizeCampaignPublic) });
  } catch (err) {
    next(err);
  }
};

export const getCampaignById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await leadsRepository.getCampaignById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
    res.json({ success: true, data: sanitizeCampaignPublic(campaign) });
  } catch (err) {
    next(err);
  }
};

export const createCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const brandId = req.user?.id || 'lead_public_user';

    const newCamp = await leadsRepository.saveCampaign({
      ...req.body,
      brand_id: brandId,
    });

    notificationService.notifyNewCampaign(newCamp);
    res.status(201).json({ success: true, data: newCamp });
  } catch (err) {
    next(err);
  }
};

export const getCampaignMatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await leadsRepository.getCampaignById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
    }

    const queryOverrides: any = {};
    if (req.query.region) queryOverrides.region = req.query.region as string;
    if (req.query.category) queryOverrides.category = req.query.category as string;

    const mergedCampaign = { ...campaign, ...queryOverrides };

    const allProfiles = await leadsRepository.listCreators();
    const matches = getMatchesForCampaign(mergedCampaign, allProfiles.map(sanitizeCreatorPublic));

    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
};

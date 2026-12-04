import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { leadsRepository } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';
import { getMatchesForCampaign } from '../services/matchingEngine.js';

export const getAllCampaigns = (_req: Request, res: Response) => {
  res.json({ success: true, data: leadsRepository.listCampaigns() });
};

export const getCampaignById = (req: Request, res: Response) => {
  const campaign = leadsRepository.getCampaignById(req.params.id);
  if (!campaign) return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
  res.json({ success: true, data: campaign });
};

export const createCampaign = (req: AuthRequest, res: Response) => {
  const brandId = req.user?.id || 'lead_public_user';

  const newCamp = leadsRepository.saveCampaign({
    ...req.body,
    brand_id: brandId,
  });

  notificationService.notifyNewCampaign(newCamp);
  res.status(201).json({ success: true, data: newCamp });
};

export const getCampaignMatches = (req: Request, res: Response) => {
  const campaign = leadsRepository.getCampaignById(req.params.id);
  
  if (!campaign) {
    return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
  }

  const queryOverrides: any = {};
  if (req.query.region) queryOverrides.region = req.query.region as string;
  if (req.query.category) queryOverrides.category = req.query.category as string;
  
  const mergedCampaign = { ...campaign, ...queryOverrides };

  const allProfiles = leadsRepository.listCreators();
  const matches = getMatchesForCampaign(mergedCampaign, allProfiles);
  
  res.json({ success: true, data: matches });
};

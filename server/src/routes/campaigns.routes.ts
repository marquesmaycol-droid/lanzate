import { Router } from 'express';
import {
  getAllCampaigns,
  createCampaign,
  getCampaignMatches,
  getCampaignById,
  deleteBusinessAccount,
} from '../controllers/campaigns.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
const router = Router();
router.get('/', getAllCampaigns);
router.post('/', createCampaign);
router.delete('/account', requireAuth, deleteBusinessAccount);
router.get('/:id', getCampaignById);
router.get('/:id/matches', getCampaignMatches);
export default router;
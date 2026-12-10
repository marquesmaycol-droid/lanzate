import { Router } from 'express';
import {
  exportAdminLeadsCsv,
  getAdminLeads,
  verifyEscrowPayment,
} from '../controllers/admin.controller.js';

const router = Router();

router.get('/leads', getAdminLeads);
router.get('/leads/export', exportAdminLeadsCsv);
router.post('/collaborations/:id/verify-escrow', verifyEscrowPayment);

export default router;


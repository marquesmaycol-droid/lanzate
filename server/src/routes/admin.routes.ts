import { Router } from 'express';
import { exportAdminLeadsCsv, getAdminLeads } from '../controllers/admin.controller.js';

const router = Router();

router.get('/leads', getAdminLeads);
router.get('/leads/export', exportAdminLeadsCsv);

export default router;


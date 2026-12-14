import { Router } from 'express';
import { createLegalClaim, listLegalClaims } from '../controllers/legal.controller.js';

const router = Router();

router.post('/claims', createLegalClaim);
router.get('/claims', listLegalClaims);

export default router;

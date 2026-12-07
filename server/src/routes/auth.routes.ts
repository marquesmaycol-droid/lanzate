import { Router } from 'express';
import { login, lookupAccount } from '../controllers/auth.controller.js';
const router = Router();
router.post('/login', login);
router.post('/lookup', lookupAccount);
export default router;
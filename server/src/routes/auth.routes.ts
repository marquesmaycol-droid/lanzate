import { Router } from 'express';
import { forgotPassword, login, lookupAccount, resetPassword } from '../controllers/auth.controller.js';
const router = Router();
router.post('/login', login);
router.post('/lookup', lookupAccount);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
export default router;
import { Router } from 'express';
import {
  listCollaborations,
  createCollaboration,
  updateCollaborationAction,
} from '../controllers/collaborations.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, listCollaborations);
router.post('/', requireAuth, createCollaboration);
router.patch('/:id', requireAuth, updateCollaborationAction);

export default router;

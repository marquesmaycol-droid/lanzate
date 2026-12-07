import { Router } from 'express';
import {
  listCollaborations,
  createCollaboration,
  updateCollaborationAction,
} from '../controllers/collaborations.controller.js';

const router = Router();

router.get('/', listCollaborations);
router.post('/', createCollaboration);
router.patch('/:id', updateCollaborationAction);

export default router;

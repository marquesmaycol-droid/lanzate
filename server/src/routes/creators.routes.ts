import { Router } from 'express';
import { getCreatorById, listCreators, registerCreator } from '../controllers/creators.controller.js';

const router = Router();

router.get('/', listCreators);
router.post('/register', registerCreator);
router.get('/:id', getCreatorById);

export default router;


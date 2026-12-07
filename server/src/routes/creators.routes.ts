import { Router } from 'express';
import { getCreatorById, listCreators, registerCreator, updateCreator } from '../controllers/creators.controller.js';

const router = Router();

router.get('/', listCreators);
router.post('/register', registerCreator);
router.put('/:id', updateCreator);
router.get('/:id', getCreatorById);

export default router;


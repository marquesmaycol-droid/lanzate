import express, { Router } from 'express';
import {
  createUploadSignedUrl,
  deleteCreatorAccount,
  deleteUnsavedMedia,
  getCreatorById,
  listCreators,
  registerCreator,
  serveLocalMedia,
  updateCreator,
  uploadLocalMedia,
} from '../controllers/creators.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', listCreators);
router.post('/register', registerCreator);
router.get('/media/:fileName', serveLocalMedia);
router.post('/:id/upload-url', requireAuth, createUploadSignedUrl);
router.delete('/:id/media', requireAuth, deleteUnsavedMedia);
router.put(
  '/:id/local-media/:fileName',
  requireAuth,
  express.raw({ type: ['video/*', 'image/*', 'application/octet-stream'], limit: '12mb' }),
  uploadLocalMedia
);
router.put('/:id', requireAuth, updateCreator);
router.delete('/:id', requireAuth, deleteCreatorAccount);
router.get('/:id', getCreatorById);

export default router;


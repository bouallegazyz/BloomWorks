import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { uploadMedia, deleteMedia } from '../controllers/media.controller.js';

export const mediaRouter = Router();

mediaRouter.use(authenticate, authorize('admin', 'designer'));

mediaRouter.post('/image', ...uploadMedia('image'));
mediaRouter.post('/model', ...uploadMedia('model'));
mediaRouter.post('/plan', ...uploadMedia('plan'));
mediaRouter.post('/video', ...uploadMedia('video'));
mediaRouter.post('/document', ...uploadMedia('document'));
mediaRouter.delete('/', deleteMedia);
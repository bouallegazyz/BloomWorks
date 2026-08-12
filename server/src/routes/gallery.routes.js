import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { objectIdSchema } from '../validators/common.js';
import { validate } from '../middleware/validate.js';
import * as galleryCtrl from '../controllers/gallery.controller.js';

export const galleryRouter = Router();

galleryRouter.use(authenticate);

galleryRouter.get('/', validate({ query: { project: objectIdSchema.optional() } }), galleryCtrl.listGalleries);
galleryRouter.post('/', authorize('admin', 'designer'), galleryCtrl.createGallery);
galleryRouter.get('/:id', galleryCtrl.getGallery);
galleryRouter.put('/:id', authorize('admin', 'designer'), galleryCtrl.updateGallery);
galleryRouter.delete('/:id', authorize('admin'), galleryCtrl.deleteGallery);
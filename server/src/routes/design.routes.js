import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createDesignSchema, updateDesignSchema, createVersionSchema, reviewVersionSchema } from '../validators/design.js';
import { objectIdSchema } from '../validators/common.js';
import * as designCtrl from '../controllers/design.controller.js';

export const designRouter = Router();

designRouter.use(authenticate);

designRouter.get('/', validate({ query: { project: objectIdSchema } }), designCtrl.listDesigns);
designRouter.post(
  '/',
  authorize('admin', 'designer'),
  validate({ body: createDesignSchema }),
  designCtrl.createDesign,
);
designRouter.get('/:id', validate({ params: objectIdSchema }), designCtrl.getDesign);
designRouter.put('/:id', authorize('admin', 'designer'), validate({ params: objectIdSchema, body: updateDesignSchema }), designCtrl.updateDesign);
designRouter.delete('/:id', authorize('admin'), validate({ params: objectIdSchema }), designCtrl.deleteDesign);

designRouter.post(
  '/:designId/versions',
  authorize('admin', 'designer'),
  validate({ params: { designId: objectIdSchema }, body: createVersionSchema }),
  designCtrl.createVersion,
);
designRouter.get(
  '/:designId/versions',
  validate({ params: { designId: objectIdSchema } }),
  designCtrl.listVersions,
);
designRouter.patch(
  '/:designId/versions/:id/review',
  authorize('admin'),
  validate({ params: { designId: objectIdSchema, id: objectIdSchema }, body: reviewVersionSchema }),
  designCtrl.reviewVersion,
);
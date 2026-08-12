import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { objectIdSchema } from '../validators/common.js';
import { annotationSchema } from '../validators/design.js';
import * as modelCtrl from '../controllers/model.controller.js';

export const modelRouter = Router();

modelRouter.use(authenticate);

modelRouter.get('/', validate({ query: { project: objectIdSchema.optional() } }), modelCtrl.listModels);
modelRouter.post('/', authorize('admin', 'designer'), modelCtrl.createModel);
modelRouter.get('/:id/', validate({ params: objectIdSchema }), modelCtrl.getModel);
modelRouter.put('/:id', authorize('admin', 'designer'), validate({ params: objectIdSchema }), modelCtrl.updateModel);
modelRouter.delete('/:id', authorize('admin'), validate({ params: objectIdSchema }), modelCtrl.deleteModel);

modelRouter.get('/:id/annotations', validate({ params: objectIdSchema }), modelCtrl.listAnnotations);
modelRouter.post(
  '/:id/annotations',
  authorize('admin', 'designer'),
  validate({ params: objectIdSchema, body: annotationSchema }),
  modelCtrl.createAnnotation,
);
modelRouter.put(
  '/:id/annotations/:annotationId',
  authorize('admin', 'designer'),
  validate({ params: { id: objectIdSchema, annotationId: objectIdSchema } }),
  modelCtrl.updateAnnotation,
);
modelRouter.delete(
  '/:id/annotations/:annotationId',
  authorize('admin'),
  validate({ params: { id: objectIdSchema, annotationId: objectIdSchema } }),
  modelCtrl.deleteAnnotation,
);
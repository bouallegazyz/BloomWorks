import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { objectIdSchema } from '../validators/common.js';
import * as docCtrl from '../controllers/document.controller.js';

export const documentRouter = Router();

documentRouter.use(authenticate);

documentRouter.get('/', docCtrl.listDocuments);
documentRouter.post('/', authorize('admin', 'designer'), docCtrl.createDocument);
documentRouter.get('/:id', validate({ params: objectIdSchema }), docCtrl.getDocument);
documentRouter.get('/:id/download', validate({ params: objectIdSchema }), docCtrl.downloadDocument);
documentRouter.put('/:id', authorize('admin', 'designer'), validate({ params: objectIdSchema }), docCtrl.updateDocument);
documentRouter.delete('/:id', authorize('admin'), validate({ params: objectIdSchema }), docCtrl.deleteDocument);
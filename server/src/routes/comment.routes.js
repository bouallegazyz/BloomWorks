import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { objectIdSchema } from '../validators/common.js';
import * as commentCtrl from '../controllers/comment.controller.js';

export const commentRouter = Router();

commentRouter.use(authenticate);

commentRouter.get('/', commentCtrl.listComments);
commentRouter.post('/', commentCtrl.createComment);
commentRouter.put('/:id', validate({ params: objectIdSchema }), commentCtrl.updateComment);
commentRouter.delete('/:id', validate({ params: objectIdSchema }), commentCtrl.deleteComment);
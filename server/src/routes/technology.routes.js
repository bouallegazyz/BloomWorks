import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import * as techCtrl from '../controllers/technology.controller.js';

export const technologyRouter = Router();

technologyRouter.use(authenticate);

technologyRouter.get('/', techCtrl.listTechnologies);
technologyRouter.post('/', authorize('admin'), techCtrl.createTechnology);
technologyRouter.put('/:id', authorize('admin'), techCtrl.updateTechnology);
technologyRouter.delete('/:id', authorize('admin'), techCtrl.deleteTechnology);
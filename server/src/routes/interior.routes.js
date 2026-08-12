import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import * as interiorCtrl from '../controllers/interior.controller.js';

export const interiorRouter = Router();

interiorRouter.use(authenticate);

interiorRouter.get('/', interiorCtrl.listInteriors);
interiorRouter.post('/', authorize('admin', 'designer'), interiorCtrl.createInterior);
interiorRouter.put('/:id', authorize('admin', 'designer'), interiorCtrl.updateInterior);
interiorRouter.delete('/:id', authorize('admin'), interiorCtrl.deleteInterior);
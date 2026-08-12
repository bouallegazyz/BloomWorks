import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import * as tourCtrl from '../controllers/tour.controller.js';

export const tourRouter = Router();

tourRouter.use(authenticate);

tourRouter.get('/', tourCtrl.listTours);
tourRouter.post('/', authorize('admin', 'designer'), tourCtrl.createTour);
tourRouter.put('/:id', authorize('admin', 'designer'), tourCtrl.updateTour);
tourRouter.delete('/:id', authorize('admin'), tourCtrl.deleteTour);
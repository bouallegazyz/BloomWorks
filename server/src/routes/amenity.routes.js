import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import * as amenityCtrl from '../controllers/amenity.controller.js';

export const amenityRouter = Router();

amenityRouter.use(authenticate);

amenityRouter.get('/', amenityCtrl.listAmenities);
amenityRouter.post('/', authorize('admin'), amenityCtrl.createAmenity);
amenityRouter.put('/:id', authorize('admin'), amenityCtrl.updateAmenity);
amenityRouter.delete('/:id', authorize('admin'), amenityCtrl.deleteAmenity);
amenityRouter.post('/recompute', authorize('admin'), amenityCtrl.recomputeDistances);
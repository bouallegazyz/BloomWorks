import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createUserSchema, updateUserSchema } from '../validators/user.js';
import { objectIdSchema } from '../validators/common.js';
import * as userCtrl from '../controllers/user.controller.js';

export const userRouter = Router();

userRouter.use(authenticate, authorize('admin'));

userRouter.get('/', userCtrl.listUsers);
userRouter.post('/', validate({ body: createUserSchema }), userCtrl.createUser);
userRouter.put(
  '/:id',
  validate({ params: objectIdSchema, body: updateUserSchema }),
  userCtrl.updateUser,
);
userRouter.delete('/:id', validate({ params: objectIdSchema }), userCtrl.deleteUser);
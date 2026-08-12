import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createProjectSchema, updateProjectSchema, publishProjectSchema, queryProjectSchema } from '../validators/project.js';
import { objectIdSchema } from '../validators/common.js';
import * as projectCtrl from '../controllers/project.controller.js';

export const projectRouter = Router();

projectRouter.get('/dashboard', authenticate, authorize('admin'), projectCtrl.projectDashboard);

projectRouter.get('/', authenticate, validate({ query: queryProjectSchema }), projectCtrl.listProjects);
projectRouter.get('/:id', authenticate, validate({ params: objectIdSchema }), projectCtrl.getProject);
projectRouter.post('/', authenticate, authorize('admin'), validate({ body: createProjectSchema }), projectCtrl.createProject);
projectRouter.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: objectIdSchema, body: updateProjectSchema }),
  projectCtrl.updateProject,
);
projectRouter.patch(
  '/:id/publish',
  authenticate,
  authorize('admin'),
  validate({ params: objectIdSchema, body: publishProjectSchema }),
  projectCtrl.publishProject,
);
projectRouter.delete('/:id', authenticate, authorize('admin'), validate({ params: objectIdSchema }), projectCtrl.deleteProject);

export const publicProjectRouter = Router();

publicProjectRouter.get('/', projectCtrl.listPublishedProjects);
publicProjectRouter.get('/:slug', projectCtrl.getPublishedProjectBySlug);
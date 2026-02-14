import { Router } from 'express';
import * as applicationController from '../controllers/application.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createApplicationSchema,
  updateApplicationStatusSchema,
  applicationQuerySchema,
} from '../validators';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('CANDIDATE'),
  validate(createApplicationSchema),
  applicationController.createApplication
);

router.get(
  '/my-applications',
  authorize('CANDIDATE'),
  validate(applicationQuerySchema, 'query'),
  applicationController.getCandidateApplications
);

router.get(
  '/job/:jobId',
  authorize('RECRUITER'),
  validate(applicationQuerySchema, 'query'),
  applicationController.getJobApplications
);

router.get(
  '/:id',
  authorize('CANDIDATE', 'RECRUITER'),
  applicationController.getApplication
);

router.patch(
  '/:id/status',
  authorize('RECRUITER'),
  validate(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus
);

router.delete(
  '/:id',
  authorize('CANDIDATE'),
  applicationController.withdrawApplication
);

export default router;

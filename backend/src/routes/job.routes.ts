import { Router } from 'express';
import * as jobController from '../controllers/job.controller';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createJobSchema, updateJobSchema, jobQuerySchema } from '../validators';

const router = Router();

router.get(
  '/',
  optionalAuth,
  validate(jobQuerySchema, 'query'),
  jobController.getJobs
);

router.get(
  '/my-jobs',
  authenticate,
  authorize('RECRUITER'),
  jobController.getRecruiterJobs
);

router.get('/:id', optionalAuth, jobController.getJob);

router.post(
  '/',
  authenticate,
  authorize('RECRUITER'),
  validate(createJobSchema),
  jobController.createJob
);

router.put(
  '/:id',
  authenticate,
  authorize('RECRUITER'),
  validate(updateJobSchema),
  jobController.updateJob
);

router.delete(
  '/:id',
  authenticate,
  authorize('RECRUITER'),
  jobController.deleteJob
);

router.patch(
  '/:id/toggle-status',
  authenticate,
  authorize('RECRUITER'),
  jobController.toggleJobStatus
);

export default router;

import { Router } from 'express';
import * as profileController from '../controllers/profile.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { uploadResume, uploadLimiter } from '../middlewares';
import { updateProfileSchema } from '../validators';

const router = Router();

router.use(authenticate);
router.use(authorize('CANDIDATE'));

router.get('/', profileController.getProfile);

router.put(
  '/',
  validate(updateProfileSchema),
  profileController.updateProfile
);

router.post(
  '/resume',
  uploadLimiter,
  uploadResume,
  profileController.uploadResume
);

router.get('/resume/download', profileController.getResumeDownloadUrl);

router.delete('/resume', profileController.deleteResume);

router.post('/resume/analyze', profileController.analyzeResume);

export default router;

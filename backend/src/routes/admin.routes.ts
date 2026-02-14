import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/dashboard', adminController.getDashboardStats);

router.get('/users', adminController.getAllUsers);

router.get('/users/:id', adminController.getUserById);

router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);

router.get('/jobs', adminController.getAllJobs);

router.delete('/jobs/:id', adminController.deleteJob);

router.patch('/jobs/:id/toggle-status', adminController.toggleJobStatus);

export default router;

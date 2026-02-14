import { Router } from 'express';
import * as companyController from '../controllers/company.controller';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createCompanySchema, updateCompanySchema } from '../validators';

const router = Router();

router.get('/', optionalAuth, companyController.getAllCompanies);

router.get('/me', authenticate, authorize('RECRUITER'), companyController.getMyCompany);

router.post(
  '/',
  authenticate,
  authorize('RECRUITER'),
  validate(createCompanySchema),
  companyController.createCompany
);

router.put(
  '/',
  authenticate,
  authorize('RECRUITER'),
  validate(updateCompanySchema),
  companyController.updateCompany
);

router.delete(
  '/',
  authenticate,
  authorize('RECRUITER'),
  companyController.deleteCompany
);

router.get('/:id', optionalAuth, companyController.getCompany);

export default router;

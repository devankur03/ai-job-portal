import { Request, Response, NextFunction } from 'express';
import * as companyService from '../services/company.service';
import { sendSuccess, sendPaginated } from '../utils/response';
import { CreateCompanyInput, UpdateCompanyInput } from '../validators';

export async function createCompany(
  req: Request<{}, {}, CreateCompanyInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await companyService.createCompany(req.user!.userId, req.body);
    sendSuccess(res, company, 'Company created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getCompany(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await companyService.getCompany(req.params.id);
    sendSuccess(res, company);
  } catch (error) {
    next(error);
  }
}

export async function getMyCompany(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await companyService.getMyCompany(req.user!.userId);
    sendSuccess(res, company);
  } catch (error) {
    next(error);
  }
}

export async function updateCompany(
  req: Request<{}, {}, UpdateCompanyInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await companyService.updateCompany(req.user!.userId, req.body);
    sendSuccess(res, company, 'Company updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteCompany(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await companyService.deleteCompany(req.user!.userId);
    sendSuccess(res, null, 'Company deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function getAllCompanies(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const result = await companyService.getAllCompanies(page, limit);
    sendPaginated(res, result.companies, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

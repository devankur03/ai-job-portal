import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/admin.service';
import { sendSuccess, sendPaginated } from '../utils/response';
import { Role } from '@prisma/client';

export async function getDashboardStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await adminService.getDashboardStats();
    sendSuccess(res, stats);
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as Role | undefined;

    const result = await adminService.getAllUsers(page, limit, role);
    sendPaginated(res, result.users, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

export async function getUserById(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await adminService.getUserById(req.params.id);
    sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
}

export async function toggleUserStatus(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.toggleUserStatus(req.params.id);
    sendSuccess(res, result, 'User status updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function getAllJobs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await adminService.getAllJobs(page, limit);
    sendPaginated(res, result.jobs, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

export async function deleteJob(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await adminService.deleteJob(req.params.id);
    sendSuccess(res, null, 'Job deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function toggleJobStatus(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.toggleJobStatus(req.params.id);
    sendSuccess(res, result, 'Job status updated successfully');
  } catch (error) {
    next(error);
  }
}

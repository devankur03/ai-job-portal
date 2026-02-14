import { Request, Response, NextFunction } from 'express';
import * as applicationService from '../services/application.service';
import { sendSuccess, sendPaginated } from '../utils/response';
import { CreateApplicationInput, UpdateApplicationStatusInput, ApplicationQueryInput } from '../validators';

export async function createApplication(
  req: Request<{}, {}, CreateApplicationInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await applicationService.createApplication(req.user!.userId, req.body);
    sendSuccess(res, application, 'Application submitted successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getApplication(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await applicationService.getApplication(
      req.params.id,
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, application);
  } catch (error) {
    next(error);
  }
}

export async function getCandidateApplications(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.query as unknown as ApplicationQueryInput;
    const result = await applicationService.getCandidateApplications(
      req.user!.userId,
      query
    );
    sendPaginated(res, result.applications, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

export async function getJobApplications(
  req: Request<{ jobId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.query as unknown as ApplicationQueryInput;
    const result = await applicationService.getJobApplications(
      req.user!.userId,
      req.params.jobId,
      query
    );
    sendPaginated(res, result.applications, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

export async function updateApplicationStatus(
  req: Request<{ id: string }, {}, UpdateApplicationStatusInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await applicationService.updateApplicationStatus(
      req.user!.userId,
      req.params.id,
      req.body
    );
    sendSuccess(res, application, 'Application status updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function withdrawApplication(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await applicationService.withdrawApplication(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Application withdrawn successfully');
  } catch (error) {
    next(error);
  }
}

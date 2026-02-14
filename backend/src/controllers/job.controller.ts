import { Request, Response, NextFunction } from 'express';
import * as jobService from '../services/job.service';
import { sendSuccess, sendPaginated } from '../utils/response';
import { CreateJobInput, UpdateJobInput, JobQueryInput } from '../validators';

export async function createJob(
  req: Request<{}, {}, CreateJobInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await jobService.createJob(req.user!.userId, req.body);
    sendSuccess(res, job, 'Job created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getJob(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await jobService.getJob(req.params.id);
    sendSuccess(res, job);
  } catch (error) {
    next(error);
  }
}

export async function getJobs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.query as unknown as JobQueryInput;
    const result = await jobService.getJobs(query);
    sendPaginated(res, result.jobs, result.page, result.limit, result.total);
  } catch (error) {
    next(error);
  }
}

export async function updateJob(
  req: Request<{ id: string }, {}, UpdateJobInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await jobService.updateJob(req.user!.userId, req.params.id, req.body);
    sendSuccess(res, job, 'Job updated successfully');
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
    await jobService.deleteJob(req.user!.userId, req.params.id);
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
    const result = await jobService.toggleJobStatus(req.user!.userId, req.params.id);
    sendSuccess(res, result, 'Job status updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function getRecruiterJobs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const jobs = await jobService.getRecruiterJobs(req.user!.userId);
    sendSuccess(res, jobs);
  } catch (error) {
    next(error);
  }
}

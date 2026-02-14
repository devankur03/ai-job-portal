import { Request, Response, NextFunction } from 'express';
import * as profileService from '../services/profile.service';
import * as aiService from '../services/ai.service';
import { sendSuccess } from '../utils/response';
import { UpdateProfileInput } from '../validators';
import { BadRequestError } from '../utils/errors';

export async function getProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await profileService.getProfile(req.user!.userId);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(
  req: Request<{}, {}, UpdateProfileInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await profileService.updateProfile(req.user!.userId, req.body);
    sendSuccess(res, profile, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function uploadResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw new BadRequestError('No file uploaded');
    }

    const result = await profileService.uploadResume(req.user!.userId, req.file);
    sendSuccess(res, result, 'Resume uploaded successfully');
  } catch (error) {
    next(error);
  }
}

export async function getResumeDownloadUrl(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const url = await profileService.getResumeDownloadUrl(req.user!.userId);
    sendSuccess(res, { url });
  } catch (error) {
    next(error);
  }
}

export async function deleteResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await profileService.deleteResume(req.user!.userId);
    sendSuccess(res, null, 'Resume deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function analyzeResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analysis = await aiService.analyzeResume(req.user!.userId);
    sendSuccess(res, analysis, 'Resume analyzed successfully');
  } catch (error) {
    next(error);
  }
}

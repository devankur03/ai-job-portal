import { prisma } from '../config/database';
import { CreateApplicationInput, UpdateApplicationStatusInput, ApplicationQueryInput } from '../validators';
import { NotFoundError, ConflictError, ForbiddenError, BadRequestError } from '../utils/errors';
import { ApplicationStatus } from '@prisma/client';
import * as aiService from './ai.service';

export async function createApplication(candidateId: string, input: CreateApplicationInput) {
  const job = await prisma.job.findUnique({
    where: { id: input.jobId },
    include: { company: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  if (!job.isActive) {
    throw new BadRequestError('This job is no longer accepting applications');
  }

  const existingApplication = await prisma.application.findUnique({
    where: {
      jobId_candidateId: {
        jobId: input.jobId,
        candidateId,
      },
    },
  });

  if (existingApplication) {
    throw new ConflictError('You have already applied to this job');
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: candidateId },
  });

  let matchScore: number | null = null;
  let aiAnalysis: any = undefined;

  // Only run AI analysis if profile has a resume
  if (profile?.resumeUrl) {
    try {
      const analysisResult = await aiService.analyzeResumeJobMatch(
        profile,
        job
      );
      matchScore = analysisResult.matchScore;
      aiAnalysis = analysisResult.analysis;
    } catch (error) {
      console.error('AI analysis failed:', error);
    }
  }

  const application = await prisma.application.create({
    data: {
      jobId: input.jobId,
      candidateId,
      coverLetter: input.coverLetter,
      matchScore,
      aiAnalysis: aiAnalysis as any,
    },
    include: {
      job: {
        include: {
          company: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return application;
}

export async function getApplication(applicationId: string, userId: string, userRole: string) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: {
        include: {
          company: true,
        },
      },
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          profile: true,
        },
      },
    },
  });

  if (!application) {
    throw new NotFoundError('Application not found');
  }

  if (userRole === 'CANDIDATE' && application.candidateId !== userId) {
    throw new ForbiddenError('You can only view your own applications');
  }

  if (userRole === 'RECRUITER' && application.job.company.recruiterId !== userId) {
    throw new ForbiddenError('You can only view applications for your jobs');
  }

  return application;
}

export async function getCandidateApplications(
  candidateId: string,
  query: ApplicationQueryInput
) {
  const { page, limit, status, jobId } = query;
  const skip = (page - 1) * limit;

  const where: any = { candidateId };

  if (status) {
    where.status = status;
  }

  if (jobId) {
    where.jobId = jobId;
  }

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    }),
    prisma.application.count({ where }),
  ]);

  return { applications, total, page, limit };
}

export async function getJobApplications(
  recruiterId: string,
  jobId: string,
  query: ApplicationQueryInput
) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  if (job.company.recruiterId !== recruiterId) {
    throw new ForbiddenError('You can only view applications for your jobs');
  }

  const { page, limit, status } = query;
  const skip = (page - 1) * limit;

  const where: any = { jobId };

  if (status) {
    where.status = status;
  }

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        { matchScore: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: {
              select: {
                skills: true,
                experience: true,
                resumeUrl: true,
                aiScore: true,
              },
            },
          },
        },
      },
    }),
    prisma.application.count({ where }),
  ]);

  return { applications, total, page, limit };
}

export async function updateApplicationStatus(
  recruiterId: string,
  applicationId: string,
  input: UpdateApplicationStatusInput
) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: {
        include: { company: true },
      },
    },
  });

  if (!application) {
    throw new NotFoundError('Application not found');
  }

  if (application.job.company.recruiterId !== recruiterId) {
    throw new ForbiddenError('You can only update applications for your jobs');
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: input.status as ApplicationStatus,
      notes: input.notes,
    },
    include: {
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      job: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  return updatedApplication;
}

export async function withdrawApplication(
  candidateId: string,
  applicationId: string
): Promise<void> {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new NotFoundError('Application not found');
  }

  if (application.candidateId !== candidateId) {
    throw new ForbiddenError('You can only withdraw your own applications');
  }

  if (application.status !== 'PENDING') {
    throw new BadRequestError('You can only withdraw pending applications');
  }

  await prisma.application.delete({
    where: { id: applicationId },
  });
}

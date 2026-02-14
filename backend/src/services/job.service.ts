import { prisma } from '../config/database';
import { CreateJobInput, UpdateJobInput, JobQueryInput } from '../validators';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { Prisma } from '@prisma/client';

export async function createJob(recruiterId: string, input: CreateJobInput) {
  const company = await prisma.company.findUnique({
    where: { recruiterId },
  });

  if (!company) {
    throw new NotFoundError('You must create a company profile first');
  }

  const job = await prisma.job.create({
    data: {
      companyId: company.id,
      title: input.title,
      description: input.description,
      requirements: input.requirements,
      responsibilities: input.responsibilities,
      location: input.location || '',
      locationType: input.locationType,
      salary: input.salary,
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
      currency: input.currency,
      employmentType: input.employmentType,
      experienceLevel: input.experienceLevel,
      skills: input.skills,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          location: true,
          logoUrl: true,
        },
      },
    },
  });

  return job;
}

export async function getJob(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          description: true,
          location: true,
          logoUrl: true,
          website: true,
          industry: true,
          size: true,
        },
      },
      _count: {
        select: { applications: true },
      },
    },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  return job;
}

export async function getJobs(query: JobQueryInput) {
  const { page, limit, search, location, locationType, employmentType, experienceLevel, skills } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.JobWhereInput = {
    isActive: true,
  };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { company: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (location) {
    where.location = { contains: location, mode: 'insensitive' };
  }

  if (locationType) {
    where.locationType = locationType;
  }

  if (employmentType) {
    where.employmentType = employmentType;
  }

  if (experienceLevel) {
    where.experienceLevel = experienceLevel;
  }

  if (skills) {
    const skillsArray = skills.split(',').map((s) => s.trim());
    where.skills = { hasSome: skillsArray };
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            location: true,
            logoUrl: true,
          },
        },
        _count: {
          select: { applications: true },
        },
      },
    }),
    prisma.job.count({ where }),
  ]);

  return { jobs, total, page, limit };
}

export async function updateJob(
  recruiterId: string,
  jobId: string,
  input: UpdateJobInput
) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  if (job.company.recruiterId !== recruiterId) {
    throw new ForbiddenError('You can only update your own jobs');
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: {
      title: input.title,
      description: input.description,
      requirements: input.requirements,
      responsibilities: input.responsibilities,
      location: input.location,
      locationType: input.locationType,
      salary: input.salary,
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
      currency: input.currency,
      employmentType: input.employmentType,
      experienceLevel: input.experienceLevel,
      skills: input.skills,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          location: true,
          logoUrl: true,
        },
      },
    },
  });

  return updatedJob;
}

export async function deleteJob(recruiterId: string, jobId: string): Promise<void> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  if (job.company.recruiterId !== recruiterId) {
    throw new ForbiddenError('You can only delete your own jobs');
  }

  await prisma.job.delete({
    where: { id: jobId },
  });
}

export async function toggleJobStatus(
  recruiterId: string,
  jobId: string
): Promise<{ isActive: boolean }> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  if (job.company.recruiterId !== recruiterId) {
    throw new ForbiddenError('You can only update your own jobs');
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: { isActive: !job.isActive },
    select: { isActive: true },
  });

  return updatedJob;
}

export async function getRecruiterJobs(recruiterId: string) {
  const company = await prisma.company.findUnique({
    where: { recruiterId },
  });

  if (!company) {
    return [];
  }

  const jobs = await prisma.job.findMany({
    where: { companyId: company.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { applications: true },
      },
    },
  });

  return jobs;
}

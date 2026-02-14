import { prisma } from '../config/database';
import { NotFoundError } from '../utils/errors';
import { Role } from '@prisma/client';

export interface DashboardStats {
  totalUsers: number;
  totalCandidates: number;
  totalRecruiters: number;
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  totalCompanies: number;
  recentApplications: number;
  applicationsByStatus: Record<string, number>;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalJobs,
    activeJobs,
    totalApplications,
    totalCompanies,
    recentApplications,
    applicationsByStatus,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'CANDIDATE' } }),
    prisma.user.count({ where: { role: 'RECRUITER' } }),
    prisma.job.count(),
    prisma.job.count({ where: { isActive: true } }),
    prisma.application.count(),
    prisma.company.count(),
    prisma.application.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
    prisma.application.groupBy({
      by: ['status'],
      _count: true,
    }),
  ]);

  const statusCounts: Record<string, number> = {};
  applicationsByStatus.forEach((item) => {
    statusCounts[item.status] = item._count;
  });

  return {
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalJobs,
    activeJobs,
    totalApplications,
    totalCompanies,
    recentApplications,
    applicationsByStatus: statusCounts,
  };
}

export async function getAllUsers(
  page: number = 1,
  limit: number = 10,
  role?: Role
) {
  const skip = (page - 1) * limit;
  const where = role ? { role } : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            applications: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, limit };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
      profile: true,
      company: true,
      applications: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          job: {
            select: {
              id: true,
              title: true,
              company: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

export async function toggleUserStatus(userId: string): Promise<{ isActive: boolean }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isActive: true, role: true },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.role === 'ADMIN') {
    throw new Error('Cannot deactivate admin users');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
    select: { isActive: true },
  });

  return updatedUser;
}

export async function getAllJobs(page: number = 1, limit: number = 10) {
  const skip = (page - 1) * limit;

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            recruiter: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: { applications: true },
        },
      },
    }),
    prisma.job.count(),
  ]);

  return { jobs, total, page, limit };
}

export async function deleteJob(jobId: string): Promise<void> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  await prisma.job.delete({
    where: { id: jobId },
  });
}

export async function toggleJobStatus(jobId: string): Promise<{ isActive: boolean }> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { isActive: true },
  });

  if (!job) {
    throw new NotFoundError('Job not found');
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: { isActive: !job.isActive },
    select: { isActive: true },
  });

  return updatedJob;
}

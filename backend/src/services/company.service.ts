import { prisma } from '../config/database';
import { CreateCompanyInput, UpdateCompanyInput } from '../validators';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors';

export async function createCompany(recruiterId: string, input: CreateCompanyInput) {
  const existingCompany = await prisma.company.findUnique({
    where: { recruiterId },
  });

  if (existingCompany) {
    throw new ConflictError('You already have a company profile');
  }

  const company = await prisma.company.create({
    data: {
      recruiterId,
      name: input.name,
      description: input.description,
      website: input.website || null,
      industry: input.industry,
      size: input.size,
      location: input.location,
    },
    include: {
      recruiter: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return company;
}

export async function getCompany(companyId: string) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      recruiter: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      jobs: {
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!company) {
    throw new NotFoundError('Company not found');
  }

  return company;
}

export async function getMyCompany(recruiterId: string) {
  const company = await prisma.company.findUnique({
    where: { recruiterId },
    include: {
      jobs: {
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: {
          jobs: true,
        },
      },
    },
  });

  if (!company) {
    throw new NotFoundError('Company not found');
  }

  return company;
}

export async function updateCompany(
  recruiterId: string,
  input: UpdateCompanyInput
) {
  const company = await prisma.company.findUnique({
    where: { recruiterId },
  });

  if (!company) {
    throw new NotFoundError('Company not found');
  }

  const updatedCompany = await prisma.company.update({
    where: { recruiterId },
    data: {
      name: input.name,
      description: input.description,
      website: input.website || null,
      industry: input.industry,
      size: input.size,
      location: input.location,
    },
    include: {
      recruiter: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return updatedCompany;
}

export async function deleteCompany(recruiterId: string): Promise<void> {
  const company = await prisma.company.findUnique({
    where: { recruiterId },
  });

  if (!company) {
    throw new NotFoundError('Company not found');
  }

  await prisma.company.delete({
    where: { recruiterId },
  });
}

export async function getAllCompanies(page: number = 1, limit: number = 10) {
  const skip = (page - 1) * limit;

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { jobs: true },
        },
      },
    }),
    prisma.company.count(),
  ]);

  return { companies, total, page, limit };
}

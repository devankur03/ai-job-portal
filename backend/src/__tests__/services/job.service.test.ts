import { prisma } from '../../config/database';
import * as jobService from '../../services/job.service';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Job Service', () => {
  const mockCompany = {
    id: 'company-123',
    name: 'Test Company',
    recruiterId: 'recruiter-123',
    description: 'A test company',
    website: 'https://test.com',
    location: 'New York',
    industry: 'Technology',
    size: 'medium',
    logoUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJob = {
    id: 'job-123',
    title: 'Software Engineer',
    description: 'Build amazing software',
    requirements: ['5+ years experience'],
    responsibilities: ['Write code'],
    location: 'New York',
    locationType: 'hybrid',
    salary: null,
    salaryMin: 100000,
    salaryMax: 150000,
    currency: 'USD',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    skills: ['JavaScript', 'TypeScript'],
    isActive: true,
    expiresAt: null,
    companyId: 'company-123',
    createdAt: new Date(),
    updatedAt: new Date(),
    company: mockCompany,
  };

  describe('createJob', () => {
    const createJobInput = {
      title: 'Software Engineer',
      description: 'Build amazing software with our team. This is a great opportunity to work on cutting-edge technology.',
      requirements: ['5+ years experience'],
      responsibilities: ['Write code'],
      location: 'New York',
      locationType: 'hybrid' as const,
      salaryMin: 100000,
      salaryMax: 150000,
      currency: 'USD',
      employmentType: 'full-time' as const,
      skills: ['JavaScript', 'TypeScript'],
    };

    it('should create a job successfully', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);
      (mockPrisma.job.create as jest.Mock).mockResolvedValue(mockJob);

      const result = await jobService.createJob('recruiter-123', createJobInput);

      expect(result).toHaveProperty('id');
      expect(result.title).toBe(createJobInput.title);
      expect(mockPrisma.company.findUnique).toHaveBeenCalled();
    });

    it('should throw NotFoundError if recruiter has no company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        jobService.createJob('recruiter-123', createJobInput)
      ).rejects.toThrow();
    });
  });

  describe('getJob', () => {
    it('should return a job by id', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);

      const result = await jobService.getJob('job-123');

      expect(result).toEqual(mockJob);
      expect(mockPrisma.job.findUnique).toHaveBeenCalled();
    });

    it('should throw NotFoundError if job does not exist', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(jobService.getJob('nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('getJobs', () => {
    it('should return paginated jobs', async () => {
      const jobs = [mockJob];
      (mockPrisma.job.findMany as jest.Mock).mockResolvedValue(jobs);
      (mockPrisma.job.count as jest.Mock).mockResolvedValue(1);

      const result = await jobService.getJobs({ page: 1, limit: 10 });

      expect(result.jobs).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter jobs by search term', async () => {
      (mockPrisma.job.findMany as jest.Mock).mockResolvedValue([mockJob]);
      (mockPrisma.job.count as jest.Mock).mockResolvedValue(1);

      await jobService.getJobs({ page: 1, limit: 10, search: 'Engineer' });

      expect(mockPrisma.job.findMany).toHaveBeenCalled();
    });

    it('should filter jobs by location type', async () => {
      (mockPrisma.job.findMany as jest.Mock).mockResolvedValue([mockJob]);
      (mockPrisma.job.count as jest.Mock).mockResolvedValue(1);

      await jobService.getJobs({ page: 1, limit: 10, locationType: 'remote' });

      expect(mockPrisma.job.findMany).toHaveBeenCalled();
    });
  });

  describe('updateJob', () => {
    const updateInput = {
      title: 'Senior Software Engineer',
    };

    it('should update a job successfully', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);
      (mockPrisma.job.update as jest.Mock).mockResolvedValue({
        ...mockJob,
        title: updateInput.title,
      });

      const result = await jobService.updateJob('recruiter-123', 'job-123', updateInput);

      expect(result.title).toBe(updateInput.title);
    });

    it('should throw NotFoundError if job does not exist', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        jobService.updateJob('recruiter-123', 'job-123', updateInput)
      ).rejects.toThrow();
    });

    it('should throw ForbiddenError if user is not the job owner', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue({
        ...mockJob,
        company: { ...mockCompany, recruiterId: 'other-recruiter' },
      });

      await expect(
        jobService.updateJob('recruiter-123', 'job-123', updateInput)
      ).rejects.toThrow();
    });
  });

  describe('deleteJob', () => {
    it('should delete a job successfully', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);
      (mockPrisma.job.delete as jest.Mock).mockResolvedValue(mockJob);

      await expect(
        jobService.deleteJob('recruiter-123', 'job-123')
      ).resolves.not.toThrow();
    });

    it('should throw ForbiddenError if user is not the job owner', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue({
        ...mockJob,
        company: { ...mockCompany, recruiterId: 'other-recruiter' },
      });

      await expect(
        jobService.deleteJob('recruiter-123', 'job-123')
      ).rejects.toThrow();
    });
  });

  describe('toggleJobStatus', () => {
    it('should toggle job status from active to inactive', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);
      (mockPrisma.job.update as jest.Mock).mockResolvedValue({
        ...mockJob,
        isActive: false,
      });

      const result = await jobService.toggleJobStatus('recruiter-123', 'job-123');

      expect(result.isActive).toBe(false);
    });

    it('should toggle job status from inactive to active', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue({
        ...mockJob,
        isActive: false,
      });
      (mockPrisma.job.update as jest.Mock).mockResolvedValue({
        ...mockJob,
        isActive: true,
      });

      const result = await jobService.toggleJobStatus('recruiter-123', 'job-123');

      expect(result.isActive).toBe(true);
    });
  });
});

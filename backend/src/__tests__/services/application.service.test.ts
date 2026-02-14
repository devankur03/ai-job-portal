import { prisma } from '../../config/database';
import * as applicationService from '../../services/application.service';
import { NotFoundError, ConflictError, ForbiddenError, BadRequestError } from '../../utils/errors';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

// Mock AI service
jest.mock('../../services/ai.service', () => ({
  analyzeResumeJobMatch: jest.fn().mockResolvedValue({
    matchScore: 85,
    analysis: { summary: 'Good match' },
  }),
}));

describe('Application Service', () => {
  const mockCompany = {
    id: 'company-123',
    name: 'Test Company',
    recruiterId: 'recruiter-123',
  };

  const mockJob = {
    id: 'job-123',
    title: 'Software Engineer',
    isActive: true,
    companyId: 'company-123',
    company: mockCompany,
  };

  const mockProfile = {
    id: 'profile-123',
    userId: 'candidate-123',
    resumeUrl: 'https://s3.amazonaws.com/resume.pdf',
    skills: ['JavaScript', 'TypeScript'],
  };

  const mockApplication = {
    id: 'app-123',
    jobId: 'job-123',
    candidateId: 'candidate-123',
    status: 'PENDING',
    coverLetter: 'I am interested in this position',
    matchScore: 85,
    aiAnalysis: null,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    job: mockJob,
    candidate: {
      id: 'candidate-123',
      name: 'Test Candidate',
      email: 'candidate@example.com',
      profile: mockProfile,
    },
  };

  describe('createApplication', () => {
    const createInput = {
      jobId: 'job-123',
      coverLetter: 'I am interested in this position',
    };

    it('should create an application successfully', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(null);
      (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(mockProfile);
      (mockPrisma.application.create as jest.Mock).mockResolvedValue(mockApplication);

      const result = await applicationService.createApplication('candidate-123', createInput);

      expect(result).toHaveProperty('id');
      expect(result.jobId).toBe(createInput.jobId);
    });

    it('should throw NotFoundError if job does not exist', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        applicationService.createApplication('candidate-123', createInput)
      ).rejects.toThrow('not found');
    });

    it('should throw BadRequestError if job is not active', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue({
        ...mockJob,
        isActive: false,
      });

      await expect(
        applicationService.createApplication('candidate-123', createInput)
      ).rejects.toThrow();
    });

    it('should throw ConflictError if already applied', async () => {
      (mockPrisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(mockApplication);

      await expect(
        applicationService.createApplication('candidate-123', createInput)
      ).rejects.toThrow('already applied');
    });
  });

  describe('getApplication', () => {
    it('should return application for the candidate', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(mockApplication);

      const result = await applicationService.getApplication('app-123', 'candidate-123', 'CANDIDATE');

      expect(result).toEqual(mockApplication);
    });

    it('should return application for the recruiter', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        job: {
          ...mockJob,
          company: { ...mockCompany, recruiterId: 'recruiter-123' },
        },
      });

      const result = await applicationService.getApplication('app-123', 'recruiter-123', 'RECRUITER');

      expect(result).toBeDefined();
    });

    it('should throw NotFoundError if application does not exist', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        applicationService.getApplication('nonexistent', 'candidate-123', 'CANDIDATE')
      ).rejects.toThrow('not found');
    });

    it('should throw ForbiddenError if candidate tries to view others application', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        candidateId: 'other-candidate',
      });

      await expect(
        applicationService.getApplication('app-123', 'candidate-123', 'CANDIDATE')
      ).rejects.toThrow();
    });
  });

  describe('getCandidateApplications', () => {
    it('should return paginated applications for candidate', async () => {
      (mockPrisma.application.findMany as jest.Mock).mockResolvedValue([mockApplication]);
      (mockPrisma.application.count as jest.Mock).mockResolvedValue(1);

      const result = await applicationService.getCandidateApplications('candidate-123', {
        page: 1,
        limit: 10,
      });

      expect(result.applications).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by status', async () => {
      (mockPrisma.application.findMany as jest.Mock).mockResolvedValue([mockApplication]);
      (mockPrisma.application.count as jest.Mock).mockResolvedValue(1);

      await applicationService.getCandidateApplications('candidate-123', {
        page: 1,
        limit: 10,
        status: 'PENDING',
      });

      expect(mockPrisma.application.findMany).toHaveBeenCalled();
    });
  });

  describe('updateApplicationStatus', () => {
    const updateInput = {
      status: 'SHORTLISTED' as const,
      notes: 'Great candidate',
    };

    it('should update application status successfully', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        job: {
          ...mockJob,
          company: { ...mockCompany, recruiterId: 'recruiter-123' },
        },
      });
      (mockPrisma.application.update as jest.Mock).mockResolvedValue({
        ...mockApplication,
        status: 'SHORTLISTED',
        notes: 'Great candidate',
      });

      const result = await applicationService.updateApplicationStatus(
        'recruiter-123',
        'app-123',
        updateInput
      );

      expect(result.status).toBe('SHORTLISTED');
    });

    it('should throw NotFoundError if application does not exist', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        applicationService.updateApplicationStatus('recruiter-123', 'app-123', updateInput)
      ).rejects.toThrow('not found');
    });

    it('should throw ForbiddenError if recruiter does not own the job', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        job: {
          ...mockJob,
          company: { ...mockCompany, recruiterId: 'other-recruiter' },
        },
      });

      await expect(
        applicationService.updateApplicationStatus('recruiter-123', 'app-123', updateInput)
      ).rejects.toThrow();
    });
  });

  describe('withdrawApplication', () => {
    it('should withdraw a pending application', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue(mockApplication);
      (mockPrisma.application.delete as jest.Mock).mockResolvedValue(mockApplication);

      await expect(
        applicationService.withdrawApplication('candidate-123', 'app-123')
      ).resolves.not.toThrow();
    });

    it('should throw ForbiddenError if not the applicant', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        candidateId: 'other-candidate',
      });

      await expect(
        applicationService.withdrawApplication('candidate-123', 'app-123')
      ).rejects.toThrow();
    });

    it('should throw BadRequestError if application is not pending', async () => {
      (mockPrisma.application.findUnique as jest.Mock).mockResolvedValue({
        ...mockApplication,
        status: 'REVIEWING',
      });

      await expect(
        applicationService.withdrawApplication('candidate-123', 'app-123')
      ).rejects.toThrow();
    });
  });
});

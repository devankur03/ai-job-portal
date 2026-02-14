import { prisma } from '../../config/database';
import * as companyService from '../../services/company.service';
import { NotFoundError, ConflictError, ForbiddenError } from '../../utils/errors';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Company Service', () => {
  const mockCompany = {
    id: 'company-123',
    name: 'Test Company',
    description: 'A great company',
    website: 'https://testcompany.com',
    location: 'New York',
    industry: 'Technology',
    size: 'medium',
    logoUrl: null,
    recruiterId: 'recruiter-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('createCompany', () => {
    const createInput = {
      name: 'New Company',
      description: 'A new company',
      website: 'https://newcompany.com',
      location: 'San Francisco',
      industry: 'Finance',
      size: 'small',
    };

    it('should create a company successfully', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);
      (mockPrisma.company.create as jest.Mock).mockResolvedValue({
        ...mockCompany,
        ...createInput,
      });

      const result = await companyService.createCompany('recruiter-123', createInput);

      expect(result).toHaveProperty('id');
      expect(result.name).toBe(createInput.name);
    });

    it('should throw ConflictError if recruiter already has a company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);

      await expect(
        companyService.createCompany('recruiter-123', createInput)
      ).rejects.toThrow('already');
    });
  });

  describe('getCompany', () => {
    it('should return a company by id', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);

      const result = await companyService.getCompany('company-123');

      expect(result).toEqual(mockCompany);
    });

    it('should throw NotFoundError if company does not exist', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(companyService.getCompany('nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('getMyCompany', () => {
    it('should return the recruiters company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);

      const result = await companyService.getMyCompany('recruiter-123');

      expect(result).toEqual(mockCompany);
    });

    it('should throw NotFoundError if recruiter has no company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(companyService.getMyCompany('recruiter-123')).rejects.toThrow('not found');
    });
  });

  describe('getAllCompanies', () => {
    it('should return paginated companies', async () => {
      (mockPrisma.company.findMany as jest.Mock).mockResolvedValue([mockCompany]);
      (mockPrisma.company.count as jest.Mock).mockResolvedValue(1);

      const result = await companyService.getAllCompanies(1, 10);

      expect(result.companies).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('updateCompany', () => {
    const updateInput = {
      name: 'Updated Company',
      description: 'Updated description',
    };

    it('should update company successfully', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);
      (mockPrisma.company.update as jest.Mock).mockResolvedValue({
        ...mockCompany,
        ...updateInput,
      });

      const result = await companyService.updateCompany('recruiter-123', updateInput);

      expect(result.name).toBe(updateInput.name);
    });

    it('should throw NotFoundError if recruiter has no company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        companyService.updateCompany('recruiter-123', updateInput)
      ).rejects.toThrow('not found');
    });
  });

  describe('deleteCompany', () => {
    it('should delete company successfully', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(mockCompany);
      (mockPrisma.company.delete as jest.Mock).mockResolvedValue(mockCompany);

      await expect(
        companyService.deleteCompany('recruiter-123')
      ).resolves.not.toThrow();
    });

    it('should throw NotFoundError if recruiter has no company', async () => {
      (mockPrisma.company.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        companyService.deleteCompany('recruiter-123')
      ).rejects.toThrow('not found');
    });
  });
});

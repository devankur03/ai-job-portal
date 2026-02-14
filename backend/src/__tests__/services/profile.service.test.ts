import { prisma } from '../../config/database';
import * as profileService from '../../services/profile.service';
import { NotFoundError } from '../../utils/errors';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Profile Service', () => {
  const mockProfile = {
    id: 'profile-123',
    userId: 'user-123',
    phone: '+1234567890',
    location: 'New York',
    title: 'Software Engineer',
    bio: 'Experienced developer',
    skills: ['JavaScript', 'TypeScript', 'React'],
    experience: [],
    education: [],
    resumeUrl: 'https://s3.amazonaws.com/resume.pdf',
    resumeKey: 'resumes/user-123/resume.pdf',
    linkedinUrl: 'https://linkedin.com/in/testuser',
    githubUrl: 'https://github.com/testuser',
    portfolioUrl: 'https://testuser.dev',
    aiScore: 85,
    aiAnalysis: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'CANDIDATE',
    profile: mockProfile,
  };

  describe('getProfile', () => {
    it('should return user profile', async () => {
      (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(mockProfile);

      const result = await profileService.getProfile('user-123');

      expect(result).toEqual(mockProfile);
    });

    it('should throw NotFoundError if profile does not exist', async () => {
      (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(profileService.getProfile('nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('updateProfile', () => {
    const updateInput = {
      phone: '+9876543210',
      location: 'San Francisco',
      title: 'Senior Software Engineer',
      bio: 'Very experienced developer',
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
    };

    it('should update profile successfully', async () => {
      (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(mockProfile);
      (mockPrisma.profile.update as jest.Mock).mockResolvedValue({
        ...mockProfile,
        ...updateInput,
      });

      const result = await profileService.updateProfile('user-123', updateInput);

      expect(result.phone).toBe(updateInput.phone);
    });

    it('should throw NotFoundError if profile does not exist', async () => {
      (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(profileService.updateProfile('user-123', updateInput)).rejects.toThrow('not found');
    });
  });
});

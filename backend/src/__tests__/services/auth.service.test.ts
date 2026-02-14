import { prisma } from '../../config/database';
import * as authService from '../../services/auth.service';
import bcrypt from 'bcryptjs';
import { ConflictError, UnauthorizedError } from '../../utils/errors';

// Mock the prisma client
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Auth Service', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    role: 'CANDIDATE' as const,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('register', () => {
    const registerInput = {
      email: 'newuser@example.com',
      password: 'password123',
      name: 'New User',
      role: 'CANDIDATE' as const,
    };

    it('should register a new user successfully', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (mockPrisma.user.create as jest.Mock).mockResolvedValue({
        ...mockUser,
        email: registerInput.email,
        name: registerInput.name,
      });
      (mockPrisma.profile.create as jest.Mock).mockResolvedValue({});

      const result = await authService.register(registerInput);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(registerInput.email);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: registerInput.email },
      });
    });

    it('should throw ConflictError if email already exists', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      await expect(authService.register(registerInput)).rejects.toThrow('Email already registered');
    });
  });

  describe('login', () => {
    const loginInput = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(loginInput);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(loginInput.email);
    });

    it('should throw UnauthorizedError for invalid email', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(loginInput)).rejects.toThrow();
    });

    it('should throw UnauthorizedError for invalid password', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginInput)).rejects.toThrow();
    });

    it('should throw UnauthorizedError for inactive user', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(authService.login(loginInput)).rejects.toThrow();
    });
  });
});

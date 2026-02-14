import { registerSchema, loginSchema } from '../../validators/auth.validator';

describe('Auth Validators', () => {
  describe('registerSchema', () => {
    it('should validate a valid registration input', () => {
      const validInput = {
        email: 'test@example.com',
        password: 'Password123',
        name: 'Test User',
        role: 'CANDIDATE',
      };

      const result = registerSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const invalidInput = {
        email: 'invalid-email',
        password: 'password123',
        name: 'Test User',
        role: 'CANDIDATE',
      };

      const result = registerSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject short password', () => {
      const invalidInput = {
        email: 'test@example.com',
        password: '123',
        name: 'Test User',
        role: 'CANDIDATE',
      };

      const result = registerSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject empty name', () => {
      const invalidInput = {
        email: 'test@example.com',
        password: 'password123',
        name: '',
        role: 'CANDIDATE',
      };

      const result = registerSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject invalid role', () => {
      const invalidInput = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        role: 'INVALID_ROLE',
      };

      const result = registerSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should accept RECRUITER role', () => {
      const validInput = {
        email: 'recruiter@example.com',
        password: 'Password123',
        name: 'Test Recruiter',
        role: 'RECRUITER',
      };

      const result = registerSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });
  });

  describe('loginSchema', () => {
    it('should validate a valid login input', () => {
      const validInput = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = loginSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const invalidInput = {
        email: 'invalid-email',
        password: 'password123',
      };

      const result = loginSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject missing password', () => {
      const invalidInput = {
        email: 'test@example.com',
      };

      const result = loginSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });
  });
});

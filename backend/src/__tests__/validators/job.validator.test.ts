import { createJobSchema, updateJobSchema, jobQuerySchema } from '../../validators/job.validator';

describe('Job Validators', () => {
  describe('createJobSchema', () => {
    const validJob = {
      title: 'Software Engineer',
      description: 'We are looking for a talented software engineer to join our team. This is an exciting opportunity to work on cutting-edge technology.',
      requirements: ['5+ years experience', 'Bachelor degree'],
      responsibilities: ['Write code', 'Review PRs'],
      location: 'New York',
      locationType: 'hybrid',
      employmentType: 'full-time',
      skills: ['JavaScript', 'TypeScript'],
    };

    it('should validate a valid job input', () => {
      const result = createJobSchema.safeParse(validJob);
      expect(result.success).toBe(true);
    });

    it('should reject short title', () => {
      const invalidJob = { ...validJob, title: 'SE' };
      const result = createJobSchema.safeParse(invalidJob);
      expect(result.success).toBe(false);
    });

    it('should reject short description', () => {
      const invalidJob = { ...validJob, description: 'Short desc' };
      const result = createJobSchema.safeParse(invalidJob);
      expect(result.success).toBe(false);
    });

    it('should accept valid location types', () => {
      const locationTypes = ['onsite', 'remote', 'hybrid'];
      
      locationTypes.forEach(locationType => {
        const job = { ...validJob, locationType };
        const result = createJobSchema.safeParse(job);
        expect(result.success).toBe(true);
      });
    });

    it('should reject invalid location type', () => {
      const invalidJob = { ...validJob, locationType: 'invalid' };
      const result = createJobSchema.safeParse(invalidJob);
      expect(result.success).toBe(false);
    });

    it('should accept valid employment types', () => {
      const employmentTypes = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
      
      employmentTypes.forEach(employmentType => {
        const job = { ...validJob, employmentType };
        const result = createJobSchema.safeParse(job);
        expect(result.success).toBe(true);
      });
    });

    it('should accept valid experience levels', () => {
      const experienceLevels = ['entry', 'mid', 'senior', 'lead', 'executive'];
      
      experienceLevels.forEach(experienceLevel => {
        const job = { ...validJob, experienceLevel };
        const result = createJobSchema.safeParse(job);
        expect(result.success).toBe(true);
      });
    });

    it('should accept salary range', () => {
      const jobWithSalary = {
        ...validJob,
        salaryMin: 80000,
        salaryMax: 120000,
      };
      const result = createJobSchema.safeParse(jobWithSalary);
      expect(result.success).toBe(true);
    });

    it('should reject negative salary', () => {
      const invalidJob = { ...validJob, salaryMin: -1000 };
      const result = createJobSchema.safeParse(invalidJob);
      expect(result.success).toBe(false);
    });
  });

  describe('updateJobSchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = { title: 'Senior Software Engineer' };
      const result = updateJobSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });

    it('should validate updated fields', () => {
      const invalidUpdate = { title: 'SE' }; // Too short
      const result = updateJobSchema.safeParse(invalidUpdate);
      expect(result.success).toBe(false);
    });
  });

  describe('jobQuerySchema', () => {
    it('should validate empty query (use defaults)', () => {
      const result = jobQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });

    it('should parse page and limit as numbers', () => {
      const query = { page: '2', limit: '20' };
      const result = jobQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(2);
        expect(result.data.limit).toBe(20);
      }
    });

    it('should accept search parameter', () => {
      const query = { search: 'engineer' };
      const result = jobQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it('should accept location filter', () => {
      const query = { location: 'New York' };
      const result = jobQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it('should accept location type filter', () => {
      const query = { locationType: 'remote' };
      const result = jobQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it('should reject invalid location type filter', () => {
      const query = { locationType: 'invalid' };
      const result = jobQuerySchema.safeParse(query);
      expect(result.success).toBe(false);
    });
  });
});

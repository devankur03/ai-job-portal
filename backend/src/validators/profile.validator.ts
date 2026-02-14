import { z } from 'zod';

export const updateProfileSchema = z.object({
  bio: z.string().max(1000, 'Bio must be less than 1000 characters').optional(),
  skills: z.array(z.string()).optional(),
  experience: z.string().max(5000, 'Experience must be less than 5000 characters').optional(),
  education: z.string().max(2000, 'Education must be less than 2000 characters').optional(),
  phone: z.string().max(20, 'Phone must be less than 20 characters').optional(),
  location: z.string().max(100, 'Location must be less than 100 characters').optional(),
  linkedinUrl: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
  githubUrl: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  portfolioUrl: z.string().url('Invalid portfolio URL').optional().or(z.literal('')),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

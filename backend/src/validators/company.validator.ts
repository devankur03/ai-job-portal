import { z } from 'zod';

export const createCompanySchema = z.object({
  name: z.string().min(2, 'Company name must be at least 2 characters'),
  description: z.string().max(2000, 'Description must be less than 2000 characters').optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  industry: z.string().max(100, 'Industry must be less than 100 characters').optional(),
  size: z.string().max(50, 'Size must be less than 50 characters').optional(),
  location: z.string().max(100, 'Location must be less than 100 characters').optional(),
});

export const updateCompanySchema = createCompanySchema.partial();

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;

import { z } from 'zod';

export const step07Schema = z.object({
  purpose: z.string().min(1, 'Please select a loan purpose'),
  purposeDetails: z
    .string()
    .min(20, 'Please provide at least 20 characters of detail')
    .max(500, 'Details must not exceed 500 characters'),
  propertyLocation: z.string().optional(),
  vehicleMake: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehicleYear: z.string().optional(),
  educationInstitution: z.string().optional(),
  courseName: z.string().optional(),
});

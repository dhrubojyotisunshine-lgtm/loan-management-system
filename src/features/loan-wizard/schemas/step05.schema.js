import { z } from 'zod';

const salariedSchema = z.object({
  employerName: z.string().min(2, 'Employer name is required'),
  designation: z.string().min(2, 'Designation is required'),
  employmentSince: z.string().min(1, 'Employment start date is required'),
  officeAddress: z.string().min(5, 'Office address is required'),
  employeeId: z.string().optional(),
});

const selfEmployedSchema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  businessType: z.string().min(2, 'Business type is required'),
  businessSince: z.string().min(1, 'Business start year is required'),
  gstNumber: z.string().optional(),
  businessAddress: z.string().min(5, 'Business address is required'),
});

export const step05Schema = z.object({
  employmentType: z.enum(['salaried', 'self-employed', 'business', 'retired', 'unemployed'], {
    required_error: 'Please select employment type',
  }),
  salaried: salariedSchema.optional(),
  selfEmployed: selfEmployedSchema.optional(),
  business: selfEmployedSchema.optional(),
  retiredFrom: z.string().optional(),
  retiredYear: z.string().optional(),
});

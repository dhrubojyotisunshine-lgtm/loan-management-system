import { z } from 'zod';

export const step04Schema = z.object({
  aadhaar: z.string().regex(/^\d{12}$/, 'Aadhaar must be exactly 12 digits'),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Enter a valid PAN (e.g. ABCDE1234F)'),
  voterId: z.string().optional(),
  passport: z.string().optional(),
  drivingLicense: z.string().optional(),
  aadhaarLinkedMobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid mobile number').optional().or(z.literal('')),
});

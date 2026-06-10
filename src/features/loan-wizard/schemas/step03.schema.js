import { z } from 'zod';

const addressSchema = z.object({
  line1: z.string().min(5, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

export const step03Schema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  altPhone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number').optional().or(z.literal('')),
  email: z.string().email('Enter a valid email address'),
  currentAddress: addressSchema,
  sameAsCurrent: z.boolean().default(false),
  permanentAddress: addressSchema.optional(),
  residenceType: z.enum(['owned', 'rented', 'family'], { required_error: 'Please select residence type' }),
  yearsAtAddress: z.preprocess(v => (v === '' || v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? undefined : Number(v), z.number().min(0).max(100).optional()),
});

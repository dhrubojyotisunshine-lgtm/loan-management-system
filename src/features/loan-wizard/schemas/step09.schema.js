import { z } from 'zod';

const referenceSchema = z.object({
  name: z.string().min(2, 'Reference name is required'),
  relationship: z.string().min(2, 'Relationship is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  address: z.string().min(5, 'Address is required'),
  occupation: z.string().optional(),
  knownFor: z.string().optional(),
});

export const step09Schema = z.object({
  reference1: referenceSchema,
  reference2: referenceSchema,
}).superRefine((data, ctx) => {
  if (data.reference1.phone === data.reference2.phone) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'References must have different phone numbers', path: ['reference2', 'phone'] });
  }
});

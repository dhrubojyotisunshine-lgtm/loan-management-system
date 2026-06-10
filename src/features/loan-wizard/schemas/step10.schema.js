import { z } from 'zod';

export const step10Schema = z.object({
  aadhaarUploaded: z.boolean().refine((v) => v === true, 'Aadhaar card upload is required'),
  panUploaded: z.boolean().refine((v) => v === true, 'PAN card upload is required'),
  photoUploaded: z.boolean().refine((v) => v === true, 'Applicant photo upload is required'),
  incomeProofUploaded: z.boolean().refine((v) => v === true, 'Income proof upload is required'),
  addressProofUploaded: z.boolean().refine((v) => v === true, 'Address proof upload is required'),
  bankStatementsUploaded: z.boolean().optional(),
  itrUploaded: z.boolean().optional(),
  salarySlipsUploaded: z.boolean().optional(),
  propertyDocsUploaded: z.boolean().optional(),
  businessProofUploaded: z.boolean().optional(),
  signatureUploaded: z.boolean().optional(),
});

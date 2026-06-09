import { z } from 'zod';

export const step12Schema = z.object({
  consentDataAccuracy: z.boolean().refine((v) => v === true, 'You must confirm data accuracy'),
  consentCreditCheck: z.boolean().refine((v) => v === true, 'You must consent to credit check'),
  consentTerms: z.boolean().refine((v) => v === true, 'You must accept terms and conditions'),
  consentCommunication: z.boolean().refine((v) => v === true, 'You must consent to communication'),
  eSignature: z.string().min(2, 'Please provide your e-signature'),
  signatureDate: z.string().min(1, 'Signature date is required'),
});

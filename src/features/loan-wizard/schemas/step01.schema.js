import { z } from 'zod';

export const step01Schema = z.object({
  applicationId:   z.string().min(1, 'Application ID is required'),
  applicationDate: z.string().min(1, 'Application date is required'),
  branchId:        z.string().min(1, 'Please select a branch'),
  loanOfficerId:   z.string().min(1, 'Please assign a loan officer'),
  leadSource:      z.string().min(1, 'Please select a lead source'),
  loanProductId:   z.string().min(1, 'Please select a loan product'),
});

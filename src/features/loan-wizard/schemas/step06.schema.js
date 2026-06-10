import { z } from 'zod';

export const step06Schema = z.object({
  monthlyIncome: z
    .number({ invalid_type_error: 'Enter a valid income' })
    .min(1, 'Monthly income is required'),
  otherIncome: z.preprocess(v => (v === '' || v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? undefined : Number(v), z.number().min(0).optional()),
  monthlyObligations: z.preprocess(v => (v === '' || v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? undefined : Number(v), z.number().min(0).optional()),
  bankName: z.string().min(2, 'Bank name is required'),
  accountNumber: z.string().min(9, 'Account number must be at least 9 digits').max(18, 'Account number too long'),
  confirmAccountNumber: z.string().min(9, 'Please confirm account number'),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid IFSC code'),
  accountType: z.enum(['savings', 'current', 'salary'], { required_error: 'Please select account type' }),
  bankBranch: z.string().optional(),
}).refine((data) => data.accountNumber === data.confirmAccountNumber, {
  message: 'Account numbers do not match',
  path: ['confirmAccountNumber'],
});

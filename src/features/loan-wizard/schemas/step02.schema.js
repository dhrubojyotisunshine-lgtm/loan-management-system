import { z } from 'zod';

export const step02Schema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  dob: z.string().min(1, 'Date of birth is required').refine((val) => {
    const date = new Date(val);
    const now = new Date();
    const age = (now - date) / (1000 * 60 * 60 * 24 * 365.25);
    return age >= 18 && age <= 70;
  }, 'Applicant must be between 18 and 70 years old'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Please select gender' }),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed'], { required_error: 'Please select marital status' }),
  dependents: z.preprocess(v => (v === '' || v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? undefined : Number(v), z.number().min(0).max(10).optional()),
  fatherName: z.string().min(2, 'Father name must be at least 2 characters'),
  motherName: z.string().optional(),
  spouseName: z.string().optional(),
  nationality: z.string().default('Indian'),
  religion: z.string().optional(),
  category: z.string().optional(),
});

import { z } from 'zod';

// Step 11 is review-only; no new input required
export const step11Schema = z.object({
  reviewConfirmed: z.boolean().optional(),
});

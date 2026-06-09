import { z } from 'zod';

export const step08Schema = z.object({
  hasCollateral: z.boolean().default(false),
  collateralType: z.string().optional(),
  collateralValue: z.number().optional(),
  collateralDescription: z.string().optional(),
  propertyAddress: z.string().optional(),
  propertyArea: z.string().optional(),
  vehicleRegNo: z.string().optional(),
  vehicleOwner: z.string().optional(),
  fdNumber: z.string().optional(),
  fdBank: z.string().optional(),
  fdAmount: z.number().optional(),
  fdMaturityDate: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.hasCollateral && !data.collateralType) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select collateral type', path: ['collateralType'] });
  }
  if (data.hasCollateral && !data.collateralValue) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Collateral value is required', path: ['collateralValue'] });
  }
});

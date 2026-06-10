import { z } from 'zod';

// react-hook-form with valueAsNumber:true returns NaN on empty inputs.
// z.number().optional() rejects NaN, so we preprocess it to undefined first.
const optionalNum = z.preprocess(
  v => (v === '' || v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? undefined : Number(v),
  z.number().nonnegative().optional()
);

export const step08Schema = z.object({
  hasCollateral:         z.boolean().default(false),
  collateralType:        z.string().optional(),
  collateralValue:       optionalNum,
  collateralDescription: z.string().optional(),
  propertyAddress:       z.string().optional(),
  propertyArea:          z.string().optional(),
  vehicleRegNo:          z.string().optional(),
  vehicleOwner:          z.string().optional(),
  fdNumber:              z.string().optional(),
  fdBank:                z.string().optional(),
  fdAmount:              optionalNum,
  fdMaturityDate:        z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.hasCollateral && !data.collateralType) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select collateral type', path: ['collateralType'] });
  }
  if (data.hasCollateral && !data.collateralValue) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Collateral value is required', path: ['collateralValue'] });
  }
});

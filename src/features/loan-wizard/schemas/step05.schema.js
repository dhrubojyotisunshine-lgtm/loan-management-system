import { z } from 'zod';

// All sub-fields default to optional so Zod never rejects a non-active section.
// Required validation is added conditionally in superRefine based on employmentType.

const loose = z.string().optional().default('');

const salariedPassthrough = z.object({
  employerName:    loose,
  designation:     loose,
  employmentSince: loose,
  officeAddress:   loose,
  employeeId:      loose,
}).optional();

const businessPassthrough = z.object({
  businessName:    loose,
  businessType:    loose,
  businessSince:   loose,
  gstNumber:       loose,
  businessAddress: loose,
}).optional();

export const step05Schema = z.object({
  employmentType: z.enum(
    ['salaried', 'self-employed', 'business', 'retired', 'unemployed'],
    { required_error: 'Please select employment type' }
  ),
  salaried:     salariedPassthrough,
  selfEmployed: businessPassthrough,
  business:     businessPassthrough,
  retiredFrom:  z.string().optional(),
  retiredYear:  z.string().optional(),
}).superRefine((data, ctx) => {
  const req = (val, path, msg) => {
    if (!val?.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg, path });
  };
  if (data.employmentType === 'salaried') {
    req(data.salaried?.employerName,    ['salaried', 'employerName'],    'Employer name is required');
    req(data.salaried?.designation,     ['salaried', 'designation'],     'Designation is required');
    req(data.salaried?.employmentSince, ['salaried', 'employmentSince'], 'Employment start date is required');
    req(data.salaried?.officeAddress,   ['salaried', 'officeAddress'],   'Office address is required');
  }
  if (data.employmentType === 'self-employed') {
    req(data.selfEmployed?.businessName,    ['selfEmployed', 'businessName'],    'Business name is required');
    req(data.selfEmployed?.businessType,    ['selfEmployed', 'businessType'],    'Business type is required');
    req(data.selfEmployed?.businessSince,   ['selfEmployed', 'businessSince'],   'Business start year is required');
    req(data.selfEmployed?.businessAddress, ['selfEmployed', 'businessAddress'], 'Business address is required');
  }
  if (data.employmentType === 'business') {
    req(data.business?.businessName,    ['business', 'businessName'],    'Business name is required');
    req(data.business?.businessType,    ['business', 'businessType'],    'Business type is required');
    req(data.business?.businessSince,   ['business', 'businessSince'],   'Business start year is required');
    req(data.business?.businessAddress, ['business', 'businessAddress'], 'Business address is required');
  }
});

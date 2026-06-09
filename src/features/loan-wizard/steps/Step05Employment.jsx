import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const EMP_TYPES = [
  { value: 'salaried', label: 'Salaried', icon: '💼' },
  { value: 'self-employed', label: 'Self-Employed', icon: '🛠' },
  { value: 'business', label: 'Business Owner', icon: '🏢' },
  { value: 'retired', label: 'Retired', icon: '🎓' },
  { value: 'unemployed', label: 'Unemployed', icon: '🔍' },
];

function Field({ label, id, error, children }) {
  return (
    <div className="space-y-1">
      {label && <Label htmlFor={id}>{label}</Label>}
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function SalariedFields({ errors }) {
  const { register } = useFormContext();
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Field label="Employer Name *" id="salaried.employerName" error={errors?.employerName?.message}>
        <Input id="salaried.employerName" placeholder="Company name" {...register('salaried.employerName')} />
      </Field>
      <Field label="Designation *" id="salaried.designation" error={errors?.designation?.message}>
        <Input id="salaried.designation" placeholder="Job title" {...register('salaried.designation')} />
      </Field>
      <Field label="Employed Since *" id="salaried.employmentSince" error={errors?.employmentSince?.message}>
        <Input id="salaried.employmentSince" type="date" {...register('salaried.employmentSince')} />
      </Field>
      <Field label="Employee ID" id="salaried.employeeId">
        <Input id="salaried.employeeId" placeholder="Employee ID" {...register('salaried.employeeId')} />
      </Field>
      <Field label="Office Address *" id="salaried.officeAddress" error={errors?.officeAddress?.message}>
        <Input id="salaried.officeAddress" placeholder="Office address" {...register('salaried.officeAddress')} className="md:col-span-2" />
      </Field>
    </div>
  );
}

function BusinessFields({ prefix, errors }) {
  const { register } = useFormContext();
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Field label="Business Name *" error={errors?.businessName?.message}>
        <Input placeholder="Business name" {...register(`${prefix}.businessName`)} />
      </Field>
      <Field label="Business Type *" error={errors?.businessType?.message}>
        <Input placeholder="e.g. Retail, Manufacturing" {...register(`${prefix}.businessType`)} />
      </Field>
      <Field label="In Business Since *" error={errors?.businessSince?.message}>
        <Input placeholder="e.g. 2010" {...register(`${prefix}.businessSince`)} />
      </Field>
      <Field label="GST Number (Optional)">
        <Input placeholder="GST number" {...register(`${prefix}.gstNumber`)} />
      </Field>
      <Field label="Business Address *" error={errors?.businessAddress?.message}>
        <Input placeholder="Business address" {...register(`${prefix}.businessAddress`)} />
      </Field>
    </div>
  );
}

export default function Step05Employment() {
  const { control, watch, register, formState: { errors } } = useFormContext();
  const empType = watch('employmentType');

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-sm font-medium mb-3 block">Employment Type *</Label>
        <Controller name="employmentType" control={control} render={({ field }) => (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {EMP_TYPES.map((t) => (
              <div
                key={t.value}
                onClick={() => field.onChange(t.value)}
                className={cn(
                  'cursor-pointer rounded-lg border-2 p-3 text-center transition-all',
                  field.value === t.value
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <div className="text-2xl mb-1">{t.icon}</div>
                <div className="text-xs font-medium text-foreground">{t.label}</div>
              </div>
            ))}
          </div>
        )} />
        {errors.employmentType && <p className="text-xs text-destructive mt-1">{errors.employmentType.message}</p>}
      </div>

      {empType === 'salaried' && <SalariedFields errors={errors.salaried} />}
      {empType === 'self-employed' && <BusinessFields prefix="selfEmployed" errors={errors.selfEmployed} />}
      {empType === 'business' && <BusinessFields prefix="business" errors={errors.business} />}
      {empType === 'retired' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Retired From" id="retiredFrom">
            <Input id="retiredFrom" placeholder="Organization name" {...register('retiredFrom')} />
          </Field>
          <Field label="Year of Retirement" id="retiredYear">
            <Input id="retiredYear" placeholder="e.g. 2020" {...register('retiredYear')} />
          </Field>
        </div>
      )}
      {empType === 'unemployed' && (
        <div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground">
          You may still be eligible for certain loan products. Please proceed to the next steps.
        </div>
      )}
    </div>
  );
}

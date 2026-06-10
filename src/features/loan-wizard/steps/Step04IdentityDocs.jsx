import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

function DocField({ label, id, hint, pattern, register, error, value }) {
  const isValid = value && pattern && pattern.test(value);
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        placeholder={hint}
        {...register(id)}
        className={isValid ? 'border-green-500 focus-visible:ring-green-500' : ''}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      {isValid && <p className="text-xs text-green-500">✓ Valid format</p>}
    </div>
  );
}

export default function Step04IdentityDocs() {
  const { register, watch, formState: { errors } } = useFormContext();
  const aadhaar = watch('aadhaar');
  const pan = watch('pan');

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
        KYC documents are required for identity verification as per RBI guidelines.
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DocField
          label="Aadhaar Number *"
          id="aadhaar"
          hint="12-digit Aadhaar"
          pattern={/^\d{12}$/}
          register={register}
          error={errors.aadhaar?.message}
          value={aadhaar}
        />
        <DocField
          label="PAN Number *"
          id="pan"
          hint="e.g. ABCDE1234F"
          pattern={/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/}
          register={register}
          error={errors.pan?.message}
          value={pan}
        />
        <DocField
          label="Voter ID (Optional)"
          id="voterId"
          hint="Voter ID number"
          register={register}
          error={errors.voterId?.message}
          value=""
        />
        <DocField
          label="Passport Number (Optional)"
          id="passport"
          hint="Passport number"
          register={register}
          error={errors.passport?.message}
          value=""
        />
        <DocField
          label="Driving License (Optional)"
          id="drivingLicense"
          hint="DL number"
          register={register}
          error={errors.drivingLicense?.message}
          value=""
        />
        <DocField
          label="Aadhaar-linked Mobile (Optional)"
          id="aadhaarLinkedMobile"
          hint="10-digit mobile linked to Aadhaar"
          pattern={/^[6-9]\d{9}$/}
          register={register}
          error={errors.aadhaarLinkedMobile?.message}
          value={watch('aadhaarLinkedMobile')}
        />
      </div>
    </div>
  );
}

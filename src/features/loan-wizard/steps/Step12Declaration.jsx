import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

const CONSENTS = [
  {
    key: 'consentDataAccuracy',
    label: 'I confirm that all information provided is true and accurate to the best of my knowledge.',
  },
  {
    key: 'consentCreditCheck',
    label: 'I authorize the lender to verify my credit history, CIBIL score, and financial records.',
  },
  {
    key: 'consentTerms',
    label: 'I have read and agree to the Terms & Conditions and Privacy Policy of this loan application.',
  },
  {
    key: 'consentCommunication',
    label: 'I consent to receive communications via SMS, email, and phone regarding this application.',
  },
];

export default function Step12Declaration() {
  const { register, control, watch, formState: { errors } } = useFormContext();
  const allConsented = CONSENTS.every((c) => watch(c.key));

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-muted/20 p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Declaration & Consent</h3>
        <div className="space-y-4">
          {CONSENTS.map((consent) => (
            <div key={consent.key}>
              <Controller name={consent.key} control={control} render={({ field }) => (
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={consent.key}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-0.5"
                  />
                  <Label htmlFor={consent.key} className="cursor-pointer text-sm leading-relaxed text-foreground/90 font-normal">
                    {consent.label}
                  </Label>
                </div>
              )} />
              {errors[consent.key] && (
                <p className="text-xs text-destructive mt-1 pl-7">{errors[consent.key]?.message}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="eSignature">E-Signature (Type your full name) *</Label>
          <Input
            id="eSignature"
            placeholder="Type your full name as signature"
            {...register('eSignature')}
            className="font-serif italic"
          />
          {errors.eSignature && <p className="text-xs text-destructive">{errors.eSignature.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="signatureDate">Date of Signing *</Label>
          <Input
            id="signatureDate"
            type="date"
            {...register('signatureDate')}
            readOnly
          />
          {errors.signatureDate && <p className="text-xs text-destructive">{errors.signatureDate.message}</p>}
        </div>
      </div>

      {allConsented && (
        <div className="rounded-lg border border-green-500/50 bg-green-500/5 p-4 text-sm text-foreground">
          <div className="font-semibold text-green-400 mb-2">✓ All consents given — ready to submit</div>
          <div className="text-muted-foreground space-y-1">
            <p>• Your application will be reviewed within 2-3 business days</p>
            <p>• You will receive an SMS and email confirmation</p>
            <p>• Our loan officer may contact you for additional verification</p>
            <p>• Keep your application reference number for tracking</p>
          </div>
        </div>
      )}
    </div>
  );
}

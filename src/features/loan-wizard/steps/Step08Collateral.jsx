import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

const COLLATERAL_TYPES = [
  { value: 'property', label: 'Property', icon: '🏠' },
  { value: 'vehicle', label: 'Vehicle', icon: '🚗' },
  { value: 'fd', label: 'Fixed Deposit', icon: '🏦' },
  { value: 'gold', label: 'Gold', icon: '💰' },
  { value: 'shares', label: 'Shares/MF', icon: '📈' },
  { value: 'other', label: 'Other', icon: '📄' },
];

function Field({ label, id, error, children }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function Step08Collateral() {
  const { register, control, watch, formState: { errors } } = useFormContext();
  const hasCollateral = watch('hasCollateral');
  const collateralType = watch('collateralType');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-lg border border-border p-4">
        <Controller name="hasCollateral" control={control} render={({ field }) => (
          <Checkbox id="hasCollateral" checked={field.value} onCheckedChange={field.onChange} />
        )} />
        <div>
          <Label htmlFor="hasCollateral" className="cursor-pointer font-medium">I have collateral to offer</Label>
          <p className="text-xs text-muted-foreground mt-0.5">Offering collateral may improve your loan terms and approval chances</p>
        </div>
      </div>

      {hasCollateral && (
        <>
          <div>
            <Label className="text-sm font-medium mb-3 block">Collateral Type *</Label>
            <Controller name="collateralType" control={control} render={({ field }) => (
              <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
                {COLLATERAL_TYPES.map((t) => (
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
                    <div className="text-xl mb-1">{t.icon}</div>
                    <div className="text-xs text-foreground">{t.label}</div>
                  </div>
                ))}
              </div>
            )} />
            {errors.collateralType && <p className="text-xs text-destructive mt-1">{errors.collateralType.message}</p>}
          </div>

          <div className="space-y-1">
            <Field label="Estimated Market Value (₹) *" id="collateralValue" error={errors.collateralValue?.message}>
              <Input id="collateralValue" type="number" placeholder="0" {...register('collateralValue', { valueAsNumber: true })} />
            </Field>
          </div>

          <div className="space-y-1">
            <Field label="Description" id="collateralDescription">
              <Input id="collateralDescription" placeholder="Brief description of collateral" {...register('collateralDescription')} />
            </Field>
          </div>

          {collateralType === 'property' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Property Address" id="propertyAddress">
                <Input id="propertyAddress" {...register('propertyAddress')} />
              </Field>
              <Field label="Area (sq.ft.)" id="propertyArea">
                <Input id="propertyArea" {...register('propertyArea')} />
              </Field>
            </div>
          )}

          {collateralType === 'vehicle' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Registration Number" id="vehicleRegNo">
                <Input id="vehicleRegNo" placeholder="e.g. MH12AB1234" {...register('vehicleRegNo')} />
              </Field>
              <Field label="Registered Owner" id="vehicleOwner">
                <Input id="vehicleOwner" {...register('vehicleOwner')} />
              </Field>
            </div>
          )}

          {collateralType === 'fd' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="FD Number" id="fdNumber">
                <Input id="fdNumber" {...register('fdNumber')} />
              </Field>
              <Field label="Bank" id="fdBank">
                <Input id="fdBank" {...register('fdBank')} />
              </Field>
              <Field label="FD Amount (₹)" id="fdAmount">
                <Input id="fdAmount" type="number" {...register('fdAmount', { valueAsNumber: true })} />
              </Field>
              <Field label="Maturity Date" id="fdMaturityDate">
                <Input id="fdMaturityDate" type="date" {...register('fdMaturityDate')} />
              </Field>
            </div>
          )}
        </>
      )}

      {!hasCollateral && (
        <div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground">
          No collateral required for this application. You may still proceed.
        </div>
      )}
    </div>
  );
}

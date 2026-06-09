import React, { useMemo } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

function Field({ label, id, error, required, children }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}{required && ' *'}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function Step06IncomeBanking() {
  const { register, control, watch, formState: { errors } } = useFormContext();
  const monthlyIncome = watch('monthlyIncome') || 0;
  const otherIncome = watch('otherIncome') || 0;
  const monthlyObligations = watch('monthlyObligations') || 0;
  const loanAmount = watch('loanAmount') || 0;
  const tenure = watch('tenure') || 1;

  const totalIncome = Number(monthlyIncome) + Number(otherIncome);
  const ifsc = watch('ifsc') || '';
  const isValidIfsc = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);

  const estimatedEMI = useMemo(() => {
    if (!loanAmount || !tenure) return 0;
    const r = 12 / 12 / 100;
    const n = Number(tenure);
    const p = Number(loanAmount);
    return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  }, [loanAmount, tenure]);

  const foir = totalIncome > 0 ? Math.round(((Number(monthlyObligations) + estimatedEMI) / totalIncome) * 100) : 0;
  const foirColor = foir > 65 ? 'text-destructive' : foir > 50 ? 'text-yellow-500' : 'text-green-500';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Income Details</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Monthly Net Income" id="monthlyIncome" error={errors.monthlyIncome?.message} required>
            <Input id="monthlyIncome" type="number" placeholder="0" {...register('monthlyIncome', { valueAsNumber: true })} />
          </Field>
          <Field label="Other Monthly Income" id="otherIncome">
            <Input id="otherIncome" type="number" placeholder="0" {...register('otherIncome', { valueAsNumber: true })} />
          </Field>
          <Field label="Existing EMI Obligations" id="monthlyObligations">
            <Input id="monthlyObligations" type="number" placeholder="0" {...register('monthlyObligations', { valueAsNumber: true })} />
          </Field>
        </div>

        {totalIncome > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-muted/30 p-3 md:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Income</p>
              <p className="font-semibold">₹{totalIncome.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">This Loan EMI</p>
              <p className="font-semibold">₹{estimatedEMI.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Obligations</p>
              <p className="font-semibold">₹{(Number(monthlyObligations) + estimatedEMI).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">FOIR</p>
              <p className={`font-semibold ${foirColor}`}>{foir}%</p>
              <p className="text-[10px] text-muted-foreground">Max allowed: 65%</p>
            </div>
          </div>
        )}
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Bank Account Details</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Bank Name" id="bankName" error={errors.bankName?.message} required>
            <Input id="bankName" placeholder="e.g. State Bank of India" {...register('bankName')} />
          </Field>
          <Field label="Account Type" error={errors.accountType?.message} required>
            <Controller name="accountType" control={control} render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="current">Current</SelectItem>
                  <SelectItem value="salary">Salary</SelectItem>
                </SelectContent>
              </Select>
            )} />
          </Field>
          <Field label="Account Number" id="accountNumber" error={errors.accountNumber?.message} required>
            <Input id="accountNumber" placeholder="Account number" {...register('accountNumber')} />
          </Field>
          <Field label="Confirm Account Number" id="confirmAccountNumber" error={errors.confirmAccountNumber?.message} required>
            <Input id="confirmAccountNumber" placeholder="Re-enter account number" {...register('confirmAccountNumber')} />
          </Field>
          <Field label="IFSC Code" id="ifsc" error={errors.ifsc?.message} required>
            <Input
              id="ifsc"
              placeholder="e.g. SBIN0001234"
              className={isValidIfsc ? 'border-green-500' : ''}
              {...register('ifsc')}
            />
            {isValidIfsc && <p className="text-xs text-green-500">✓ Valid IFSC</p>}
          </Field>
          <Field label="Bank Branch (Optional)" id="bankBranch">
            <Input id="bankBranch" placeholder="Branch name" {...register('bankBranch')} />
          </Field>
        </div>
      </div>
    </div>
  );
}

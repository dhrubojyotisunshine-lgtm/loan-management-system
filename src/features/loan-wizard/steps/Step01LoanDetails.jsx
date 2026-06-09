import React, { useEffect, useMemo } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { mockBranches, mockEmployees, mockLoanProducts } from '@/components/loan-system/constants';

const LEAD_SOURCES = [
  'Walk-in',
  'Online Portal',
  'Referral',
  'DSA / Agent',
  'Phone Inquiry',
  'Social Media',
  'Email Campaign',
  'Other',
];

// Roles eligible to be loan officers (exclude collections/recovery)
const OFFICER_ROLES = new Set([
  'Branch Manager',
  'Credit Officer',
  'Sales Executive',
  'Loan Officer',
  'Admin',
]);

function FieldWrapper({ label, id, required, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function Step01ApplicationInfo() {
  const {
    register, control, watch, setValue, formState: { errors },
  } = useFormContext();

  const applicationId  = watch('applicationId');
  const branchId       = watch('branchId');
  const loanProductId  = watch('loanProductId');

  // Auto-generate Application ID on first render if empty
  useEffect(() => {
    if (!applicationId) {
      const id = 'APP-' + Date.now().toString(36).toUpperCase().slice(-6)
                 + Math.random().toString(36).toUpperCase().slice(2, 4);
      setValue('applicationId', id, { shouldValidate: false });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Active branches for dropdown
  const activeBranches = useMemo(
    () => mockBranches.filter((b) => b.status === 'Active'),
    []
  );

  // Loan officers filtered by selected branch + eligible role
  const loanOfficers = useMemo(() => {
    const selectedBranch = mockBranches.find((b) => b.id === branchId);
    return mockEmployees.filter((e) => {
      if (e.status !== 'Active') return false;
      if (!OFFICER_ROLES.has(e.role)) return false;
      if (selectedBranch) return e.branch === selectedBranch.name;
      return true;
    });
  }, [branchId]);

  // Active loan products
  const activeProducts = useMemo(
    () => mockLoanProducts.filter((p) => p.status === 'Active'),
    []
  );

  // Selected product details
  const selectedProduct = useMemo(
    () => mockLoanProducts.find((p) => p.id === loanProductId),
    [loanProductId]
  );

  // Reset loan officer when branch changes (officer may not belong to new branch)
  const handleBranchChange = (val, field) => {
    field.onChange(val);
    setValue('loanOfficerId', '', { shouldValidate: false });
  };

  return (
    <div className="space-y-6">
      {/* Row 1 — Application ID + Date */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldWrapper label="Application ID" id="applicationId" error={errors.applicationId?.message}>
          <div className="relative">
            <Input
              id="applicationId"
              readOnly
              value={applicationId || ''}
              className="bg-muted/40 cursor-not-allowed font-mono text-primary tracking-wider"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Auto</Badge>
            </span>
          </div>
        </FieldWrapper>

        <FieldWrapper label="Application Date" id="applicationDate" required error={errors.applicationDate?.message}>
          <Input
            id="applicationDate"
            type="date"
            {...register('applicationDate')}
          />
        </FieldWrapper>
      </div>

      <Separator />

      {/* Row 2 — Branch + Loan Officer */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldWrapper label="Branch" required error={errors.branchId?.message}>
          <Controller
            name="branchId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val) => handleBranchChange(val, field)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  {activeBranches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      <span className="font-medium">{b.name}</span>
                      <span className="text-muted-foreground ml-1.5 text-xs">— {b.city}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FieldWrapper>

        <FieldWrapper label="Loan Officer" required error={errors.loanOfficerId?.message}>
          <Controller
            name="loanOfficerId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!branchId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={branchId ? 'Select officer' : 'Select branch first'} />
                </SelectTrigger>
                <SelectContent>
                  {loanOfficers.length === 0 ? (
                    <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                      No officers found for this branch
                    </div>
                  ) : (
                    loanOfficers.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        <span className="font-medium">{e.name}</span>
                        <span className="text-muted-foreground ml-1.5 text-xs">· {e.role}</span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          />
        </FieldWrapper>
      </div>

      {/* Row 3 — Lead Source + Loan Product */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldWrapper label="Lead Source" required error={errors.leadSource?.message}>
          <Controller
            name="leadSource"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="How did the applicant hear about us?" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_SOURCES.map((src) => (
                    <SelectItem key={src} value={src}>{src}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FieldWrapper>

        <FieldWrapper label="Loan Product" required error={errors.loanProductId?.message}>
          <Controller
            name="loanProductId"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select loan product" />
                </SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground ml-1.5 text-xs">· {p.type}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FieldWrapper>
      </div>

      {/* Selected product details card */}
      {selectedProduct && (
        <>
          <Separator />
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{selectedProduct.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{selectedProduct.description}</p>
              </div>
              <Badge className="shrink-0 ml-3">{selectedProduct.type}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Amount Range</p>
                <p className="font-medium text-foreground">
                  ₹{(selectedProduct.minAmount / 1000).toFixed(0)}K – ₹{(selectedProduct.maxAmount / 100000).toFixed(0)}L
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Interest Rate</p>
                <p className="font-medium text-primary">{selectedProduct.interestRate}% p.a.</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tenure</p>
                <p className="font-medium text-foreground">{selectedProduct.tenure} months</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Processing Fee</p>
                <p className="font-medium text-foreground">{selectedProduct.processingFee}%</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Eligibility: {selectedProduct.eligibility}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

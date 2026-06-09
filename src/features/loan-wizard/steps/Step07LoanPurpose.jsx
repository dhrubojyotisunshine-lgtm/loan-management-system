import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PURPOSE_OPTIONS = {
  'Home Loan': ['Home Purchase', 'Home Construction', 'Home Renovation', 'Plot Purchase'],
  'Personal Loan': ['Medical Emergency', 'Wedding', 'Travel', 'Debt Consolidation', 'Education', 'Other'],
  'Auto Loan': ['New Car', 'Used Car', 'Two Wheeler', 'Commercial Vehicle'],
  'Education Loan': ['Undergraduate', 'Postgraduate', 'Professional Course', 'Overseas Education'],
  'Business Loan': ['Working Capital', 'Equipment Purchase', 'Business Expansion', 'Inventory'],
  'Gold Loan': ['Emergency Funds', 'Business Need', 'Agricultural Use', 'Other'],
  default: ['General Purpose', 'Emergency', 'Investment', 'Other'],
};

export default function Step07LoanPurpose() {
  const { register, control, watch, formState: { errors } } = useFormContext();
  const loanProductId = watch('loanProductId');
  const purpose = watch('purpose');
  const purposeDetails = watch('purposeDetails') || '';

  const purposeOptions = PURPOSE_OPTIONS[loanProductId] || PURPOSE_OPTIONS.default;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Label>Purpose of Loan *</Label>
        <Controller name="purpose" control={control} render={({ field }) => (
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger><SelectValue placeholder="Select purpose" /></SelectTrigger>
            <SelectContent>
              {purposeOptions.map((opt) => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )} />
        {errors.purpose && <p className="text-xs text-destructive">{errors.purpose.message}</p>}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label htmlFor="purposeDetails">Describe your requirement *</Label>
          <span className="text-xs text-muted-foreground">{purposeDetails.length}/500</span>
        </div>
        <Textarea
          id="purposeDetails"
          placeholder="Please describe in detail why you need this loan, how you plan to use the funds, and your repayment plan..."
          rows={4}
          maxLength={500}
          {...register('purposeDetails')}
        />
        {errors.purposeDetails && <p className="text-xs text-destructive">{errors.purposeDetails.message}</p>}
      </div>

      {purpose === 'Home Purchase' || purpose === 'Home Construction' || purpose === 'Plot Purchase' ? (
        <div className="space-y-1">
          <Label htmlFor="propertyLocation">Property Location</Label>
          <Input id="propertyLocation" placeholder="City, State" {...register('propertyLocation')} />
        </div>
      ) : null}

      {(purpose === 'New Car' || purpose === 'Used Car' || purpose === 'Two Wheeler') && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <Label>Vehicle Make</Label>
            <Input placeholder="e.g. Maruti" {...register('vehicleMake')} />
          </div>
          <div className="space-y-1">
            <Label>Vehicle Model</Label>
            <Input placeholder="e.g. Swift" {...register('vehicleModel')} />
          </div>
          <div className="space-y-1">
            <Label>Year</Label>
            <Input placeholder="e.g. 2024" {...register('vehicleYear')} />
          </div>
        </div>
      )}

      {(purpose === 'Undergraduate' || purpose === 'Postgraduate' || purpose === 'Professional Course' || purpose === 'Overseas Education') && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <Label>Institution Name</Label>
            <Input placeholder="College/University name" {...register('educationInstitution')} />
          </div>
          <div className="space-y-1">
            <Label>Course Name</Label>
            <Input placeholder="Course/Program name" {...register('courseName')} />
          </div>
        </div>
      )}
    </div>
  );
}

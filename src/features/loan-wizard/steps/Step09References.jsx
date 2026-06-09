import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

function ReferenceCard({ prefix, title, errors }) {
  const { register } = useFormContext();
  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <Label>Full Name *</Label>
          <Input placeholder="Reference's full name" {...register(`${prefix}.name`)} />
          {errors?.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Relationship *</Label>
          <Input placeholder="e.g. Friend, Colleague" {...register(`${prefix}.relationship`)} />
          {errors?.relationship && <p className="text-xs text-destructive">{errors.relationship.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Mobile Number *</Label>
          <Input placeholder="10-digit mobile" maxLength={10} {...register(`${prefix}.phone`)} />
          {errors?.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Occupation (Optional)</Label>
          <Input placeholder="e.g. Engineer, Teacher" {...register(`${prefix}.occupation`)} />
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label>Address *</Label>
          <Input placeholder="Full address" {...register(`${prefix}.address`)} />
          {errors?.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label>Known For (years)</Label>
          <Input placeholder="e.g. 5 years" {...register(`${prefix}.knownFor`)} />
        </div>
      </div>
    </div>
  );
}

export default function Step09References() {
  const { formState: { errors } } = useFormContext();

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
        Please provide two personal references (not family members) who can vouch for your character and repayment capacity.
      </div>
      <ReferenceCard prefix="reference1" title="Reference 1" errors={errors.reference1} />
      <ReferenceCard prefix="reference2" title="Reference 2" errors={errors.reference2} />
    </div>
  );
}

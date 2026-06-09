import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

const STATES = ['Andhra Pradesh','Assam','Bihar','Delhi','Goa','Gujarat','Haryana','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal'];

function AddressFields({ prefix, errors }) {
  const { register, control } = useFormContext();
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="md:col-span-2 space-y-1">
        <Label>Address Line 1 *</Label>
        <Input placeholder="House/Flat No., Street" {...register(`${prefix}.line1`)} />
        {errors?.line1 && <p className="text-xs text-destructive">{errors.line1.message}</p>}
      </div>
      <div className="md:col-span-2 space-y-1">
        <Label>Address Line 2</Label>
        <Input placeholder="Locality, Landmark" {...register(`${prefix}.line2`)} />
      </div>
      <div className="space-y-1">
        <Label>City *</Label>
        <Input placeholder="City" {...register(`${prefix}.city`)} />
        {errors?.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
      </div>
      <div className="space-y-1">
        <Label>State *</Label>
        <Controller name={`${prefix}.state`} control={control} render={({ field }) => (
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent>
              {STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        )} />
        {errors?.state && <p className="text-xs text-destructive">{errors.state.message}</p>}
      </div>
      <div className="space-y-1">
        <Label>Pincode *</Label>
        <Input placeholder="6-digit pincode" maxLength={6} {...register(`${prefix}.pincode`)} />
        {errors?.pincode && <p className="text-xs text-destructive">{errors.pincode.message}</p>}
      </div>
    </div>
  );
}

export default function Step03ContactAddress() {
  const { register, control, watch, setValue, formState: { errors } } = useFormContext();
  const sameAsCurrent = watch('sameAsCurrent');
  const currentAddress = watch('currentAddress');

  const handleSameToggle = (checked) => {
    setValue('sameAsCurrent', checked);
    if (checked) setValue('permanentAddress', currentAddress);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="phone">Mobile Number *</Label>
          <Input id="phone" placeholder="10-digit mobile" maxLength={10} {...register('phone')} />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="altPhone">Alternate Mobile</Label>
          <Input id="altPhone" placeholder="10-digit mobile" maxLength={10} {...register('altPhone')} />
          {errors.altPhone && <p className="text-xs text-destructive">{errors.altPhone.message}</p>}
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Current Address *</h3>
        <AddressFields prefix="currentAddress" errors={errors.currentAddress} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label>Residence Type *</Label>
          <Controller name="residenceType" control={control} render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="owned">Owned</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="family">Family-owned</SelectItem>
              </SelectContent>
            </Select>
          )} />
          {errors.residenceType && <p className="text-xs text-destructive">{errors.residenceType.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Years at Address</Label>
          <Input type="number" min="0" max="100" {...register('yearsAtAddress', { valueAsNumber: true })} />
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Controller name="sameAsCurrent" control={control} render={({ field }) => (
            <Checkbox
              id="sameAsCurrent"
              checked={field.value}
              onCheckedChange={handleSameToggle}
            />
          )} />
          <Label htmlFor="sameAsCurrent" className="cursor-pointer">Permanent address same as current</Label>
        </div>
        {!sameAsCurrent && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Permanent Address *</h3>
            <AddressFields prefix="permanentAddress" errors={errors.permanentAddress} />
          </div>
        )}
      </div>
    </div>
  );
}

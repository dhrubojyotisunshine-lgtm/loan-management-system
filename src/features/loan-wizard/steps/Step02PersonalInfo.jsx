import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function Field({ label, id, error, children }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function Step02PersonalInfo() {
  const { register, control, watch, formState: { errors } } = useFormContext();
  const maritalStatus = watch('maritalStatus');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="First Name *" id="firstName" error={errors.firstName?.message}>
          <Input id="firstName" placeholder="First name" {...register('firstName')} />
        </Field>
        <Field label="Last Name *" id="lastName" error={errors.lastName?.message}>
          <Input id="lastName" placeholder="Last name" {...register('lastName')} />
        </Field>
        <Field label="Date of Birth *" id="dob" error={errors.dob?.message}>
          <Input id="dob" type="date" {...register('dob')} />
        </Field>
        <Field label="Gender *" error={errors.gender?.message}>
          <Controller name="gender" control={control} render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          )} />
        </Field>
        <Field label="Marital Status *" error={errors.maritalStatus?.message}>
          <Controller name="maritalStatus" control={control} render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="married">Married</SelectItem>
                <SelectItem value="divorced">Divorced</SelectItem>
                <SelectItem value="widowed">Widowed</SelectItem>
              </SelectContent>
            </Select>
          )} />
        </Field>
        <Field label="Number of Dependents" id="dependents" error={errors.dependents?.message}>
          <Input id="dependents" type="number" min="0" max="10" {...register('dependents', { valueAsNumber: true })} />
        </Field>
        <Field label="Father's Name *" id="fatherName" error={errors.fatherName?.message}>
          <Input id="fatherName" placeholder="Father's full name" {...register('fatherName')} />
        </Field>
        <Field label="Mother's Name" id="motherName" error={errors.motherName?.message}>
          <Input id="motherName" placeholder="Mother's full name" {...register('motherName')} />
        </Field>
        {maritalStatus === 'married' && (
          <Field label="Spouse's Name" id="spouseName" error={errors.spouseName?.message}>
            <Input id="spouseName" placeholder="Spouse's full name" {...register('spouseName')} />
          </Field>
        )}
        <Field label="Nationality" id="nationality" error={errors.nationality?.message}>
          <Input id="nationality" {...register('nationality')} defaultValue="Indian" />
        </Field>
        <Field label="Religion (Optional)" id="religion">
          <Input id="religion" placeholder="Religion" {...register('religion')} />
        </Field>
        <Field label="Category (Optional)" error={errors.category?.message}>
          <Controller name="category" control={control} render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="obc">OBC</SelectItem>
                <SelectItem value="sc">SC</SelectItem>
                <SelectItem value="st">ST</SelectItem>
                <SelectItem value="ews">EWS</SelectItem>
              </SelectContent>
            </Select>
          )} />
        </Field>
      </div>
    </div>
  );
}

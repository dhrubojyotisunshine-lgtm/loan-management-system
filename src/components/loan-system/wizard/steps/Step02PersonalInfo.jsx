import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.firstName?.trim()) e.firstName = 'Required';
  if (!data.lastName?.trim()) e.lastName = 'Required';
  if (!data.dob) e.dob = 'Required';
  else {
    const age = Math.floor((Date.now() - new Date(data.dob)) / (365.25 * 24 * 3600 * 1000));
    if (age < 18) e.dob = 'Must be at least 18 years old';
    if (age > 70) e.dob = 'Age must be under 70 years';
  }
  if (!data.gender) e.gender = 'Required';
  if (!data.fatherName?.trim()) e.fatherName = 'Required';
  return e;
}

export default function Step02PersonalInfo({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Personal Information</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Provide your personal details as per government-issued identity documents.</div>
      </div>

      <WizardSection title="Basic Details">
        <WizardGrid cols={2}>
          <WizardInput label="First Name" value={data.firstName || ''} onChange={e => set('firstName', e.target.value)} placeholder="As per Aadhaar" error={errors.firstName} />
          <WizardInput label="Last Name" value={data.lastName || ''} onChange={e => set('lastName', e.target.value)} placeholder="As per Aadhaar" error={errors.lastName} />
          <WizardInput label="Date of Birth" type="date" value={data.dob || ''} onChange={e => set('dob', e.target.value)} error={errors.dob} />
          <WizardSelect label="Gender" value={data.gender || ''} onChange={e => set('gender', e.target.value)} options={['', 'Male', 'Female', 'Other']} error={errors.gender} />
          <WizardSelect label="Marital Status" value={data.maritalStatus || 'Single'} onChange={e => set('maritalStatus', e.target.value)} options={['Single', 'Married', 'Divorced', 'Widowed']} />
          <WizardSelect label="Religion" value={data.religion || ''} onChange={e => set('religion', e.target.value)} options={['', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Other']} />
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Family Details">
        <WizardGrid cols={2}>
          <WizardInput label="Father's Full Name" value={data.fatherName || ''} onChange={e => set('fatherName', e.target.value)} placeholder="Full name" error={errors.fatherName} />
          <WizardInput label="Mother's Full Name" value={data.motherName || ''} onChange={e => set('motherName', e.target.value)} placeholder="Full name" />
          {data.maritalStatus === 'Married' && (
            <WizardInput label="Spouse's Full Name" value={data.spouseName || ''} onChange={e => set('spouseName', e.target.value)} placeholder="Full name" />
          )}
          <WizardSelect label="Number of Dependents" value={data.dependents || '0'} onChange={e => set('dependents', e.target.value)} options={['0', '1', '2', '3', '4', '5+']} />
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Educational Background">
        <WizardGrid cols={2}>
          <WizardSelect label="Highest Qualification" value={data.qualification || ''} onChange={e => set('qualification', e.target.value)}
            options={['', 'Below 10th', '10th Pass', '12th Pass', 'Diploma', 'Graduate', 'Post Graduate', 'Doctorate']} />
          <WizardSelect label="Nationality" value={data.nationality || 'Indian'} onChange={e => set('nationality', e.target.value)} options={['Indian', 'NRI', 'PIO', 'Other']} />
        </WizardGrid>
      </WizardSection>
    </div>
  );
}

import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.ref1Name?.trim()) e.ref1Name = 'Required';
  if (!data.ref1Phone?.trim()) e.ref1Phone = 'Required';
  else if (!/^\d{10}$/.test(data.ref1Phone.replace(/\D/g, ''))) e.ref1Phone = 'Enter valid 10-digit number';
  if (!data.ref1Relation) e.ref1Relation = 'Required';
  if (!data.ref2Name?.trim()) e.ref2Name = 'Required';
  if (!data.ref2Phone?.trim()) e.ref2Phone = 'Required';
  else if (!/^\d{10}$/.test(data.ref2Phone.replace(/\D/g, ''))) e.ref2Phone = 'Enter valid 10-digit number';
  if (!data.ref2Relation) e.ref2Relation = 'Required';
  if (data.ref1Phone && data.ref2Phone && data.ref1Phone.replace(/\D/g, '') === data.ref2Phone.replace(/\D/g, '')) e.ref2Phone = 'Reference phone numbers must be different';
  return e;
}

const RELATIONS = ['', 'Father', 'Mother', 'Spouse', 'Sibling', 'Friend', 'Colleague', 'Neighbour', 'Relative', 'Other'];

function ReferenceCard({ num, prefix, data, onChange, errors }) {
  const set = (k, v) => onChange({ [`${prefix}${k}`]: v });
  const get = k => data[`${prefix}${k}`] || '';

  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#000' }}>
          {num}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>Reference {num}</div>
          <div style={{ fontSize: 11, color: COLORS.muted }}>Must not be a co-applicant or immediate family member</div>
        </div>
      </div>
      <WizardGrid cols={2}>
        <WizardInput label="Full Name" value={get('Name')} onChange={e => set('Name', e.target.value)} placeholder="Reference person's full name" error={errors[`${prefix}Name`]} />
        <WizardSelect label="Relationship" value={get('Relation')} onChange={e => set('Relation', e.target.value)} options={RELATIONS} error={errors[`${prefix}Relation`]} />
        <WizardInput label="Mobile Number" type="tel" value={get('Phone')} onChange={e => set('Phone', e.target.value)} placeholder="10-digit mobile" error={errors[`${prefix}Phone`]} />
        <WizardInput label="Email Address" type="email" value={get('Email')} onChange={e => set('Email', e.target.value)} placeholder="Optional" />
        <WizardInput label="Occupation" value={get('Occupation')} onChange={e => set('Occupation', e.target.value)} placeholder="e.g. Business, Salaried" />
        <WizardInput label="Known Since (years)" type="number" value={get('KnownSince')} onChange={e => set('KnownSince', e.target.value)} placeholder="e.g. 5" />
        <WizardInput label="Address" value={get('Address')} onChange={e => set('Address', e.target.value)} placeholder="City / area" span={2} />
      </WizardGrid>
    </div>
  );
}

export default function Step09References({ data, onChange, errors }) {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Personal References</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Provide two references who can vouch for your character and reliability.</div>
      </div>

      <div style={{ background: 'rgba(245,158,11,0.08)', border: `1px solid rgba(245,158,11,0.3)`, borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 12, color: '#FCD34D' }}>
        ⚠️ References must be non-family members who have known you for at least 2 years. They may be contacted for verification.
      </div>

      <WizardSection title="Reference 1">
        <ReferenceCard num={1} prefix="ref1" data={data} onChange={onChange} errors={errors} />
      </WizardSection>

      <WizardSection title="Reference 2">
        <ReferenceCard num={2} prefix="ref2" data={data} onChange={onChange} errors={errors} />
      </WizardSection>
    </div>
  );
}

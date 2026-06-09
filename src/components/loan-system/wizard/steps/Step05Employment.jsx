import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.employmentType) e.employmentType = 'Required';
  if (!data.employerName?.trim()) e.employerName = 'Required';
  if (!data.designation?.trim()) e.designation = 'Required';
  if (!data.experience) e.experience = 'Required';
  return e;
}

const EMP_TYPES = [
  { id: 'Salaried', icon: '🏢', desc: 'Working for a company or organization' },
  { id: 'Self-Employed', icon: '👨‍💼', desc: 'Running your own practice / consultancy' },
  { id: 'Business Owner', icon: '🏬', desc: 'Owner of a registered business' },
  { id: 'Government', icon: '🏛️', desc: 'Central / State government employee' },
  { id: 'Retired', icon: '🎖️', desc: 'Retired with pension income' },
];

export default function Step05Employment({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });
  const isSalaried = ['Salaried', 'Government'].includes(data.employmentType);
  const isBusiness = ['Business Owner', 'Self-Employed'].includes(data.employmentType);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Employment Details</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Tell us about your current occupation and work details.</div>
      </div>

      <WizardSection title="Employment Type">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: errors.employmentType ? 8 : 0 }}>
          {EMP_TYPES.map(t => {
            const isActive = data.employmentType === t.id;
            return (
              <div key={t.id} onClick={() => set('employmentType', t.id)} style={{ background: isActive ? 'rgba(245,158,11,0.1)' : COLORS.surface, border: `2px solid ${isActive ? COLORS.accent : COLORS.border}`, borderRadius: 10, padding: '14px 10px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{t.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: isActive ? COLORS.accent : COLORS.text, marginBottom: 4 }}>{t.id}</div>
                <div style={{ fontSize: 9, color: COLORS.muted, lineHeight: 1.4 }}>{t.desc}</div>
              </div>
            );
          })}
        </div>
        {errors.employmentType && <div style={{ fontSize: 11, color: COLORS.red, marginTop: 4 }}>{errors.employmentType}</div>}
      </WizardSection>

      {data.employmentType && (
        <>
          <WizardSection title={isBusiness ? 'Business Information' : 'Employer Information'}>
            <WizardGrid cols={2}>
              <WizardInput
                label={isBusiness ? 'Business / Company Name' : 'Employer / Organization Name'}
                value={data.employerName || ''}
                onChange={e => set('employerName', e.target.value)}
                placeholder={isBusiness ? 'Your registered business name' : 'Company name'}
                error={errors.employerName}
              />
              <WizardInput
                label={isBusiness ? 'Your Designation / Role' : 'Designation'}
                value={data.designation || ''}
                onChange={e => set('designation', e.target.value)}
                placeholder="e.g. Senior Manager"
                error={errors.designation}
              />
              <WizardSelect
                label="Total Work Experience"
                value={data.experience || ''}
                onChange={e => set('experience', e.target.value)}
                options={[{ value: '', label: '— Select Experience —' }, ...['<1 Year', '1–2 Years', '2–5 Years', '5–10 Years', '10–15 Years', '15+ Years'].map(v => ({ value: v, label: v }))]}
                error={errors.experience}
              />
              {isSalaried && (
                <WizardSelect
                  label="Current Job Tenure"
                  value={data.currentJobTenure || ''}
                  onChange={e => set('currentJobTenure', e.target.value)}
                  options={[{ value: '', label: '— Select —' }, ...['<6 Months', '6–12 Months', '1–2 Years', '2–5 Years', '5+ Years'].map(v => ({ value: v, label: v }))]}
                />
              )}
              {isSalaried && (
                <WizardInput label="Official Email ID" type="email" value={data.officialEmail || ''} onChange={e => set('officialEmail', e.target.value)} placeholder="name@company.com" />
              )}
              {isBusiness && (
                <>
                  <WizardInput label="Business Registration No." value={data.businessRegNo || ''} onChange={e => set('businessRegNo', e.target.value)} placeholder="CIN / GSTIN" />
                  <WizardSelect label="Business Type" value={data.businessType || ''} onChange={e => set('businessType', e.target.value)}
                    options={['', 'Proprietorship', 'Partnership', 'Private Limited', 'Public Limited', 'LLP']} />
                  <WizardSelect label="Years in Business" value={data.businessAge || ''} onChange={e => set('businessAge', e.target.value)}
                    options={[{ value: '', label: '— Select —' }, ...['<1 Year', '1–2 Years', '2–5 Years', '5–10 Years', '10+ Years'].map(v => ({ value: v, label: v }))]} />
                </>
              )}
            </WizardGrid>
          </WizardSection>

          <WizardSection title="Office / Work Address">
            <WizardGrid cols={2}>
              <WizardInput label="Office Street / Area" value={data.officeStreet || ''} onChange={e => set('officeStreet', e.target.value)} placeholder="Office address" span={2} />
              <WizardInput label="City" value={data.officeCity || ''} onChange={e => set('officeCity', e.target.value)} placeholder="City" />
              <WizardInput label="Pincode" value={data.officePincode || ''} onChange={e => set('officePincode', e.target.value)} placeholder="6-digit pincode" />
            </WizardGrid>
          </WizardSection>
        </>
      )}
    </div>
  );
}

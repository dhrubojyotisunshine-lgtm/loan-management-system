import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect, WizardField } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.mobile?.trim()) e.mobile = 'Required';
  else if (!/^\d{10}$/.test(data.mobile.replace(/\D/g, ''))) e.mobile = 'Enter valid 10-digit mobile number';
  if (!data.email?.trim()) e.email = 'Required';
  else if (!/\S+@\S+\.\S+/.test(data.email)) e.email = 'Enter valid email address';
  if (!data.currentStreet?.trim()) e.currentStreet = 'Required';
  if (!data.currentCity?.trim()) e.currentCity = 'Required';
  if (!data.currentState?.trim()) e.currentState = 'Required';
  if (!data.currentPincode?.trim()) e.currentPincode = 'Required';
  else if (!/^\d{6}$/.test(data.currentPincode)) e.currentPincode = 'Enter valid 6-digit pincode';
  if (!data.sameAddress) {
    if (!data.permanentStreet?.trim()) e.permanentStreet = 'Required';
    if (!data.permanentCity?.trim()) e.permanentCity = 'Required';
    if (!data.permanentState?.trim()) e.permanentState = 'Required';
    if (!data.permanentPincode?.trim()) e.permanentPincode = 'Required';
  }
  return e;
}

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi'];

export default function Step03ContactAddress({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  const handleSameAddress = (checked) => {
    if (checked) {
      onChange({
        sameAddress: true,
        permanentStreet: data.currentStreet,
        permanentCity: data.currentCity,
        permanentState: data.currentState,
        permanentPincode: data.currentPincode,
      });
    } else {
      onChange({ sameAddress: false });
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Contact & Address</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Provide your contact details and residential address.</div>
      </div>

      <WizardSection title="Contact Information">
        <WizardGrid cols={2}>
          <WizardInput label="Mobile Number" type="tel" value={data.mobile || ''} onChange={e => set('mobile', e.target.value)} placeholder="10-digit mobile number" error={errors.mobile} />
          <WizardInput label="Alternate Mobile" type="tel" value={data.alternateMobile || ''} onChange={e => set('alternateMobile', e.target.value)} placeholder="Optional" />
          <WizardInput label="Email Address" type="email" value={data.email || ''} onChange={e => set('email', e.target.value)} placeholder="yourname@example.com" error={errors.email} />
          <WizardSelect label="Preferred Contact Time" value={data.contactTime || 'Morning'} onChange={e => set('contactTime', e.target.value)} options={['Morning (9AM–12PM)', 'Afternoon (12PM–4PM)', 'Evening (4PM–8PM)', 'Anytime']} />
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Current Residential Address">
        <WizardGrid cols={2}>
          <WizardInput label="Street / Flat / Building" value={data.currentStreet || ''} onChange={e => set('currentStreet', e.target.value)} placeholder="House no, street name" error={errors.currentStreet} span={2} />
          <WizardInput label="City" value={data.currentCity || ''} onChange={e => set('currentCity', e.target.value)} placeholder="City" error={errors.currentCity} />
          <WizardSelect label="State" value={data.currentState || ''} onChange={e => set('currentState', e.target.value)} options={['', ...STATES]} error={errors.currentState} />
          <WizardInput label="Pincode" value={data.currentPincode || ''} onChange={e => set('currentPincode', e.target.value)} placeholder="6-digit pincode" error={errors.currentPincode} />
          <WizardSelect label="Residence Type" value={data.residenceType || 'Owned'} onChange={e => set('residenceType', e.target.value)} options={['Owned', 'Rented', 'Company Provided', 'Parental', 'Other']} />
          <WizardInput label="Years at Current Address" type="number" value={data.yearsAtAddress || ''} onChange={e => set('yearsAtAddress', e.target.value)} placeholder="e.g. 5" />
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Permanent Address">
        <WizardField>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: COLORS.text, marginBottom: 16 }}>
            <input type="checkbox" checked={!!data.sameAddress} onChange={e => handleSameAddress(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: COLORS.accent, cursor: 'pointer' }} />
            Same as current address
          </label>
        </WizardField>
        {!data.sameAddress && (
          <WizardGrid cols={2}>
            <WizardInput label="Street / Flat / Building" value={data.permanentStreet || ''} onChange={e => set('permanentStreet', e.target.value)} placeholder="House no, street name" error={errors.permanentStreet} span={2} />
            <WizardInput label="City" value={data.permanentCity || ''} onChange={e => set('permanentCity', e.target.value)} placeholder="City" error={errors.permanentCity} />
            <WizardSelect label="State" value={data.permanentState || ''} onChange={e => set('permanentState', e.target.value)} options={['', ...STATES]} error={errors.permanentState} />
            <WizardInput label="Pincode" value={data.permanentPincode || ''} onChange={e => set('permanentPincode', e.target.value)} placeholder="6-digit pincode" error={errors.permanentPincode} />
          </WizardGrid>
        )}
      </WizardSection>
    </div>
  );
}

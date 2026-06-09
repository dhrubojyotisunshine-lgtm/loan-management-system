import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardSelect, WizardTextarea, WizardInput } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.loanPurpose) e.loanPurpose = 'Required';
  if (!data.purposeDescription?.trim() || data.purposeDescription.trim().length < 20) e.purposeDescription = 'Please provide at least 20 characters describing the purpose';
  return e;
}

const PURPOSES = {
  Personal: ['Medical Emergency', 'Wedding / Marriage', 'Travel', 'Education Fees', 'Debt Consolidation', 'Home Renovation', 'Consumer Goods', 'Other Personal'],
  Business: ['Working Capital', 'Inventory Purchase', 'Equipment Purchase', 'Business Expansion', 'Office Renovation', 'Other Business'],
  Home: ['Home Purchase', 'Home Construction', 'Home Renovation / Extension', 'Plot Purchase'],
  Vehicle: ['New Vehicle Purchase', 'Used Vehicle Purchase', 'Vehicle Repair'],
  Education: ['Tuition Fees', 'Hostel / Living Expenses', 'Study Abroad', 'Coaching / Training'],
  'Gold Loan': ['Personal Needs', 'Business Needs', 'Agricultural Needs'],
  Salary: ['Emergency Expenses', 'Festival / Event', 'Advance Salary Need'],
  Other: ['Other Purpose'],
};

export default function Step07LoanPurpose({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  const loanType = data.loanType || 'Personal';
  const purposeOptions = PURPOSES[loanType] || PURPOSES.Personal;
  const charCount = (data.purposeDescription || '').trim().length;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Loan Purpose</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Describe the intended use of funds. This helps with faster approval.</div>
      </div>

      <WizardSection title="Purpose of Loan">
        <WizardGrid cols={2}>
          <WizardSelect
            label="Primary Purpose"
            value={data.loanPurpose || ''}
            onChange={e => set('loanPurpose', e.target.value)}
            options={[{ value: '', label: '— Select Purpose —' }, ...purposeOptions.map(p => ({ value: p, label: p }))]}
            error={errors.loanPurpose}
          />
          <WizardInput
            label="Estimated Expenditure Date"
            type="date"
            value={data.expenditureDate || ''}
            onChange={e => set('expenditureDate', e.target.value)}
          />
        </WizardGrid>

        <div style={{ marginTop: 16 }}>
          <label style={{ fontSize: 11, color: errors.purposeDescription ? COLORS.red : COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5, display: 'block' }}>
            Detailed Description {errors.purposeDescription && <span style={{ color: COLORS.red }}>*</span>}
          </label>
          <textarea
            value={data.purposeDescription || ''}
            onChange={e => set('purposeDescription', e.target.value)}
            rows={4}
            placeholder="Describe how you plan to use the loan amount. Be specific about the need, timeline, and expected outcomes (minimum 20 characters)."
            style={{ background: COLORS.surface, border: `1px solid ${errors.purposeDescription ? COLORS.red : COLORS.border}`, borderRadius: 8, padding: '10px 13px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box', resize: 'vertical', lineHeight: 1.6, fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            {errors.purposeDescription ? <div style={{ fontSize: 11, color: COLORS.red }}>{errors.purposeDescription}</div> : <div />}
            <div style={{ fontSize: 11, color: charCount >= 20 ? COLORS.green : COLORS.muted }}>{charCount} / 500 chars</div>
          </div>
        </div>
      </WizardSection>

      <WizardSection title="End-Use Declaration">
        <WizardGrid cols={2}>
          <WizardSelect
            label="Funds Will Be Used Within"
            value={data.fundsTimeline || ''}
            onChange={e => set('fundsTimeline', e.target.value)}
            options={[{ value: '', label: '— Select —' }, ...['Within 1 Week', '1–2 Weeks', '1 Month', '1–3 Months', 'More than 3 Months'].map(v => ({ value: v, label: v }))]}
          />
          <WizardSelect
            label="Geographic Area of Use"
            value={data.fundsLocation || ''}
            onChange={e => set('fundsLocation', e.target.value)}
            options={[{ value: '', label: '— Select —' }, 'Same City', 'Same State', 'Within India', 'Outside India'].map(v => typeof v === 'string' ? { value: v, label: v } : v)}
          />
        </WizardGrid>
        <div style={{ marginTop: 14, padding: '12px 16px', background: COLORS.surface, borderRadius: 8, fontSize: 12, color: COLORS.subtle, lineHeight: 1.6, borderLeft: `3px solid ${COLORS.accent}` }}>
          <strong style={{ color: COLORS.text }}>Important:</strong> Misrepresentation of loan purpose is a violation of the loan agreement and may result in immediate recall of the loan and legal action under applicable laws.
        </div>
      </WizardSection>
    </div>
  );
}

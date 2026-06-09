import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.grossIncome || Number(data.grossIncome) < 1) e.grossIncome = 'Required';
  if (!data.bankName?.trim()) e.bankName = 'Required';
  if (!data.accountNumber?.trim()) e.accountNumber = 'Required';
  else if (!/^\d{9,18}$/.test(data.accountNumber)) e.accountNumber = 'Enter valid account number (9–18 digits)';
  if (!data.ifsc?.trim()) e.ifsc = 'Required';
  else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifsc.toUpperCase())) e.ifsc = 'Enter valid IFSC (e.g. SBIN0001234)';
  return e;
}

const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Union Bank', 'IndusInd Bank', 'YES Bank', 'IDFC FIRST Bank', 'Federal Bank', 'South Indian Bank', 'Other'];

export default function Step06IncomeBanking({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  const gross = Number(data.grossIncome) || 0;
  const other = Number(data.otherIncome) || 0;
  const emi = Number(data.existingEmi) || 0;
  const disposable = gross + other - emi;
  const foir = gross > 0 ? Math.round((emi / gross) * 100) : 0;
  const foirColor = foir <= 40 ? COLORS.green : foir <= 60 ? COLORS.accent : COLORS.red;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Income & Banking Details</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Provide your income details and primary bank account information.</div>
      </div>

      <WizardSection title="Monthly Income">
        <WizardGrid cols={2}>
          <WizardInput label="Gross Monthly Income (₹)" type="number" value={data.grossIncome || ''} onChange={e => set('grossIncome', e.target.value)} placeholder="Before deductions" error={errors.grossIncome} />
          <WizardInput label="Net Monthly Income (₹)" type="number" value={data.netIncome || ''} onChange={e => set('netIncome', e.target.value)} placeholder="After deductions / take-home" />
          <WizardInput label="Other Monthly Income (₹)" type="number" value={data.otherIncome || ''} onChange={e => set('otherIncome', e.target.value)} placeholder="Rent, freelance, etc." />
          <WizardSelect label="Other Income Source" value={data.otherIncomeSource || ''} onChange={e => set('otherIncomeSource', e.target.value)}
            options={['', 'Rental Income', 'Freelancing', 'Business Profits', 'Dividends', 'Pension', 'Other']} />
        </WizardGrid>

        {gross > 0 && (
          <div style={{ marginTop: 16, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Gross Income', value: `₹${gross.toLocaleString('en-IN')}`, color: COLORS.text },
              { label: 'Other Income', value: `₹${other.toLocaleString('en-IN')}`, color: COLORS.blue },
              { label: 'Existing EMIs', value: `₹${emi.toLocaleString('en-IN')}`, color: COLORS.red },
              { label: 'Disposable Income', value: `₹${disposable.toLocaleString('en-IN')}`, color: COLORS.green },
            ].map(m => (
              <div key={m.label}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}
      </WizardSection>

      <WizardSection title="Existing Obligations">
        <WizardGrid cols={2}>
          <WizardInput label="Total Existing EMIs / Month (₹)" type="number" value={data.existingEmi || ''} onChange={e => set('existingEmi', e.target.value)} placeholder="All current loan EMIs" />
          <WizardInput label="Number of Active Loans" type="number" value={data.activeLoans || ''} onChange={e => set('activeLoans', e.target.value)} placeholder="0 if none" />
          <WizardInput label="Total Outstanding Debt (₹)" type="number" value={data.totalDebt || ''} onChange={e => set('totalDebt', e.target.value)} placeholder="All current outstanding" />
        </WizardGrid>
        {gross > 0 && emi > 0 && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: COLORS.surface, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, height: 6, background: COLORS.border, borderRadius: 3 }}>
              <div style={{ width: `${Math.min(foir, 100)}%`, height: '100%', background: foirColor, borderRadius: 3 }} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: foirColor, whiteSpace: 'nowrap' }}>FOIR {foir}%</span>
            <span style={{ fontSize: 11, color: COLORS.muted }}>{foir <= 40 ? 'Excellent' : foir <= 60 ? 'Acceptable' : 'High'}</span>
          </div>
        )}
      </WizardSection>

      <WizardSection title="Primary Bank Account">
        <WizardGrid cols={2}>
          <WizardSelect label="Bank Name" value={data.bankName || ''} onChange={e => set('bankName', e.target.value)} options={['', ...BANKS]} error={errors.bankName} />
          <WizardSelect label="Account Type" value={data.accountType || 'Savings'} onChange={e => set('accountType', e.target.value)} options={['Savings', 'Current', 'Salary']} />
          <WizardInput label="Account Number" value={data.accountNumber || ''} onChange={e => set('accountNumber', e.target.value.replace(/\D/g, ''))} placeholder="9–18 digit account number" error={errors.accountNumber} />
          <WizardInput label="IFSC Code" value={(data.ifsc || '').toUpperCase()} onChange={e => set('ifsc', e.target.value.toUpperCase())} placeholder="e.g. SBIN0001234" error={errors.ifsc} style={{ fontFamily: 'monospace', letterSpacing: '0.1em' }} />
          <WizardInput label="Account Holder Name" value={data.accountHolderName || ''} onChange={e => set('accountHolderName', e.target.value)} placeholder="As per bank records" />
          <WizardInput label="Bank Branch" value={data.bankBranch || ''} onChange={e => set('bankBranch', e.target.value)} placeholder="Branch name / city" />
        </WizardGrid>
      </WizardSection>
    </div>
  );
}

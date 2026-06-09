import React, { useState, useEffect } from 'react';
import { COLORS, mockLoanProducts } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.loanProductId) e.loanProductId = 'Select a loan product';
  if (!data.loanAmount || Number(data.loanAmount) < 1000) e.loanAmount = 'Enter a valid loan amount';
  if (!data.tenure) e.tenure = 'Select tenure';
  return e;
}

const TENURE_OPTIONS = ['3', '6', '12', '18', '24', '36', '48', '60', '72', '84', '120', '180', '240'].map(v => ({ value: v, label: `${v} Months` }));

function calcEMI(principal, ratePA, months) {
  if (!principal || !ratePA || !months) return 0;
  const r = ratePA / 12 / 100;
  return Math.round((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
}

export default function Step01LoanDetails({ data, onChange, errors }) {
  const product = mockLoanProducts.find(p => p.id === data.loanProductId);
  const emi = calcEMI(Number(data.loanAmount), product?.interestRate, Number(data.tenure));

  const activeProducts = mockLoanProducts.filter(p => p.status === 'Active');
  const productOptions = [{ value: '', label: '— Select Loan Product —' }, ...activeProducts.map(p => ({ value: p.id, label: `${p.name} (${p.interestRate}% p.a.)` }))];

  const handleProductChange = (id) => {
    const p = mockLoanProducts.find(x => x.id === id);
    onChange({ loanProductId: id, loanType: p?.type || '', loanAmount: data.loanAmount, tenure: data.tenure });
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Loan Details</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Select your loan product and specify the amount you need.</div>
      </div>

      {/* Product Cards */}
      <WizardSection title="Choose Loan Product">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
          {activeProducts.map(p => {
            const isSelected = data.loanProductId === p.id;
            const typeColors = { Personal: COLORS.accent, 'Gold Loan': COLORS.green, Business: COLORS.blue, Vehicle: COLORS.purple, Home: '#EF4444', Education: '#06B6D4', Salary: COLORS.muted };
            const tc = typeColors[p.type] || COLORS.muted;
            return (
              <div key={p.id} onClick={() => handleProductChange(p.id)} style={{ background: isSelected ? `rgba(245,158,11,0.1)` : COLORS.surface, border: `2px solid ${isSelected ? COLORS.accent : COLORS.border}`, borderRadius: 10, padding: '14px 12px', cursor: 'pointer', transition: 'all 0.15s' }}>
                <div style={{ fontSize: 10, color: tc, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{p.type}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text, marginBottom: 6, lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: tc }}>{p.interestRate}%</div>
                <div style={{ fontSize: 10, color: COLORS.muted }}>p.a. interest</div>
                <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 4 }}>{p.tenure} months</div>
              </div>
            );
          })}
        </div>
        {errors.loanProductId && <div style={{ fontSize: 11, color: COLORS.red, marginBottom: 8 }}>{errors.loanProductId}</div>}
      </WizardSection>

      <WizardSection title="Loan Configuration">
        <WizardGrid cols={2}>
          <WizardInput
            label="Loan Amount (₹)"
            type="number"
            value={data.loanAmount}
            onChange={e => onChange({ loanAmount: e.target.value })}
            placeholder={product ? `₹${product.minAmount.toLocaleString('en-IN')} – ₹${product.maxAmount.toLocaleString('en-IN')}` : 'Enter amount'}
            error={errors.loanAmount}
          />
          <WizardSelect
            label="Repayment Tenure"
            value={data.tenure}
            onChange={e => onChange({ tenure: e.target.value })}
            options={[{ value: '', label: '— Select Tenure —' }, ...TENURE_OPTIONS]}
            error={errors.tenure}
          />
        </WizardGrid>

        {product && data.loanAmount && data.tenure && (
          <div style={{ marginTop: 16, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Loan Amount', value: `₹${Number(data.loanAmount).toLocaleString('en-IN')}`, color: COLORS.text },
              { label: 'Interest Rate', value: `${product.interestRate}% p.a.`, color: COLORS.accent },
              { label: 'Tenure', value: `${data.tenure} months`, color: COLORS.blue },
              { label: 'Est. Monthly EMI', value: `₹${emi.toLocaleString('en-IN')}`, color: COLORS.green },
            ].map(m => (
              <div key={m.label}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {product && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: COLORS.surface, borderRadius: 8, fontSize: 12, color: COLORS.muted, borderLeft: `3px solid ${COLORS.accent}` }}>
            <strong style={{ color: COLORS.text }}>Eligibility:</strong> {product.eligibility} · <strong style={{ color: COLORS.text }}>Processing Fee:</strong> {product.processingFee}%
            {product.description && <div style={{ marginTop: 4 }}>{product.description}</div>}
          </div>
        )}
      </WizardSection>
    </div>
  );
}

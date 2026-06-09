import React, { useMemo, useState } from 'react';
import { COLORS, statusColor } from './constants';

const loanTypes = ['Personal', 'Gold', 'Business', 'Vehicle', 'Home', 'Education', 'Salary', 'Other'];
const loanStages = ['Submitted', 'Doc Verify', 'Field Check', 'Credit Score', 'Approval', 'Disbursed'];
const statuses = ['Under Review', 'Active', 'Closed', 'Overdue', 'Defaulter'];

const formatCurrency = (value) => {
  const amount = Number(value);
  if (Number.isNaN(amount)) return '';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

const calculateEMI = (principal, annualRate, months) => {
  const P = Number(principal);
  const r = Number(annualRate) / 1200;
  const n = Number(months);
  if (!P || !r || !n) return '';
  const emi = P * r / (1 - Math.pow(1 + r, -n));
  return Math.round(emi);
};

const formatDate = (monthsAhead) => {
  const date = new Date();
  date.setMonth(date.getMonth() + Number(monthsAhead));
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const generateLoanId = () => {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100 + Math.random() * 900);
  return `LN-${year}-${suffix}`;
};

export default function NewLoanModal({ open, onClose, onCreate }) {
  const [customer, setCustomer] = useState('');
  const [type, setType] = useState(loanTypes[0]);
  const [amount, setAmount] = useState('');
  const [tenure, setTenure] = useState(24);
  const [rate, setRate] = useState(11);
  const [status, setStatus] = useState(statuses[0]);
  const [stage, setStage] = useState(loanStages[0]);

  const amountNumber = Number(amount.replace(/[^0-9]/g, '')) || 0;
  const emiValue = useMemo(() => calculateEMI(amountNumber, rate, tenure), [amountNumber, rate, tenure]);
  const emiLabel = emiValue ? formatCurrency(emiValue) : '—';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customer.trim() || !amountNumber || !tenure || !rate) return;
    const loan = {
      id: generateLoanId(),
      customer: customer.trim(),
      type,
      amount: formatCurrency(amountNumber),
      emi: emiLabel,
      status,
      stage,
      due: status === 'Closed' ? '—' : formatDate(tenure),
      score: Math.max(520, Math.min(820, 600 + Math.round(Math.random() * 220))),
      deleted: false,
    };
    onCreate(loan);
    setCustomer('');
    setType(loanTypes[0]);
    setAmount('');
    setTenure(24);
    setRate(11);
    setStatus(statuses[0]);
  };

  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <form onSubmit={handleSubmit} style={{ width: 'min(760px,100%)', background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 18, padding: 28, boxShadow: '0 24px 70px rgba(0,0,0,0.35)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 16 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Create New Loan</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Add a loan application and view it immediately in the loan book.</div>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Customer Name
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Enter customer name" style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Loan Type
            <select value={type} onChange={(e) => setType(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
              {loanTypes.map((loanType) => <option key={loanType} value={loanType}>{loanType}</option>)}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Loan Stage
            <select value={stage} onChange={(e) => setStage(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
              {loanStages.map((stageOption) => <option key={stageOption} value={stageOption}>{stageOption}</option>)}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Loan Amount
            <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="₹ amount" style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Tenure (months)
            <input type="number" value={tenure} min={1} onChange={(e) => setTenure(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Interest Rate (%)
            <input type="number" value={rate} min={0} step="0.1" onChange={(e) => setRate(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
              {statuses.map((statusOption) => <option key={statusOption} value={statusOption}>{statusOption}</option>)}
            </select>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 22 }}>
          <div style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 16 }}>
            <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Estimated EMI</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>{emiLabel}</div>
          </div>
          <div style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 16 }}>
            <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Expected Next Due</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>{status === 'Closed' ? '—' : formatDate(tenure)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" onClick={onClose} style={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.text, padding: '12px 18px', cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', padding: '12px 18px', cursor: 'pointer', fontWeight: 700 }}>Create Loan</button>
        </div>
      </form>
    </div>
  );
}

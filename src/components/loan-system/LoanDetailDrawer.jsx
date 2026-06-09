import React, { useEffect, useMemo, useState } from 'react';
import { COLORS, statusColor, loanWorkflowStages, loanStageColor } from './constants';

const formatCurrency = (value) => {
  const amount = Number(String(value).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

export default function LoanDetailDrawer({ open, loan, onClose, onSave, onDelete, onRestore }) {
  const [status, setStatus] = useState(loan?.status || 'Active');
  const [type, setType] = useState(loan?.type || 'Personal');
  const [amount, setAmount] = useState(loan?.amount || '₹0');
  const [stage, setStage] = useState(loan?.stage || loanWorkflowStages[0]);

  React.useEffect(() => {
    if (loan) {
      setStatus(loan.status);
      setType(loan.type);
      setAmount(loan.amount || '₹0');
      setStage(loan.stage || loanWorkflowStages[0]);
    }
  }, [loan]);

  const deleted = Boolean(loan?.deleted);
  const currentStageIndex = useMemo(() => loanWorkflowStages.indexOf(stage), [stage]);
  const displayAmount = amount || '₹0';

  if (!open || !loan) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex', justifyContent: 'flex-end', padding: 24 }}>
      <div style={{ width: 'min(520px,100%)', background: COLORS.surface, borderRadius: 24, border: `1px solid ${COLORS.border}`, boxShadow: '0 30px 80px rgba(0,0,0,0.35)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px 28px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Loan Details</div>
            <div style={{ color: COLORS.muted, fontSize: 13, marginTop: 6 }}>View and update the selected loan application.</div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: COLORS.muted, fontSize: 24, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: '22px 28px', display: 'grid', gap: 18, flex: 1, overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ padding: 16, background: COLORS.card, borderRadius: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Loan ID</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.accent }}>{loan.id}</div>
            </div>
            <div style={{ padding: 16, background: COLORS.card, borderRadius: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Customer</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{loan.customer}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
              Loan Type
              <select value={type} onChange={(e) => setType(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
                {['Personal', 'Gold Loan', 'Business', 'Vehicle', 'Home', 'Education', 'Salary', 'Other'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
                {['Under Review', 'Active', 'Closed', 'Overdue', 'Defaulter'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
              Loan Stage
              <select value={stage} onChange={(e) => setStage(e.target.value)} style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}>
                {loanWorkflowStages.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, color: COLORS.muted, fontSize: 13 }}>
              Amount
              <input
                value={displayAmount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="₹0"
                style={{ borderRadius: 12, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.text, padding: '12px 14px', outline: 'none' }}
              />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ padding: 16, background: COLORS.card, borderRadius: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Next Due</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{loan.due}</div>
            </div>
            <div style={{ padding: 16, background: COLORS.card, borderRadius: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Current Stage</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 999, background: loanStageColor(stage).bg, color: loanStageColor(stage).text, fontSize: 11, fontWeight: 700 }}>
                {stage}
              </div>
            </div>
          </div>

          <div style={{ padding: 16, background: COLORS.card, borderRadius: 16, border: `1px solid ${COLORS.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: COLORS.muted, fontSize: 12 }}>
              <span>Loan Workflow</span>
              <span>{stage}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {loanWorkflowStages.map((workflowStage, index) => {
                const active = index <= currentStageIndex;
                const color = loanStageColor(workflowStage);
                return (
                  <div key={workflowStage} style={{ flex: '1 1 110px', minWidth: 110, borderRadius: 999, padding: '10px 12px', background: active ? color.bg : COLORS.surface, color: active ? color.text : COLORS.muted, textAlign: 'center', fontSize: 11, fontWeight: active ? 700 : 500 }}>
                    {workflowStage}
                  </div>
                );
              })}
            </div>
          </div>

          {deleted && (
            <div style={{ padding: 12, background: '#4b1122', borderRadius: 12, color: '#fee2e2', fontSize: 12 }}>
              This loan has been soft deleted. Restore it to make it visible again.
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={onClose} style={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.text, padding: '12px 18px', cursor: 'pointer' }}>Cancel</button>
            <button
              type="button"
              onClick={() => {
                if (deleted) {
                  onRestore?.(loan.id);
                  onClose();
                } else if (window.confirm('Soft delete this loan application? It will be hidden from the default loan book.')) {
                  onDelete?.(loan.id);
                }
              }}
              style={{
                borderRadius: 10,
                border: 'none',
                background: deleted ? COLORS.green : COLORS.red,
                color: '#fff',
                padding: '12px 18px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              {deleted ? 'Restore Loan' : 'Soft Delete'}
            </button>
            <button type="button" onClick={() => onSave({ ...loan, status, type, amount, stage })} style={{ borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', padding: '12px 18px', cursor: 'pointer', fontWeight: 700 }}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}

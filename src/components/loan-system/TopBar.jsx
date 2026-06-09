import React from 'react';
import { COLORS } from './constants';

export default function TopBar({ page, onNewLoan }) {
  const labels = { dashboard: 'Dashboard', loans: 'Loan Applications', loanproducts: 'Loan Products', loanwizard: 'New Loan Application', customers: 'Customer Management', emi: 'EMI Management', collection: 'Collection Management', employees: 'Employee Management', branches: 'Branch Management', accounting: 'Accounting', reports: 'Reports', recovery: 'Recovery Management', settings: 'Settings' };
  return (
    <div style={{
      height: 60, background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 28px', flexShrink: 0,
    }}>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{labels[page]}</div>
        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 1 }}>Monday, 8 June 2025</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8, background: COLORS.card,
            border: `1px solid ${COLORS.border}`, display: 'flex',
            alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 16,
          }}>🔔</div>
          <div style={{
            position: 'absolute', top: -4, right: -4, width: 14, height: 14,
            borderRadius: '50%', background: COLORS.red, fontSize: 9,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, border: `2px solid ${COLORS.surface}`,
          }}>7</div>
        </div>
        <div onClick={onNewLoan} style={{ padding: '6px 14px', background: COLORS.accent, borderRadius: 8, fontSize: 12, fontWeight: 700, color: '#000', cursor: 'pointer' }}>+ New Loan</div>
      </div>
    </div>
  );
}

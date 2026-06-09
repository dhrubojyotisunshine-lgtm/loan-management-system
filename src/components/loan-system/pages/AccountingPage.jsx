import React from 'react';
import { Stat } from '../UI';
import { COLORS } from '../constants';

export default function AccountingPage() {
  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Cash Balance" value="₹18.4 L" color={COLORS.green} />
        <Stat label="Bank Balance" value="₹2.84 Cr" color={COLORS.blue} />
        <Stat label="Total Income (Jun)" value="₹14.2 L" color={COLORS.accent} />
        <Stat label="Total Expense (Jun)" value="₹3.8 L" color={COLORS.red} />
      </div>
      <div style={{ color: COLORS.muted }}>Accounting ledgers and reports.</div>
    </div>
  );
}

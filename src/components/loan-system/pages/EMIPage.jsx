import React from 'react';
import { Stat } from '../UI';
import { COLORS } from '../constants';

export default function EMIPage() {
  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Due This Week" value="₹1.84 L" color={COLORS.accent} />
        <Stat label="Overdue EMIs" value="34" color={COLORS.red} />
        <Stat label="Collected Today" value="₹48,200" color={COLORS.green} />
        <Stat label="Upcoming (7 days)" value="89" />
      </div>
      <div style={{ color: COLORS.muted }}>EMI schedule and calendar would render here.</div>
    </div>
  );
}

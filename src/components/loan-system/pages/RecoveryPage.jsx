import React from 'react';
import { Stat } from '../UI';
import { COLORS } from '../constants';

export default function RecoveryPage() {
  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="30 Days DPD" value="54" color={COLORS.accent} />
        <Stat label="60 Days DPD" value="38" color={'#F97316'} />
        <Stat label="90 Days DPD" value="21" color={COLORS.red} />
        <Stat label="NPA Accounts" value="14" color={'#7F1D1D'} />
      </div>
      <div style={{ color: COLORS.muted }}>Recovery actions and lists.</div>
    </div>
  );
}

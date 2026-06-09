import React from 'react';
import { Stat } from '../UI';
import { COLORS } from '../constants';

export default function CollectionPage() {
  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Today's Collection" value="₹3.4 L" color={COLORS.green} />
        <Stat label="Agents Active" value="18" color={COLORS.blue} />
        <Stat label="Visits Done" value="142" />
        <Stat label="Avg Efficiency" value="89.8%" color={COLORS.accent} />
      </div>
      <div style={{ color: COLORS.muted }}>Collection dashboards live here.</div>
    </div>
  );
}

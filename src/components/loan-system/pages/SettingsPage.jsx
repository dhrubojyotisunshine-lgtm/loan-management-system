import React from 'react';
import { Stat } from '../UI';
import { COLORS } from '../constants';

export default function SettingsPage() {
  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ color: COLORS.muted }}>Settings menu</div>
        </div>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ color: COLORS.muted }}>General settings form</div>
        </div>
      </div>
    </div>
  );
}

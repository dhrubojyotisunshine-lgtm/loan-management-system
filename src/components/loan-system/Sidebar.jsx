import React from 'react';
import { COLORS, navItems } from './constants';

export default function Sidebar({ active, setActive }) {
  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: COLORS.surface,
      borderRight: `1px solid ${COLORS.border}`, display: 'flex',
      flexDirection: 'column', padding: '0', flexShrink: 0,
    }}>
      <div style={{ padding: '24px 20px 16px', borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700, color: '#000',
          }}>₹</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, letterSpacing: '0.03em' }}>LoanSphere</div>
            <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 1 }}>Enterprise Suite v2.4</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActive(item.id)} style={{
            display: 'flex', alignItems: 'center', gap: 10, width: '100%',
            padding: '9px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: active === item.id ? `rgba(245,158,11,0.12)` : 'transparent',
            color: active === item.id ? COLORS.accent : COLORS.subtle,
            fontSize: 13, fontWeight: active === item.id ? 600 : 400,
            marginBottom: 2, transition: 'all 0.15s', textAlign: 'left',
          }}>
            <span style={{ fontSize: 15, opacity: 0.85 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: '14px 16px', borderTop: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700, color: '#fff',
        }}>SA</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>Super Admin</div>
          <div style={{ fontSize: 10, color: COLORS.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>admin@loansphere.in</div>
        </div>
      </div>
    </aside>
  );
}

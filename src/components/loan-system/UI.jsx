import React from 'react';
import { COLORS, monthlyData, loanTypeData, approvalStages, mockLoans, statusColor, loanStageColor } from './constants';

export function MetricCard({ label, value, change, up, sub }) {
  return (
    <div style={{
      background: COLORS.card, border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: '18px 20px', borderTop: `2px solid ${up ? COLORS.green : COLORS.red}`,
    }}>
      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: up ? COLORS.green : COLORS.red }}>{up ? '▲' : '▼'} {change}</span>
        <span style={{ fontSize: 11, color: COLORS.muted }}>{sub}</span>
      </div>
    </div>
  );
}

export function MiniBarChart() {
  const max = Math.max(...monthlyData.map(d => d.disbursed));
  return (
    <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>Monthly Performance</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>Disbursement vs Collection</div>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 11 }}>
          <span style={{ color: COLORS.accent }}>● Disbursed</span>
          <span style={{ color: COLORS.green }}>● Collected</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120 }}>
        {monthlyData.map((d, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div style={{ width: '100%', display: 'flex', gap: 2, alignItems: 'flex-end', height: 100 }}>
              <div style={{ flex: 1, borderRadius: '3px 3px 0 0', height: `${(d.disbursed / max) * 100}%`, background: `linear-gradient(to top, ${COLORS.accent}, #FCD34D)`, minHeight: 4 }} />
              <div style={{ flex: 1, borderRadius: '3px 3px 0 0', height: `${(d.collected / max) * 100}%`, background: `linear-gradient(to top, ${COLORS.green}, #34D399)`, minHeight: 4 }} />
            </div>
            <div style={{ fontSize: 10, color: COLORS.muted }}>{d.month}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DonutChart() {
  const total = loanTypeData.reduce((a, b) => a + b.count, 0);
  let cumulative = 0;
  const radius = 60; const cx = 80; const cy = 80;
  const slices = loanTypeData.map(d => {
    const pct = d.count / total;
    const startAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    cumulative += pct;
    const endAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    const largeArc = pct > 0.5 ? 1 : 0;
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z` };
  });
  return (
    <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Loan Portfolio Mix</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 16 }}>By loan type</div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <svg width="160" height="160" viewBox="0 0 160 160">
          {slices.map((s, i) => (<path key={i} d={s.path} fill={s.color} stroke={COLORS.card} strokeWidth="2" opacity={0.9} />))}
          <circle cx={cx} cy={cy} r={38} fill={COLORS.card} />
          <text x={cx} y={cy - 6} textAnchor="middle" fill={COLORS.text} fontSize="18" fontWeight="800">{total}</text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill={COLORS.muted} fontSize="9">Total Loans</text>
        </svg>
        <div style={{ flex: 1 }}>
          {loanTypeData.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                <span style={{ fontSize: 12, color: COLORS.subtle }}>{d.type}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 600 }}>{d.count}</span>
                <span style={{ fontSize: 11, color: COLORS.muted }}>{d.pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FunnelChart() {
  const max = approvalStages[0].count;
  return (
    <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>Approval Pipeline</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 16 }}>Current applications by stage</div>
      {approvalStages.map((s, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 12, color: COLORS.subtle }}>{s.stage}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{s.count}</span>
          </div>
          <div style={{ height: 8, background: COLORS.surface, borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${(s.count / max) * 100}%`, background: s.color, borderRadius: 4, transition: 'width 0.6s ease' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecentActivity() {
  const activities = [
    { time: '2m ago', action: 'Loan disbursed', detail: 'LN-2024-009 · ₹3,50,000', color: COLORS.green },
    { time: '14m ago', action: 'EMI payment received', detail: 'Rajesh Kumar · ₹5,840', color: COLORS.blue },
    { time: '32m ago', action: 'New application', detail: 'Ananya Singh · Personal Loan', color: COLORS.accent },
    { time: '1h ago', action: 'Loan overdue alert', detail: 'LN-2024-002 · 37 days due', color: COLORS.red },
    { time: '2h ago', action: 'KYC verified', detail: 'Sanjay Mehta · Aadhaar + PAN', color: COLORS.purple },
  ];
  return (
    <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Live Activity</div>
      {activities.map((a, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: i < activities.length - 1 ? 12 : 0, marginBottom: i < activities.length - 1 ? 12 : 0, borderBottom: i < activities.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: a.color, marginTop: 4, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>{a.action}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 1 }}>{a.detail}</div>
          </div>
          <div style={{ fontSize: 10, color: COLORS.muted, flexShrink: 0 }}>{a.time}</div>
        </div>
      ))}
    </div>
  );
}

export function Badge({ status, statusColor }) {
  const sc = statusColor ? statusColor(status) : { bg: '#292524', text: '#A8A29E' };
  return (
    <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{status.toUpperCase()}</span>
  );
}

export function ScoreBar({ score }) {
  const color = score >= 750 ? COLORS.green : score >= 650 ? COLORS.accent : COLORS.red;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 48, height: 5, background: COLORS.surface, borderRadius: 3 }}>
        <div style={{ width: `${((score - 300) / 600) * 100}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color }}>{score}</span>
    </div>
  );
}

export function LoanTable({ filter, search, loans = mockLoans, onRowClick, onDelete, onRestore, statusColor: customStatusColor, riskColor }) {
  const getStatusColor = customStatusColor || statusColor;
  const filtered = loans.filter(l => (!filter || filter === 'All' || l.status === filter || (filter === 'Deleted' && l.deleted)) && (!search || l.customer.toLowerCase().includes(search.toLowerCase()) || l.id.toLowerCase().includes(search.toLowerCase())));
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
            {["Loan ID", "Customer", "Type", "Stage", "Amount", "EMI", "Credit Score", "Status", "Next Due", "Action"].map(h => (
              <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filtered.map((l, i) => (
            <tr
              key={i}
              onClick={() => onRowClick?.(l)}
              style={{
                borderBottom: `1px solid ${COLORS.border}`,
                transition: 'background 0.1s',
                cursor: onRowClick ? 'pointer' : 'default',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = COLORS.surface}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace' }}>{l.id}</td>
              <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500 }}>{l.customer}</td>
              <td style={{ padding: '12px', color: COLORS.subtle }}>{l.type}</td>
              <td style={{ padding: '12px' }}><Badge status={l.stage} statusColor={loanStageColor} /></td>
              <td style={{ padding: '12px', color: COLORS.text, fontWeight: 600 }}>{l.amount}</td>
              <td style={{ padding: '12px', color: COLORS.subtle }}>{l.emi}</td>
              <td style={{ padding: '12px' }}><ScoreBar score={l.score} /></td>
              <td style={{ padding: '12px' }}><Badge status={l.status} statusColor={getStatusColor} /></td>
              <td style={{ padding: '12px', color: COLORS.muted, fontSize: 12 }}>{l.due}</td>
              <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                {l.deleted ? (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onRestore?.(l.id); }}
                    style={{ borderRadius: 8, padding: '8px 12px', border: 'none', background: COLORS.green, color: '#000', cursor: onRestore ? 'pointer' : 'not-allowed', fontWeight: 700 }}
                  >
                    Restore
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDelete?.(l.id); }}
                    style={{ borderRadius: 8, padding: '8px 12px', border: 'none', background: COLORS.red, color: '#fff', cursor: onDelete ? 'pointer' : 'not-allowed', fontWeight: 700 }}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, color }) {
  return (
    <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 18px' }}>
      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: color || COLORS.text }}>{value}</div>
    </div>
  );
}

export default null;

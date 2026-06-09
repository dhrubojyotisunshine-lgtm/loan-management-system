import React from 'react';
import { mockMetrics } from '../constants';
import { MetricCard, MiniBarChart, DonutChart, FunnelChart, RecentActivity, LoanTable } from '../UI';

export default function DashboardPage() {
  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', flex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {mockMetrics.map((m, i) => <MetricCard key={i} {...m} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 14, marginBottom: 20 }}>
        <MiniBarChart />
        <DonutChart />
        <FunnelChart />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14, marginBottom: 20 }}>
        <div style={{ background: '#0000', borderRadius: 12 }}>
          <div style={{ background: 'transparent', borderRadius: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16 }}>Recent Loan Activity</div>
            <LoanTable />
          </div>
        </div>
        <RecentActivity />
      </div>
    </div>
  );
}

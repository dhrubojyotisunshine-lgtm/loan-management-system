import React, { useState, useEffect, useMemo } from 'react';
import { COLORS, mockLoans, mockBranches, mockEmployees, loanWorkflowStages, loanStageColor, statusColor } from '../constants';
import { WizardEngine } from '../../../features/loan-wizard';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'loan_applications_v1';
const PAGE_SIZE = 10;

const LOAN_TYPES = ['Personal', 'Gold Loan', 'Business', 'Vehicle', 'Home', 'Education', 'Salary', 'Other'];
const LOAN_STATUSES = ['Under Review', 'Active', 'Closed', 'Overdue', 'Defaulter'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function amtNum(v) { return Number(String(v || '').replace(/[^0-9]/g, '')); }

function fmtAmt(v) {
  const n = amtNum(v);
  return n ? `₹${n.toLocaleString('en-IN')}` : '—';
}

function applicantName(loan) {
  const full = `${loan.firstName || ''} ${loan.lastName || ''}`.trim();
  return full || loan.customer || '—';
}

function applicantInitials(loan) {
  const name = applicantName(loan);
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

// ─── Seeded data ──────────────────────────────────────────────────────────────

const SEEDED = mockLoans.map(l => ({
  id: l.id,
  applicationId: l.id,
  refNumber: l.id,
  firstName: (l.customer || '').split(' ')[0],
  lastName: (l.customer || '').split(' ').slice(1).join(' '),
  phone: '', email: '',
  type: l.type,
  loanProductId: '',
  amount: String(amtNum(l.amount)),
  emi: String(amtNum(l.emi || '')),
  tenure: '',
  status: l.status,
  stage: l.stage || 'Submitted',
  applicationDate: l.due && l.due !== '—' ? l.due : '',
  branchId: '', loanOfficerId: '',
  leadSource: '',
  purpose: '',
  monthlyIncome: '',
  creditScore: l.score ? String(l.score) : '',
  deleted: false,
  createdAt: '',
  submittedAt: '',
  notes: '',
  wizardData: null,
}));

// ─── Shared Styles ────────────────────────────────────────────────────────────

const SS = {
  input: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' },
  label: { fontSize: 12, color: COLORS.muted, marginBottom: 5, display: 'block', fontWeight: 500 },
  card:  { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 },
};

// ─── Shared Components ────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const c = statusColor ? statusColor(status) : { bg: COLORS.surface, text: COLORS.muted };
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{String(status || '').toUpperCase()}</span>;
}

function StageBadge({ stage }) {
  const c = loanStageColor(stage);
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{stage}</span>;
}

function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{ display: 'flex', borderBottom: `1px solid ${COLORS.border}`, marginBottom: 22, overflowX: 'auto' }}>
      {tabs.map((tab, i) => {
        const on = active === i;
        return (
          <button key={tab} type="button" onClick={() => onChange(i)}
            style={{ padding: '10px 18px', fontSize: 12, fontWeight: on ? 700 : 400, border: 'none', cursor: 'pointer', borderBottom: on ? `2px solid ${COLORS.accent}` : '2px solid transparent', background: 'transparent', color: on ? COLORS.accent : COLORS.muted, marginBottom: -1, whiteSpace: 'nowrap', flexShrink: 0 }}>
            {tab}
          </button>
        );
      })}
    </div>
  );
}

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const base = { padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, fontSize: 12, cursor: 'pointer' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 16 }}>
      <button style={{ ...base, opacity: page === 1 ? 0.4 : 1 }} disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {Array.from({ length: total }, (_, i) => i + 1).map(p => (
        <button key={p} onClick={() => onChange(p)}
          style={{ ...base, background: p === page ? 'rgba(245,158,11,0.16)' : 'transparent', color: p === page ? COLORS.accent : COLORS.subtle, borderColor: p === page ? COLORS.accent : COLORS.border, fontWeight: p === page ? 700 : 400 }}>{p}</button>
      ))}
      <button style={{ ...base, opacity: page === total ? 0.4 : 1 }} disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

// ─── Loan Detail View ─────────────────────────────────────────────────────────

function LoanDetail({ loan, onBack, onEdit, onDelete, onRestore }) {
  const [activeTab, setActiveTab] = useState(0);
  const branch = mockBranches.find(b => b.id === loan.branchId);
  const officer = mockEmployees.find(e => e.id === loan.loanOfficerId);
  const name = applicantName(loan);
  const initials = applicantInitials(loan);
  const stageIndex = loanWorkflowStages.indexOf(loan.stage);
  const wd = loan.wizardData || {};

  const InfoRow = ({ label, value }) => (
    <div>
      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500, wordBreak: 'break-word' }}>{value || '—'}</div>
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>Loan Application</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3, fontFamily: 'monospace' }}>{loan.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {loan.deleted
            ? <button onClick={() => onRestore(loan.id)} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.green}`, background: 'transparent', color: COLORS.green, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Restore</button>
            : <button onClick={() => onDelete(loan.id)} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.red}`, background: 'transparent', color: COLORS.red, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
          }
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr', gap: 18 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...SS.card, textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#000', margin: '0 auto 14px' }}>
              {initials || '?'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3 }}>{loan.phone || loan.email || ''}</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center' }}>
              <StatusBadge status={loan.status} />
              <StageBadge stage={loan.stage} />
              {loan.type && <span style={{ fontSize: 10, color: COLORS.muted, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '2px 8px' }}>{loan.type.toUpperCase()}</span>}
            </div>
          </div>

          <div style={SS.card}>
            {[
              { label: 'Loan Amount', value: fmtAmt(loan.amount), color: COLORS.accent },
              { label: 'Monthly EMI', value: loan.emi ? fmtAmt(loan.emi) : '—', color: COLORS.green },
              { label: 'Credit Score', value: loan.creditScore || '—', color: Number(loan.creditScore) >= 750 ? COLORS.green : Number(loan.creditScore) >= 650 ? COLORS.accent : loan.creditScore ? COLORS.red : COLORS.muted },
            ].map(s => (
              <div key={s.label} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {branch && (
            <div style={SS.card}>
              <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 }}>Branch</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>{branch.name}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3 }}>{branch.city}, {branch.state}</div>
              {officer && <div style={{ marginTop: 8, fontSize: 12, color: COLORS.subtle }}>Officer: {officer.name || officer.fullName}</div>}
            </div>
          )}
        </div>

        {/* Tabbed right panel */}
        <div style={SS.card}>
          <TabBar tabs={['Loan Details', 'Applicant Info', 'Status & Workflow']} active={activeTab} onChange={setActiveTab} />

          {/* Tab 0 - Loan Details */}
          {activeTab === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <InfoRow label="Application ID" value={loan.applicationId || loan.id} />
                <InfoRow label="Loan Type" value={loan.type} />
                <InfoRow label="Application Date" value={loan.applicationDate} />
                <InfoRow label="Loan Amount" value={fmtAmt(loan.amount)} />
                <InfoRow label="Tenure" value={loan.tenure ? `${loan.tenure} months` : null} />
                <InfoRow label="Monthly EMI" value={loan.emi ? fmtAmt(loan.emi) : null} />
                <InfoRow label="Lead Source" value={loan.leadSource} />
                <InfoRow label="Purpose" value={loan.purpose} />
                <InfoRow label="Submitted At" value={loan.submittedAt ? loan.submittedAt.split('T')[0] : null} />
              </div>

              {wd.loanProductId && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Loan Product</div>
                  <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{wd.loanProductId}</div>
                </div>
              )}

              {branch && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}`, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
                  {[['Branch', branch.name], ['City', branch.city], ['State', branch.state], ['Officer', officer?.name || officer?.fullName || '—']].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 3 }}>{l}</div>
                      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{v || '—'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 1 - Applicant Info */}
          {activeTab === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <InfoRow label="Full Name" value={name} />
                <InfoRow label="Phone" value={loan.phone || wd.phone} />
                <InfoRow label="Email" value={loan.email || wd.email} />
                <InfoRow label="Gender" value={wd.gender} />
                <InfoRow label="Date of Birth" value={wd.dob} />
                <InfoRow label="Marital Status" value={wd.maritalStatus} />
              </div>
              {(wd.aadhaar || wd.pan) && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 12 }}>Identity Documents</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                    {wd.aadhaar && <InfoRow label="Aadhaar" value={`XXXX XXXX ${wd.aadhaar.slice(-4)}`} />}
                    {wd.pan && <InfoRow label="PAN" value={wd.pan} />}
                    {wd.voterId && <InfoRow label="Voter ID" value={wd.voterId} />}
                    {wd.passport && <InfoRow label="Passport" value={wd.passport} />}
                  </div>
                </div>
              )}
              {wd.currentAddress?.city && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 12 }}>Address</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                    <InfoRow label="City" value={wd.currentAddress?.city} />
                    <InfoRow label="State" value={wd.currentAddress?.state} />
                    <InfoRow label="Pincode" value={wd.currentAddress?.pincode} />
                    <InfoRow label="Residence Type" value={wd.residenceType} />
                  </div>
                </div>
              )}
              {!wd.phone && !wd.aadhaar && !loan.phone && (
                <div style={{ textAlign: 'center', padding: '32px 20px', color: COLORS.muted, fontSize: 13 }}>
                  Applicant details available for applications submitted through the Loan Wizard.
                </div>
              )}
            </div>
          )}

          {/* Tab 2 - Status & Workflow */}
          {activeTab === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Workflow bar */}
              <div style={{ padding: '16px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 14 }}>Workflow Progress</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {loanWorkflowStages.map((s, i) => {
                    const done = stageIndex >= 0 && i <= stageIndex;
                    const current = loanWorkflowStages[Math.max(0, stageIndex)] === s;
                    const sc = loanStageColor(s);
                    return (
                      <div key={s} style={{ flex: '1 1 80px', textAlign: 'center', padding: '9px 8px', borderRadius: 8, fontSize: 11, fontWeight: current ? 700 : done ? 600 : 400, background: done ? sc.bg : COLORS.card, color: done ? sc.text : COLORS.border, border: `1px solid ${current ? sc.text + '55' : COLORS.border}` }}>
                        {i < stageIndex ? '✓ ' : ''}{s}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: COLORS.muted }}>
                  <span>Current Stage: <strong style={{ color: COLORS.text }}>{loan.stage}</strong></span>
                  {stageIndex >= 0 && <span>{stageIndex + 1} / {loanWorkflowStages.length} steps complete</span>}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Status</div>
                  <StatusBadge status={loan.status} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Stage</div>
                  <StageBadge stage={loan.stage} />
                </div>
                {loan.creditScore && (
                  <div>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Credit Score</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: Number(loan.creditScore) >= 750 ? COLORS.green : Number(loan.creditScore) >= 650 ? COLORS.accent : COLORS.red }}>{loan.creditScore}</div>
                  </div>
                )}
                {wd.monthlyIncome && (
                  <div>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Monthly Income</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.text }}>{fmtAmt(wd.monthlyIncome)}</div>
                  </div>
                )}
              </div>

              {loan.notes && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 }}>Internal Notes</div>
                  <div style={{ fontSize: 13, color: COLORS.subtle, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{loan.notes}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Loan Edit Form ───────────────────────────────────────────────────────────

function WizardEditMode({ loan, onSave, onCancel }) {
  // Draft was already written synchronously by handleStartEdit before this component mounted,
  // so WizardEngine's useState initializer finds it. Only clean up on unmount.
  useEffect(() => {
    return () => { localStorage.removeItem('loan_wizard_draft_v1'); };
  }, []);

  const handleComplete = (data) => {
    const updated = {
      ...loan,
      firstName: data.firstName || loan.firstName,
      lastName: data.lastName || loan.lastName,
      phone: data.phone || loan.phone,
      email: data.email || loan.email,
      type: data.loanProductId || loan.type,
      loanProductId: data.loanProductId || loan.loanProductId,
      amount: String(data.loanAmount || '').replace(/[^0-9]/g, '') || loan.amount,
      tenure: data.tenure || loan.tenure,
      branchId: data.branchId || loan.branchId,
      loanOfficerId: data.loanOfficerId || loan.loanOfficerId,
      leadSource: data.leadSource || loan.leadSource,
      purpose: data.purpose || loan.purpose,
      monthlyIncome: String(data.monthlyIncome || '').replace(/[^0-9]/g, '') || loan.monthlyIncome,
      applicationDate: data.applicationDate || loan.applicationDate,
      // preserve admin-set fields
      status: loan.status,
      stage: loan.stage,
      notes: loan.notes,
      creditScore: loan.creditScore,
      wizardData: data,
    };
    onSave(updated);
  };

  return (
    <div>
      <div style={{ position: 'sticky', top: 0, zIndex: 50, background: COLORS.bg, borderBottom: `1px solid ${COLORS.border}`, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={onCancel}
          style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '7px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>
          ← Cancel
        </button>
        <div style={{ fontSize: 13, color: COLORS.muted }}>
          Editing <strong style={{ color: COLORS.accent, fontFamily: 'monospace' }}>{loan.id}</strong>
          <span style={{ marginLeft: 8 }}>· {applicantName(loan)}</span>
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 11, color: COLORS.muted, background: 'rgba(245,158,11,0.08)', border: `1px solid rgba(245,158,11,0.2)`, borderRadius: 6, padding: '3px 10px' }}>
          Status &amp; Stage preserved — complete all steps to save
        </div>
      </div>
      <WizardEngine title={`Edit Loan Application — ${loan.id}`} onComplete={handleComplete} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LoansPage({ onNewLoan }) {
  const [view, setView] = useState('list');
  const [loans, setLoans] = useState(() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      return s ? JSON.parse(s) : SEEDED;
    } catch { return SEEDED; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [filters, setFilters] = useState({ type: '', branch: '' });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' });

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(loans)); }, [loans]);

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };
  const clearFilters = () => { setFilters({ type: '', branch: '' }); setSearch(''); setStatusFilter('All'); setPage(1); };
  const hasActiveFilters = Object.values(filters).some(Boolean) || !!search || statusFilter !== 'All';

  const visible = useMemo(() => {
    let list = loans;
    if (statusFilter === 'Deleted') {
      list = list.filter(l => l.deleted);
    } else {
      list = list.filter(l => !l.deleted);
      if (statusFilter !== 'All') list = list.filter(l => l.status === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(l =>
        applicantName(l).toLowerCase().includes(q) ||
        (l.id || '').toLowerCase().includes(q) ||
        (l.phone || '').includes(search)
      );
    }
    if (filters.type) list = list.filter(l => l.type === filters.type);
    if (filters.branch) list = list.filter(l => l.branchId === filters.branch);
    return [...list].sort((a, b) => {
      const av = String(a[sort.key] || '').toLowerCase();
      const bv = String(b[sort.key] || '').toLowerCase();
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [loans, search, statusFilter, filters, sort]);

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  const paginated = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const handleSort = k => { setSort(s => ({ key: k, dir: s.key === k && s.dir === 'asc' ? 'desc' : 'asc' })); setPage(1); };

  const handleSave = (updated) => {
    setLoans(prev => prev.map(l => l.id === updated.id ? updated : l));
    setSelected(updated);
    setView('detail');
  };

  const handleDelete = (id) => {
    setLoans(prev => prev.map(l => l.id === id ? { ...l, deleted: true } : l));
    setView('list');
    setSelected(null);
  };

  const handleRestore = (id) => {
    const updated = loans.map(l => l.id === id ? { ...l, deleted: false } : l);
    setLoans(updated);
    const loan = updated.find(l => l.id === id);
    if (loan) setSelected(loan);
  };

  // Write draft synchronously BEFORE setting view='edit' so WizardEngine's useState
  // initializer (which runs during render, before any useEffect) finds the data.
  const handleStartEdit = (loan) => {
    const draftData = loan.wizardData || {
      applicationId: loan.applicationId || loan.id,
      applicationDate: loan.applicationDate || new Date().toISOString().split('T')[0],
      branchId: loan.branchId || '',
      loanOfficerId: loan.loanOfficerId || '',
      leadSource: loan.leadSource || '',
      loanProductId: loan.loanProductId || '',
      loanAmount: loan.amount || '',
      tenure: loan.tenure || '',
      firstName: loan.firstName || '',
      lastName: loan.lastName || '',
      phone: loan.phone || '',
      email: loan.email || '',
      purpose: loan.purpose || '',
      monthlyIncome: loan.monthlyIncome || '',
    };
    localStorage.setItem('loan_wizard_draft_v1', JSON.stringify({ data: draftData, savedAt: new Date().toISOString() }));
    setSelected(loan);
    setView('edit');
  };

  const handleExport = () => {
    const hdrs = ['Loan ID', 'Applicant', 'Type', 'Amount', 'Status', 'Stage', 'Branch', 'Officer', 'Application Date'];
    const rows = visible.map(l => {
      const br = mockBranches.find(b => b.id === l.branchId);
      const off = mockEmployees.find(e => e.id === l.loanOfficerId);
      return [l.id, applicantName(l), l.type, fmtAmt(l.amount), l.status, l.stage, br?.name || '', off?.name || off?.fullName || '', l.applicationDate]
        .map(v => `"${v || ''}"`).join(',');
    });
    const csv = [hdrs.join(','), ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'loans.csv' }).click();
    URL.revokeObjectURL(url);
  };

  const all = loans.filter(l => !l.deleted);
  const stats = [
    { label: 'Total Loans',       value: all.length,                                                        color: COLORS.accent },
    { label: 'Under Review',      value: all.filter(l => l.status === 'Under Review').length,                color: COLORS.blue },
    { label: 'Active',            value: all.filter(l => l.status === 'Active').length,                      color: COLORS.green },
    { label: 'Overdue / Defaulter', value: all.filter(l => ['Overdue','Defaulter'].includes(l.status)).length, color: COLORS.red },
  ];

  if (view === 'detail' && selected) return (
    <LoanDetail
      loan={selected}
      onBack={() => setView('list')}
      onEdit={() => handleStartEdit(selected)}
      onDelete={handleDelete}
      onRestore={handleRestore}
    />
  );

  if (view === 'edit' && selected) return (
    <WizardEditMode
      loan={selected}
      onSave={handleSave}
      onCancel={() => setView('detail')}
    />
  );

  const STATUS_FILTERS = ['All', ...LOAN_STATUSES, 'Deleted'];
  const SortIcon = ({ k }) => sort.key !== k
    ? <span style={{ color: COLORS.border, fontSize: 9, marginLeft: 4 }}>↕</span>
    : <span style={{ color: COLORS.accent, fontSize: 9, marginLeft: 4 }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>;

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Loan Applications</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Track and manage the full loan portfolio.</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExport} style={{ padding: '10px 18px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>↓ Export CSV</button>
          <button onClick={onNewLoan} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Loan Application</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={SS.card}>
        {/* Status filter pills */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
          {STATUS_FILTERS.map(f => (
            <button key={f} type="button" onClick={() => { setStatusFilter(f); setPage(1); }}
              style={{ padding: '7px 14px', borderRadius: 8, border: `1px solid ${statusFilter === f ? COLORS.accent : COLORS.border}`, background: statusFilter === f ? 'rgba(245,158,11,0.14)' : 'transparent', color: statusFilter === f ? COLORS.accent : COLORS.muted, fontSize: 12, cursor: 'pointer', fontWeight: statusFilter === f ? 700 : 400 }}>
              {f}
            </button>
          ))}
        </div>

        {/* Search + dropdowns */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, ID or phone…"
            style={{ ...SS.input, flex: '1 1 200px', minWidth: 180 }} />
          <select value={filters.type} onChange={e => setFilter('type', e.target.value)}
            style={{ background: COLORS.surface, border: `1px solid ${filters.type ? COLORS.accent : COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: filters.type ? COLORS.accent : COLORS.muted, fontSize: 13, cursor: 'pointer', outline: 'none' }}>
            <option value="">All Types</option>
            {LOAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={filters.branch} onChange={e => setFilter('branch', e.target.value)}
            style={{ background: COLORS.surface, border: `1px solid ${filters.branch ? COLORS.accent : COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: filters.branch ? COLORS.accent : COLORS.muted, fontSize: 13, cursor: 'pointer', outline: 'none' }}>
            <option value="">All Branches</option>
            {mockBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          {hasActiveFilters && <button onClick={clearFilters} style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${COLORS.red}`, background: 'transparent', color: COLORS.red, cursor: 'pointer', fontSize: 12 }}>Clear</button>}
        </div>

        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 14 }}>
          Showing {paginated.length} of {visible.length} loans{hasActiveFilters && <span style={{ color: COLORS.accent, marginLeft: 6 }}>· filtered</span>}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {[
                  { k: 'id',              label: 'Loan ID',    sort: true },
                  { k: 'firstName',       label: 'Applicant',  sort: true },
                  { k: 'type',            label: 'Type',       sort: true },
                  { k: 'amount',          label: 'Amount',     sort: true },
                  { k: 'status',          label: 'Status',     sort: true },
                  { k: 'stage',           label: 'Stage',      sort: true },
                  { k: 'applicationDate', label: 'App. Date',  sort: true },
                  { k: 'actions',         label: 'Actions',    sort: false },
                ].map(col => (
                  <th key={col.k} onClick={() => col.sort && handleSort(col.k)}
                    style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', cursor: col.sort ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap' }}>
                    {col.label}{col.sort && <SortIcon k={col.k} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map(loan => {
                const name = applicantName(loan);
                const initials = applicantInitials(loan);
                return (
                  <tr key={loan.id} onClick={() => { setSelected(loan); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer', opacity: loan.deleted ? 0.5 : 1 }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{loan.id}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#000', flexShrink: 0 }}>{initials}</div>
                        <div>
                          <div style={{ color: COLORS.text, fontWeight: 500, whiteSpace: 'nowrap' }}>{name}</div>
                          {loan.phone && <div style={{ fontSize: 11, color: COLORS.muted }}>{loan.phone}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{loan.type}</td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 600, whiteSpace: 'nowrap' }}>{fmtAmt(loan.amount)}</td>
                    <td style={{ padding: '12px' }}><StatusBadge status={loan.status} /></td>
                    <td style={{ padding: '12px' }}><StageBadge stage={loan.stage} /></td>
                    <td style={{ padding: '12px', color: COLORS.muted, whiteSpace: 'nowrap' }}>{loan.applicationDate || '—'}</td>
                    <td style={{ padding: '12px' }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => { setSelected(loan); setView('detail'); }} title="View" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                        <button onClick={() => handleStartEdit(loan)} title="Edit" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={8} style={{ padding: 48, textAlign: 'center', color: COLORS.muted }}>
                  <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>◇</div>
                  <div>No loan applications found{hasActiveFilters ? ' — try adjusting your filters' : ''}.</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

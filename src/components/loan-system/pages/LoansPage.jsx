import React, { useEffect, useMemo, useState } from 'react';
import { Stat } from '../UI';
import { COLORS, mockLoans } from '../constants';
import { LoanTable as LoanTableComp } from '../UI';
import LoanDetailDrawer from '../LoanDetailDrawer';

const STORAGE_KEY = 'loan_application_data_v1';

const formatCurrency = (value) => {
  const amount = Number(String(value).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

const defaultFilters = ['All', 'Active', 'Overdue', 'Under Review', 'Closed', 'Defaulter', 'Deleted'];

export default function LoansPage({ onNewLoan }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loans, setLoans] = useState(() => {
    if (typeof window === 'undefined') return mockLoans;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return mockLoans;
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : mockLoans;
    } catch {
      return mockLoans;
    }
  });
  const [selectedLoan, setSelectedLoan] = useState(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
  }, [loans]);

  const filteredLoans = useMemo(
    () => loans.filter((loan) => {
      const matchesDeleted = loan.deleted && filter === 'Deleted';
      const matchesVisible = !loan.deleted && (filter === 'All' || loan.status === filter);
      const matchesSearch = loan.customer.toLowerCase().includes(search.toLowerCase()) || loan.id.toLowerCase().includes(search.toLowerCase());
      return (matchesDeleted || matchesVisible) && matchesSearch;
    }),
    [filter, loans, search]
  );

  const visibleLoans = loans.filter((loan) => !loan.deleted);
  const totalLoans = visibleLoans.length;
  const activeLoans = visibleLoans.filter((loan) => loan.status === 'Active').length;
  const overdueLoans = visibleLoans.filter((loan) => ['Overdue', 'Defaulter'].includes(loan.status)).length;
  const totalOutstanding = visibleLoans.reduce((sum, loan) => sum + Number(String(loan.amount).replace(/[^0-9]/g, '')), 0);
  const outstandingLabel = formatCurrency(totalOutstanding);
  const deletedLoans = loans.filter((loan) => loan.deleted).length;

  const handleRowClick = (loan) => {
    setSelectedLoan(loan);
  };

  const handleDeleteLoan = (loanId) => {
    setLoans((prev) => prev.map((loan) => (loan.id === loanId ? { ...loan, deleted: true } : loan)));
    setSelectedLoan(null);
  };

  const handleRestoreLoan = (loanId) => {
    setLoans((prev) => prev.map((loan) => (loan.id === loanId ? { ...loan, deleted: false } : loan)));
  };

  const handleSaveLoan = (updatedLoan) => {
    setLoans((prev) => prev.map((loan) => (loan.id === updatedLoan.id ? updatedLoan : loan)));
    setSelectedLoan(updatedLoan);
  };

  return (
    <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
      {/* NewLoanModal removed — new applications use the Loan Wizard */}
      <LoanDetailDrawer
        open={Boolean(selectedLoan)}
        loan={selectedLoan}
        onClose={() => setSelectedLoan(null)}
        onSave={handleSaveLoan}
        onDelete={handleDeleteLoan}
        onRestore={handleRestoreLoan}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Loan Applications</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 6 }}>Manage the loan book, track overdue loans, and create new loan applications.</div>
        </div>
        <button
          type="button"
          onClick={onNewLoan}
          style={{ padding: '12px 20px', borderRadius: 12, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer' }}
        >
          + New Loan Application
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 20 }}>
        <Stat label="Total Loans" value={String(totalLoans)} />
        <Stat label="Active" value={String(activeLoans)} color={COLORS.green} />
        <Stat label="Overdue" value={String(overdueLoans)} color={COLORS.red} />
        <Stat label="Deleted" value={String(deletedLoans)} color={COLORS.red} />
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="Search by name or loan ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: 280 }}
          />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {defaultFilters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 12px', borderRadius: 8, border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`,
                  background: filter === f ? `rgba(245,158,11,0.16)` : 'transparent', color: filter === f ? COLORS.accent : COLORS.muted,
                  fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 700 : 500,
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>
          Showing {filteredLoans.length} of {totalLoans} loans
        </div>
        <LoanTableComp
          filter={filter}
          search={search}
          loans={filteredLoans}
          onRowClick={handleRowClick}
          onDelete={handleDeleteLoan}
          onRestore={handleRestoreLoan}
        />
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { COLORS } from '../constants';
import { WizardEngine } from '../../../features/loan-wizard';

const STORAGE_KEY = 'loan_applications_v1';

function genLoanId() {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const year = new Date().getFullYear();
    const re = new RegExp(`^LN-${year}-(\\d+)$`);
    const max = existing.reduce((m, l) => {
      const match = re.exec(l.id || '');
      return match ? Math.max(m, parseInt(match[1], 10)) : m;
    }, 0);
    return `LN-${year}-${String(max + 1).padStart(3, '0')}`;
  } catch {
    return `LN-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;
  }
}

function SuccessScreen({ loanId, onReset, onViewLoans }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 24, padding: 32, textAlign: 'center' }}>
      <div style={{ fontSize: 64 }}>🎉</div>
      <h2 style={{ color: COLORS.accent, fontSize: 24, fontWeight: 700, margin: 0 }}>Application Submitted!</h2>
      <p style={{ color: COLORS.muted, maxWidth: 480, margin: 0 }}>
        The loan application has been successfully submitted and is now visible in the Loan Applications module.
      </p>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '16px 32px' }}>
        <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 4 }}>Loan Application ID</div>
        <div style={{ color: COLORS.accent, fontSize: 20, fontWeight: 700, letterSpacing: 2, fontFamily: 'monospace' }}>{loanId}</div>
      </div>
      <div style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.8 }}>
        <div>• Status set to <strong style={{ color: COLORS.text }}>Under Review</strong></div>
        <div>• Loan officer will be notified for next steps</div>
        <div>• Track progress in the Loan Applications section</div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={onReset}
          style={{ background: 'transparent', color: COLORS.muted, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 24px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
          New Application
        </button>
        {onViewLoans && (
          <button onClick={onViewLoans}
            style={{ background: COLORS.accent, color: '#000', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
            View in Loan Applications →
          </button>
        )}
      </div>
    </div>
  );
}

export default function LoanWizardPage({ onDone }) {
  const [submitted, setSubmitted] = useState(false);
  const [loanId, setLoanId] = useState('');

  const handleComplete = (data) => {
    const id = genLoanId();
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const loan = {
        id,
        applicationId: data.applicationId || id,
        refNumber: id,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        email: data.email || '',
        type: data.loanProductId || 'Personal',
        loanProductId: data.loanProductId || '',
        amount: String(data.loanAmount || '').replace(/[^0-9]/g, ''),
        tenure: data.tenure || '',
        status: 'Under Review',
        stage: 'Submitted',
        applicationDate: data.applicationDate || new Date().toISOString().split('T')[0],
        branchId: data.branchId || '',
        loanOfficerId: data.loanOfficerId || '',
        leadSource: data.leadSource || '',
        purpose: data.purpose || '',
        monthlyIncome: String(data.monthlyIncome || '').replace(/[^0-9]/g, ''),
        creditScore: '',
        deleted: false,
        createdAt: new Date().toISOString().split('T')[0],
        submittedAt: new Date().toISOString(),
        notes: '',
        wizardData: data,
      };
      existing.unshift(loan);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch {}
    setLoanId(id);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setLoanId('');
  };

  if (submitted) {
    return (
      <div style={{ background: COLORS.bg, minHeight: '100%' }}>
        <SuccessScreen loanId={loanId} onReset={handleReset} onViewLoans={onDone} />
      </div>
    );
  }

  return <WizardEngine onComplete={handleComplete} />;
}

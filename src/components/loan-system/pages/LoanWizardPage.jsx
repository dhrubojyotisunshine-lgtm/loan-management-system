import React, { useState } from 'react';
import { COLORS } from '../constants';
import { WizardEngine } from '../../../features/loan-wizard';

function SuccessScreen({ refNumber, onReset }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '60vh', gap: 24, padding: 32, textAlign: 'center',
    }}>
      <div style={{ fontSize: 64 }}>🎉</div>
      <h2 style={{ color: COLORS.accent, fontSize: 24, fontWeight: 700, margin: 0 }}>
        Application Submitted!
      </h2>
      <p style={{ color: COLORS.textSecondary, maxWidth: 480 }}>
        Your loan application has been successfully submitted. Our team will review it within 2–3 business days.
      </p>
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 8, padding: '16px 32px',
      }}>
        <div style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 4 }}>Application Reference</div>
        <div style={{ color: COLORS.accent, fontSize: 20, fontWeight: 700, letterSpacing: 2 }}>{refNumber}</div>
      </div>
      <div style={{ color: COLORS.textSecondary, fontSize: 13, lineHeight: 1.8 }}>
        <div>• You will receive an SMS and email confirmation shortly</div>
        <div>• Our loan officer may contact you for additional verification</div>
        <div>• Track your application status from the Applications section</div>
      </div>
      <button
        onClick={onReset}
        style={{
          background: COLORS.accent, color: '#000', border: 'none', borderRadius: 8,
          padding: '10px 28px', fontWeight: 600, cursor: 'pointer', fontSize: 14,
        }}
      >
        Start New Application
      </button>
    </div>
  );
}

export default function LoanWizardPage() {
  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const handleComplete = (data) => {
    const ref = 'LN' + Date.now().toString().slice(-8).toUpperCase();
    setRefNumber(ref);
    setSubmitted(true);
    // Save completed application to localStorage for Applications module
    try {
      const existing = JSON.parse(localStorage.getItem('loan_applications_v1') || '[]');
      existing.push({ ...data, refNumber: ref, status: 'Pending Review', submittedAt: new Date().toISOString() });
      localStorage.setItem('loan_applications_v1', JSON.stringify(existing));
    } catch {}
  };

  const handleReset = () => {
    setSubmitted(false);
    setRefNumber('');
  };

  if (submitted) {
    return (
      <div style={{ background: COLORS.background, minHeight: '100%' }}>
        <SuccessScreen refNumber={refNumber} onReset={handleReset} />
      </div>
    );
  }

  return <WizardEngine onComplete={handleComplete} />;
}

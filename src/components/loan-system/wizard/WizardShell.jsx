import React from 'react';
import { COLORS } from '../constants';

const STEP_LABELS = [
  'Loan Details', 'Personal Info', 'Contact & Address', 'Identity Docs',
  'Employment', 'Income & Bank', 'Loan Purpose', 'Collateral',
  'References', 'Documents', 'Review', 'Declaration',
];

export default function WizardShell({ step, children, onBack, onNext, onSaveDraft, isLastStep, isSaving, nextDisabled }) {
  const totalSteps = 12;
  const progress = Math.round(((step - 1) / (totalSteps - 1)) * 100);

  return (
    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Progress Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: '16px 28px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 13, color: COLORS.muted }}>Step <span style={{ color: COLORS.accent, fontWeight: 700 }}>{step}</span> of {totalSteps}</div>
          <div style={{ fontSize: 12, color: COLORS.muted }}>{progress}% complete</div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 4, background: COLORS.border, borderRadius: 2, marginBottom: 14, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(to right, ${COLORS.accent}, #FCD34D)`, borderRadius: 2, transition: 'width 0.4s ease' }} />
        </div>

        {/* Step dots */}
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 2 }}>
          {STEP_LABELS.map((label, i) => {
            const s = i + 1;
            const isDone = s < step;
            const isActive = s === step;
            return (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 52 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%', fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: isDone ? COLORS.green : isActive ? COLORS.accent : COLORS.border,
                  color: isDone || isActive ? '#000' : COLORS.muted,
                  border: isActive ? `2px solid ${COLORS.accent}` : 'none',
                }}>
                  {isDone ? '✓' : s}
                </div>
                <span style={{ fontSize: 9, color: isActive ? COLORS.accent : isDone ? COLORS.green : COLORS.muted, textAlign: 'center', whiteSpace: 'nowrap', fontWeight: isActive ? 700 : 400 }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
        {children}
      </div>

      {/* Navigation Footer */}
      <div style={{ background: COLORS.surface, borderTop: `1px solid ${COLORS.border}`, padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <button
          onClick={onBack}
          disabled={step === 1}
          style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: step === 1 ? COLORS.muted : COLORS.text, cursor: step === 1 ? 'not-allowed' : 'pointer', fontSize: 13, opacity: step === 1 ? 0.4 : 1 }}
        >
          ← Back
        </button>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={onSaveDraft}
            style={{ padding: '10px 18px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', fontSize: 13 }}
          >
            {isSaving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            onClick={onNext}
            disabled={nextDisabled}
            style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: nextDisabled ? COLORS.border : COLORS.accent, color: nextDisabled ? COLORS.muted : '#000', fontWeight: 700, cursor: nextDisabled ? 'not-allowed' : 'pointer', fontSize: 13 }}
          >
            {isLastStep ? '🚀 Submit Application' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}

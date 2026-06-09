import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardField, WizardInput } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.agreeTerms) e.agreeTerms = 'You must accept the Terms & Conditions to proceed';
  if (!data.agreePrivacy) e.agreePrivacy = 'You must accept the Privacy Policy';
  if (!data.agreeCredit) e.agreeCredit = 'Credit bureau consent is mandatory';
  if (!data.signature?.trim()) e.signature = 'Please enter your full name as signature';
  return e;
}

const TERMS = [
  { key: 'agreeTerms', required: true, label: 'I have read and agree to the Terms & Conditions of LoanSphere. I understand the loan agreement, repayment schedule, and consequences of default.' },
  { key: 'agreePrivacy', required: true, label: 'I consent to the collection, processing, and storage of my personal data as described in the Privacy Policy, including sharing with credit bureaus and partner institutions.' },
  { key: 'agreeCredit', required: true, label: 'I authorize LoanSphere to access my credit report from credit bureaus (CIBIL, Experian, CRIF, Equifax) for the purpose of processing this loan application.' },
  { key: 'agreeMarketing', required: false, label: 'I consent to receive loan offers, promotions, and updates via SMS, email, and WhatsApp. (Optional)' },
];

export default function Step12Declaration({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  const firstName = data.firstName || '';
  const lastName = data.lastName || '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Declaration & Submission</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Please read and accept the declarations below to complete your application.</div>
      </div>

      {/* Application Summary Card */}
      <div style={{ background: `linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))`, border: `1px solid rgba(245,158,11,0.3)`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
        <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Application Preview</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { label: 'Applicant', value: fullName || '—' },
            { label: 'Loan Amount', value: data.loanAmount ? `₹${Number(data.loanAmount).toLocaleString('en-IN')}` : '—' },
            { label: 'Tenure', value: data.tenure ? `${data.tenure} months` : '—' },
          ].map(m => (
            <div key={m.label}>
              <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{m.label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.accent }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      <WizardSection title="Declarations & Consent">
        <div style={{ background: COLORS.surface, borderRadius: 12, padding: 16 }}>
          {TERMS.map((term, i) => (
            <label key={term.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer', padding: '12px 0', borderBottom: i < TERMS.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
              <input type="checkbox" checked={!!data[term.key]} onChange={e => set(term.key, e.target.checked)}
                style={{ width: 16, height: 16, accentColor: COLORS.accent, cursor: 'pointer', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, color: COLORS.subtle, lineHeight: 1.6 }}>
                  {term.required && <span style={{ color: COLORS.red, marginRight: 4 }}>*</span>}
                  {term.label}
                </div>
                {errors[term.key] && <div style={{ fontSize: 11, color: COLORS.red, marginTop: 4 }}>{errors[term.key]}</div>}
              </div>
            </label>
          ))}
        </div>
      </WizardSection>

      <WizardSection title="Electronic Signature">
        <div style={{ marginBottom: 12, fontSize: 12, color: COLORS.muted }}>
          Type your full legal name below to serve as your electronic signature. By signing, you confirm all information provided is accurate.
        </div>
        <WizardInput
          label="Full Name (Electronic Signature)"
          value={data.signature || ''}
          onChange={e => set('signature', e.target.value)}
          placeholder={fullName || 'Type your full name here'}
          error={errors.signature}
          style={{ fontSize: 15, fontStyle: 'italic', letterSpacing: '0.03em' }}
        />
        {data.signature && (
          <div style={{ marginTop: 10, padding: '10px 16px', background: COLORS.card, borderRadius: 8, borderLeft: `3px solid ${COLORS.green}`, fontSize: 12, color: COLORS.muted }}>
            ✓ Signed by <strong style={{ color: COLORS.text }}>{data.signature}</strong> on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </div>
        )}
      </WizardSection>

      <div style={{ background: 'rgba(59,130,246,0.08)', border: `1px solid rgba(59,130,246,0.25)`, borderRadius: 10, padding: '14px 18px', fontSize: 12, color: '#93C5FD', lineHeight: 1.7 }}>
        <strong style={{ color: COLORS.text }}>What happens next?</strong>
        <ul style={{ margin: '8px 0 0 16px', padding: 0 }}>
          <li>Your application will be reviewed within <strong>24–48 hours</strong>.</li>
          <li>A loan officer may contact you for additional verification.</li>
          <li>Upon approval, funds will be disbursed within <strong>3–5 working days</strong>.</li>
          <li>You can track your application status in the <strong>Loan Applications</strong> section.</li>
        </ul>
      </div>
    </div>
  );
}

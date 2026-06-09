import React, { useState } from 'react';
import { COLORS, mockLoanProducts } from '../../constants';

export function validate() { return {}; }

function ReviewSection({ title, icon, children, onEdit, stepNum }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, marginBottom: 12, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', cursor: 'pointer', background: COLORS.card }} onClick={() => setOpen(o => !o)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={e => { e.stopPropagation(); onEdit(stepNum); }} style={{ fontSize: 11, color: COLORS.accent, background: 'transparent', border: `1px solid ${COLORS.accent}`, borderRadius: 6, padding: '3px 10px', cursor: 'pointer', fontWeight: 600 }}>Edit</button>
          <span style={{ color: COLORS.muted, fontSize: 12 }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      {open && <div style={{ padding: '16px 18px' }}>{children}</div>}
    </div>
  );
}

function Row({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ display: 'flex', marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.05em', width: 180, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function Grid({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>{children}</div>;
}

export default function Step11Review({ data, onEdit }) {
  const product = mockLoanProducts.find(p => p.id === data.loanProductId);

  const fmt = (n) => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';
  const address = (prefix) => {
    const s = data[`${prefix}Street`], c = data[`${prefix}City`], st = data[`${prefix}State`], p = data[`${prefix}Pincode`];
    return [s, c, st, p].filter(Boolean).join(', ') || '—';
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Review Your Application</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Please review all details carefully before submitting. Click "Edit" on any section to make changes.</div>
      </div>

      <div style={{ background: 'rgba(16,185,129,0.08)', border: `1px solid rgba(16,185,129,0.3)`, borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 12, color: '#6EE7B7' }}>
        ✅ All required sections have been completed. Review and submit when ready.
      </div>

      <ReviewSection title="Loan Details" icon="💰" onEdit={onEdit} stepNum={1}>
        <Grid>
          <Row label="Product" value={product?.name} />
          <Row label="Loan Type" value={data.loanType} />
          <Row label="Amount" value={fmt(data.loanAmount)} />
          <Row label="Tenure" value={data.tenure ? `${data.tenure} months` : null} />
          <Row label="Interest Rate" value={product ? `${product.interestRate}% p.a.` : null} />
          <Row label="Processing Fee" value={product ? `${product.processingFee}%` : null} />
        </Grid>
      </ReviewSection>

      <ReviewSection title="Personal Information" icon="👤" onEdit={onEdit} stepNum={2}>
        <Grid>
          <Row label="Full Name" value={[data.firstName, data.lastName].filter(Boolean).join(' ') || null} />
          <Row label="Date of Birth" value={data.dob} />
          <Row label="Gender" value={data.gender} />
          <Row label="Marital Status" value={data.maritalStatus} />
          <Row label="Father's Name" value={data.fatherName} />
          <Row label="Qualification" value={data.qualification} />
        </Grid>
      </ReviewSection>

      <ReviewSection title="Contact & Address" icon="📍" onEdit={onEdit} stepNum={3}>
        <Grid>
          <Row label="Mobile" value={data.mobile} />
          <Row label="Email" value={data.email} />
          <Row label="Residence Type" value={data.residenceType} />
        </Grid>
        <div style={{ marginTop: 8 }}>
          <Row label="Current Address" value={address('current')} />
          {!data.sameAddress && <Row label="Permanent Address" value={address('permanent')} />}
          {data.sameAddress && <Row label="Permanent Address" value="Same as current address" />}
        </div>
      </ReviewSection>

      <ReviewSection title="Identity Documents" icon="🪪" onEdit={onEdit} stepNum={4}>
        <Grid>
          <Row label="Aadhaar" value={data.aadhaar ? `XXXX XXXX ${data.aadhaar.slice(-4)}` : null} />
          <Row label="PAN" value={data.pan} />
          {data.addlDocType && <Row label={data.addlDocType} value={data.addlDocNumber} />}
        </Grid>
      </ReviewSection>

      <ReviewSection title="Employment" icon="🏢" onEdit={onEdit} stepNum={5}>
        <Grid>
          <Row label="Employment Type" value={data.employmentType} />
          <Row label="Employer / Business" value={data.employerName} />
          <Row label="Designation" value={data.designation} />
          <Row label="Experience" value={data.experience} />
          <Row label="Official Email" value={data.officialEmail} />
        </Grid>
      </ReviewSection>

      <ReviewSection title="Income & Banking" icon="🏦" onEdit={onEdit} stepNum={6}>
        <Grid>
          <Row label="Gross Income" value={fmt(data.grossIncome)} />
          <Row label="Net Income" value={fmt(data.netIncome)} />
          <Row label="Other Income" value={fmt(data.otherIncome)} />
          <Row label="Existing EMIs" value={fmt(data.existingEmi)} />
          <Row label="Bank Name" value={data.bankName} />
          <Row label="Account Type" value={data.accountType} />
          <Row label="Account Number" value={data.accountNumber ? `XXXXXX${data.accountNumber.slice(-4)}` : null} />
          <Row label="IFSC Code" value={data.ifsc} />
        </Grid>
      </ReviewSection>

      <ReviewSection title="Loan Purpose" icon="🎯" onEdit={onEdit} stepNum={7}>
        <Row label="Purpose" value={data.loanPurpose} />
        <Row label="Description" value={data.purposeDescription} />
        <Row label="Timeline" value={data.fundsTimeline} />
      </ReviewSection>

      <ReviewSection title="References" icon="👥" onEdit={onEdit} stepNum={9}>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: COLORS.accent, fontWeight: 600, marginBottom: 6 }}>REFERENCE 1</div>
          <Grid>
            <Row label="Name" value={data.ref1Name} />
            <Row label="Relationship" value={data.ref1Relation} />
            <Row label="Phone" value={data.ref1Phone} />
          </Grid>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.accent, fontWeight: 600, marginBottom: 6 }}>REFERENCE 2</div>
          <Grid>
            <Row label="Name" value={data.ref2Name} />
            <Row label="Relationship" value={data.ref2Relation} />
            <Row label="Phone" value={data.ref2Phone} />
          </Grid>
        </div>
      </ReviewSection>

      <ReviewSection title="Documents" icon="📁" onEdit={onEdit} stepNum={10}>
        {Object.entries(data.docs || {}).map(([key, doc]) => (
          doc?.uploaded && <Row key={key} label={key.replace(/([A-Z])/g, ' $1').trim()} value={`✓ ${doc.fileName}`} />
        ))}
        {!Object.keys(data.docs || {}).length && <div style={{ fontSize: 12, color: COLORS.muted }}>No documents uploaded yet.</div>}
      </ReviewSection>
    </div>
  );
}

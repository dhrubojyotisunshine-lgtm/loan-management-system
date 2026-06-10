import React, { useState, useEffect, useMemo, useRef } from 'react';
import { COLORS, mockCustomers, mockBranches, mockEmployees } from '../constants';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'customers_mgmt_v3';
const PAGE_SIZE = 10;

const OCCUPATION_TYPES = ['Salaried', 'Self Employed', 'Business Owner', 'Professional', 'Retired', 'Other'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const KYC_STATUSES = ['Pending', 'Submitted', 'Verified', 'Rejected'];
const KYC_DOC_STATUSES = ['Not Submitted', 'Submitted', 'Under Review', 'Verified', 'Rejected'];
const CUSTOMER_STATUSES = ['Active', 'Inactive', 'Blacklisted'];
const ELIGIBILITY_STATUSES = ['Pending Assessment', 'Eligible', 'Not Eligible', 'Under Review'];
const ELIGIBLE_LOAN_TYPES = ['Personal Loan', 'Business Loan', 'Gold Loan', 'Vehicle Loan', 'Home Loan', 'Education Loan', 'Salary Loan'];
const PRESET_TAGS = ['VIP', 'Priority', 'New Customer', 'Returning', 'High Value', 'Follow Up', 'Dormant'];
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir',
];

// KYC document definitions
const KYC_DOCUMENTS_CONFIG = [
  { id: 'aadhaar',      name: 'Aadhaar Card',              category: 'Identity Proof' },
  { id: 'pan',          name: 'PAN Card',                   category: 'Identity Proof' },
  { id: 'passport',     name: 'Passport',                   category: 'Identity Proof' },
  { id: 'driving_lic',  name: 'Driving License',            category: 'Identity Proof' },
  { id: 'voter_id',     name: 'Voter ID Card',              category: 'Identity Proof' },
  { id: 'utility_bill', name: 'Utility Bill',               category: 'Address Proof' },
  { id: 'bank_stmt',    name: 'Bank Statement (3 months)',  category: 'Address Proof' },
  { id: 'rent_agmt',    name: 'Rental Agreement',           category: 'Address Proof' },
  { id: 'property_tax', name: 'Property Tax Receipt',       category: 'Address Proof' },
];

const DEFAULT_KYC_DOCS = KYC_DOCUMENTS_CONFIG.map(d => ({
  id: d.id, name: d.name, category: d.category, docNumber: '', status: 'Not Submitted', remarks: '',
}));

// 11 tabs total
const FORM_TABS = [
  'Personal', 'Address', 'Employment',
  'Bank Details', 'Nominee Details', 'Guarantor',
  'Credit Profile', 'KYC Verification',
  'Branch & Assignment', 'Loan Eligibility', 'Status & Notes',
];

const TAB_FIELDS = [
  ['fullName', 'mobileNumber', 'email'],   // 0 Personal
  ['currentPincode', 'permanentPincode'],  // 1 Address
  ['monthlyIncome'],                       // 2 Employment
  [],                                      // 3 Bank Details
  ['nomineeMobile'],                       // 4 Nominee Details
  ['guarantorMobile'],                     // 5 Guarantor
  ['creditScore'],                         // 6 Credit Profile
  ['aadhaarNumber', 'panNumber'],          // 7 KYC Verification
  ['branchId'],                            // 8 Branch & Assignment
  [],                                      // 9 Loan Eligibility
  [],                                      // 10 Status & Notes
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcRisk(score) {
  const n = Number(score);
  if (!n || n < 300) return '';
  if (n >= 750) return 'Low';
  if (n >= 650) return 'Medium';
  return 'High';
}

function genId(existing) {
  const max = existing.reduce((m, c) => {
    const match = /CUS-(\d+)/.exec(c.id || '');
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `CUS-${String(max + 1).padStart(5, '0')}`;
}

function parseIncomeNum(str) {
  return String(str || '').replace(/[₹,/mo\s]/g, '').trim();
}

function fmtIncome(v) {
  const n = Number(v);
  return n ? `₹${n.toLocaleString('en-IN')}` : '—';
}

function maxLoanEstimate(income) {
  const n = Number(income);
  if (!n) return null;
  return n * 60;
}

// ─── Color Functions ──────────────────────────────────────────────────────────

const custStatusColor = (s) => {
  if (s === 'Active') return { bg: '#064E3B', text: '#10B981' };
  if (s === 'Blacklisted') return { bg: '#450A0A', text: '#EF4444' };
  return { bg: '#1E293B', text: '#94A3B8' };
};

const kycStatusColor = (k) => {
  if (k === 'Verified') return { bg: '#064E3B', text: '#10B981' };
  if (k === 'Submitted') return { bg: '#1E1B4B', text: '#818CF8' };
  if (k === 'Rejected') return { bg: '#450A0A', text: '#EF4444' };
  return { bg: '#451A03', text: '#F59E0B' };
};

const kycDocStatusColor = (s) => {
  if (s === 'Verified') return { bg: '#064E3B', text: '#10B981' };
  if (s === 'Submitted') return { bg: '#1E1B4B', text: '#818CF8' };
  if (s === 'Under Review') return { bg: '#451A03', text: '#F59E0B' };
  if (s === 'Rejected') return { bg: '#450A0A', text: '#EF4444' };
  return { bg: '#1E293B', text: '#64748B' };
};

const riskBadgeColor = (r) => {
  if (r === 'Low') return { bg: '#064E3B', text: '#10B981' };
  if (r === 'Medium') return { bg: '#451A03', text: '#F59E0B' };
  if (r === 'High') return { bg: '#450A0A', text: '#EF4444' };
  return { bg: '#1E293B', text: '#94A3B8' };
};

const eligibilityStatusColor = (s) => {
  if (s === 'Eligible') return { bg: '#064E3B', text: '#10B981' };
  if (s === 'Not Eligible') return { bg: '#450A0A', text: '#EF4444' };
  if (s === 'Under Review') return { bg: '#1E1B4B', text: '#818CF8' };
  return { bg: '#451A03', text: '#F59E0B' };
};

// ─── Data Model ───────────────────────────────────────────────────────────────

const BLANK = {
  id: '',
  // Personal
  fullName: '', mobileNumber: '', alternateMobile: '',
  email: '', dob: '', gender: '', maritalStatus: '',
  // Address
  currentAddressLine: '', currentCity: '', currentState: '', currentPincode: '',
  sameAsCurrent: false,
  permanentAddressLine: '', permanentCity: '', permanentState: '', permanentPincode: '',
  // Employment
  occupationType: '', companyName: '', designation: '',
  monthlyIncome: '', workExperience: '',
  // Bank Details
  bankAccountHolderName: '', bankName: '', bankAccountNumber: '',
  bankIfscCode: '', bankBranchName: '', upiId: '',
  // Nominee Details
  nomineeName: '', nomineeRelationship: '', nomineeMobile: '', nomineeAddress: '',
  // Guarantor Information
  guarantorName: '', guarantorRelationship: '', guarantorMobile: '', guarantorAddress: '',
  guarantorOccupation: '', guarantorMonthlyIncome: '',
  // Credit Profile
  creditScore: '',
  // KYC Verification
  aadhaarNumber: '', panNumber: '', kycStatus: 'Pending',
  kycDocuments: [],
  kycVerifiedBy: '', kycVerificationDate: '', kycExpiryDate: '', kycRemarks: '',
  // Branch & Assignment
  branchId: '', relationshipManagerId: '',
  // Loan Eligibility
  eligibilityStatus: 'Pending Assessment',
  eligibleLoanTypes: [],
  preApprovedAmount: '', dtiRatio: '', eligibilityNotes: '',
  // Status & Notes
  status: 'Active',
  internalNotes: '', tags: [],
  priorityFlag: false, doNotContact: false, lastContactedDate: '',
  // Meta
  createdAt: '', loans: 0, outstanding: '₹0',
};

const SEEDED = mockCustomers.map((c, i) => {
  const normOccupation = c.occupation === 'Government Employee' ? 'Professional'
    : c.occupation === 'Self-Employed' ? 'Self Employed' : c.occupation;
  const branchId = (mockBranches.find(b => b.name === c.branch) || mockBranches[0])?.id || 'BR-001';
  const isVerified = c.kyc === 'Verified';
  const kycDocuments = DEFAULT_KYC_DOCS.map(d => ({
    ...d,
    status: isVerified && (d.id === 'aadhaar' || d.id === 'pan') ? 'Verified'
      : isVerified && d.id === 'utility_bill' ? 'Verified'
      : 'Not Submitted',
    docNumber: d.id === 'pan' ? (c.pan || '') : '',
  }));
  return {
    ...BLANK,
    id: `CUS-${String(i + 1).padStart(5, '0')}`,
    fullName: c.name, mobileNumber: c.phone.replace(/[-\s]/g, ''),
    email: c.email, dob: c.dob, gender: c.gender,
    occupationType: normOccupation,
    monthlyIncome: parseIncomeNum(c.income),
    currentAddressLine: c.address, currentCity: c.city,
    currentState: c.state === 'MP' ? 'Madhya Pradesh' : c.state,
    sameAsCurrent: true,
    permanentAddressLine: c.address, permanentCity: c.city,
    permanentState: c.state === 'MP' ? 'Madhya Pradesh' : c.state,
    creditScore: String(c.creditScore || ''),
    panNumber: c.pan || '',
    kycStatus: isVerified ? 'Verified' : 'Pending',
    kycDocuments,
    kycVerifiedBy: isVerified ? 'Compliance Officer' : '',
    kycVerificationDate: isVerified ? c.joinedDate : '',
    branchId,
    eligibilityStatus: c.creditScore >= 650 ? 'Eligible' : 'Under Review',
    eligibleLoanTypes: c.creditScore >= 750
      ? ['Personal Loan', 'Gold Loan', 'Salary Loan']
      : c.creditScore >= 650 ? ['Personal Loan', 'Gold Loan'] : [],
    status: c.status || 'Active',
    createdAt: c.joinedDate,
    loans: c.loans || 0, outstanding: c.outstanding || '₹0',
  };
});

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(form) {
  const e = {};
  if (!form.fullName?.trim()) e.fullName = 'Full name is required';
  if (!form.mobileNumber?.trim()) e.mobileNumber = 'Mobile number is required';
  else if (!/^\d{10}$/.test(form.mobileNumber.replace(/[-\s]/g, ''))) e.mobileNumber = 'Must be 10 digits';
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
  if (form.aadhaarNumber && !/^\d{12}$/.test(form.aadhaarNumber.replace(/[-\s]/g, ''))) e.aadhaarNumber = 'Must be 12 digits';
  if (form.panNumber && !/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(form.panNumber)) e.panNumber = 'Invalid format (e.g. ABCDE1234F)';
  if (form.monthlyIncome && isNaN(Number(form.monthlyIncome))) e.monthlyIncome = 'Must be numeric';
  if (form.creditScore) {
    const cs = Number(form.creditScore);
    if (isNaN(cs) || cs < 300 || cs > 900) e.creditScore = 'Must be between 300 and 900';
  }
  if (form.currentPincode && !/^\d{6}$/.test(form.currentPincode)) e.currentPincode = 'Must be 6 digits';
  if (!form.sameAsCurrent && form.permanentPincode && !/^\d{6}$/.test(form.permanentPincode)) e.permanentPincode = 'Must be 6 digits';
  if (form.nomineeName?.trim()) {
    if (!form.nomineeMobile?.trim()) e.nomineeMobile = 'Mobile number is required';
    else if (!/^\d{10}$/.test(form.nomineeMobile.replace(/[-\s]/g, ''))) e.nomineeMobile = 'Must be 10 digits';
  } else if (form.nomineeMobile && !/^\d{10}$/.test(form.nomineeMobile.replace(/[-\s]/g, ''))) {
    e.nomineeMobile = 'Must be 10 digits';
  }
  if (form.guarantorName?.trim()) {
    if (!form.guarantorMobile?.trim()) e.guarantorMobile = 'Mobile number is required';
    else if (!/^\d{10}$/.test(form.guarantorMobile.replace(/[-\s]/g, ''))) e.guarantorMobile = 'Must be 10 digits';
  } else if (form.guarantorMobile && !/^\d{10}$/.test(form.guarantorMobile.replace(/[-\s]/g, ''))) {
    e.guarantorMobile = 'Must be 10 digits';
  }
  if (!form.branchId) e.branchId = 'Branch is required';
  return e;
}

function validateQuick(form) {
  const e = {};
  if (!form.fullName?.trim()) e.fullName = 'Full name is required';
  if (!form.mobileNumber?.trim()) e.mobileNumber = 'Mobile number is required';
  else if (!/^\d{10}$/.test(form.mobileNumber.replace(/[-\s]/g, ''))) e.mobileNumber = 'Must be 10 digits';
  if (!form.branchId) e.branchId = 'Branch is required';
  return e;
}

// ─── Shared Styles ────────────────────────────────────────────────────────────

const SS = {
  input: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' },
  label: { fontSize: 12, color: COLORS.muted, marginBottom: 5, display: 'block', fontWeight: 500 },
  error: { color: COLORS.red, fontSize: 11, marginTop: 4 },
  card: { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 },
  secHead: { fontSize: 10, fontWeight: 700, color: COLORS.muted, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${COLORS.border}` },
};

// ─── Shared Components ────────────────────────────────────────────────────────

function Badge({ label, colorFn }) {
  const c = colorFn(label);
  return (
    <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
      {String(label).toUpperCase()}
    </span>
  );
}

function YesNoToggle({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {[true, false].map(v => {
        const on = value === v;
        const color = v ? COLORS.green : COLORS.muted;
        return (
          <button key={String(v)} type="button" onClick={() => onChange(v)}
            style={{ padding: '6px 18px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: on ? 700 : 400, border: `1px solid ${on ? color : COLORS.border}`, background: on ? `${color}20` : 'transparent', color: on ? color : COLORS.muted }}>
            {v ? 'Yes' : 'No'}
          </button>
        );
      })}
    </div>
  );
}

function TabBar({ tabs, active, onChange, tabErrors = [] }) {
  return (
    <div style={{ display: 'flex', borderBottom: `1px solid ${COLORS.border}`, marginBottom: 24, gap: 0, overflowX: 'auto' }}>
      {tabs.map((tab, i) => {
        const isActive = active === i;
        const hasErr = tabErrors[i];
        return (
          <button key={tab} type="button" onClick={() => onChange(i)}
            style={{ padding: '10px 16px', fontSize: 12, fontWeight: isActive ? 700 : 400, border: 'none', cursor: 'pointer', borderBottom: isActive ? `2px solid ${COLORS.accent}` : '2px solid transparent', background: 'transparent', color: isActive ? COLORS.accent : COLORS.muted, display: 'flex', alignItems: 'center', gap: 6, marginBottom: -1, whiteSpace: 'nowrap', transition: 'color 0.15s', flexShrink: 0 }}>
            {tab}
            {hasErr && <span style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.red, display: 'inline-block', flexShrink: 0 }} />}
          </button>
        );
      })}
    </div>
  );
}

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  const base = { padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, fontSize: 12, cursor: 'pointer' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 16 }}>
      <button style={{ ...base, opacity: page === 1 ? 0.4 : 1 }} disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {pages.map(p => (
        <button key={p} onClick={() => onChange(p)} style={{ ...base, background: p === page ? 'rgba(245,158,11,0.16)' : 'transparent', color: p === page ? COLORS.accent : COLORS.subtle, borderColor: p === page ? COLORS.accent : COLORS.border, fontWeight: p === page ? 700 : 400 }}>{p}</button>
      ))}
      <button style={{ ...base, opacity: page === total ? 0.4 : 1 }} disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

function SearchableSelect({ value, onChange, options, placeholder, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setQuery(''); } };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const filtered = options.filter(o => o.label.toLowerCase().includes(query.toLowerCase()));
  const sel = options.find(o => o.id === value);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div onClick={() => setOpen(o => !o)}
        style={{ ...SS.input, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: error ? COLORS.red : COLORS.border }}>
        <span style={{ color: sel ? COLORS.text : COLORS.muted }}>{sel ? sel.label : (placeholder || 'Select…')}</span>
        <span style={{ color: COLORS.muted, fontSize: 11, marginLeft: 6 }}>▾</span>
      </div>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 300, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 8, maxHeight: 220, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          <div style={{ padding: '8px 10px', borderBottom: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
            <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search…"
              style={{ width: '100%', background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '6px 10px', color: COLORS.text, fontSize: 12, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.map(o => (
              <div key={o.id} onClick={() => { onChange(o.id); setOpen(false); setQuery(''); }}
                style={{ padding: '9px 14px', cursor: 'pointer', fontSize: 13, color: o.id === value ? COLORS.accent : COLORS.text, background: o.id === value ? 'rgba(245,158,11,0.08)' : 'transparent', fontWeight: o.id === value ? 600 : 400 }}
                onMouseEnter={e => { if (o.id !== value) e.currentTarget.style.background = COLORS.surface; }}
                onMouseLeave={e => { e.currentTarget.style.background = o.id === value ? 'rgba(245,158,11,0.08)' : 'transparent'; }}>
                {o.label}
              </div>
            ))}
            {filtered.length === 0 && <div style={{ padding: '12px 14px', color: COLORS.muted, fontSize: 12 }}>No results</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function ConfirmModal({ name, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)' }}>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 32, width: 380, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>⚠</div>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text, marginBottom: 8 }}>Delete Customer?</div>
          <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.6 }}>
            <strong style={{ color: COLORS.text }}>{name}</strong> will be permanently removed. This action cannot be undone.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: 11, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: 11, borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── KYC Document Row ────────────────────────────────────────────────────────

function KycDocRow({ doc, onUpdate, readonly }) {
  const sc = kycDocStatusColor(doc.status);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 150px 1fr auto', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 8, background: doc.status === 'Verified' ? 'rgba(16,185,129,0.04)' : doc.status === 'Rejected' ? 'rgba(239,68,68,0.04)' : COLORS.surface, border: `1px solid ${doc.status === 'Verified' ? 'rgba(16,185,129,0.2)' : doc.status === 'Rejected' ? 'rgba(239,68,68,0.2)' : COLORS.border}` }}>
      <div>
        <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{doc.name}</div>
      </div>
      {readonly ? (
        <div style={{ fontSize: 13, color: doc.docNumber ? COLORS.text : COLORS.muted, fontFamily: doc.docNumber ? 'monospace' : 'inherit' }}>{doc.docNumber || '—'}</div>
      ) : (
        <input value={doc.docNumber} onChange={e => onUpdate(doc.id, 'docNumber', e.target.value)}
          placeholder="Document number" style={{ ...SS.input, fontSize: 12, padding: '7px 10px' }} />
      )}
      {readonly ? (
        <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, letterSpacing: '0.04em' }}>{doc.status.toUpperCase()}</span>
      ) : (
        <select value={doc.status} onChange={e => onUpdate(doc.id, 'status', e.target.value)}
          style={{ ...SS.input, fontSize: 12, padding: '7px 10px', cursor: 'pointer', color: sc.text, borderColor: sc.text + '44' }}>
          {KYC_DOC_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      )}
      {readonly ? (
        <div style={{ fontSize: 12, color: COLORS.muted }}>{doc.remarks || '—'}</div>
      ) : (
        <input value={doc.remarks} onChange={e => onUpdate(doc.id, 'remarks', e.target.value)}
          placeholder="Remarks…" style={{ ...SS.input, fontSize: 12, padding: '7px 10px' }} />
      )}
      {!readonly && (
        <div style={{ width: 36, height: 36, borderRadius: 7, background: COLORS.card, border: `1px dashed ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', title: 'Simulate upload', flexShrink: 0 }}
          title="Upload document">
          <span style={{ fontSize: 14, color: COLORS.muted }}>↑</span>
        </div>
      )}
    </div>
  );
}

// ─── Form Field (module-level — prevents focus loss on every keystroke) ────────

const CustomerFormCtx = React.createContext({});

function Field({ label, k, type = 'text', opts, req, digits }) {
  const { form, errors, set } = React.useContext(CustomerFormCtx);
  const isNumericType = type === 'number';
  const resolvedType = (digits || isNumericType) ? 'text' : type;
  const inputMode = digits ? 'numeric' : isNumericType ? 'decimal' : undefined;

  const handleChange = (e) => {
    let v = e.target.value;
    if (digits) v = v.replace(/[^0-9]/g, '');
    else if (isNumericType) v = v.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    set(k, v);
  };

  return (
    <div>
      <label style={SS.label}>{label}{req && <span style={{ color: COLORS.red, marginLeft: 3 }}>*</span>}</label>
      {opts ? (
        <select value={form[k] || ''} onChange={e => set(k, e.target.value)}
          style={{ ...SS.input, cursor: 'pointer', borderColor: errors[k] ? COLORS.red : COLORS.border }}>
          <option value="">— Select —</option>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={resolvedType} inputMode={inputMode} value={form[k] || ''} onChange={handleChange}
          style={{ ...SS.input, borderColor: errors[k] ? COLORS.red : COLORS.border }} />
      )}
      {errors[k] && <div style={SS.error}>{errors[k]}</div>}
    </div>
  );
}

// ─── Quick Registration Form ──────────────────────────────────────────────────

function QuickRegistrationForm({ onSave, onSwitchToFull }) {
  const [form, setForm] = useState({ fullName: '', mobileNumber: '', occupationType: '', branchId: '', status: 'Active' });
  const [errors, setErrors] = useState({});

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => { const n = { ...e }; delete n[k]; return n; }); };
  const branchOptions = mockBranches.filter(b => b.status === 'Active').map(b => ({ id: b.id, label: `${b.name} — ${b.city}` }));

  const handleQuickSave = () => {
    const errs = validateQuick(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave(form);
  };

  return (
    <CustomerFormCtx.Provider value={{ form, errors, set }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ padding: '12px 16px', borderRadius: 8, background: 'rgba(245,158,11,0.06)', border: `1px solid rgba(245,158,11,0.2)`, fontSize: 13, color: COLORS.muted }}>
        Enter the minimum required information to register a customer quickly. You can complete the profile later.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="Full Name" k="fullName" req />
        <Field label="Mobile Number" k="mobileNumber" req digits />
        <div>
          <label style={SS.label}>Occupation Type</label>
          <select value={form.occupationType} onChange={e => set('occupationType', e.target.value)}
            style={{ ...SS.input, cursor: 'pointer' }}>
            <option value="">— Select —</option>
            {OCCUPATION_TYPES.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label style={SS.label}>Branch <span style={{ color: COLORS.red }}>*</span></label>
          <SearchableSelect value={form.branchId} onChange={v => set('branchId', v)} options={branchOptions} placeholder="Select branch…" error={!!errors.branchId} />
          {errors.branchId && <div style={SS.error}>{errors.branchId}</div>}
        </div>
      </div>
      <div>
        <label style={SS.label}>Status</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {CUSTOMER_STATUSES.map(s => {
            const on = form.status === s;
            const color = s === 'Active' ? COLORS.green : s === 'Blacklisted' ? COLORS.red : COLORS.muted;
            return (
              <button key={s} type="button" onClick={() => set('status', s)}
                style={{ padding: '7px 18px', borderRadius: 7, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? color : COLORS.border}`, background: on ? `${color}20` : 'transparent', color: on ? color : COLORS.muted }}>
                {s}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: `1px solid ${COLORS.border}` }}>
        <button type="button" onClick={onSwitchToFull}
          style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>
          Fill Complete Profile →
        </button>
        <button type="button" onClick={handleQuickSave}
          style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
          Quick Register
        </button>
      </div>
    </div>
    </CustomerFormCtx.Provider>
  );
}

// ─── Customer Form ────────────────────────────────────────────────────────────

function CustomerForm({ initial, mode, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...BLANK,
    kycDocuments: DEFAULT_KYC_DOCS.map(d => ({ ...d })),
    ...initial,
    kycDocuments: (initial?.kycDocuments && initial.kycDocuments.length) ? initial.kycDocuments : DEFAULT_KYC_DOCS.map(d => ({ ...d })),
  }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [regMode, setRegMode] = useState('full');

  const set = (k, v) => {
    setForm(f => {
      const next = { ...f, [k]: v };
      if (k === 'sameAsCurrent' && v) {
        next.permanentAddressLine = f.currentAddressLine;
        next.permanentCity = f.currentCity;
        next.permanentState = f.currentState;
        next.permanentPincode = f.currentPincode;
      }
      const addrMap = { currentAddressLine: 'permanentAddressLine', currentCity: 'permanentCity', currentState: 'permanentState', currentPincode: 'permanentPincode' };
      if (f.sameAsCurrent && addrMap[k]) next[addrMap[k]] = v;
      return next;
    });
    if (submitted) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const updateKycDoc = (docId, field, value) => {
    setForm(f => ({
      ...f,
      kycDocuments: f.kycDocuments.map(d => d.id === docId ? { ...d, [field]: value } : d),
    }));
  };

  const toggleMulti = (k, val) => {
    setForm(f => {
      const arr = f[k] || [];
      return { ...f, [k]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] };
    });
  };

  const handleSave = () => {
    const errs = validate(form);
    setSubmitted(true);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstBad = TAB_FIELDS.findIndex(fields => fields.some(f => errs[f]));
      if (firstBad >= 0) setActiveTab(firstBad);
      return;
    }
    onSave(form);
  };

  const tabErrors = TAB_FIELDS.map(fields => fields.some(f => errors[f]));
  const risk = calcRisk(form.creditScore);
  const rbc = riskBadgeColor(risk);
  const scoreNum = Number(form.creditScore);
  const maxLoan = maxLoanEstimate(form.monthlyIncome);
  const branchOptions = mockBranches.filter(b => b.status === 'Active').map(b => ({ id: b.id, label: `${b.name} — ${b.city}` }));
  const empOptions = [{ id: '', label: 'Not Assigned' }, ...mockEmployees.filter(e => e.status === 'Active').map(e => ({ id: e.id, label: `${e.name} (${e.role})` }))];

  // KYC summary stats
  const kycDocs = form.kycDocuments || [];
  const kycVerifiedCount = kycDocs.filter(d => d.status === 'Verified').length;
  const kycRejectedCount = kycDocs.filter(d => d.status === 'Rejected').length;
  const kycByCategory = KYC_DOCUMENTS_CONFIG.reduce((acc, cfg) => {
    if (!acc[cfg.category]) acc[cfg.category] = [];
    const doc = kycDocs.find(d => d.id === cfg.id) || { ...DEFAULT_KYC_DOCS.find(d => d.id === cfg.id) };
    acc[cfg.category].push(doc);
    return acc;
  }, {});

  return (
    <CustomerFormCtx.Provider value={{ form, errors, set }}>
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={onCancel} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>{mode === 'create' ? 'New Customer' : `Edit: ${initial?.fullName || ''}`}</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 3 }}>{mode === 'create' ? 'Register a new customer profile' : 'Update customer information'}</div>
          </div>
        </div>
        {regMode === 'full' && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onCancel} style={{ padding: '10px 20px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
            <button onClick={handleSave} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
              {mode === 'create' ? 'Create Customer' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {mode === 'create' && (
        <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: COLORS.surface, borderRadius: 10, padding: 4, width: 'fit-content', border: `1px solid ${COLORS.border}` }}>
          {[['quick', 'Quick Registration'], ['full', 'Complete Profile']].map(([m, label]) => (
            <button key={m} type="button" onClick={() => setRegMode(m)}
              style={{ padding: '8px 20px', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: regMode === m ? 700 : 400, background: regMode === m ? COLORS.accent : 'transparent', color: regMode === m ? '#000' : COLORS.muted, transition: 'all 0.15s' }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {mode === 'create' && regMode === 'quick' && (
        <div style={SS.card}>
          <QuickRegistrationForm onSave={onSave} onSwitchToFull={() => setRegMode('full')} />
        </div>
      )}

      {regMode === 'full' && (
        <>
          <div style={SS.card}>
            <TabBar tabs={FORM_TABS} active={activeTab} onChange={setActiveTab} tabErrors={tabErrors} />

            {/* ── Tab 0: Personal ─────────────────────────────────── */}
            {activeTab === 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={SS.label}>Customer ID</label>
                  <div style={{ ...SS.input, color: COLORS.muted, background: COLORS.bg, fontFamily: 'monospace' }}>{form.id || 'Auto-generated on save'}</div>
                </div>
                <Field label="Full Name" k="fullName" req />
                <Field label="Mobile Number" k="mobileNumber" req digits />
                <Field label="Alternate Mobile" k="alternateMobile" digits />
                <Field label="Email Address" k="email" type="email" />
                <Field label="Date of Birth" k="dob" type="date" />
                <Field label="Gender" k="gender" opts={GENDER_OPTIONS} />
                <Field label="Marital Status" k="maritalStatus" opts={MARITAL_OPTIONS} />
              </div>
            )}

            {/* ── Tab 1: Address ──────────────────────────────────── */}
            {activeTab === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.subtle, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 3, height: 13, borderRadius: 2, background: COLORS.accent, display: 'inline-block' }} />
                    Current Address
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div style={{ gridColumn: '1 / -1' }}><Field label="Address Line" k="currentAddressLine" /></div>
                    <Field label="City" k="currentCity" />
                    <div>
                      <label style={SS.label}>State</label>
                      <select value={form.currentState || ''} onChange={e => set('currentState', e.target.value)} style={{ ...SS.input, cursor: 'pointer' }}>
                        <option value="">— Select State —</option>
                        {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <Field label="Pincode" k="currentPincode" digits />
                  </div>
                </div>
                <div style={{ borderTop: `1px dashed ${COLORS.border}` }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.subtle, textTransform: 'uppercase', letterSpacing: 0.8, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 13, borderRadius: 2, background: COLORS.blue, display: 'inline-block' }} />
                      Permanent Address
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: form.sameAsCurrent ? COLORS.accent : COLORS.muted }}>
                      <input type="checkbox" checked={!!form.sameAsCurrent} onChange={e => set('sameAsCurrent', e.target.checked)} style={{ width: 14, height: 14, cursor: 'pointer', accentColor: COLORS.accent }} />
                      Same as Current Address
                    </label>
                  </div>
                  {form.sameAsCurrent ? (
                    <div style={{ padding: '12px 16px', borderRadius: 8, background: COLORS.surface, border: `1px dashed ${COLORS.border}`, fontSize: 13, color: COLORS.muted }}>
                      Permanent address is the same as current address.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div style={{ gridColumn: '1 / -1' }}><Field label="Address Line" k="permanentAddressLine" /></div>
                      <Field label="City" k="permanentCity" />
                      <div>
                        <label style={SS.label}>State</label>
                        <select value={form.permanentState || ''} onChange={e => set('permanentState', e.target.value)} style={{ ...SS.input, cursor: 'pointer' }}>
                          <option value="">— Select State —</option>
                          {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <Field label="Pincode" k="permanentPincode" digits />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Tab 2: Employment ───────────────────────────────── */}
            {activeTab === 2 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Occupation Type" k="occupationType" opts={OCCUPATION_TYPES} />
                <Field label="Company / Business Name" k="companyName" />
                <Field label="Designation / Job Title" k="designation" />
                <Field label="Monthly Income (₹)" k="monthlyIncome" type="number" />
                <Field label="Work Experience (Months)" k="workExperience" digits />
              </div>
            )}

            {/* ── Tab 3: Bank Details ─────────────────────────────── */}
            {activeTab === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <div style={SS.secHead}>Bank Account Information</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Account Holder Name" k="bankAccountHolderName" />
                    <Field label="Bank Name" k="bankName" />
                    <Field label="Account Number" k="bankAccountNumber" digits />
                    <Field label="IFSC Code" k="bankIfscCode" />
                    <Field label="Branch Name" k="bankBranchName" />
                    <Field label="UPI ID" k="upiId" />
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab 4: Nominee Details ───────────────────────────── */}
            {activeTab === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <div style={SS.secHead}>Nominee Information</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Nominee Name" k="nomineeName" />
                    <Field label="Relationship" k="nomineeRelationship" />
                    <Field label="Mobile Number" k="nomineeMobile" req={!!form.nomineeName} digits />
                    <div style={{ gridColumn: '1 / -1' }}><Field label="Address" k="nomineeAddress" /></div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab 5: Guarantor Information ─────────────────────── */}
            {activeTab === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <div style={SS.secHead}>Guarantor Details</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Guarantor Name" k="guarantorName" />
                    <Field label="Relationship" k="guarantorRelationship" />
                    <Field label="Mobile Number" k="guarantorMobile" req={!!form.guarantorName} digits />
                    <Field label="Occupation" k="guarantorOccupation" />
                    <Field label="Monthly Income (₹)" k="guarantorMonthlyIncome" type="number" />
                    <div style={{ gridColumn: '1 / -1' }}><Field label="Address" k="guarantorAddress" /></div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab 6: Credit Profile ───────────────────────────── */}
            {activeTab === 6 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div>
                  <div style={SS.secHead}>CIBIL Score</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Credit Score (300–900)" k="creditScore" digits />
                    <div>
                      <label style={SS.label}>Risk Level (Auto Calculated)</label>
                      <div style={{ ...SS.input, display: 'flex', alignItems: 'center', gap: 10, background: COLORS.bg }}>
                        {risk ? (
                          <>
                            <span style={{ background: rbc.bg, color: rbc.text, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>{risk.toUpperCase()} RISK</span>
                            <span style={{ fontSize: 12, color: COLORS.muted }}>{risk === 'Low' ? '750+' : risk === 'Medium' ? '650–749' : '< 650'}</span>
                          </>
                        ) : <span style={{ color: COLORS.muted, fontSize: 13 }}>Enter a credit score</span>}
                      </div>
                    </div>
                  </div>
                  {scoreNum >= 300 && scoreNum <= 900 && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>
                        <span>300</span><span>500</span><span>650</span><span>750</span><span>900</span>
                      </div>
                      <div style={{ height: 6, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${((scoreNum - 300) / 600) * 100}%`, background: rbc.text, borderRadius: 3, transition: 'width 0.3s ease' }} />
                      </div>
                    </div>
                  )}
                </div>
                <div style={{ padding: '16px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Score Interpretation</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                    {[['750 – 900', 'Excellent / Low Risk', COLORS.green], ['650 – 749', 'Fair / Medium Risk', COLORS.accent], ['300 – 649', 'Poor / High Risk', COLORS.red]].map(([r, l, col]) => (
                      <div key={r} style={{ borderLeft: `3px solid ${col}`, paddingLeft: 10 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: col }}>{r}</div>
                        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab 7: KYC Verification ─────────────────────────── */}
            {activeTab === 7 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Identity numbers + overall status */}
                <div>
                  <div style={SS.secHead}>Identity Numbers</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={SS.label}>Aadhaar Number (12 digits)</label>
                      <input type="text" inputMode="numeric" value={form.aadhaarNumber || ''} onChange={e => set('aadhaarNumber', e.target.value.replace(/[^0-9]/g, ''))}
                        style={{ ...SS.input, borderColor: errors.aadhaarNumber ? COLORS.red : COLORS.border }} placeholder="XXXX XXXX XXXX" />
                      {errors.aadhaarNumber && <div style={SS.error}>{errors.aadhaarNumber}</div>}
                    </div>
                    <div>
                      <label style={SS.label}>PAN Number (e.g. ABCDE1234F)</label>
                      <input value={form.panNumber || ''} onChange={e => set('panNumber', e.target.value.toUpperCase())}
                        style={{ ...SS.input, borderColor: errors.panNumber ? COLORS.red : COLORS.border }} placeholder="ABCDE1234F" />
                      {errors.panNumber && <div style={SS.error}>{errors.panNumber}</div>}
                    </div>
                    <div>
                      <label style={SS.label}>Overall KYC Status</label>
                      <select value={form.kycStatus || 'Pending'} onChange={e => set('kycStatus', e.target.value)}
                        style={{ ...SS.input, cursor: 'pointer' }}>
                        {KYC_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* KYC progress summary */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                  {[
                    { label: 'Total Documents', value: kycDocs.length, color: COLORS.accent },
                    { label: 'Verified', value: kycVerifiedCount, color: COLORS.green },
                    { label: 'Pending / Review', value: kycDocs.filter(d => d.status === 'Submitted' || d.status === 'Under Review').length, color: COLORS.blue },
                    { label: 'Rejected', value: kycRejectedCount, color: kycRejectedCount > 0 ? COLORS.red : COLORS.muted },
                  ].map(s => (
                    <div key={s.label} style={{ padding: '10px 14px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                      <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Document table header */}
                <div>
                  <div style={SS.secHead}>Document Verification</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 150px 1fr auto', gap: 10, padding: '4px 12px', marginBottom: 6 }}>
                    {['Document', 'Document Number', 'Status', 'Remarks', ''].map((h, i) => (
                      <div key={i} style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7 }}>{h}</div>
                    ))}
                  </div>

                  {/* Grouped by category */}
                  {Object.entries(kycByCategory).map(([cat, docs]) => (
                    <div key={cat} style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.subtle, letterSpacing: 0.5, marginBottom: 8, paddingLeft: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 3, height: 11, borderRadius: 2, background: cat === 'Identity Proof' ? COLORS.blue : COLORS.purple, display: 'inline-block' }} />
                        {cat}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {docs.map(doc => <KycDocRow key={doc.id} doc={doc} onUpdate={updateKycDoc} readonly={false} />)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Verification summary */}
                <div>
                  <div style={SS.secHead}>Verification Summary</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 14 }}>
                    <div>
                      <label style={SS.label}>Verified By (Officer Name)</label>
                      <input value={form.kycVerifiedBy || ''} onChange={e => set('kycVerifiedBy', e.target.value)} style={SS.input} placeholder="Enter officer name" />
                    </div>
                    <div>
                      <label style={SS.label}>Verification Date</label>
                      <input type="date" value={form.kycVerificationDate || ''} onChange={e => set('kycVerificationDate', e.target.value)} style={SS.input} />
                    </div>
                    <div>
                      <label style={SS.label}>KYC Expiry Date</label>
                      <input type="date" value={form.kycExpiryDate || ''} onChange={e => set('kycExpiryDate', e.target.value)} style={SS.input} />
                    </div>
                  </div>
                  <div>
                    <label style={SS.label}>KYC Remarks</label>
                    <textarea value={form.kycRemarks || ''} onChange={e => set('kycRemarks', e.target.value)} rows={3}
                      style={{ ...SS.input, resize: 'vertical', minHeight: 80 }} placeholder="Any remarks on the KYC verification process…" />
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab 8: Branch & Assignment ──────────────────────── */}
            {activeTab === 8 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={SS.label}>Branch <span style={{ color: COLORS.red }}>*</span></label>
                    <SearchableSelect value={form.branchId} onChange={v => set('branchId', v)} options={branchOptions} placeholder="Search and select branch…" error={!!errors.branchId} />
                    {errors.branchId && <div style={SS.error}>{errors.branchId}</div>}
                  </div>
                  <div>
                    <label style={SS.label}>Relationship Manager / Loan Officer</label>
                    <SearchableSelect value={form.relationshipManagerId} onChange={v => set('relationshipManagerId', v)} options={empOptions} placeholder="Search and assign…" />
                  </div>
                </div>
                {form.branchId && (() => {
                  const br = mockBranches.find(b => b.id === form.branchId);
                  return br ? (
                    <div style={{ padding: '14px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}`, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
                      {[['Branch', br.name], ['City', br.city], ['State', br.state], ['Manager', br.manager]].map(([l, v]) => (
                        <div key={l}>
                          <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 3 }}>{l}</div>
                          <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  ) : null;
                })()}
              </div>
            )}

            {/* ── Tab 9: Loan Eligibility Snapshot ────────────────── */}
            {activeTab === 9 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {[
                    { label: 'Max Loan Estimate', value: maxLoan ? fmtIncome(maxLoan) : '—', sub: maxLoan ? '60× monthly income' : 'Enter income to compute', color: COLORS.accent },
                    { label: 'Risk Category', value: risk || '—', sub: risk ? (risk === 'Low' ? 'Score 750+' : risk === 'Medium' ? '650–749' : 'Below 650') : 'Enter CIBIL score', color: risk ? riskBadgeColor(risk).text : COLORS.muted },
                    { label: 'KYC Status', value: form.kycStatus || '—', sub: 'Current KYC verification state', color: kycStatusColor(form.kycStatus).text },
                  ].map(s => (
                    <div key={s.label} style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>{s.label}</div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{s.sub}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={SS.secHead}>Eligible Loan Types</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {ELIGIBLE_LOAN_TYPES.map(lt => {
                      const on = (form.eligibleLoanTypes || []).includes(lt);
                      return (
                        <button key={lt} type="button" onClick={() => toggleMulti('eligibleLoanTypes', lt)}
                          style={{ padding: '7px 14px', borderRadius: 7, fontSize: 12, cursor: 'pointer', fontWeight: on ? 700 : 400, border: `1px solid ${on ? COLORS.blue : COLORS.border}`, background: on ? 'rgba(59,130,246,0.12)' : 'transparent', color: on ? COLORS.blue : COLORS.muted }}>
                          {on && '✓ '}{lt}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={SS.label}>Eligibility Status</label>
                    <select value={form.eligibilityStatus || ''} onChange={e => set('eligibilityStatus', e.target.value)} style={{ ...SS.input, cursor: 'pointer' }}>
                      <option value="">— Select —</option>
                      {ELIGIBILITY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={SS.label}>Pre-Approved Amount (₹)</label>
                    <input type="number" value={form.preApprovedAmount || ''} onChange={e => set('preApprovedAmount', e.target.value)} style={SS.input} placeholder="Enter if applicable" />
                  </div>
                  <div>
                    <label style={SS.label}>DTI Ratio (%)</label>
                    <input type="number" value={form.dtiRatio || ''} onChange={e => set('dtiRatio', e.target.value)} style={SS.input} placeholder="Debt-to-income ratio" />
                  </div>
                </div>
                <div>
                  <label style={SS.label}>Eligibility Notes</label>
                  <textarea value={form.eligibilityNotes || ''} onChange={e => set('eligibilityNotes', e.target.value)} rows={3}
                    style={{ ...SS.input, resize: 'vertical', minHeight: 80 }} placeholder="Any remarks about eligibility assessment…" />
                </div>
              </div>
            )}

            {/* ── Tab 10: Status & Notes ───────────────────────────── */}
            {activeTab === 10 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <div style={SS.secHead}>Customer Status</div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {CUSTOMER_STATUSES.map(s => {
                      const on = form.status === s;
                      const color = s === 'Active' ? COLORS.green : s === 'Blacklisted' ? COLORS.red : COLORS.muted;
                      return (
                        <button key={s} type="button" onClick={() => set('status', s)}
                          style={{ padding: '9px 24px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? color : COLORS.border}`, background: on ? `${color}20` : 'transparent', color: on ? color : COLORS.muted }}>
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <div style={SS.secHead}>Flags</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                      <div>
                        <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>Priority Flag</div>
                        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>Mark as high-priority customer</div>
                      </div>
                      <YesNoToggle value={form.priorityFlag} onChange={v => set('priorityFlag', v)} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                      <div>
                        <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>Do Not Contact</div>
                        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>Exclude from outreach campaigns</div>
                      </div>
                      <YesNoToggle value={form.doNotContact} onChange={v => set('doNotContact', v)} />
                    </div>
                  </div>
                </div>
                <div>
                  <div style={SS.secHead}>Tags</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {PRESET_TAGS.map(tag => {
                      const on = (form.tags || []).includes(tag);
                      return (
                        <button key={tag} type="button" onClick={() => toggleMulti('tags', tag)}
                          style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontWeight: on ? 700 : 400, border: `1px solid ${on ? COLORS.purple : COLORS.border}`, background: on ? 'rgba(139,92,246,0.12)' : 'transparent', color: on ? COLORS.purple : COLORS.muted }}>
                          {on && '✓ '}{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={SS.label}>Last Contacted Date</label>
                    <input type="date" value={form.lastContactedDate || ''} onChange={e => set('lastContactedDate', e.target.value)} style={SS.input} />
                  </div>
                </div>
                <div>
                  <label style={SS.label}>Internal Notes</label>
                  <textarea value={form.internalNotes || ''} onChange={e => set('internalNotes', e.target.value)} rows={4}
                    style={{ ...SS.input, resize: 'vertical', minHeight: 90 }} placeholder="Internal remarks, follow-up notes, or observations…" />
                </div>
              </div>
            )}
          </div>

          {/* Tab footer navigation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <button type="button" onClick={() => setActiveTab(t => Math.max(0, t - 1))} disabled={activeTab === 0}
              style={{ padding: '9px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: activeTab === 0 ? COLORS.border : COLORS.muted, cursor: activeTab === 0 ? 'not-allowed' : 'pointer', fontSize: 13 }}>
              ← Previous
            </button>
            <div style={{ display: 'flex', gap: 5 }}>
              {FORM_TABS.map((_, i) => (
                <span key={i} onClick={() => setActiveTab(i)}
                  style={{ width: i === activeTab ? 22 : 8, height: 8, borderRadius: 4, background: i === activeTab ? COLORS.accent : tabErrors[i] ? COLORS.red : COLORS.border, cursor: 'pointer', transition: 'all 0.2s' }} />
              ))}
            </div>
            {activeTab < FORM_TABS.length - 1 ? (
              <button type="button" onClick={() => setActiveTab(t => t + 1)}
                style={{ padding: '9px 22px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'rgba(245,158,11,0.1)', color: COLORS.accent, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                Next →
              </button>
            ) : (
              <button type="button" onClick={handleSave}
                style={{ padding: '9px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                {mode === 'create' ? 'Create Customer' : 'Save Changes'}
              </button>
            )}
          </div>

          {submitted && Object.keys(errors).length > 0 && (
            <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: `1px solid ${COLORS.red}`, color: COLORS.red, fontSize: 13 }}>
              ⚠ Fix {Object.keys(errors).length} validation error{Object.keys(errors).length > 1 ? 's' : ''} — tabs with errors are marked with a red dot.
            </div>
          )}
        </>
      )}
    </div>
    </CustomerFormCtx.Provider>
  );
}

// ─── Customer Detail ──────────────────────────────────────────────────────────

function CustomerDetail({ customer, onBack, onEdit, onDelete }) {
  const [activeTab, setActiveTab] = useState(0);

  const risk = calcRisk(customer.creditScore);
  const score = Number(customer.creditScore) || 0;
  const branch = mockBranches.find(b => b.id === customer.branchId);
  const manager = mockEmployees.find(e => e.id === customer.relationshipManagerId);
  const initials = (customer.fullName || '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const maxLoan = maxLoanEstimate(customer.monthlyIncome);

  const kycDocs = (customer.kycDocuments && customer.kycDocuments.length) ? customer.kycDocuments : DEFAULT_KYC_DOCS;
  const kycVerifiedCount = kycDocs.filter(d => d.status === 'Verified').length;
  const kycByCategory = KYC_DOCUMENTS_CONFIG.reduce((acc, cfg) => {
    if (!acc[cfg.category]) acc[cfg.category] = [];
    const doc = kycDocs.find(d => d.id === cfg.id) || DEFAULT_KYC_DOCS.find(d => d.id === cfg.id);
    acc[cfg.category].push(doc);
    return acc;
  }, {});

  const InfoRow = ({ label, value }) => (
    <div>
      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{value || '—'}</div>
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>Customer Profile</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3, fontFamily: 'monospace' }}>{customer.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onEdit} style={{ padding: '9px 20px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
          <button onClick={() => onDelete(customer)} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: 18 }}>
        {/* Left sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...SS.card, textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ width: 68, height: 68, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#000', margin: '0 auto 14px' }}>
              {initials || '?'}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text }}>{customer.fullName}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3 }}>{customer.occupationType || 'Customer'}</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center' }}>
              <Badge label={customer.status} colorFn={custStatusColor} />
              {risk && <Badge label={`${risk} Risk`} colorFn={riskBadgeColor} />}
              <Badge label={customer.kycStatus} colorFn={kycStatusColor} />
              {customer.eligibilityStatus && <Badge label={customer.eligibilityStatus} colorFn={eligibilityStatusColor} />}
            </div>
            {(customer.priorityFlag || customer.doNotContact) && (
              <div style={{ marginTop: 12, display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                {customer.priorityFlag && <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.accent, background: 'rgba(245,158,11,0.1)', border: `1px solid rgba(245,158,11,0.25)`, borderRadius: 6, padding: '2px 8px' }}>PRIORITY</span>}
                {customer.doNotContact && <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.red, background: 'rgba(239,68,68,0.1)', border: `1px solid rgba(239,68,68,0.25)`, borderRadius: 6, padding: '2px 8px' }}>DNC</span>}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ ...SS.card, textAlign: 'center', padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>LOANS</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>{customer.loans || 0}</div>
            </div>
            <div style={{ ...SS.card, textAlign: 'center', padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>CIBIL</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: score >= 750 ? COLORS.green : score >= 650 ? COLORS.accent : score > 0 ? COLORS.red : COLORS.muted }}>{score || '—'}</div>
            </div>
          </div>

          {/* KYC mini-card */}
          <div style={SS.card}>
            <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>KYC Progress</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ flex: 1, height: 5, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${Math.round((kycVerifiedCount / kycDocs.length) * 100)}%`, height: '100%', background: COLORS.green, borderRadius: 3, transition: 'width 0.3s' }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.green, flexShrink: 0 }}>{kycVerifiedCount}/{kycDocs.length}</div>
            </div>
            <div style={{ fontSize: 11, color: COLORS.muted }}>documents verified</div>
          </div>

          {(customer.tags || []).length > 0 && (
            <div style={SS.card}>
              <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Tags</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {customer.tags.map(t => <span key={t} style={{ fontSize: 11, fontWeight: 600, color: COLORS.purple, background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', borderRadius: 20, padding: '3px 10px' }}>{t}</span>)}
              </div>
            </div>
          )}
        </div>

        {/* Right — tabs */}
        <div style={SS.card}>
          <TabBar tabs={FORM_TABS} active={activeTab} onChange={setActiveTab} />

          {/* Tab 0 - Personal */}
          {activeTab === 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
              <InfoRow label="Customer ID" value={customer.id} />
              <InfoRow label="Mobile Number" value={customer.mobileNumber} />
              <InfoRow label="Alternate Mobile" value={customer.alternateMobile} />
              <InfoRow label="Email Address" value={customer.email} />
              <InfoRow label="Date of Birth" value={customer.dob} />
              <InfoRow label="Gender" value={customer.gender} />
              <InfoRow label="Marital Status" value={customer.maritalStatus} />
              <InfoRow label="Customer Since" value={customer.createdAt} />
            </div>
          )}

          {/* Tab 1 - Address */}
          {activeTab === 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 3, height: 12, borderRadius: 2, background: COLORS.accent, display: 'inline-block' }} />Current Address
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <InfoRow label="Address Line" value={customer.currentAddressLine} />
                  <InfoRow label="City" value={customer.currentCity} />
                  <InfoRow label="State" value={customer.currentState} />
                  <InfoRow label="Pincode" value={customer.currentPincode} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 3, height: 12, borderRadius: 2, background: COLORS.blue, display: 'inline-block' }} />Permanent Address
                </div>
                {customer.sameAsCurrent ? (
                  <div style={{ fontSize: 13, color: COLORS.muted, fontStyle: 'italic' }}>Same as current address</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <InfoRow label="Address Line" value={customer.permanentAddressLine} />
                    <InfoRow label="City" value={customer.permanentCity} />
                    <InfoRow label="State" value={customer.permanentState} />
                    <InfoRow label="Pincode" value={customer.permanentPincode} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2 - Employment */}
          {activeTab === 2 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
              <InfoRow label="Occupation Type" value={customer.occupationType} />
              <InfoRow label="Company / Business" value={customer.companyName} />
              <InfoRow label="Designation" value={customer.designation} />
              <InfoRow label="Monthly Income" value={customer.monthlyIncome ? fmtIncome(customer.monthlyIncome) : null} />
              <InfoRow label="Work Experience" value={customer.workExperience ? `${customer.workExperience} months` : null} />
            </div>
          )}

          {/* Tab 3 - Bank Details */}
          {activeTab === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={SS.secHead}>Bank Account Information</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <InfoRow label="Account Holder Name" value={customer.bankAccountHolderName} />
                <InfoRow label="Bank Name" value={customer.bankName} />
                <InfoRow label="Account Number" value={customer.bankAccountNumber} />
                <InfoRow label="IFSC Code" value={customer.bankIfscCode} />
                <InfoRow label="Branch Name" value={customer.bankBranchName} />
                <InfoRow label="UPI ID" value={customer.upiId} />
              </div>
            </div>
          )}

          {/* Tab 4 - Nominee Details */}
          {activeTab === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={SS.secHead}>Nominee Information</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <InfoRow label="Nominee Name" value={customer.nomineeName} />
                <InfoRow label="Relationship" value={customer.nomineeRelationship} />
                <InfoRow label="Mobile Number" value={customer.nomineeMobile} />
              </div>
              {customer.nomineeAddress && (
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Address</div>
                  <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{customer.nomineeAddress}</div>
                </div>
              )}
            </div>
          )}

          {/* Tab 5 - Guarantor Information */}
          {activeTab === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={SS.secHead}>Guarantor Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <InfoRow label="Guarantor Name" value={customer.guarantorName} />
                <InfoRow label="Relationship" value={customer.guarantorRelationship} />
                <InfoRow label="Mobile Number" value={customer.guarantorMobile} />
                <InfoRow label="Occupation" value={customer.guarantorOccupation} />
                <InfoRow label="Monthly Income" value={customer.guarantorMonthlyIncome ? fmtIncome(customer.guarantorMonthlyIncome) : null} />
              </div>
              {customer.guarantorAddress && (
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Address</div>
                  <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{customer.guarantorAddress}</div>
                </div>
              )}
            </div>
          )}

          {/* Tab 6 - Credit Profile */}
          {activeTab === 6 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ fontSize: 52, fontWeight: 800, color: score >= 750 ? COLORS.green : score >= 650 ? COLORS.accent : score > 0 ? COLORS.red : COLORS.muted }}>{score || '—'}</div>
                {score > 0 && (
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>
                      <span>300</span><span>500</span><span>650</span><span>750</span><span>900</span>
                    </div>
                    <div style={{ height: 8, background: COLORS.surface, borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${((score - 300) / 600) * 100}%`, height: '100%', background: score >= 750 ? COLORS.green : score >= 650 ? COLORS.accent : COLORS.red, borderRadius: 4 }} />
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, color: COLORS.muted }}>{score >= 750 ? 'Excellent — Low Risk' : score >= 650 ? 'Fair — Medium Risk' : 'Poor — High Risk'}</div>
                  </div>
                )}
                {risk && <Badge label={`${risk} Risk`} colorFn={riskBadgeColor} />}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {[['750 – 900', 'Excellent / Low Risk', COLORS.green], ['650 – 749', 'Fair / Medium Risk', COLORS.accent], ['300 – 649', 'Poor / High Risk', COLORS.red]].map(([r, l, col]) => (
                  <div key={r} style={{ borderLeft: `3px solid ${col}`, paddingLeft: 10, padding: '8px 10px', background: COLORS.surface, borderRadius: '0 8px 8px 0' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: col }}>{r}</div>
                    <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 7 - KYC Verification */}
          {activeTab === 7 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Identity numbers */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <InfoRow label="Aadhaar Number" value={customer.aadhaarNumber || 'Not Provided'} />
                <InfoRow label="PAN Number" value={customer.panNumber || 'Not Provided'} />
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Overall KYC Status</div>
                  <Badge label={customer.kycStatus} colorFn={kycStatusColor} />
                </div>
              </div>

              {/* KYC progress */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                {[
                  { label: 'Total', value: kycDocs.length, color: COLORS.accent },
                  { label: 'Verified', value: kycVerifiedCount, color: COLORS.green },
                  { label: 'Pending/Review', value: kycDocs.filter(d => d.status === 'Submitted' || d.status === 'Under Review').length, color: COLORS.blue },
                  { label: 'Rejected', value: kycDocs.filter(d => d.status === 'Rejected').length, color: COLORS.red },
                ].map(s => (
                  <div key={s.label} style={{ padding: '10px 14px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: s.value > 0 ? s.color : COLORS.muted }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Document list by category */}
              {Object.entries(kycByCategory).map(([cat, docs]) => (
                <div key={cat}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.subtle, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 3, height: 11, borderRadius: 2, background: cat === 'Identity Proof' ? COLORS.blue : COLORS.purple, display: 'inline-block' }} />
                    {cat}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 150px 1fr', gap: 10, padding: '4px 12px', marginBottom: 2 }}>
                      {['Document', 'Number', 'Status', 'Remarks'].map(h => (
                        <div key={h} style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7 }}>{h}</div>
                      ))}
                    </div>
                    {docs.map(doc => <KycDocRow key={doc.id} doc={doc} readonly={true} />)}
                  </div>
                </div>
              ))}

              {/* Verification summary */}
              {(customer.kycVerifiedBy || customer.kycVerificationDate || customer.kycExpiryDate) && (
                <div style={{ padding: '14px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 12 }}>Verification Summary</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                    <InfoRow label="Verified By" value={customer.kycVerifiedBy} />
                    <InfoRow label="Verification Date" value={customer.kycVerificationDate} />
                    <InfoRow label="Expiry Date" value={customer.kycExpiryDate} />
                  </div>
                  {customer.kycRemarks && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>KYC Remarks</div>
                      <div style={{ fontSize: 13, color: COLORS.text, lineHeight: 1.6 }}>{customer.kycRemarks}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab 8 - Branch & Assignment */}
          {activeTab === 8 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Assigned Branch</div>
                  {branch ? (
                    <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>{branch.name}</div>
                      <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3 }}>{branch.city}, {branch.state}</div>
                      <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{branch.phone}</div>
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${COLORS.border}` }}>
                        <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 3 }}>BRANCH MANAGER</div>
                        <div style={{ fontSize: 13, color: COLORS.text }}>{branch.manager}</div>
                      </div>
                    </div>
                  ) : <div style={{ fontSize: 13, color: COLORS.muted }}>No branch assigned</div>}
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Relationship Manager</div>
                  {manager ? (
                    <div style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{manager.avatar}</div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>{manager.name}</div>
                          <div style={{ fontSize: 12, color: COLORS.muted }}>{manager.role}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: COLORS.muted }}>{manager.phone}</div>
                      <div style={{ fontSize: 12, color: COLORS.muted }}>{manager.email}</div>
                    </div>
                  ) : <div style={{ fontSize: 13, color: COLORS.muted }}>Not assigned</div>}
                </div>
              </div>
            </div>
          )}

          {/* Tab 9 - Loan Eligibility */}
          {activeTab === 9 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {[
                  { label: 'Max Loan Estimate', value: maxLoan ? fmtIncome(maxLoan) : '—', color: COLORS.accent },
                  { label: 'Eligibility Status', value: customer.eligibilityStatus || '—', color: customer.eligibilityStatus ? eligibilityStatusColor(customer.eligibilityStatus).text : COLORS.muted },
                  { label: 'Pre-Approved Amount', value: customer.preApprovedAmount ? fmtIncome(customer.preApprovedAmount) : '—', color: COLORS.green },
                ].map(s => (
                  <div key={s.label} style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              {(customer.eligibleLoanTypes || []).length > 0 && (
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Eligible Loan Types</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {customer.eligibleLoanTypes.map(lt => (
                      <span key={lt} style={{ padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, background: 'rgba(59,130,246,0.12)', color: COLORS.blue, border: '1px solid rgba(59,130,246,0.25)' }}>{lt}</span>
                    ))}
                  </div>
                </div>
              )}
              {customer.dtiRatio && <InfoRow label="DTI Ratio" value={`${customer.dtiRatio}%`} />}
              {customer.eligibilityNotes && (
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>Eligibility Notes</div>
                  <div style={{ padding: '12px 14px', borderRadius: 8, background: COLORS.surface, fontSize: 13, color: COLORS.text, lineHeight: 1.6 }}>{customer.eligibilityNotes}</div>
                </div>
              )}
            </div>
          )}

          {/* Tab 10 - Status & Notes */}
          {activeTab === 10 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Status</div>
                  <Badge label={customer.status} colorFn={custStatusColor} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Priority Flag</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: customer.priorityFlag ? COLORS.accent : COLORS.muted }}>{customer.priorityFlag ? 'Yes' : 'No'}</span>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Do Not Contact</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: customer.doNotContact ? COLORS.red : COLORS.muted }}>{customer.doNotContact ? 'Yes' : 'No'}</span>
                </div>
                {customer.lastContactedDate && (
                  <div>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Last Contacted</div>
                    <span style={{ fontSize: 13, color: COLORS.text }}>{customer.lastContactedDate}</span>
                  </div>
                )}
              </div>
              {customer.internalNotes ? (
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 }}>Internal Notes</div>
                  <div style={{ padding: '14px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, fontSize: 13, color: COLORS.text, lineHeight: 1.7 }}>{customer.internalNotes}</div>
                </div>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: COLORS.muted, fontSize: 13 }}>No internal notes recorded.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CustomersPage() {
  const [view, setView] = useState('list');
  const [customers, setCustomers] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : SEEDED; } catch { return SEEDED; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ branch: '', kycStatus: '', status: '', occupationType: '' });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customers)); }, [customers]);

  const visible = useMemo(() => {
    let list = customers.filter(c => !c.deleted);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        (c.fullName || '').toLowerCase().includes(q) ||
        (c.id || '').toLowerCase().includes(q) ||
        (c.mobileNumber || '').includes(search) ||
        (c.email || '').toLowerCase().includes(q)
      );
    }
    if (filters.branch) list = list.filter(c => c.branchId === filters.branch);
    if (filters.kycStatus) list = list.filter(c => c.kycStatus === filters.kycStatus);
    if (filters.status) list = list.filter(c => c.status === filters.status);
    if (filters.occupationType) list = list.filter(c => c.occupationType === filters.occupationType);
    return [...list].sort((a, b) => {
      const k = sort.key;
      if (k === 'creditScore' || k === 'monthlyIncome') {
        const av = Number(a[k]) || 0, bv = Number(b[k]) || 0;
        return sort.dir === 'asc' ? av - bv : bv - av;
      }
      const av = String(a[k] || '').toLowerCase(), bv = String(b[k] || '').toLowerCase();
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [customers, search, filters, sort]);

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  const paginated = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key) => { setSort(s => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' })); setPage(1); };
  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };
  const clearFilters = () => { setFilters({ branch: '', kycStatus: '', status: '', occupationType: '' }); setSearch(''); setPage(1); };
  const hasActiveFilters = Object.values(filters).some(Boolean) || !!search;

  const handleSave = (form) => {
    if (selected && view === 'edit') {
      const updated = { ...selected, ...form };
      setCustomers(prev => prev.map(c => c.id === selected.id ? updated : c));
      setSelected(updated);
    } else {
      const newC = {
        ...BLANK,
        kycDocuments: DEFAULT_KYC_DOCS.map(d => ({ ...d })),
        ...form,
        id: genId(customers),
        createdAt: new Date().toISOString().split('T')[0],
        loans: 0, outstanding: '₹0',
      };
      setCustomers(prev => [newC, ...prev]);
    }
    setView('list');
  };

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    setCustomers(prev => prev.map(c => c.id === confirmDelete.id ? { ...c, deleted: true } : c));
    setConfirmDelete(null); setSelected(null); setView('list');
  };

  const handleExport = () => {
    const hdrs = ['Customer ID', 'Full Name', 'Mobile', 'Email', 'Occupation', 'Monthly Income', 'Credit Score', 'KYC Status', 'Branch', 'Status', 'Created Date'];
    const rows = visible.map(c => {
      const br = mockBranches.find(b => b.id === c.branchId);
      return [c.id, c.fullName, c.mobileNumber, c.email, c.occupationType, c.monthlyIncome, c.creditScore, c.kycStatus, br?.name || '', c.status, c.createdAt].map(v => `"${v || ''}"`).join(',');
    });
    const csv = [hdrs.join(','), ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'customers.csv' }).click();
    URL.revokeObjectURL(url);
  };

  const all = customers.filter(c => !c.deleted);
  const stats = [
    { label: 'Total Customers', value: all.length, color: COLORS.accent },
    { label: 'Active', value: all.filter(c => c.status === 'Active').length, color: COLORS.blue },
    { label: 'KYC Verified', value: all.filter(c => c.kycStatus === 'Verified').length, color: COLORS.green },
    { label: 'High Risk', value: all.filter(c => calcRisk(c.creditScore) === 'High').length, color: COLORS.red },
  ];

  if (view === 'detail' && selected) {
    return (
      <>
        <CustomerDetail customer={selected} onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={setConfirmDelete} />
        {confirmDelete && <ConfirmModal name={confirmDelete.fullName} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
      </>
    );
  }

  if (view === 'create' || view === 'edit') {
    return (
      <CustomerForm
        initial={view === 'edit' ? selected : { ...BLANK, kycDocuments: DEFAULT_KYC_DOCS.map(d => ({ ...d })) }}
        mode={view}
        onSave={handleSave}
        onCancel={() => setView(view === 'edit' && selected ? 'detail' : 'list')}
      />
    );
  }

  const columns = [
    { key: 'id', label: 'Customer ID', sort: true },
    { key: 'fullName', label: 'Full Name', sort: true },
    { key: 'mobileNumber', label: 'Mobile', sort: false },
    { key: 'occupationType', label: 'Occupation', sort: true },
    { key: 'monthlyIncome', label: 'Monthly Income', sort: true },
    { key: 'creditScore', label: 'Credit Score', sort: true },
    { key: 'branchId', label: 'Branch', sort: true },
    { key: 'kycStatus', label: 'KYC Status', sort: true },
    { key: 'status', label: 'Status', sort: true },
    { key: 'createdAt', label: 'Created Date', sort: true },
    { key: 'actions', label: 'Actions', sort: false },
  ];

  const SortIcon = ({ k }) => sort.key !== k
    ? <span style={{ color: COLORS.border, fontSize: 9, marginLeft: 4 }}>↕</span>
    : <span style={{ color: COLORS.accent, fontSize: 9, marginLeft: 4 }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>;

  return (
    <div style={{ padding: '24px 28px' }}>
      {confirmDelete && <ConfirmModal name={confirmDelete.fullName} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Customer Management</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage customer profiles, KYC status, and credit information.</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExport} style={{ padding: '10px 18px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>↓ Export CSV</button>
          <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Customer</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, ID, mobile or email…"
            style={{ ...SS.input, flex: '1 1 220px', minWidth: 180 }} />
          {[
            { key: 'branch', label: 'All Branches', opts: mockBranches.map(b => ({ v: b.id, l: b.name })) },
            { key: 'kycStatus', label: 'All KYC Status', opts: KYC_STATUSES.map(v => ({ v, l: v })) },
            { key: 'status', label: 'All Status', opts: CUSTOMER_STATUSES.map(v => ({ v, l: v })) },
            { key: 'occupationType', label: 'All Occupations', opts: OCCUPATION_TYPES.map(v => ({ v, l: v })) },
          ].map(({ key, label, opts }) => (
            <select key={key} value={filters[key]} onChange={e => setFilter(key, e.target.value)}
              style={{ background: COLORS.surface, border: `1px solid ${filters[key] ? COLORS.accent : COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: filters[key] ? COLORS.accent : COLORS.muted, fontSize: 13, cursor: 'pointer', outline: 'none' }}>
              <option value="">{label}</option>
              {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          ))}
          {hasActiveFilters && <button onClick={clearFilters} style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${COLORS.red}`, background: 'transparent', color: COLORS.red, cursor: 'pointer', fontSize: 12 }}>Clear</button>}
        </div>

        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 14 }}>
          Showing {paginated.length} of {visible.length} customers{hasActiveFilters && <span style={{ color: COLORS.accent, marginLeft: 6 }}>· filtered</span>}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {columns.map(col => (
                  <th key={col.key} onClick={() => col.sort && handleSort(col.key)}
                    style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap', cursor: col.sort ? 'pointer' : 'default', userSelect: 'none' }}>
                    {col.label}{col.sort && <SortIcon k={col.key} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map(c => {
                const br = mockBranches.find(b => b.id === c.branchId);
                const sc = Number(c.creditScore);
                return (
                  <tr key={c.id} onClick={() => { setSelected(c); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {c.id}
                      {c.priorityFlag && <span style={{ marginLeft: 5, fontSize: 9, color: COLORS.accent }}>★</span>}
                    </td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500, whiteSpace: 'nowrap' }}>{c.fullName}</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{c.mobileNumber}</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{c.occupationType || '—'}</td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500 }}>{c.monthlyIncome ? fmtIncome(c.monthlyIncome) : '—'}</td>
                    <td style={{ padding: '12px' }}>
                      {sc ? <span style={{ fontWeight: 700, color: sc >= 750 ? COLORS.green : sc >= 650 ? COLORS.accent : COLORS.red }}>{sc}</span> : <span style={{ color: COLORS.muted }}>—</span>}
                    </td>
                    <td style={{ padding: '12px', color: COLORS.subtle, whiteSpace: 'nowrap' }}>{br?.name || '—'}</td>
                    <td style={{ padding: '12px' }}><Badge label={c.kycStatus} colorFn={kycStatusColor} /></td>
                    <td style={{ padding: '12px' }}><Badge label={c.status} colorFn={custStatusColor} /></td>
                    <td style={{ padding: '12px', color: COLORS.muted, whiteSpace: 'nowrap' }}>{c.createdAt}</td>
                    <td style={{ padding: '12px' }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => { setSelected(c); setView('detail'); }} title="View" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                        <button onClick={() => { setSelected(c); setView('edit'); }} title="Edit" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button onClick={() => setConfirmDelete(c)} title="Delete" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.red}`, background: 'rgba(239,68,68,0.1)', color: COLORS.red, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={columns.length} style={{ padding: 48, textAlign: 'center', color: COLORS.muted }}>
                  <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>◎</div>
                  <div>No customers found{hasActiveFilters ? ' — try adjusting your filters' : ''}.</div>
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

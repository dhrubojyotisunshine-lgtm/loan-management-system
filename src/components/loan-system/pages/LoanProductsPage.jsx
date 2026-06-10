import React, { useState, useMemo, useEffect } from 'react';
import { COLORS, mockLoanProducts } from '../constants';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'loan_products_v2';
const PAGE_SIZE = 8;

const LOAN_TYPES = [
  'Personal Loan', 'Business Loan', 'Gold Loan',
  'Vehicle Loan', 'Home Loan', 'Education Loan', 'Salary Loan',
];

const EMPLOYMENT_TYPES = ['Salaried', 'Self Employed', 'Business Owner', 'Professional'];
const RESIDENCY_OPTIONS = ['Resident', 'NRI', 'Both'];
const GUARANTOR_RELATIONSHIPS = ['Parent', 'Spouse', 'Sibling', 'Relative', 'Friend', 'Any'];
const COLLATERAL_TYPES_LIST = ['Property', 'Vehicle', 'Gold', 'Fixed Deposit', 'Any'];
const VERIFICATION_TYPES_LIST = ['Residence', 'Office', 'Business', 'All'];
const CUSTOMER_TYPES = ['Individual', 'Joint Applicant', 'Corporate'];
const APPLICABLE_TO_OPTIONS = ['Applicant', 'Co-Applicant', 'Guarantor'];

const AVAILABLE_DOCUMENTS = [
  { id: 'aadhaar',       name: 'Aadhaar Card' },
  { id: 'pan',           name: 'PAN Card' },
  { id: 'passport',      name: 'Passport' },
  { id: 'driving_lic',   name: 'Driving License' },
  { id: 'voter_id',      name: 'Voter ID' },
  { id: 'salary_slip',   name: 'Salary Slip' },
  { id: 'bank_stmt',     name: 'Bank Statement' },
  { id: 'itr',           name: 'Income Tax Return (ITR)' },
  { id: 'gst_return',    name: 'GST Return' },
  { id: 'biz_reg',       name: 'Business Registration Certificate' },
  { id: 'property_docs', name: 'Property Documents' },
  { id: 'collateral',    name: 'Collateral Documents' },
  { id: 'guarantor',     name: 'Guarantor Documents' },
];

const DEFAULT_DOC_REQUIREMENTS = AVAILABLE_DOCUMENTS.map(d => ({
  docId: d.id, docName: d.name, required: false, applicableTo: [],
}));

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir',
];

const MAJOR_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad',
  'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal', 'Patna',
  'Vadodara', 'Ludhiana', 'Agra', 'Nashik', 'Coimbatore', 'Visakhapatnam', 'Kochi',
  'Chandigarh', 'Bhubaneswar', 'Dehradun', 'Mangalore', 'Mysore', 'Guwahati',
];

const TYPE_PREFIX = {
  'Personal Loan': 'PL', 'Business Loan': 'BL', 'Gold Loan': 'GL',
  'Vehicle Loan': 'VL', 'Home Loan': 'HL', 'Education Loan': 'EL', 'Salary Loan': 'SL',
};

const OLD_TO_NEW_TYPE = {
  'Personal': 'Personal Loan', 'Gold Loan': 'Gold Loan', 'Business': 'Business Loan',
  'Vehicle': 'Vehicle Loan', 'Home': 'Home Loan', 'Education': 'Education Loan', 'Salary': 'Salary Loan',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateCode(loanType) {
  const prefix = TYPE_PREFIX[loanType] || 'LN';
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function fmtMoney(v) {
  return v ? '₹' + Number(v).toLocaleString('en-IN') : '—';
}

function parseTenure(str) {
  const m = /(\d+)[^\d]+(\d+)/.exec(str || '');
  return m ? [m[1], m[2]] : ['', ''];
}

// ─── Data Model ───────────────────────────────────────────────────────────────

const BLANK = {
  id: '', productName: '', productCode: '', loanType: '', status: 'Active', description: '',
  minLoanAmount: '', maxLoanAmount: '', minTenure: '', maxTenure: '',
  interestType: 'Reducing Balance', interestRate: '',
  processingFeeType: 'Percentage', processingFeeValue: '',
  documentationCharge: '', insuranceCharge: '',
  lateFeeType: 'Fixed', lateFeeValue: '', bounceCharge: '', penaltyInterest: '',
  employmentTypes: [], minMonthlyIncome: '', minAge: '', maxAge: '', minCibilScore: '',
  requiresGuarantor: false, requiresCollateral: false,
  requiresFieldVerification: false, autoApprovalEligible: false,
  minWorkExperience: '', minBusinessVintage: '', residencyRequirement: '',
  customerTypes: [], allowedStates: [], allowedCities: [],
  requiresManagerApproval: false, requiresCreditOfficerApproval: false, requiresBranchManagerApproval: false,
  autoApprovalMaxAmount: '', autoApprovalMinCibil: '', autoApprovalMaxDti: '',
  minGuarantors: '1', guarantorIncomeRequired: '', guarantorRelationships: [],
  collateralTypes: [], minCollateralCoverage: '',
  verificationTypes: [],
  documentRequirements: [],
  createdAt: '', disbursedCount: 0,
};

const SEEDED = mockLoanProducts.map((p) => {
  const loanType = OLD_TO_NEW_TYPE[p.type] || p.type;
  const [minTenure, maxTenure] = parseTenure(p.tenure);
  return {
    ...BLANK,
    id: p.id,
    productName: p.name,
    productCode: `${TYPE_PREFIX[loanType] || 'LN'}-${p.id.split('-')[1]}`,
    loanType,
    status: p.status,
    description: p.description || '',
    minLoanAmount: String(p.minAmount || ''),
    maxLoanAmount: String(p.maxAmount || ''),
    minTenure, maxTenure,
    interestRate: String(p.interestRate || ''),
    processingFeeValue: String(p.processingFee || ''),
    documentationCharge: '500', insuranceCharge: '0',
    lateFeeValue: '500', bounceCharge: '500', penaltyInterest: '2',
    employmentTypes: p.eligibility?.includes('All') ? [...EMPLOYMENT_TYPES] : ['Salaried'],
    minMonthlyIncome: '15000', minAge: '21', maxAge: '65', minCibilScore: '650',
    requiresCollateral: ['Gold Loan', 'Home Loan', 'Vehicle Loan'].includes(loanType),
    requiresFieldVerification: ['Business Loan', 'Home Loan'].includes(loanType),
    autoApprovalEligible: ['Gold Loan', 'Personal Loan', 'Salary Loan'].includes(loanType),
    minWorkExperience: '', minBusinessVintage: '', residencyRequirement: 'Resident',
    customerTypes: ['Individual'], allowedStates: [], allowedCities: [],
    requiresManagerApproval: false, requiresCreditOfficerApproval: false, requiresBranchManagerApproval: false,
    autoApprovalMaxAmount: '', autoApprovalMinCibil: '750', autoApprovalMaxDti: '40',
    minGuarantors: '1', guarantorIncomeRequired: '', guarantorRelationships: [],
    collateralTypes: [], minCollateralCoverage: '120',
    verificationTypes: [],
    documentRequirements: (() => {
      const base = DEFAULT_DOC_REQUIREMENTS.map(d => ({ ...d }));
      const always = ['aadhaar', 'pan'];
      const salaried = ['salary_slip', 'bank_stmt'];
      const biz = ['gst_return', 'biz_reg'];
      const gold = ['collateral'];
      const home = ['property_docs', 'collateral'];
      const guar = ['guarantor'];
      let extras = [...always];
      if (['Salary Loan', 'Personal Loan'].includes(loanType)) extras = [...extras, ...salaried];
      if (['Business Loan'].includes(loanType)) extras = [...extras, ...biz, ...salaried];
      if (['Gold Loan'].includes(loanType)) extras = [...extras, ...gold];
      if (['Home Loan', 'Vehicle Loan'].includes(loanType)) extras = [...extras, ...home];
      if (['Education Loan'].includes(loanType)) extras = [...extras, ...salaried, 'itr'];
      return base.map(d => ({
        ...d,
        required: extras.includes(d.docId),
        applicableTo: extras.includes(d.docId) ? ['Applicant'] : [],
      }));
    })(),
    createdAt: p.createdAt || new Date().toISOString().split('T')[0],
    disbursedCount: p.disbursedCount || 0,
  };
});

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(f) {
  const e = {};
  if (!f.productName?.trim()) e.productName = 'Product name is required';
  if (!f.productCode?.trim()) e.productCode = 'Product code is required';
  if (!f.loanType) e.loanType = 'Loan type is required';
  if (!f.minLoanAmount) e.minLoanAmount = 'Required';
  if (!f.maxLoanAmount) e.maxLoanAmount = 'Required';
  if (f.minLoanAmount && f.maxLoanAmount && +f.maxLoanAmount <= +f.minLoanAmount)
    e.maxLoanAmount = 'Must exceed minimum amount';
  if (!f.minTenure) e.minTenure = 'Required';
  if (!f.maxTenure) e.maxTenure = 'Required';
  if (f.minTenure && f.maxTenure && +f.maxTenure <= +f.minTenure)
    e.maxTenure = 'Must exceed minimum tenure';
  if (!f.interestRate) e.interestRate = 'Required';
  if (f.interestRate && +f.interestRate < 0) e.interestRate = 'Cannot be negative';
  if (f.minAge && f.maxAge && +f.maxAge <= +f.minAge)
    e.maxAge = 'Must be greater than min age';
  return e;
}

const TAB_FIELDS = [
  ['productName', 'productCode', 'loanType'],
  ['minLoanAmount', 'maxLoanAmount', 'minTenure', 'maxTenure', 'interestRate'],
  ['minAge', 'maxAge'],
];

// ─── Shared styles ────────────────────────────────────────────────────────────

const SS = {
  input: {
    background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8,
    padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none',
    width: '100%', boxSizing: 'border-box',
  },
  label: { fontSize: 12, color: COLORS.muted, marginBottom: 5, display: 'block', fontWeight: 500 },
  error: { color: COLORS.red, fontSize: 11, marginTop: 3 },
  card: { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 },
  secHead: {
    fontSize: 10, color: COLORS.muted, fontWeight: 700, letterSpacing: 1.2,
    textTransform: 'uppercase', marginBottom: 16, paddingBottom: 8,
    borderBottom: `1px solid ${COLORS.border}`,
  },
};

// ─── Badge components ─────────────────────────────────────────────────────────

const TYPE_COLORS = {
  'Personal Loan':  ['#1E1B4B', '#818CF8'],
  'Business Loan':  ['#064E3B', '#34D399'],
  'Gold Loan':      ['#451A03', '#F59E0B'],
  'Vehicle Loan':   ['#172554', '#60A5FA'],
  'Home Loan':      ['#3B0764', '#C084FC'],
  'Education Loan': ['#0C4A6E', '#38BDF8'],
  'Salary Loan':    ['#4A1942', '#F0ABFC'],
};

function TypeBadge({ type }) {
  const [bg, fg] = TYPE_COLORS[type] || ['#1E293B', '#94A3B8'];
  return (
    <span style={{ background: bg, color: fg, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>
      {type}
    </span>
  );
}

function StatusBadge({ status }) {
  const active = status === 'Active';
  return (
    <span style={{
      background: active ? '#064E3B' : '#1E293B',
      color: active ? COLORS.green : COLORS.muted,
      borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700,
    }}>
      {status}
    </span>
  );
}

// ─── Primitive controls ───────────────────────────────────────────────────────

function Inp({ value, onChange, placeholder, type = 'text', disabled, readOnly, step }) {
  return (
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      disabled={disabled} readOnly={readOnly} step={step}
      style={{ ...SS.input, ...(disabled || readOnly ? { opacity: 0.5, cursor: 'not-allowed' } : {}) }}
    />
  );
}

function Sel({ value, onChange, options }) {
  return (
    <select value={value} onChange={onChange} style={{ ...SS.input, cursor: 'pointer' }}>
      <option value="">Select…</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Txt({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{ ...SS.input, resize: 'vertical', lineHeight: 1.5 }} />
  );
}

function Pills({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map(o => {
        const on = value === o;
        return (
          <button key={o} type="button" onClick={() => onChange(o)}
            style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${on ? COLORS.accent : COLORS.border}`,
              background: on ? 'rgba(245,158,11,0.12)' : 'transparent',
              color: on ? COLORS.accent : COLORS.muted, fontWeight: on ? 600 : 400,
            }}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function MultiPills({ options, value = [], onChange }) {
  const toggle = (opt) => onChange(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt]);
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map(o => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" onClick={() => toggle(o)}
            style={{
              padding: '7px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${on ? COLORS.green : COLORS.border}`,
              background: on ? 'rgba(16,185,129,0.1)' : 'transparent',
              color: on ? COLORS.green : COLORS.muted, fontWeight: on ? 600 : 400,
            }}>
            {on && '✓ '}{o}
          </button>
        );
      })}
    </div>
  );
}

function SearchableMultiSelect({ options, value = [], onChange, placeholder = 'Search and select…' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = React.useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setQuery(''); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const shown = query ? options.filter(o => o.toLowerCase().includes(query.toLowerCase())) : options;
  const toggle = (opt) => onChange(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div onClick={() => setOpen(o => !o)}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 42, padding: '6px 10px', background: COLORS.surface, border: `1px solid ${open ? COLORS.accent : COLORS.border}`, borderRadius: 8, cursor: 'pointer', boxSizing: 'border-box' }}>
        {value.length > 0
          ? value.map(v => (
            <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(245,158,11,0.1)', color: COLORS.accent, border: '1px solid rgba(245,158,11,0.3)', borderRadius: 6, padding: '2px 8px', fontSize: 12 }}>
              {v}
              <button type="button" onClick={e => { e.stopPropagation(); toggle(v); }}
                style={{ background: 'none', border: 'none', color: COLORS.accent, cursor: 'pointer', padding: 0, fontSize: 15, lineHeight: 1 }}>×</button>
            </span>
          ))
          : <span style={{ color: COLORS.muted, fontSize: 13, alignSelf: 'center' }}>{placeholder}</span>
        }
      </div>

      {open && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 8, marginTop: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
          <div style={{ padding: '8px 10px', borderBottom: `1px solid ${COLORS.border}` }}>
            <input autoFocus placeholder="Search…" value={query} onChange={e => setQuery(e.target.value)}
              style={{ ...SS.input, padding: '7px 10px', fontSize: 12 }} />
          </div>
          <div style={{ maxHeight: 180, overflowY: 'auto', padding: 6 }}>
            {shown.length === 0
              ? <div style={{ padding: '8px 10px', color: COLORS.muted, fontSize: 13 }}>No results</div>
              : shown.map(o => {
                const checked = value.includes(o);
                return (
                  <div key={o} onClick={() => toggle(o)}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', borderRadius: 6, cursor: 'pointer', background: checked ? 'rgba(245,158,11,0.08)' : 'transparent' }}
                    onMouseEnter={e => { if (!checked) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                    onMouseLeave={e => { if (!checked) e.currentTarget.style.background = checked ? 'rgba(245,158,11,0.08)' : 'transparent'; }}>
                    <span style={{ width: 14, height: 14, flexShrink: 0, border: `1.5px solid ${checked ? COLORS.accent : COLORS.border}`, borderRadius: 3, background: checked ? COLORS.accent : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {checked && <span style={{ color: '#000', fontSize: 9, fontWeight: 900 }}>✓</span>}
                    </span>
                    <span style={{ fontSize: 13, color: checked ? COLORS.accent : COLORS.text }}>{o}</span>
                  </div>
                );
              })
            }
          </div>
          {value.length > 0 && (
            <div style={{ padding: '8px 12px', borderTop: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: COLORS.muted }}>{value.length} selected</span>
              <button type="button" onClick={() => onChange([])} style={{ background: 'none', border: 'none', color: COLORS.red, fontSize: 12, cursor: 'pointer' }}>Clear all</button>
            </div>
          )}
          <div style={{ padding: 6, borderTop: `1px solid ${COLORS.border}` }}>
            <button type="button" onClick={() => { setOpen(false); setQuery(''); }}
              style={{ width: '100%', padding: '7px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 12 }}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function YesNo({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {[true, false].map(v => {
        const on = value === v;
        const c = v ? COLORS.green : COLORS.red;
        return (
          <button key={String(v)} type="button" onClick={() => onChange(v)}
            style={{
              padding: '7px 18px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${on ? c : COLORS.border}`,
              background: on ? (v ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)') : 'transparent',
              color: on ? c : COLORS.muted, fontWeight: on ? 600 : 400,
            }}>
            {v ? 'Yes' : 'No'}
          </button>
        );
      })}
    </div>
  );
}

// ─── Layout atoms ─────────────────────────────────────────────────────────────

function G2({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px' }}>{children}</div>;
}

function Sect({ title }) {
  return <div style={SS.secHead}>{title}</div>;
}

function Field({ label, required, error, full, children }) {
  return (
    <div style={{ gridColumn: full ? 'span 2' : 'span 1' }}>
      <label style={SS.label}>{label}{required && <span style={{ color: COLORS.red }}> *</span>}</label>
      {children}
      {error && <div style={SS.error}>{error}</div>}
    </div>
  );
}

function TabBar({ tabs, active, onChange, tabErrors }) {
  return (
    <div style={{ display: 'flex', gap: 2, borderBottom: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
      {tabs.map((tab, i) => {
        const isActive = active === i;
        const hasErr = tabErrors?.[i];
        return (
          <button key={tab} type="button" onClick={() => onChange(i)}
            style={{
              padding: '10px 22px', background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: `2px solid ${isActive ? COLORS.accent : 'transparent'}`,
              color: isActive ? COLORS.accent : COLORS.muted,
              fontSize: 13, fontWeight: isActive ? 700 : 500,
              display: 'flex', alignItems: 'center', gap: 7,
            }}>
            {tab}
            {hasErr && <span style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS.red, display: 'inline-block' }} />}
          </button>
        );
      })}
    </div>
  );
}

// ─── Tab 1 — Basic Details ────────────────────────────────────────────────────

function Tab1Basic({ form, errors, set }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <Sect title="Product Identity" />
        <G2>
          <Field label="Product Name" required error={errors.productName}>
            <Inp value={form.productName} onChange={e => set('productName', e.target.value)} placeholder="e.g. Personal Loan Premium" />
          </Field>
          <Field label="Product Code" required error={errors.productCode}>
            <Inp value={form.productCode} onChange={e => set('productCode', e.target.value)} placeholder="e.g. PL-1001" />
          </Field>
          <Field label="Loan Type" required error={errors.loanType}>
            <Sel
              value={form.loanType}
              onChange={e => {
                const t = e.target.value;
                set('loanType', t);
                if (!form.productCode) set('productCode', generateCode(t));
              }}
              options={LOAN_TYPES}
            />
          </Field>
          <Field label="Status">
            <div style={{ paddingTop: 4 }}>
              <Pills options={['Active', 'Inactive']} value={form.status} onChange={v => set('status', v)} />
            </div>
          </Field>
        </G2>
      </div>
      <div>
        <Sect title="Description" />
        <Txt value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of this loan product…" />
      </div>
    </div>
  );
}

// ─── Tab 2 — Financial Rules ──────────────────────────────────────────────────

function Tab2Financial({ form, errors, set }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <Sect title="Loan Amount Range" />
        <G2>
          <Field label="Minimum Loan Amount (₹)" required error={errors.minLoanAmount}>
            <Inp type="number" value={form.minLoanAmount} onChange={e => set('minLoanAmount', e.target.value)} placeholder="50000" />
          </Field>
          <Field label="Maximum Loan Amount (₹)" required error={errors.maxLoanAmount}>
            <Inp type="number" value={form.maxLoanAmount} onChange={e => set('maxLoanAmount', e.target.value)} placeholder="500000" />
          </Field>
        </G2>
      </div>

      <div>
        <Sect title="Tenure (Months)" />
        <G2>
          <Field label="Minimum Tenure" required error={errors.minTenure}>
            <Inp type="number" value={form.minTenure} onChange={e => set('minTenure', e.target.value)} placeholder="6" />
          </Field>
          <Field label="Maximum Tenure" required error={errors.maxTenure}>
            <Inp type="number" value={form.maxTenure} onChange={e => set('maxTenure', e.target.value)} placeholder="60" />
          </Field>
        </G2>
      </div>

      <div>
        <Sect title="Interest Configuration" />
        <div style={{ marginBottom: 14 }}>
          <label style={SS.label}>Interest Type</label>
          <Pills
            options={['Flat Interest', 'Reducing Balance', 'Compound Interest']}
            value={form.interestType}
            onChange={v => set('interestType', v)}
          />
        </div>
        <G2>
          <Field label="Annual Interest Rate (%)" required error={errors.interestRate}>
            <Inp type="number" step="0.1" value={form.interestRate} onChange={e => set('interestRate', e.target.value)} placeholder="12.5" />
          </Field>
        </G2>
      </div>

      <div>
        <Sect title="Fee Configuration" />
        <div style={{ marginBottom: 14 }}>
          <label style={SS.label}>Processing Fee Type</label>
          <Pills options={['Percentage', 'Fixed Amount']} value={form.processingFeeType} onChange={v => set('processingFeeType', v)} />
        </div>
        <G2>
          <Field label={`Processing Fee (${form.processingFeeType === 'Percentage' ? '%' : '₹'})`}>
            <Inp type="number" step="0.01" value={form.processingFeeValue} onChange={e => set('processingFeeValue', e.target.value)} placeholder="2" />
          </Field>
          <Field label="Documentation Charge (₹)">
            <Inp type="number" value={form.documentationCharge} onChange={e => set('documentationCharge', e.target.value)} placeholder="500" />
          </Field>
          <Field label="Insurance Charge (₹)">
            <Inp type="number" value={form.insuranceCharge} onChange={e => set('insuranceCharge', e.target.value)} placeholder="0" />
          </Field>
        </G2>
      </div>

      <div>
        <Sect title="Penalty Configuration" />
        <div style={{ marginBottom: 14 }}>
          <label style={SS.label}>Late Fee Type</label>
          <Pills options={['Fixed', 'Percentage']} value={form.lateFeeType} onChange={v => set('lateFeeType', v)} />
        </div>
        <G2>
          <Field label={`Late Fee Value (${form.lateFeeType === 'Percentage' ? '%' : '₹'})`}>
            <Inp type="number" value={form.lateFeeValue} onChange={e => set('lateFeeValue', e.target.value)} placeholder="500" />
          </Field>
          <Field label="Bounce Charge (₹)">
            <Inp type="number" value={form.bounceCharge} onChange={e => set('bounceCharge', e.target.value)} placeholder="500" />
          </Field>
          <Field label="Penalty Interest (%)">
            <Inp type="number" step="0.1" value={form.penaltyInterest} onChange={e => set('penaltyInterest', e.target.value)} placeholder="2" />
          </Field>
        </G2>
      </div>
    </div>
  );
}

// ─── Tab 3 — Eligibility & Workflow ──────────────────────────────────────────

function Tab3Eligibility({ form, errors, set }) {
  const cond = {
    marginTop: 0, padding: '14px 18px 16px',
    background: 'rgba(245,158,11,0.04)', border: `1px solid rgba(245,158,11,0.18)`,
    borderTop: 'none', borderRadius: '0 0 8px 8px',
    borderLeft: `3px solid ${COLORS.accent}`,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Eligibility Rules ── */}
      <div>
        <Sect title="Eligibility Rules" />
        <div style={{ marginBottom: 16 }}>
          <label style={SS.label}>Employment Types (select all that apply)</label>
          <MultiPills options={EMPLOYMENT_TYPES} value={form.employmentTypes} onChange={v => set('employmentTypes', v)} />
        </div>
        <G2>
          <Field label="Min Monthly Income (₹)">
            <Inp type="number" value={form.minMonthlyIncome} onChange={e => set('minMonthlyIncome', e.target.value)} placeholder="15000" />
          </Field>
          <Field label="Min CIBIL Score">
            <Inp type="number" value={form.minCibilScore} onChange={e => set('minCibilScore', e.target.value)} placeholder="650" />
          </Field>
          <Field label="Minimum Age" error={errors.minAge}>
            <Inp type="number" value={form.minAge} onChange={e => set('minAge', e.target.value)} placeholder="21" />
          </Field>
          <Field label="Maximum Age" error={errors.maxAge}>
            <Inp type="number" value={form.maxAge} onChange={e => set('maxAge', e.target.value)} placeholder="65" />
          </Field>
          <Field label="Min Work Experience (Months)">
            <Inp type="number" value={form.minWorkExperience} onChange={e => set('minWorkExperience', e.target.value)} placeholder="12" />
          </Field>
          <Field label="Min Business Vintage (Months)">
            <Inp type="number" value={form.minBusinessVintage} onChange={e => set('minBusinessVintage', e.target.value)} placeholder="24" />
          </Field>
          <Field label="Residency Requirement">
            <Sel value={form.residencyRequirement} onChange={e => set('residencyRequirement', e.target.value)} options={RESIDENCY_OPTIONS} />
          </Field>
        </G2>
      </div>

      {/* ── Customer Type & Geography ── */}
      <div>
        <Sect title="Customer Type" />
        <div style={{ marginBottom: 20 }}>
          <label style={SS.label}>Eligible Customer Types (select all that apply)</label>
          <MultiPills options={CUSTOMER_TYPES} value={form.customerTypes} onChange={v => set('customerTypes', v)} />
        </div>
        <Sect title="Geographic Restrictions" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={SS.label}>Allowed States <span style={{ fontWeight: 400, color: COLORS.muted }}>(leave empty = no restriction)</span></label>
            <SearchableMultiSelect options={INDIAN_STATES} value={form.allowedStates} onChange={v => set('allowedStates', v)} placeholder="All states permitted" />
          </div>
          <div>
            <label style={SS.label}>Allowed Cities <span style={{ fontWeight: 400, color: COLORS.muted }}>(leave empty = no restriction)</span></label>
            <SearchableMultiSelect options={MAJOR_CITIES} value={form.allowedCities} onChange={v => set('allowedCities', v)} placeholder="All cities permitted" />
          </div>
        </div>
      </div>

      {/* ── Workflow Rules ── */}
      <div>
        <Sect title="Workflow Rules" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>

          {/* Requires Guarantor */}
          <div style={{ borderRadius: 8, background: COLORS.surface, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px' }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>Requires Guarantor</span>
              <YesNo value={form.requiresGuarantor} onChange={v => set('requiresGuarantor', v)} />
            </div>
            {form.requiresGuarantor && (
              <div style={cond}>
                <G2>
                  <Field label="Minimum Number of Guarantors">
                    <Inp type="number" value={form.minGuarantors} onChange={e => set('minGuarantors', e.target.value)} placeholder="1" />
                  </Field>
                  <Field label="Guarantor Income Required (₹, optional)">
                    <Inp type="number" value={form.guarantorIncomeRequired} onChange={e => set('guarantorIncomeRequired', e.target.value)} placeholder="e.g. 25000" />
                  </Field>
                </G2>
                <div style={{ marginTop: 14 }}>
                  <label style={SS.label}>Guarantor Relationship Allowed</label>
                  <MultiPills options={GUARANTOR_RELATIONSHIPS} value={form.guarantorRelationships} onChange={v => set('guarantorRelationships', v)} />
                </div>
              </div>
            )}
          </div>

          {/* Requires Collateral */}
          <div style={{ borderRadius: 8, background: COLORS.surface, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px' }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>Requires Collateral</span>
              <YesNo value={form.requiresCollateral} onChange={v => set('requiresCollateral', v)} />
            </div>
            {form.requiresCollateral && (
              <div style={cond}>
                <div style={{ marginBottom: 14 }}>
                  <label style={SS.label}>Collateral Types Accepted</label>
                  <MultiPills options={COLLATERAL_TYPES_LIST} value={form.collateralTypes} onChange={v => set('collateralTypes', v)} />
                </div>
                <G2>
                  <Field label="Minimum Collateral Coverage (%)">
                    <Inp type="number" value={form.minCollateralCoverage} onChange={e => set('minCollateralCoverage', e.target.value)} placeholder="120" />
                  </Field>
                </G2>
              </div>
            )}
          </div>

          {/* Requires Field Verification */}
          <div style={{ borderRadius: 8, background: COLORS.surface, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px' }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>Requires Field Verification</span>
              <YesNo value={form.requiresFieldVerification} onChange={v => set('requiresFieldVerification', v)} />
            </div>
            {form.requiresFieldVerification && (
              <div style={cond}>
                <label style={SS.label}>Verification Type</label>
                <MultiPills options={VERIFICATION_TYPES_LIST} value={form.verificationTypes} onChange={v => set('verificationTypes', v)} />
              </div>
            )}
          </div>

          {/* Approval chain */}
          {[
            ['requiresManagerApproval', 'Requires Manager Approval'],
            ['requiresCreditOfficerApproval', 'Requires Credit Officer Approval'],
            ['requiresBranchManagerApproval', 'Requires Branch Manager Approval'],
          ].map(([key, label]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderRadius: 8, background: COLORS.surface }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>{label}</span>
              <YesNo value={form[key]} onChange={v => set(key, v)} />
            </div>
          ))}

          {/* Auto Approval */}
          <div style={{ borderRadius: 8, background: COLORS.surface, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px' }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>Auto Approval Eligible</span>
              <YesNo value={form.autoApprovalEligible} onChange={v => set('autoApprovalEligible', v)} />
            </div>
            {form.autoApprovalEligible && (
              <div style={cond}>
                <G2>
                  <Field label="Auto Approval Max Loan Amount (₹)">
                    <Inp type="number" value={form.autoApprovalMaxAmount} onChange={e => set('autoApprovalMaxAmount', e.target.value)} placeholder="500000" />
                  </Field>
                  <Field label="Auto Approval Min CIBIL Score">
                    <Inp type="number" value={form.autoApprovalMinCibil} onChange={e => set('autoApprovalMinCibil', e.target.value)} placeholder="750" />
                  </Field>
                  <Field label="Auto Approval Max DTI Ratio (%)">
                    <Inp type="number" value={form.autoApprovalMaxDti} onChange={e => set('autoApprovalMaxDti', e.target.value)} placeholder="40" />
                  </Field>
                </G2>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

// ─── Tab 4 — Document Requirements ───────────────────────────────────────────

function Tab4Documents({ form, set }) {
  const docs = (form.documentRequirements && form.documentRequirements.length > 0)
    ? form.documentRequirements
    : DEFAULT_DOC_REQUIREMENTS.map(d => ({ ...d }));

  const update = (docId, field, value) => {
    const updated = docs.map(d => {
      if (d.docId !== docId) return d;
      if (field === 'required' && !value) return { ...d, required: false, applicableTo: [] };
      if (field === 'required' && value) return { ...d, required: true, applicableTo: d.applicableTo.length ? d.applicableTo : ['Applicant'] };
      return { ...d, [field]: value };
    });
    set('documentRequirements', updated);
  };

  const requiredCount = docs.filter(d => d.required).length;
  const missingApplicable = docs.filter(d => d.required && d.applicableTo.length === 0).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ fontSize: 13, color: COLORS.muted, maxWidth: 420 }}>
          Select which documents are required for this loan product and who must provide them.
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button type="button"
            onClick={() => set('documentRequirements', docs.map(d => ({ ...d, required: true, applicableTo: d.applicableTo.length ? d.applicableTo : ['Applicant'] })))}
            style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'rgba(245,158,11,0.08)', color: COLORS.accent, cursor: 'pointer', fontSize: 12 }}>
            Select All
          </button>
          <button type="button"
            onClick={() => set('documentRequirements', docs.map(d => ({ ...d, required: false, applicableTo: [] })))}
            style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 12 }}>
            Clear All
          </button>
        </div>
      </div>

      {/* Column header */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', gap: 12, padding: '8px 14px', borderBottom: `1px solid ${COLORS.border}`, marginBottom: 4 }}>
        {['Document', 'Required', 'Applicable To'].map(h => (
          <div key={h} style={{ fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>{h}</div>
        ))}
      </div>

      {/* Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {docs.map((doc, i) => (
          <div key={doc.docId}
            style={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', gap: 12, padding: '10px 14px', borderRadius: 8, background: i % 2 === 0 ? COLORS.surface : 'transparent', alignItems: 'center' }}>
            {/* Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              {doc.required && <span style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS.accent, display: 'inline-block', flexShrink: 0 }} />}
              <span style={{ fontSize: 13, color: doc.required ? COLORS.text : COLORS.muted, fontWeight: doc.required ? 600 : 400 }}>
                {doc.docName}
              </span>
            </div>
            {/* Required toggle */}
            <button type="button" onClick={() => update(doc.docId, 'required', !doc.required)}
              style={{ padding: '5px 0', borderRadius: 6, fontSize: 12, cursor: 'pointer', textAlign: 'center', border: `1px solid ${doc.required ? COLORS.accent : COLORS.border}`, background: doc.required ? 'rgba(245,158,11,0.12)' : 'transparent', color: doc.required ? COLORS.accent : COLORS.muted, fontWeight: doc.required ? 700 : 400 }}>
              {doc.required ? 'Yes' : 'No'}
            </button>
            {/* Applicable To */}
            {doc.required ? (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {APPLICABLE_TO_OPTIONS.map(opt => {
                  const on = (doc.applicableTo || []).includes(opt);
                  return (
                    <button key={opt} type="button"
                      onClick={() => {
                        const next = on
                          ? doc.applicableTo.filter(a => a !== opt)
                          : [...(doc.applicableTo || []), opt];
                        update(doc.docId, 'applicableTo', next);
                      }}
                      style={{ padding: '4px 11px', borderRadius: 6, fontSize: 11, cursor: 'pointer', border: `1px solid ${on ? COLORS.green : COLORS.border}`, background: on ? 'rgba(16,185,129,0.1)' : 'transparent', color: on ? COLORS.green : COLORS.muted, fontWeight: on ? 600 : 400 }}>
                      {on ? '✓ ' : ''}{opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: COLORS.muted }}>—</div>
            )}
          </div>
        ))}
      </div>

      {/* Summary footer */}
      <div style={{ marginTop: 14, padding: '10px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: COLORS.text }}>
          <span style={{ color: COLORS.accent, fontWeight: 700, fontSize: 15 }}>{requiredCount}</span>
          <span style={{ color: COLORS.muted }}> / {docs.length} documents required</span>
        </span>
        {missingApplicable > 0 && (
          <span style={{ fontSize: 12, color: COLORS.red }}>
            ⚠ {missingApplicable} required doc{missingApplicable > 1 ? 's' : ''} missing Applicable To
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Product Form (Create / Edit) ─────────────────────────────────────────────

function ProductForm({ initial, mode, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({ ...BLANK, ...initial }));
  const [activeTab, setActiveTab] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (submitted) setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  };

  const tabErrors = TAB_FIELDS.map(fields => fields.some(f => errors[f]));

  const handleSave = () => {
    const errs = validate(form);
    setSubmitted(true);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstBad = TAB_FIELDS.findIndex(fields => fields.some(f => errs[f]));
      if (firstBad >= 0) setActiveTab(firstBad);
      return;
    }
    onSave({ ...form, id: form.id || `LP-${Date.now()}` });
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>
            {mode === 'create' ? 'Create Loan Product' : `Edit: ${form.productName}`}
          </div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>
            {mode === 'create'
              ? 'Define a new loan product with rates, fees and eligibility rules.'
              : 'Update product configuration across all tabs.'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={onCancel}
            style={{ padding: '10px 20px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>
            Cancel
          </button>
          <button type="button" onClick={handleSave}
            style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            {mode === 'create' ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div style={SS.card}>
        <TabBar
          tabs={['Basic Details', 'Financial Rules', 'Eligibility & Workflow', 'Document Requirements']}
          active={activeTab}
          onChange={setActiveTab}
          tabErrors={tabErrors}
        />
        {activeTab === 0 && <Tab1Basic form={form} errors={errors} set={set} />}
        {activeTab === 1 && <Tab2Financial form={form} errors={errors} set={set} />}
        {activeTab === 2 && <Tab3Eligibility form={form} errors={errors} set={set} />}
        {activeTab === 3 && <Tab4Documents form={form} set={set} />}
      </div>

      {submitted && Object.keys(errors).length > 0 && (
        <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: `1px solid ${COLORS.red}`, color: COLORS.red, fontSize: 13 }}>
          ⚠ Fix {Object.keys(errors).length} validation error{Object.keys(errors).length > 1 ? 's' : ''} before saving. Tabs with errors are marked with a red dot.
        </div>
      )}
    </div>
  );
}

// ─── Product Detail View ──────────────────────────────────────────────────────

function ProductDetail({ product, onEdit, onBack }) {
  const [activeTab, setActiveTab] = useState(0);

  const Row = ({ label, value }) => (
    <div>
      <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 14, color: COLORS.text }}>{value || '—'}</div>
    </div>
  );

  const D2 = ({ children }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px' }}>{children}</div>
  );

  const DL = { fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 };

  const Chips = ({ items, color = COLORS.subtle, bg = COLORS.surface, border = COLORS.border }) => (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      {(items || []).length > 0
        ? items.map(t => <span key={t} style={{ background: bg, color, border: `1px solid ${border}`, borderRadius: 6, padding: '3px 9px', fontSize: 12 }}>{t}</span>)
        : <span style={{ color: COLORS.muted, fontSize: 13 }}>—</span>
      }
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={onBack}
            style={{ background: 'none', border: `1px solid ${COLORS.border}`, color: COLORS.muted, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>
            ← Back
          </button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>{product.productName}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: COLORS.muted, fontFamily: 'monospace' }}>{product.productCode}</span>
              <TypeBadge type={product.loanType} />
              <StatusBadge status={product.status} />
            </div>
          </div>
        </div>
        <button onClick={onEdit}
          style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
          Edit Product
        </button>
      </div>

      {/* Quick stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          ['Interest Rate', `${product.interestRate || '—'}% p.a.`, COLORS.accent],
          ['Loan Range', `${fmtMoney(product.minLoanAmount)} – ${fmtMoney(product.maxLoanAmount)}`, COLORS.blue],
          ['Tenure', product.minTenure && product.maxTenure ? `${product.minTenure}–${product.maxTenure} mo` : '—', COLORS.green],
          ['Disbursed', String(product.disbursedCount || 0), COLORS.purple],
        ].map(([label, value, color]) => (
          <div key={label} style={{ ...SS.card, padding: '14px 18px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={SS.card}>
        <TabBar tabs={['Basic Details', 'Financial Rules', 'Eligibility & Workflow', 'Document Requirements']} active={activeTab} onChange={setActiveTab} />

        {activeTab === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <Sect title="Product Identity" />
              <D2>
                <Row label="Product Name" value={product.productName} />
                <Row label="Product Code" value={product.productCode} />
                <Row label="Loan Type" value={product.loanType} />
                <Row label="Status" value={product.status} />
              </D2>
            </div>
            {product.description && (
              <div>
                <Sect title="Description" />
                <p style={{ fontSize: 13, color: COLORS.subtle, lineHeight: 1.7, margin: 0 }}>{product.description}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <Sect title="Loan Amount" />
              <D2>
                <Row label="Minimum" value={fmtMoney(product.minLoanAmount)} />
                <Row label="Maximum" value={fmtMoney(product.maxLoanAmount)} />
              </D2>
            </div>
            <div>
              <Sect title="Tenure" />
              <D2>
                <Row label="Minimum" value={product.minTenure ? `${product.minTenure} months` : null} />
                <Row label="Maximum" value={product.maxTenure ? `${product.maxTenure} months` : null} />
              </D2>
            </div>
            <div>
              <Sect title="Interest" />
              <D2>
                <Row label="Type" value={product.interestType} />
                <Row label="Rate" value={product.interestRate ? `${product.interestRate}% p.a.` : null} />
              </D2>
            </div>
            <div>
              <Sect title="Fees" />
              <D2>
                <Row label="Processing Fee" value={product.processingFeeValue ? `${product.processingFeeValue}${product.processingFeeType === 'Percentage' ? '%' : ' ₹'}` : null} />
                <Row label="Fee Type" value={product.processingFeeType} />
                <Row label="Documentation Charge" value={fmtMoney(product.documentationCharge)} />
                <Row label="Insurance Charge" value={fmtMoney(product.insuranceCharge)} />
              </D2>
            </div>
            <div>
              <Sect title="Penalties" />
              <D2>
                <Row label="Late Fee Type" value={product.lateFeeType} />
                <Row label="Late Fee" value={product.lateFeeValue ? `${product.lateFeeValue}${product.lateFeeType === 'Percentage' ? '%' : ' ₹'}` : null} />
                <Row label="Bounce Charge" value={fmtMoney(product.bounceCharge)} />
                <Row label="Penalty Interest" value={product.penaltyInterest ? `${product.penaltyInterest}%` : null} />
              </D2>
            </div>
          </div>
        )}

        {activeTab === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Eligibility Rules */}
            <div>
              <Sect title="Eligibility Rules" />
              <div style={{ marginBottom: 16 }}>
                <div style={DL}>Employment Types</div>
                <Chips items={product.employmentTypes} color={COLORS.green} bg="rgba(16,185,129,0.1)" border="rgba(16,185,129,0.3)" />
              </div>
              <D2>
                <Row label="Min Monthly Income" value={fmtMoney(product.minMonthlyIncome)} />
                <Row label="Min CIBIL Score" value={product.minCibilScore} />
                <Row label="Age Range" value={product.minAge && product.maxAge ? `${product.minAge}–${product.maxAge} years` : null} />
                <Row label="Min Work Experience" value={product.minWorkExperience ? `${product.minWorkExperience} months` : null} />
                <Row label="Min Business Vintage" value={product.minBusinessVintage ? `${product.minBusinessVintage} months` : null} />
                <Row label="Residency Requirement" value={product.residencyRequirement} />
              </D2>
            </div>

            {/* Customer Type */}
            <div>
              <Sect title="Customer Type" />
              <Chips items={product.customerTypes} color={COLORS.blue} bg="rgba(59,130,246,0.1)" border="rgba(59,130,246,0.3)" />
            </div>

            {/* Geographic Restrictions */}
            {((product.allowedStates || []).length > 0 || (product.allowedCities || []).length > 0) && (
              <div>
                <Sect title="Geographic Restrictions" />
                {(product.allowedStates || []).length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={DL}>Allowed States</div>
                    <Chips items={product.allowedStates} />
                  </div>
                )}
                {(product.allowedCities || []).length > 0 && (
                  <div>
                    <div style={DL}>Allowed Cities</div>
                    <Chips items={product.allowedCities} />
                  </div>
                )}
              </div>
            )}

            {/* Workflow Rules */}
            <div>
              <Sect title="Workflow Rules" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  ['Requires Guarantor', product.requiresGuarantor],
                  ['Requires Collateral', product.requiresCollateral],
                  ['Requires Field Verification', product.requiresFieldVerification],
                  ['Requires Manager Approval', product.requiresManagerApproval],
                  ['Requires Credit Officer Approval', product.requiresCreditOfficerApproval],
                  ['Requires Branch Manager Approval', product.requiresBranchManagerApproval],
                  ['Auto Approval Eligible', product.autoApprovalEligible],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 14px', borderRadius: 8, background: COLORS.surface }}>
                    <span style={{ fontSize: 13, color: COLORS.text }}>{label}</span>
                    <span style={{ fontWeight: 700, fontSize: 13, color: val ? COLORS.green : COLORS.muted }}>{val ? 'Yes' : 'No'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Guarantor details */}
            {product.requiresGuarantor && (
              <div>
                <Sect title="Guarantor Details" />
                <D2>
                  <Row label="Min Guarantors" value={product.minGuarantors} />
                  <Row label="Guarantor Income Required" value={fmtMoney(product.guarantorIncomeRequired)} />
                </D2>
                {(product.guarantorRelationships || []).length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ ...DL, marginBottom: 8 }}>Allowed Relationships</div>
                    <Chips items={product.guarantorRelationships} />
                  </div>
                )}
              </div>
            )}

            {/* Collateral details */}
            {product.requiresCollateral && (
              <div>
                <Sect title="Collateral Details" />
                {(product.collateralTypes || []).length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ ...DL, marginBottom: 8 }}>Collateral Types</div>
                    <Chips items={product.collateralTypes} />
                  </div>
                )}
                <D2>
                  <Row label="Min Collateral Coverage" value={product.minCollateralCoverage ? `${product.minCollateralCoverage}%` : null} />
                </D2>
              </div>
            )}

            {/* Verification details */}
            {product.requiresFieldVerification && (product.verificationTypes || []).length > 0 && (
              <div>
                <Sect title="Verification Type" />
                <Chips items={product.verificationTypes} />
              </div>
            )}

            {/* Auto Approval limits */}
            {product.autoApprovalEligible && (
              <div>
                <Sect title="Auto Approval Limits" />
                <D2>
                  <Row label="Max Loan Amount" value={fmtMoney(product.autoApprovalMaxAmount)} />
                  <Row label="Min CIBIL Score" value={product.autoApprovalMinCibil} />
                  <Row label="Max DTI Ratio" value={product.autoApprovalMaxDti ? `${product.autoApprovalMaxDti}%` : null} />
                </D2>
              </div>
            )}

          </div>
        )}

        {activeTab === 3 && (() => {
          const docs = (product.documentRequirements && product.documentRequirements.length > 0)
            ? product.documentRequirements
            : DEFAULT_DOC_REQUIREMENTS;
          const required = docs.filter(d => d.required);
          const notRequired = docs.filter(d => !d.required);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Summary bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                <span style={{ fontSize: 13, color: COLORS.muted }}>Document requirements configured for this product</span>
                <span style={{ fontSize: 13 }}>
                  <span style={{ color: COLORS.accent, fontWeight: 700, fontSize: 15 }}>{required.length}</span>
                  <span style={{ color: COLORS.muted }}> / {docs.length} required</span>
                </span>
              </div>

              {/* Required documents */}
              {required.length > 0 && (
                <div>
                  <div style={{ ...DL, marginBottom: 10 }}>Required Documents</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {required.map(doc => (
                      <div key={doc.docId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.accent, display: 'inline-block', flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: COLORS.text, fontWeight: 600 }}>{doc.docName}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {(doc.applicableTo || []).length > 0
                            ? doc.applicableTo.map(a => (
                              <span key={a} style={{ background: 'rgba(16,185,129,0.1)', color: COLORS.green, border: '1px solid rgba(16,185,129,0.3)', borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 600 }}>{a}</span>
                            ))
                            : <span style={{ color: COLORS.muted, fontSize: 12 }}>—</span>
                          }
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Not required */}
              {notRequired.length > 0 && (
                <div>
                  <div style={{ ...DL, marginBottom: 10 }}>Not Required</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {notRequired.map(doc => (
                      <span key={doc.docId} style={{ background: 'transparent', color: COLORS.muted, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '5px 12px', fontSize: 12 }}>
                        {doc.docName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {required.length === 0 && (
                <div style={{ textAlign: 'center', padding: 32, color: COLORS.muted, fontSize: 13 }}>
                  No document requirements configured for this product.
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const NavBtn = ({ label, target, disabled }) => (
    <button onClick={() => !disabled && onChange(target)} disabled={disabled}
      style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: disabled ? COLORS.muted : COLORS.subtle, cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, opacity: disabled ? 0.45 : 1 }}>
      {label}
    </button>
  );
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, paddingTop: 16, borderTop: `1px solid ${COLORS.border}`, marginTop: 8 }}>
      <NavBtn label="← Prev" target={page - 1} disabled={page === 1} />
      {Array.from({ length: total }, (_, i) => i + 1).map(n => (
        <button key={n} onClick={() => onChange(n)}
          style={{ padding: '6px 11px', borderRadius: 6, border: `1px solid ${n === page ? COLORS.accent : COLORS.border}`, background: n === page ? 'rgba(245,158,11,0.12)' : 'transparent', color: n === page ? COLORS.accent : COLORS.muted, cursor: 'pointer', fontSize: 12, fontWeight: n === page ? 700 : 400 }}>
          {n}
        </button>
      ))}
      <NavBtn label="Next →" target={page + 1} disabled={page === total} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LoanProductsPage() {
  const [view, setView] = useState('list');
  const [selected, setSelected] = useState(null);
  const [products, setProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : SEEDED;
    } catch { return SEEDED; }
  });
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const filtered = useMemo(() => products.filter(p => {
    if (p.deleted) return false;
    const q = search.toLowerCase();
    const matchQ = !q || p.productName.toLowerCase().includes(q) || p.productCode.toLowerCase().includes(q);
    const matchT = filterType === 'All' || p.loanType === filterType;
    const matchS = filterStatus === 'All' || p.status === filterStatus;
    return matchQ && matchT && matchS;
  }), [products, search, filterType, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = useMemo(() => {
    const vis = products.filter(p => !p.deleted);
    return {
      total: vis.length,
      active: vis.filter(p => p.status === 'Active').length,
      inactive: vis.filter(p => p.status !== 'Active').length,
    };
  }, [products]);

  const handleSave = (product) => {
    setProducts(prev =>
      prev.find(p => p.id === product.id)
        ? prev.map(p => p.id === product.id ? product : p)
        : [product, ...prev]
    );
    setSelected(product);
    setView('detail');
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    setProducts(prev => prev.map(p => p.id === id ? { ...p, deleted: true } : p));
    setSelected(null);
    setView('list');
  };

  // ── Sub-views ──────────────────────────────────────────────────────────────

  if (view === 'create') {
    return (
      <div style={{ padding: '24px 28px' }}>
        <ProductForm
          initial={{ ...BLANK, documentRequirements: DEFAULT_DOC_REQUIREMENTS.map(d => ({ ...d })), createdAt: new Date().toISOString().split('T')[0] }}
          mode="create"
          onSave={handleSave}
          onCancel={() => setView('list')}
        />
      </div>
    );
  }

  if (view === 'edit' && selected) {
    return (
      <div style={{ padding: '24px 28px' }}>
        <ProductForm
          initial={selected}
          mode="edit"
          onSave={handleSave}
          onCancel={() => setView('detail')}
        />
      </div>
    );
  }

  if (view === 'detail' && selected) {
    return (
      <div style={{ padding: '24px 28px' }}>
        <ProductDetail
          product={selected}
          onEdit={() => setView('edit')}
          onBack={() => { setSelected(null); setView('list'); }}
        />
      </div>
    );
  }

  // ── List view ──────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '24px 28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Loan Products</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>
            Configure loan products, interest rates, fees and eligibility rules.
          </div>
        </div>
        <button
          onClick={() => setView('create')}
          style={{ padding: '11px 20px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
          + New Product
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          ['Total Products', stats.total, COLORS.text],
          ['Active', stats.active, COLORS.green],
          ['Inactive', stats.inactive, COLORS.muted],
        ].map(([label, value, color]) => (
          <div key={label} style={{ ...SS.card, padding: '14px 20px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div style={{ ...SS.card, padding: '14px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="Search by name or code…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ ...SS.input, width: 260 }}
          />
          <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}
            style={{ ...SS.input, width: 170 }}>
            <option value="All">All Types</option>
            {LOAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
            style={{ ...SS.input, width: 140 }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          {(search || filterType !== 'All' || filterStatus !== 'All') && (
            <button
              onClick={() => { setSearch(''); setFilterType('All'); setFilterStatus('All'); setPage(1); }}
              style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 12 }}>
              Clear
            </button>
          )}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: COLORS.muted }}>
            {filtered.length} product{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Table */}
      <div style={SS.card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Code', 'Product Name', 'Type', 'Interest Rate', 'Amount Range', 'Tenure', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 10, color: COLORS.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: `1px solid ${COLORS.border}` }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 48, color: COLORS.muted, fontSize: 14 }}>
                  No products found
                </td>
              </tr>
            ) : pageItems.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${COLORS.border}`, background: i % 2 !== 0 ? 'rgba(255,255,255,0.012)' : 'transparent' }}>
                <td style={{ padding: '13px 14px', fontSize: 11, color: COLORS.accent, fontWeight: 700, fontFamily: 'monospace', letterSpacing: 0.5 }}>{p.productCode}</td>
                <td style={{ padding: '13px 14px' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{p.productName}</div>
                  {p.description && (
                    <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.description}
                    </div>
                  )}
                </td>
                <td style={{ padding: '13px 14px' }}><TypeBadge type={p.loanType} /></td>
                <td style={{ padding: '13px 14px', fontSize: 13, color: COLORS.accent, fontWeight: 700 }}>
                  {p.interestRate ? `${p.interestRate}%` : '—'}
                </td>
                <td style={{ padding: '13px 14px', fontSize: 12, color: COLORS.subtle, whiteSpace: 'nowrap' }}>
                  {fmtMoney(p.minLoanAmount)}<span style={{ color: COLORS.border }}> – </span>{fmtMoney(p.maxLoanAmount)}
                </td>
                <td style={{ padding: '13px 14px', fontSize: 12, color: COLORS.subtle }}>
                  {p.minTenure && p.maxTenure ? `${p.minTenure}–${p.maxTenure}m` : '—'}
                </td>
                <td style={{ padding: '13px 14px' }}><StatusBadge status={p.status} /></td>
                <td style={{ padding: '13px 14px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => { setSelected(p); setView('detail'); }} title="View" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    <button onClick={() => { setSelected(p); setView('edit'); }} title="Edit" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button onClick={() => handleDelete(p.id)} title="Delete" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.red}`, background: 'rgba(239,68,68,0.1)', color: COLORS.red, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} total={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

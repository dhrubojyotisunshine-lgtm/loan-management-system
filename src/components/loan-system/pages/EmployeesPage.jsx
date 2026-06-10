import React, { useState, useEffect, useMemo, useRef } from 'react';
import { COLORS, mockBranches, mockEmployees } from '../constants';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'employees_mgmt_v1';
const PAGE_SIZE = 10;

const DEPARTMENTS = ['Operations', 'Collections', 'Recovery', 'Accounts', 'Sales', 'Credit', 'Administration'];
const ROLES = ['Company Admin', 'Branch Manager', 'Loan Officer', 'Collection Agent', 'Recovery Executive', 'Accountant', 'Customer Support'];
const EMPLOYMENT_TYPES = ['Permanent', 'Contract', 'Intern', 'Consultant'];
const TARGET_TYPES = ['Loan Disbursement', 'Collection Amount', 'Recovery Amount', 'Lead Conversion'];
const EMPLOYEE_STATUSES = ['Active', 'Inactive', 'On Leave', 'Suspended'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const FIELD_STAFF_ROLES = ['Loan Officer', 'Collection Agent', 'Recovery Executive'];

const FORM_TABS = ['Personal', 'Employment', 'Salary & Targets', 'Login & Access', 'Field Staff'];

const TAB_FIELDS = [
  ['fullName', 'email', 'phone', 'gender'],
  ['branchId', 'department', 'role', 'joiningDate'],
  ['monthlySalary', 'monthlyTarget'],
  [],
  [],
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function genId(existing) {
  const max = existing.reduce((m, e) => {
    const match = /EMP-(\d+)/.exec(e.id || '');
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `EMP-${String(max + 1).padStart(3, '0')}`;
}

function genPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const all = upper + lower + digits;
  let pass = upper[Math.floor(Math.random() * upper.length)]
    + digits[Math.floor(Math.random() * digits.length)];
  for (let i = 0; i < 6; i++) pass += all[Math.floor(Math.random() * all.length)];
  return pass.split('').sort(() => Math.random() - 0.5).join('');
}

function genUsername(name) {
  const parts = (name || '').trim().toLowerCase().split(/\s+/);
  if (parts.length >= 2) return parts[0] + '.' + parts[parts.length - 1];
  return (parts[0] || 'user') + Math.floor(100 + Math.random() * 900);
}

function fmtSalary(v) {
  const n = Number(v);
  return n ? `₹${n.toLocaleString('en-IN')}` : '—';
}

// ─── Color Functions ──────────────────────────────────────────────────────────

const empStatusColor = (s) => {
  if (s === 'Active')   return { bg: '#064E3B', text: '#10B981' };
  if (s === 'On Leave') return { bg: '#1E1B4B', text: '#818CF8' };
  if (s === 'Suspended')return { bg: '#450A0A', text: '#EF4444' };
  return { bg: '#1E293B', text: '#94A3B8' }; // Inactive
};

const roleColor = (r) => {
  if (r === 'Company Admin')       return COLORS.accent;
  if (r === 'Branch Manager')      return COLORS.blue;
  if (r === 'Loan Officer')        return COLORS.green;
  if (r === 'Collection Agent')    return COLORS.purple;
  if (r === 'Recovery Executive')  return COLORS.red;
  if (r === 'Accountant')          return '#06B6D4';
  return COLORS.muted;
};

const deptColor = (d) => {
  if (d === 'Operations')    return COLORS.accent;
  if (d === 'Credit')        return COLORS.blue;
  if (d === 'Collections')   return COLORS.purple;
  if (d === 'Recovery')      return COLORS.red;
  if (d === 'Sales')         return COLORS.green;
  if (d === 'Accounts')      return '#06B6D4';
  return COLORS.muted;
};

// ─── Data Model ───────────────────────────────────────────────────────────────

const BLANK = {
  id: '',
  // Personal
  fullName: '', email: '', phone: '', gender: '',
  dob: '', address: '', photo: '',
  // Employment
  branchId: '', department: '', role: '',
  reportingManagerId: '', joiningDate: '', employmentType: 'Permanent',
  // Salary & Targets
  monthlySalary: '', targetType: 'Loan Disbursement',
  monthlyTarget: '', incentivePercentage: '',
  // Login & Access
  username: '', password: '', status: 'Active',
  // Field Staff
  gpsTracking: false, dailyVisitReporting: false, assignedArea: '',
  // Meta
  createdAt: '',
};

const ROLE_MAP = {
  'Branch Manager': 'Branch Manager',
  'Field Agent': 'Collection Agent',
  'Credit Officer': 'Loan Officer',
  'Recovery Agent': 'Recovery Executive',
  'Sales Executive': 'Customer Support',
  'Admin': 'Company Admin',
};

const SEEDED = mockEmployees.map(e => {
  const branchId = (mockBranches.find(b => b.name === e.branch) || mockBranches[0])?.id || 'BR-001';
  const normRole = ROLE_MAP[e.role] || (ROLES.includes(e.role) ? e.role : 'Customer Support');
  const normDept = e.department === 'IT' ? 'Administration' : (DEPARTMENTS.includes(e.department) ? e.department : 'Operations');
  const salary = String(e.salary || '').replace(/[₹,]/g, '').trim();
  const isField = FIELD_STAFF_ROLES.includes(normRole);
  const ttype = isField ? (normRole === 'Loan Officer' ? 'Loan Disbursement' : 'Collection Amount') : 'Loan Disbursement';
  return {
    ...BLANK,
    id: e.id,
    fullName: e.name, email: e.email, phone: e.phone.replace(/[-\s]/g, ''), gender: e.gender,
    branchId, department: normDept, role: normRole,
    joiningDate: e.joiningDate, employmentType: 'Permanent',
    monthlySalary: salary, targetType: ttype,
    monthlyTarget: String(e.targets || ''),
    status: e.status === 'On Leave' ? 'On Leave' : (e.status === 'Active' ? 'Active' : 'Inactive'),
    username: e.email.split('@')[0],
    password: 'Loan@2024',
    gpsTracking: isField, dailyVisitReporting: isField,
    createdAt: e.joiningDate,
  };
});

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(form) {
  const e = {};
  if (!form.fullName?.trim()) e.fullName = 'Full name is required';
  if (!form.email?.trim()) e.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
  if (!form.phone?.trim()) e.phone = 'Phone number is required';
  else if (!/^\d{10}$/.test(form.phone.replace(/[-\s]/g, ''))) e.phone = 'Must be 10 digits';
  if (!form.gender) e.gender = 'Gender is required';
  if (!form.branchId) e.branchId = 'Branch is required';
  if (!form.department) e.department = 'Department is required';
  if (!form.role) e.role = 'Role is required';
  if (!form.joiningDate) e.joiningDate = 'Joining date is required';
  if (form.monthlySalary && Number(form.monthlySalary) < 0) e.monthlySalary = 'Salary cannot be negative';
  if (form.monthlyTarget && Number(form.monthlyTarget) < 0) e.monthlyTarget = 'Target cannot be negative';
  return e;
}

// ─── Shared Styles ────────────────────────────────────────────────────────────

const SS = {
  input:  { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' },
  label:  { fontSize: 12, color: COLORS.muted, marginBottom: 5, display: 'block', fontWeight: 500 },
  error:  { color: COLORS.red, fontSize: 11, marginTop: 4 },
  card:   { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 },
  secHead:{ fontSize: 10, fontWeight: 700, color: COLORS.muted, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${COLORS.border}` },
};

// ─── Shared Components ────────────────────────────────────────────────────────

function Badge({ label, colorFn }) {
  const c = colorFn(label);
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{String(label).toUpperCase()}</span>;
}

function TabBar({ tabs, active, onChange, tabErrors = [] }) {
  return (
    <div style={{ display: 'flex', borderBottom: `1px solid ${COLORS.border}`, marginBottom: 24, overflowX: 'auto' }}>
      {tabs.map((tab, i) => {
        const on = active === i;
        return (
          <button key={tab} type="button" onClick={() => onChange(i)}
            style={{ padding: '10px 18px', fontSize: 12, fontWeight: on ? 700 : 400, border: 'none', cursor: 'pointer', borderBottom: on ? `2px solid ${COLORS.accent}` : '2px solid transparent', background: 'transparent', color: on ? COLORS.accent : COLORS.muted, display: 'flex', alignItems: 'center', gap: 6, marginBottom: -1, whiteSpace: 'nowrap', flexShrink: 0 }}>
            {tab}
            {tabErrors[i] && <span style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.red, display: 'inline-block' }} />}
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

function SearchableSelect({ value, onChange, options, placeholder, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = e => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setQuery(''); } };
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
        <span style={{ color: COLORS.muted, fontSize: 11 }}>▾</span>
      </div>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 300, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 8, maxHeight: 220, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          <div style={{ padding: '8px 10px', borderBottom: `1px solid ${COLORS.border}` }}>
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
            {!filtered.length && <div style={{ padding: '12px 14px', color: COLORS.muted, fontSize: 12 }}>No results</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function ConfirmModal({ name, action, actionColor, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)' }}>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 32, width: 380, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: `${actionColor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>⚠</div>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text, marginBottom: 8 }}>Confirm Action</div>
          <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.6 }}>{action} <strong style={{ color: COLORS.text }}>{name}</strong>?</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: 11, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: 11, borderRadius: 8, border: 'none', background: actionColor, color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>Confirm</button>
        </div>
      </div>
    </div>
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

// ─── Employee Form Context & Field ───────────────────────────────────────────

const EmployeeFormCtx = React.createContext({});

function Field({ label, k, type = 'text', opts, req, placeholder, digits }) {
  const { form, errors, set } = React.useContext(EmployeeFormCtx);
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
          placeholder={placeholder}
          style={{ ...SS.input, borderColor: errors[k] ? COLORS.red : COLORS.border }} />
      )}
      {errors[k] && <div style={SS.error}>{errors[k]}</div>}
    </div>
  );
}

// ─── Employee Form ────────────────────────────────────────────────────────────

function EmployeeForm({ initial, mode, allEmployees, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({ ...BLANK, ...initial }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => {
    setForm(f => {
      const next = { ...f, [k]: v };
      if (k === 'fullName' && mode === 'create' && !f._userEditedUsername) {
        next.username = genUsername(v);
      }
      return next;
    });
    if (submitted) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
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
  const isFieldStaff = FIELD_STAFF_ROLES.includes(form.role);
  const branchOptions = mockBranches.filter(b => b.status === 'Active').map(b => ({ id: b.id, label: `${b.name} — ${b.city}` }));
  const managerOptions = [
    { id: '', label: 'No Reporting Manager' },
    ...allEmployees.filter(e => !e.deleted && e.id !== form.id && ['Branch Manager', 'Company Admin'].includes(e.role)).map(e => ({ id: e.id, label: `${e.fullName} (${e.role})` })),
  ];
  const annualSalary = Number(form.monthlySalary) ? Number(form.monthlySalary) * 12 : 0;
  const initials = (form.fullName || '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const photoInputRef = useRef(null);
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => set('photo', ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <EmployeeFormCtx.Provider value={{ form, errors, set }}>
    <div style={{ padding: '24px 28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={onCancel} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>{mode === 'create' ? 'New Employee' : `Edit: ${initial?.fullName || ''}`}</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 3 }}>{mode === 'create' ? 'Register a new team member' : 'Update employee information'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{ padding: '10px 20px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            {mode === 'create' ? 'Create Employee' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div style={SS.card}>
        <TabBar tabs={FORM_TABS} active={activeTab} onChange={setActiveTab} tabErrors={tabErrors} />

        {/* ── Tab 0: Personal Information ──────────────────────────── */}
        {activeTab === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Photo + ID row */}
            <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
              {/* Profile photo area */}
              <div style={{ flexShrink: 0 }}>
                <label style={SS.label}>Profile Photo</label>
                <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
                <div onClick={() => photoInputRef.current?.click()}
                  style={{ width: 88, height: 88, borderRadius: '50%', background: form.photo ? 'transparent' : `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: '#000', border: `2px dashed ${COLORS.border}`, cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                  title="Click to upload photo">
                  {form.photo
                    ? <img src={form.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : (initials || '?')}
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                    onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                    <span style={{ fontSize: 18 }}>📷</span>
                    <span style={{ fontSize: 10, color: '#fff', fontWeight: 600, marginTop: 2 }}>{form.photo ? 'Change' : 'Upload'}</span>
                  </div>
                </div>
                <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 5, textAlign: 'center' }}>JPG / PNG</div>
                {form.photo && (
                  <button type="button" onClick={() => set('photo', '')}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: '3px 0', borderRadius: 5, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.red, fontSize: 10, cursor: 'pointer' }}>
                    Remove
                  </button>
                )}
              </div>
              {/* Employee ID */}
              <div style={{ flex: 1 }}>
                <label style={SS.label}>Employee ID</label>
                <div style={{ ...SS.input, color: COLORS.muted, background: COLORS.bg, fontFamily: 'monospace' }}>{form.id || 'Auto-generated on save'}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Full Name" k="fullName" req />
              <Field label="Email Address" k="email" type="email" req />
              <Field label="Phone Number" k="phone" req digits />
              <div>
                <label style={SS.label}>Gender <span style={{ color: COLORS.red }}>*</span></label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {GENDER_OPTIONS.map(g => {
                    const on = form.gender === g;
                    return (
                      <button key={g} type="button" onClick={() => set('gender', g)}
                        style={{ flex: 1, padding: '9px 8px', borderRadius: 7, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? COLORS.blue : COLORS.border}`, background: on ? 'rgba(59,130,246,0.12)' : 'transparent', color: on ? COLORS.blue : COLORS.muted }}>
                        {g}
                      </button>
                    );
                  })}
                </div>
                {errors.gender && <div style={SS.error}>{errors.gender}</div>}
              </div>
              <Field label="Date of Birth" k="dob" type="date" />
            </div>
            <div>
              <label style={SS.label}>Address</label>
              <textarea value={form.address || ''} onChange={e => set('address', e.target.value)} rows={3}
                style={{ ...SS.input, resize: 'vertical', minHeight: 72 }} placeholder="Full address…" />
            </div>
          </div>
        )}

        {/* ── Tab 1: Employment Details ─────────────────────────────── */}
        {activeTab === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={SS.label}>Branch <span style={{ color: COLORS.red }}>*</span></label>
                <SearchableSelect value={form.branchId} onChange={v => set('branchId', v)} options={branchOptions} placeholder="Search and select branch…" error={!!errors.branchId} />
                {errors.branchId && <div style={SS.error}>{errors.branchId}</div>}
              </div>
              <Field label="Department" k="department" opts={DEPARTMENTS} req />
              <Field label="Role" k="role" opts={ROLES} req />
              <div>
                <label style={SS.label}>Reporting Manager</label>
                <SearchableSelect value={form.reportingManagerId} onChange={v => set('reportingManagerId', v)} options={managerOptions} placeholder="Select reporting manager…" />
              </div>
              <Field label="Joining Date" k="joiningDate" type="date" req />
            </div>

            <div>
              <div style={SS.secHead}>Employment Type</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {EMPLOYMENT_TYPES.map(t => {
                  const on = form.employmentType === t;
                  return (
                    <button key={t} type="button" onClick={() => set('employmentType', t)}
                      style={{ padding: '8px 20px', borderRadius: 7, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? COLORS.accent : COLORS.border}`, background: on ? 'rgba(245,158,11,0.12)' : 'transparent', color: on ? COLORS.accent : COLORS.muted }}>
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branch info card */}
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

        {/* ── Tab 2: Salary & Targets ───────────────────────────────── */}
        {activeTab === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Annual summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {[
                { label: 'Monthly Salary', value: form.monthlySalary ? fmtSalary(form.monthlySalary) : '—', color: COLORS.green },
                { label: 'Annual CTC (est.)', value: annualSalary ? fmtSalary(annualSalary) : '—', color: COLORS.accent },
                { label: 'Monthly Target', value: form.monthlyTarget ? Number(form.monthlyTarget).toLocaleString('en-IN') : '—', color: COLORS.blue },
              ].map(s => (
                <div key={s.label} style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div>
              <div style={SS.secHead}>Salary</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={SS.label}>Monthly Salary (₹)</label>
                  <input type="text" inputMode="decimal" value={form.monthlySalary || ''} onChange={e => set('monthlySalary', e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))}
                    style={{ ...SS.input, borderColor: errors.monthlySalary ? COLORS.red : COLORS.border }} placeholder="Enter amount" />
                  {errors.monthlySalary && <div style={SS.error}>{errors.monthlySalary}</div>}
                </div>
                <div>
                  <label style={SS.label}>Incentive Percentage (%)</label>
                  <input type="text" inputMode="decimal" value={form.incentivePercentage || ''} onChange={e => set('incentivePercentage', e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))}
                    style={SS.input} placeholder="e.g. 5" />
                </div>
              </div>
            </div>

            <div>
              <div style={SS.secHead}>Performance Target</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Target Type" k="targetType" opts={TARGET_TYPES} />
                <div>
                  <label style={SS.label}>Monthly Target (Value / Count)</label>
                  <input type="text" inputMode="decimal" value={form.monthlyTarget || ''} onChange={e => set('monthlyTarget', e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))}
                    style={{ ...SS.input, borderColor: errors.monthlyTarget ? COLORS.red : COLORS.border }} placeholder="Enter target number" />
                  {errors.monthlyTarget && <div style={SS.error}>{errors.monthlyTarget}</div>}
                </div>
              </div>
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.muted }}>
                Targets are tracked in the Performance module. Incentive is calculated as a percentage of salary upon 100% target achievement.
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 3: Login & Access ─────────────────────────────────── */}
        {activeTab === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <div style={SS.secHead}>Login Credentials</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={SS.label}>Username</label>
                  <input value={form.username || ''} onChange={e => { set('_userEditedUsername', true); set('username', e.target.value); }}
                    style={SS.input} placeholder="Auto-suggested from name" />
                </div>
                <div>
                  <label style={SS.label}>Password</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <input type={showPass ? 'text' : 'password'} value={form.password || ''} onChange={e => set('password', e.target.value)}
                        style={{ ...SS.input, paddingRight: 40 }} />
                      <button type="button" onClick={() => setShowPass(p => !p)}
                        style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>
                        {showPass ? '🙈' : '👁'}
                      </button>
                    </div>
                    <button type="button" onClick={() => set('password', genPassword())}
                      style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' }}>
                      Regenerate
                    </button>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: 'rgba(245,158,11,0.06)', border: `1px solid rgba(245,158,11,0.2)`, fontSize: 12, color: COLORS.muted }}>
                Credentials will be sent to the employee's registered email upon account activation.
              </div>
            </div>

            <div>
              <div style={SS.secHead}>Account Status</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {EMPLOYEE_STATUSES.map(s => {
                  const on = form.status === s;
                  const sc = empStatusColor(s);
                  return (
                    <button key={s} type="button" onClick={() => set('status', s)}
                      style={{ padding: '9px 22px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? sc.text : COLORS.border}`, background: on ? `${sc.bg}` : 'transparent', color: on ? sc.text : COLORS.muted }}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 4: Field Staff Details ────────────────────────────── */}
        {activeTab === 4 && !isFieldStaff && (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <div style={{ fontSize: 36, marginBottom: 14, opacity: 0.25 }}>📍</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>Not Applicable</div>
            <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.7 }}>
              Field Staff Details apply only to field roles:<br />
              <strong style={{ color: COLORS.subtle }}>Loan Officer, Collection Agent, Recovery Executive</strong>
            </div>
            <div style={{ marginTop: 16, fontSize: 12, color: COLORS.muted }}>
              Current role: <strong style={{ color: form.role ? roleColor(form.role) : COLORS.muted }}>{form.role || 'Not selected — set in Employment tab'}</strong>
            </div>
          </div>
        )}

        {activeTab === 4 && isFieldStaff && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ padding: '12px 16px', borderRadius: 8, background: 'rgba(16,185,129,0.06)', border: `1px solid rgba(16,185,129,0.2)`, fontSize: 13, color: COLORS.muted }}>
              Role: <strong style={{ color: roleColor(form.role) }}>{form.role}</strong> — field tracking settings are required.
            </div>

            <div>
              <div style={SS.secHead}>Tracking Settings</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'GPS Tracking Enabled', sub: 'Track real-time location during field visits', k: 'gpsTracking' },
                  { label: 'Daily Visit Reporting', sub: 'Require end-of-day visit summary submission', k: 'dailyVisitReporting' },
                ].map(({ label, sub, k }) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                    <div>
                      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{label}</div>
                      <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 3 }}>{sub}</div>
                    </div>
                    <YesNoToggle value={form[k]} onChange={v => set(k, v)} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={SS.secHead}>Area Assignment</div>
              <div>
                <label style={SS.label}>Assigned Area / Territory</label>
                <input value={form.assignedArea || ''} onChange={e => set('assignedArea', e.target.value)}
                  style={SS.input} placeholder="e.g. Vijay Nagar, Scheme 54, Indore" />
              </div>
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.muted }}>
                Attendance, Collections, and Recovery modules will use this area for route assignment and visit tracking.
              </div>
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
            {mode === 'create' ? 'Create Employee' : 'Save Changes'}
          </button>
        )}
      </div>

      {submitted && Object.keys(errors).length > 0 && (
        <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: `1px solid ${COLORS.red}`, color: COLORS.red, fontSize: 13 }}>
          ⚠ Fix {Object.keys(errors).length} validation error{Object.keys(errors).length > 1 ? 's' : ''} — tabs with errors are marked with a red dot.
        </div>
      )}
    </div>
    </EmployeeFormCtx.Provider>
  );
}

// ─── Employee Detail ──────────────────────────────────────────────────────────

function EmployeeDetail({ employee, allEmployees, onBack, onEdit, onToggleStatus }) {
  const [activeTab, setActiveTab] = useState(0);
  const [showPass, setShowPass] = useState(false);

  const branch = mockBranches.find(b => b.id === employee.branchId);
  const manager = allEmployees.find(e => e.id === employee.reportingManagerId);
  const initials = (employee.fullName || '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const isFieldStaff = FIELD_STAFF_ROLES.includes(employee.role);
  const sc = empStatusColor(employee.status);
  const annualSalary = Number(employee.monthlySalary) ? Number(employee.monthlySalary) * 12 : 0;
  const isActive = employee.status === 'Active';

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
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>Employee Profile</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3, fontFamily: 'monospace' }}>{employee.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => onToggleStatus(employee)}
            style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${isActive ? COLORS.red : COLORS.green}`, background: 'transparent', color: isActive ? COLORS.red : COLORS.green, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
            {isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: 18 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...SS.card, textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: employee.photo ? 'transparent' : `linear-gradient(135deg, ${roleColor(employee.role)}, ${COLORS.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, color: '#fff', margin: '0 auto 14px', overflow: 'hidden' }}>
              {employee.photo
                ? <img src={employee.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (initials || '?')}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text }}>{employee.fullName}</div>
            <div style={{ fontSize: 12, color: roleColor(employee.role), fontWeight: 600, marginTop: 4 }}>{employee.role}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{employee.department}</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center' }}>
              <Badge label={employee.status} colorFn={empStatusColor} />
              {employee.employmentType && (
                <span style={{ fontSize: 10, color: COLORS.muted, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '2px 8px' }}>{employee.employmentType.toUpperCase()}</span>
              )}
              {isFieldStaff && (
                <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.blue, background: 'rgba(59,130,246,0.1)', border: `1px solid rgba(59,130,246,0.25)`, borderRadius: 6, padding: '2px 8px' }}>FIELD STAFF</span>
              )}
            </div>
          </div>

          {/* Salary mini-card */}
          <div style={SS.card}>
            {[
              { label: 'Monthly Salary', value: employee.monthlySalary ? fmtSalary(employee.monthlySalary) : '—', color: COLORS.green },
              { label: 'Annual CTC', value: annualSalary ? fmtSalary(annualSalary) : '—', color: COLORS.accent },
              { label: 'Monthly Target', value: employee.monthlyTarget ? Number(employee.monthlyTarget).toLocaleString('en-IN') : '—', color: COLORS.blue },
            ].map(s => (
              <div key={s.label} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Branch mini card */}
          {branch && (
            <div style={SS.card}>
              <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Branch</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text }}>{branch.name}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3 }}>{branch.city}, {branch.state}</div>
            </div>
          )}
        </div>

        {/* Tabbed right panel */}
        <div style={SS.card}>
          <TabBar tabs={FORM_TABS} active={activeTab} onChange={setActiveTab} />

          {/* Tab 0 - Personal */}
          {activeTab === 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
              <InfoRow label="Employee ID" value={employee.id} />
              <InfoRow label="Full Name" value={employee.fullName} />
              <InfoRow label="Gender" value={employee.gender} />
              <InfoRow label="Date of Birth" value={employee.dob} />
              <InfoRow label="Phone Number" value={employee.phone} />
              <InfoRow label="Email Address" value={employee.email} />
              <div style={{ gridColumn: '1 / -1' }}><InfoRow label="Address" value={employee.address} /></div>
              <InfoRow label="Joined On" value={employee.joiningDate} />
            </div>
          )}

          {/* Tab 1 - Employment */}
          {activeTab === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Role</div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: roleColor(employee.role) }}>{employee.role}</span>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Department</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: deptColor(employee.department) }}>{employee.department}</span>
                </div>
                <InfoRow label="Employment Type" value={employee.employmentType} />
                <InfoRow label="Joining Date" value={employee.joiningDate} />
                <InfoRow label="Branch" value={branch?.name} />
                <InfoRow label="Reporting Manager" value={manager?.fullName} />
              </div>
              {branch && (
                <div style={{ padding: '14px 18px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}`, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
                  {[['Branch', branch.name], ['City', branch.city], ['State', branch.state], ['Manager', branch.manager]].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 3 }}>{l}</div>
                      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2 - Salary & Targets */}
          {activeTab === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {[
                  { label: 'Monthly Salary', value: employee.monthlySalary ? fmtSalary(employee.monthlySalary) : '—', color: COLORS.green },
                  { label: 'Annual CTC (est.)', value: annualSalary ? fmtSalary(annualSalary) : '—', color: COLORS.accent },
                  { label: 'Incentive %', value: employee.incentivePercentage ? `${employee.incentivePercentage}%` : '—', color: COLORS.blue },
                ].map(s => (
                  <div key={s.label} style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <InfoRow label="Target Type" value={employee.targetType} />
                <InfoRow label="Monthly Target" value={employee.monthlyTarget ? Number(employee.monthlyTarget).toLocaleString('en-IN') : null} />
              </div>
            </div>
          )}

          {/* Tab 3 - Login & Access */}
          {activeTab === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <InfoRow label="Username" value={employee.username} />
                <div>
                  <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Password</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, color: COLORS.text, fontFamily: showPass ? 'monospace' : 'inherit', fontWeight: 500 }}>
                      {showPass ? employee.password : '••••••••'}
                    </span>
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      style={{ background: 'none', border: 'none', color: COLORS.muted, cursor: 'pointer', fontSize: 13, padding: 2 }}>
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Account Status</div>
                <Badge label={employee.status} colorFn={empStatusColor} />
              </div>
            </div>
          )}

          {/* Tab 4 - Field Staff */}
          {activeTab === 4 && !isFieldStaff && (
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ fontSize: 36, marginBottom: 14, opacity: 0.25 }}>📍</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>Not Applicable</div>
              <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.7 }}>
                Field Staff settings apply only to <strong style={{ color: COLORS.subtle }}>Loan Officer, Collection Agent, Recovery Executive</strong>.<br />
                Current role: <strong style={{ color: roleColor(employee.role) }}>{employee.role}</strong>
              </div>
            </div>
          )}
          {activeTab === 4 && isFieldStaff && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  { label: 'GPS Tracking', value: employee.gpsTracking, color: COLORS.green },
                  { label: 'Daily Visit Reporting', value: employee.dailyVisitReporting, color: COLORS.blue },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ padding: '14px 16px', borderRadius: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
                    <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 }}>{label}</div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: value ? color : COLORS.muted }}>{value ? 'Enabled' : 'Disabled'}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Assigned Area</div>
                <div style={{ fontSize: 13, color: employee.assignedArea ? COLORS.text : COLORS.muted, fontWeight: employee.assignedArea ? 500 : 400 }}>{employee.assignedArea || 'Not assigned'}</div>
              </div>
              <div style={{ padding: '12px 14px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.muted }}>
                Attendance, Collections, and Recovery modules will use this area for route assignment and tracking.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EmployeesPage() {
  const [view, setView] = useState('list');
  const [employees, setEmployees] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : SEEDED; } catch { return SEEDED; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ branch: '', department: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'joiningDate', dir: 'desc' });
  const [confirm, setConfirm] = useState(null); // { emp, action: 'delete'|'deactivate'|'activate' }

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees)); }, [employees]);

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };
  const clearFilters = () => { setFilters({ branch: '', department: '', role: '', status: '' }); setSearch(''); setPage(1); };
  const hasActiveFilters = Object.values(filters).some(Boolean) || !!search;

  const visible = useMemo(() => {
    let list = employees.filter(e => !e.deleted);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        (e.fullName || '').toLowerCase().includes(q) ||
        (e.id || '').toLowerCase().includes(q) ||
        (e.phone || '').includes(search)
      );
    }
    if (filters.branch) list = list.filter(e => e.branchId === filters.branch);
    if (filters.department) list = list.filter(e => e.department === filters.department);
    if (filters.role) list = list.filter(e => e.role === filters.role);
    if (filters.status) list = list.filter(e => e.status === filters.status);
    return [...list].sort((a, b) => {
      const av = String(a[sort.key] || '').toLowerCase();
      const bv = String(b[sort.key] || '').toLowerCase();
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [employees, search, filters, sort]);

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  const paginated = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = k => { setSort(s => ({ key: k, dir: s.key === k && s.dir === 'asc' ? 'desc' : 'asc' })); setPage(1); };

  const handleSave = (form) => {
    if (selected && view === 'edit') {
      const updated = { ...selected, ...form };
      setEmployees(prev => prev.map(e => e.id === selected.id ? updated : e));
      setSelected(updated);
    } else {
      const newEmp = { ...BLANK, ...form, id: genId(employees), createdAt: new Date().toISOString().split('T')[0] };
      setEmployees(prev => [newEmp, ...prev]);
    }
    setView('list');
  };

  const handleToggleStatus = (emp) => {
    const isActive = emp.status === 'Active';
    setConfirm({ emp, action: isActive ? 'deactivate' : 'activate' });
  };

  const handleConfirm = () => {
    if (!confirm) return;
    const { emp, action } = confirm;
    if (action === 'delete') {
      setEmployees(prev => prev.map(e => e.id === emp.id ? { ...e, deleted: true } : e));
      if (selected?.id === emp.id) { setSelected(null); setView('list'); }
    } else {
      const newStatus = action === 'activate' ? 'Active' : 'Inactive';
      const updated = { ...emp, status: newStatus };
      setEmployees(prev => prev.map(e => e.id === emp.id ? updated : e));
      if (selected?.id === emp.id) setSelected(updated);
    }
    setConfirm(null);
  };

  const handleExport = () => {
    const hdrs = ['Employee ID', 'Full Name', 'Phone', 'Email', 'Department', 'Role', 'Branch', 'Status', 'Employment Type', 'Joining Date'];
    const rows = visible.map(e => {
      const br = mockBranches.find(b => b.id === e.branchId);
      return [e.id, e.fullName, e.phone, e.email, e.department, e.role, br?.name || '', e.status, e.employmentType, e.joiningDate].map(v => `"${v || ''}"`).join(',');
    });
    const csv = [hdrs.join(','), ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'employees.csv' }).click();
    URL.revokeObjectURL(url);
  };

  const all = employees.filter(e => !e.deleted);
  const stats = [
    { label: 'Total Employees', value: all.length, color: COLORS.accent },
    { label: 'Active', value: all.filter(e => e.status === 'Active').length, color: COLORS.green },
    { label: 'On Leave', value: all.filter(e => e.status === 'On Leave').length, color: '#818CF8' },
    { label: 'Inactive / Suspended', value: all.filter(e => ['Inactive', 'Suspended'].includes(e.status)).length, color: COLORS.red },
  ];

  if (view === 'detail' && selected) return (
    <>
      <EmployeeDetail employee={selected} allEmployees={employees.filter(e => !e.deleted)} onBack={() => setView('list')} onEdit={() => setView('edit')} onToggleStatus={handleToggleStatus} />
      {confirm && <ConfirmModal name={confirm.emp.fullName} action={confirm.action === 'activate' ? 'Activate' : 'Deactivate'} actionColor={confirm.action === 'activate' ? COLORS.green : COLORS.red} onConfirm={handleConfirm} onCancel={() => setConfirm(null)} />}
    </>
  );

  if (view === 'create' || view === 'edit') return (
    <EmployeeForm
      initial={view === 'edit' ? selected : { ...BLANK, password: genPassword() }}
      mode={view}
      allEmployees={employees.filter(e => !e.deleted)}
      onSave={handleSave}
      onCancel={() => setView(view === 'edit' && selected ? 'detail' : 'list')}
    />
  );

  const columns = [
    { key: 'id',          label: 'Employee ID',   sort: true },
    { key: 'fullName',    label: 'Employee Name', sort: true },
    { key: 'branchId',    label: 'Branch',        sort: true },
    { key: 'department',  label: 'Department',    sort: true },
    { key: 'role',        label: 'Role',          sort: true },
    { key: 'phone',       label: 'Phone Number',  sort: false },
    { key: 'status',      label: 'Status',        sort: true },
    { key: 'joiningDate', label: 'Joining Date',  sort: true },
    { key: 'actions',     label: 'Actions',       sort: false },
  ];

  const SortIcon = ({ k }) => sort.key !== k
    ? <span style={{ color: COLORS.border, fontSize: 9, marginLeft: 4 }}>↕</span>
    : <span style={{ color: COLORS.accent, fontSize: 9, marginLeft: 4 }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>;

  return (
    <div style={{ padding: '24px 28px' }}>
      {confirm && <ConfirmModal name={confirm.emp.fullName} action={confirm.action === 'delete' ? 'Permanently delete' : confirm.action === 'activate' ? 'Activate' : 'Deactivate'} actionColor={confirm.action === 'activate' ? COLORS.green : COLORS.red} onConfirm={handleConfirm} onCancel={() => setConfirm(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Employee Management</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage staff profiles, roles, branch assignments, salary and field tracking.</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExport} style={{ padding: '10px 18px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>↓ Export CSV</button>
          <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Employee</button>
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

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, ID or phone…"
            style={{ ...SS.input, flex: '1 1 220px', minWidth: 180 }} />
          {[
            { key: 'branch',     label: 'All Branches',    opts: mockBranches.map(b => ({ v: b.id, l: b.name })) },
            { key: 'department', label: 'All Departments', opts: DEPARTMENTS.map(v => ({ v, l: v })) },
            { key: 'role',       label: 'All Roles',       opts: ROLES.map(v => ({ v, l: v })) },
            { key: 'status',     label: 'All Status',      opts: EMPLOYEE_STATUSES.map(v => ({ v, l: v })) },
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
          Showing {paginated.length} of {visible.length} employees{hasActiveFilters && <span style={{ color: COLORS.accent, marginLeft: 6 }}>· filtered</span>}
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
              {paginated.map(e => {
                const br = mockBranches.find(b => b.id === e.branchId);
                const initials = (e.fullName || '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                const isActive = e.status === 'Active';
                return (
                  <tr key={e.id} onClick={() => { setSelected(e); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                    onMouseEnter={ev => ev.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{e.id}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: e.photo ? 'transparent' : `linear-gradient(135deg, ${roleColor(e.role)}, ${COLORS.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0, overflow: 'hidden' }}>
                          {e.photo ? <img src={e.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                        </div>
                        <div>
                          <div style={{ color: COLORS.text, fontWeight: 500, whiteSpace: 'nowrap' }}>{e.fullName}</div>
                          <div style={{ fontSize: 11, color: COLORS.muted }}>{e.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px', color: COLORS.subtle, whiteSpace: 'nowrap' }}>{br?.name || '—'}</td>
                    <td style={{ padding: '12px' }}><span style={{ fontSize: 12, fontWeight: 600, color: deptColor(e.department) }}>{e.department}</span></td>
                    <td style={{ padding: '12px' }}><span style={{ fontSize: 12, fontWeight: 600, color: roleColor(e.role), whiteSpace: 'nowrap' }}>{e.role}</span></td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{e.phone}</td>
                    <td style={{ padding: '12px' }}><Badge label={e.status} colorFn={empStatusColor} /></td>
                    <td style={{ padding: '12px', color: COLORS.muted, whiteSpace: 'nowrap' }}>{e.joiningDate}</td>
                    <td style={{ padding: '12px' }} onClick={ev => ev.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => { setSelected(e); setView('detail'); }} title="View" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                        <button onClick={() => { setSelected(e); setView('edit'); }} title="Edit" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button onClick={() => setConfirm({ emp: e, action: isActive ? 'deactivate' : 'activate' })} title={isActive ? 'Deactivate' : 'Activate'} style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${isActive ? COLORS.red : COLORS.green}`, background: 'transparent', color: isActive ? COLORS.red : COLORS.green, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {isActive
                            ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                            : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={columns.length} style={{ padding: 48, textAlign: 'center', color: COLORS.muted }}>
                  <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>▣</div>
                  <div>No employees found{hasActiveFilters ? ' — try adjusting your filters' : ''}.</div>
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

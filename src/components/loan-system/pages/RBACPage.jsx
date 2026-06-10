import React, { useState, useEffect, useMemo } from 'react';
import { COLORS, mockEmployees } from '../constants';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'rbac_roles_v1';
const PAGE_SIZE = 10;

const ALL_MODULES = [
  'Dashboard', 'Loan Applications', 'Loan Products', 'Customer Management',
  'EMI Management', 'Collections', 'Employee Management', 'Branches',
  'Accounting', 'Reports', 'Recovery', 'Settings', 'Roles & Permissions',
];

const ROLE_STATUSES = ['Active', 'Inactive'];

const FORM_TABS = ['Basic Info', 'Permissions', 'Assigned Users'];

const TAB_FIELDS = [
  ['name'],  // 0 Basic Info
  [],        // 1 Permissions
  [],        // 2 Assigned Users
];

const BLANK = {
  id: '', name: '', description: '', status: 'Active',
  isSystem: false, modules: [], permissionCount: 0,
  assignedUserIds: [], createdAt: '',
};

const SEEDED = [
  {
    id: 'ROLE-001', name: 'Super Admin',
    description: 'Full unrestricted access to all modules and system settings.',
    status: 'Active', isSystem: true, modules: ALL_MODULES,
    permissionCount: 52, assignedUserIds: ['EMP-015'], createdAt: '2020-01-01',
  },
  {
    id: 'ROLE-002', name: 'Branch Manager',
    description: 'Branch-level operations: loan approvals, staff management and reporting.',
    status: 'Active', isSystem: true,
    modules: ['Dashboard', 'Loan Applications', 'Loan Products', 'Customer Management', 'EMI Management', 'Collections', 'Employee Management', 'Reports'],
    permissionCount: 34, assignedUserIds: ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004'], createdAt: '2020-01-01',
  },
  {
    id: 'ROLE-003', name: 'Loan Officer',
    description: 'Manages loan applications, customer onboarding and credit assessment.',
    status: 'Active', isSystem: true,
    modules: ['Dashboard', 'Loan Applications', 'Customer Management', 'EMI Management', 'Reports'],
    permissionCount: 22, assignedUserIds: ['EMP-009', 'EMP-010'], createdAt: '2020-01-01',
  },
  {
    id: 'ROLE-004', name: 'Collection Agent',
    description: 'Handles field collections, EMI tracking and payment recording.',
    status: 'Active', isSystem: true,
    modules: ['Dashboard', 'EMI Management', 'Collections'],
    permissionCount: 12, assignedUserIds: ['EMP-005', 'EMP-006', 'EMP-007', 'EMP-008'], createdAt: '2020-01-01',
  },
  {
    id: 'ROLE-005', name: 'Recovery Executive',
    description: 'Manages overdue accounts, recovery operations and legal notices.',
    status: 'Active', isSystem: true,
    modules: ['Dashboard', 'EMI Management', 'Collections', 'Recovery'],
    permissionCount: 14, assignedUserIds: ['EMP-011', 'EMP-012'], createdAt: '2020-06-01',
  },
  {
    id: 'ROLE-006', name: 'Accountant',
    description: 'Finance module access for ledger management, reporting and reconciliation.',
    status: 'Active', isSystem: true,
    modules: ['Dashboard', 'Accounting', 'Reports'],
    permissionCount: 16, assignedUserIds: [], createdAt: '2020-06-01',
  },
  {
    id: 'ROLE-007', name: 'Customer Support',
    description: 'Read-only access to customer and loan data for support queries.',
    status: 'Active', isSystem: false,
    modules: ['Dashboard', 'Loan Applications', 'Customer Management'],
    permissionCount: 8, assignedUserIds: ['EMP-013', 'EMP-014'], createdAt: '2021-03-15',
  },
  {
    id: 'ROLE-008', name: 'Auditor',
    description: 'Read-only access to all financial and operational reports for audit purposes.',
    status: 'Inactive', isSystem: false,
    modules: ['Dashboard', 'Loan Applications', 'Accounting', 'Reports'],
    permissionCount: 10, assignedUserIds: [], createdAt: '2022-08-01',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function genId(existing) {
  const max = existing.reduce((m, r) => {
    const match = /ROLE-(\d+)/.exec(r.id || '');
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `ROLE-${String(max + 1).padStart(3, '0')}`;
}

function validate(form) {
  const e = {};
  if (!form.name?.trim()) e.name = 'Role name is required';
  else if (form.name.trim().length < 3) e.name = 'Must be at least 3 characters';
  return e;
}

// ─── Color Helpers ────────────────────────────────────────────────────────────

const roleStatusColor = (s) => {
  if (s === 'Active') return { bg: '#064E3B', text: '#10B981' };
  return { bg: '#1E293B', text: '#94A3B8' };
};

// ─── Shared Styles ────────────────────────────────────────────────────────────

const SS = {
  input:   { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' },
  label:   { fontSize: 12, color: COLORS.muted, marginBottom: 5, display: 'block', fontWeight: 500 },
  error:   { color: COLORS.red, fontSize: 11, marginTop: 4 },
  card:    { background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 },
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
          style={{ ...base, background: p === page ? 'rgba(245,158,11,0.16)' : 'transparent', color: p === page ? COLORS.accent : COLORS.subtle, borderColor: p === page ? COLORS.accent : COLORS.border, fontWeight: p === page ? 700 : 400 }}>
          {p}
        </button>
      ))}
      <button style={{ ...base, opacity: page === total ? 0.4 : 1 }} disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

function ConfirmModal({ name, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)' }}>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 32, width: 380, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>⚠</div>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text, marginBottom: 8 }}>Delete Role</div>
          <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.6 }}>
            Are you sure you want to delete <strong style={{ color: COLORS.text }}>{name}</strong>?
            This action cannot be undone.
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

function EmployeeCard({ emp }) {
  const initials = (emp.name || '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{initials}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{emp.name}</div>
        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{emp.department} · {emp.role}</div>
      </div>
      <span style={{ fontSize: 11, color: COLORS.muted, fontFamily: 'monospace' }}>{emp.id}</span>
    </div>
  );
}

// ─── Role Form Context & Field ─────────────────────────────────────────────────

const RoleFormCtx = React.createContext({});

function Field({ label, k, req }) {
  const { form, errors, set } = React.useContext(RoleFormCtx);
  return (
    <div>
      <label style={SS.label}>{label}{req && <span style={{ color: COLORS.red, marginLeft: 3 }}>*</span>}</label>
      <input type="text" value={form[k] || ''} onChange={e => set(k, e.target.value)}
        style={{ ...SS.input, borderColor: errors[k] ? COLORS.red : COLORS.border }} />
      {errors[k] && <div style={SS.error}>{errors[k]}</div>}
    </div>
  );
}

// ─── Role Form ────────────────────────────────────────────────────────────────

function RoleForm({ initial, mode, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({ ...BLANK, ...initial }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (submitted) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const toggleModule = (mod) => {
    const current = form.modules || [];
    set('modules', current.includes(mod) ? current.filter(m => m !== mod) : [...current, mod]);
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
  const assignedEmployees = useMemo(() =>
    mockEmployees.filter(e => (form.assignedUserIds || []).includes(e.id)),
    [form.assignedUserIds]
  );

  return (
    <RoleFormCtx.Provider value={{ form, errors, set }}>
    <div style={{ padding: '24px 28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={onCancel} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>{mode === 'create' ? 'New Role' : `Edit Role: ${initial?.name || ''}`}</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 3 }}>{mode === 'create' ? 'Define a new access role' : 'Update role details and permissions'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{ padding: '10px 20px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            {mode === 'create' ? 'Create Role' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div style={SS.card}>
        <TabBar tabs={FORM_TABS} active={activeTab} onChange={setActiveTab} tabErrors={tabErrors} />

        {/* ── Tab 0: Basic Info ──────────────────────────────────── */}
        {activeTab === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Role Name" k="name" req />
              <div>
                <label style={SS.label}>Status</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ROLE_STATUSES.map(s => {
                    const on = form.status === s;
                    const c = roleStatusColor(s);
                    return (
                      <button key={s} type="button" onClick={() => set('status', s)}
                        style={{ flex: 1, padding: '9px 8px', borderRadius: 7, cursor: 'pointer', fontSize: 13, fontWeight: on ? 700 : 400, border: `1px solid ${on ? c.text : COLORS.border}`, background: on ? c.bg : 'transparent', color: on ? c.text : COLORS.muted }}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div>
              <label style={SS.label}>Description</label>
              <textarea value={form.description || ''} onChange={e => set('description', e.target.value)} rows={3}
                style={{ ...SS.input, resize: 'vertical', minHeight: 80 }} placeholder="Describe what this role can do…" />
            </div>
            {form.isSystem && (
              <div style={{ padding: '12px 16px', borderRadius: 8, background: 'rgba(59,130,246,0.06)', border: `1px solid rgba(59,130,246,0.2)`, fontSize: 13, color: COLORS.muted }}>
                ℹ This is a system-defined role. Its core identity is protected.
              </div>
            )}
          </div>
        )}

        {/* ── Tab 1: Permissions ────────────────────────────────── */}
        {activeTab === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Coming soon notice */}
            <div style={{ padding: '28px 24px', borderRadius: 10, background: COLORS.surface, border: `2px dashed ${COLORS.border}`, textAlign: 'center' }}>
              <div style={{ fontSize: 30, marginBottom: 10, opacity: 0.3 }}>⊛</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>Permission Matrix</div>
              <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.7, maxWidth: 420, margin: '0 auto' }}>
                Granular per-module controls (read / write / delete / export) will be available here in the next release.
              </div>
              <div style={{ marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 20, background: 'rgba(245,158,11,0.08)', border: `1px solid rgba(245,158,11,0.2)`, fontSize: 12, color: COLORS.accent }}>
                Coming Soon
              </div>
            </div>

            {/* Module toggles */}
            <div>
              <div style={SS.secHead}>Module Access</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ALL_MODULES.map(mod => {
                  const has = (form.modules || []).includes(mod);
                  return (
                    <button key={mod} type="button" onClick={() => toggleModule(mod)}
                      style={{ padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', border: `1px solid ${has ? COLORS.accent : COLORS.border}`, background: has ? 'rgba(245,158,11,0.1)' : 'transparent', color: has ? COLORS.accent : COLORS.muted, fontWeight: has ? 600 : 400, transition: 'all 0.15s' }}>
                      {has && <span style={{ marginRight: 4 }}>✓</span>}{mod}
                    </button>
                  );
                })}
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: COLORS.muted }}>
                {(form.modules || []).length} of {ALL_MODULES.length} modules enabled
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 2: Assigned Users ─────────────────────────────── */}
        {activeTab === 2 && (
          <div>
            <div style={{ marginBottom: 16, fontSize: 13, color: COLORS.muted }}>
              {assignedEmployees.length} employee{assignedEmployees.length !== 1 ? 's' : ''} assigned this role.
              Manage assignments from the <strong style={{ color: COLORS.subtle }}>Employee Management</strong> module.
            </div>
            {assignedEmployees.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 24px' }}>
                <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.2 }}>▣</div>
                <div style={{ fontSize: 14, color: COLORS.muted }}>No employees assigned yet.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {assignedEmployees.map(e => <EmployeeCard key={e.id} emp={e} />)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer nav */}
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
            {mode === 'create' ? 'Create Role' : 'Save Changes'}
          </button>
        )}
      </div>

      {submitted && Object.keys(errors).length > 0 && (
        <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: `1px solid ${COLORS.red}`, color: COLORS.red, fontSize: 13 }}>
          ⚠ Fix {Object.keys(errors).length} validation error{Object.keys(errors).length > 1 ? 's' : ''} before saving.
        </div>
      )}
    </div>
    </RoleFormCtx.Provider>
  );
}

// ─── Role Detail ──────────────────────────────────────────────────────────────

function RoleDetail({ role, onBack, onEdit, onDelete }) {
  const [activeTab, setActiveTab] = useState(0);
  const assignedEmployees = useMemo(() =>
    mockEmployees.filter(e => (role.assignedUserIds || []).includes(e.id)),
    [role.assignedUserIds]
  );

  const InfoRow = ({ label, value }) => (
    <div>
      <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{value || '—'}</div>
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: COLORS.text }}>Role Profile</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3, fontFamily: 'monospace' }}>{role.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!role.isSystem && (
            <button onClick={() => onDelete(role)}
              style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.red}`, background: 'transparent', color: COLORS.red, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
              Delete
            </button>
          )}
          <button onClick={onEdit}
            style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
            Edit
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 18 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Identity card */}
          <div style={{ ...SS.card, textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(135deg, ${COLORS.accent}33, #D9770633)`, border: `1px solid ${COLORS.accent}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, margin: '0 auto 14px' }}>⊛</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text }}>{role.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 6, lineHeight: 1.6 }}>{role.description}</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center' }}>
              <Badge label={role.status} colorFn={roleStatusColor} />
              {role.isSystem && (
                <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.blue, background: 'rgba(59,130,246,0.1)', border: `1px solid rgba(59,130,246,0.25)`, borderRadius: 6, padding: '2px 8px' }}>SYSTEM ROLE</span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div style={SS.card}>
            {[
              { label: 'Permissions', value: role.permissionCount, color: COLORS.accent },
              { label: 'Modules Enabled', value: (role.modules || []).length, color: COLORS.blue },
              { label: 'Assigned Users', value: (role.assignedUserIds || []).length, color: COLORS.green },
            ].map(s => (
              <div key={s.label} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Meta */}
          <div style={SS.card}>
            <InfoRow label="Role ID" value={role.id} />
            <div style={{ marginTop: 12 }}><InfoRow label="Created" value={role.createdAt} /></div>
          </div>
        </div>

        {/* Main panel */}
        <div style={SS.card}>
          <TabBar tabs={['Module Access', 'Assigned Users']} active={activeTab} onChange={setActiveTab} />

          {/* Tab 0: Module Access */}
          {activeTab === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 13, color: COLORS.muted }}>
                {(role.modules || []).length} of {ALL_MODULES.length} modules accessible with this role.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ALL_MODULES.map(mod => {
                  const has = (role.modules || []).includes(mod);
                  return (
                    <span key={mod} style={{ padding: '6px 12px', borderRadius: 6, fontSize: 12, border: `1px solid ${has ? COLORS.accent : COLORS.border}`, background: has ? 'rgba(245,158,11,0.1)' : 'transparent', color: has ? COLORS.accent : COLORS.muted, fontWeight: has ? 600 : 400 }}>
                      {has && <span style={{ marginRight: 5 }}>✓</span>}{mod}
                    </span>
                  );
                })}
              </div>
              <div style={{ marginTop: 4, padding: '12px 16px', borderRadius: 8, background: COLORS.surface, border: `1px dashed ${COLORS.border}`, fontSize: 12, color: COLORS.muted }}>
                Granular per-module permission controls (read / write / delete / export) will be available in the Permission Matrix.
              </div>
            </div>
          )}

          {/* Tab 1: Assigned Users */}
          {activeTab === 1 && (
            <div>
              <div style={{ marginBottom: 16, fontSize: 13, color: COLORS.muted }}>
                {assignedEmployees.length} employee{assignedEmployees.length !== 1 ? 's' : ''} currently assigned this role.
              </div>
              {assignedEmployees.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 24px' }}>
                  <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.2 }}>▣</div>
                  <div style={{ fontSize: 14, color: COLORS.muted }}>No employees assigned yet.</div>
                  <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 6 }}>Assign this role from the Employee Management module.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {assignedEmployees.map(e => <EmployeeCard key={e.id} emp={e} />)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RBACPage() {
  const [view, setView] = useState('list');
  const [roles, setRoles] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : SEEDED; } catch { return SEEDED; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(roles)); }, [roles]);

  const visible = useMemo(() => {
    let list = roles.filter(r => !r.deleted);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(r =>
        (r.name || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q)
      );
    }
    if (statusFilter) list = list.filter(r => r.status === statusFilter);
    return [...list].sort((a, b) => {
      const av = String(a[sort.key] || '').toLowerCase();
      const bv = String(b[sort.key] || '').toLowerCase();
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [roles, search, statusFilter, sort]);

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  const paginated = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = k => { setSort(s => ({ key: k, dir: s.key === k && s.dir === 'asc' ? 'desc' : 'asc' })); setPage(1); };

  const handleSave = (form) => {
    if (selected && view === 'edit') {
      const updated = { ...selected, ...form };
      setRoles(prev => prev.map(r => r.id === selected.id ? updated : r));
      setSelected(updated);
    } else {
      const newRole = { ...BLANK, ...form, id: genId(roles), createdAt: new Date().toISOString().split('T')[0] };
      setRoles(prev => [newRole, ...prev]);
    }
    setView('list');
  };

  const handleDelete = (role) => {
    setRoles(prev => prev.map(r => r.id === role.id ? { ...r, deleted: true } : r));
    if (selected?.id === role.id) { setSelected(null); setView('list'); }
    setConfirmDelete(null);
  };

  const all = roles.filter(r => !r.deleted);
  const stats = [
    { label: 'Total Roles',   value: all.length,                                        color: COLORS.accent },
    { label: 'Active',        value: all.filter(r => r.status === 'Active').length,      color: COLORS.green  },
    { label: 'System Roles',  value: all.filter(r => r.isSystem).length,                 color: COLORS.blue   },
    { label: 'Inactive',      value: all.filter(r => r.status === 'Inactive').length,    color: COLORS.muted  },
  ];

  const hasFilters = !!search || !!statusFilter;

  const SortIcon = ({ k }) => sort.key !== k
    ? <span style={{ color: COLORS.border, fontSize: 9, marginLeft: 4 }}>↕</span>
    : <span style={{ color: COLORS.accent, fontSize: 9, marginLeft: 4 }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>;

  const columns = [
    { key: 'id',        label: 'Role ID',       sort: true  },
    { key: 'name',      label: 'Role Name',      sort: true  },
    { key: 'modules',   label: 'Modules',        sort: false },
    { key: 'users',     label: 'Assigned Users', sort: false },
    { key: 'status',    label: 'Status',         sort: true  },
    { key: 'createdAt', label: 'Created',        sort: true  },
    { key: 'actions',   label: 'Actions',        sort: false },
  ];

  // ── Detail / Form views ───────────────────────────────────────────────────

  if (view === 'detail' && selected) return (
    <>
      <RoleDetail
        role={selected}
        onBack={() => setView('list')}
        onEdit={() => setView('edit')}
        onDelete={r => setConfirmDelete(r)}
      />
      {confirmDelete && (
        <ConfirmModal name={confirmDelete.name} onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}
    </>
  );

  if (view === 'create' || view === 'edit') return (
    <RoleForm
      initial={view === 'edit' ? selected : { ...BLANK }}
      mode={view}
      onSave={handleSave}
      onCancel={() => setView(view === 'edit' && selected ? 'detail' : 'list')}
    />
  );

  // ── List view ─────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '24px 28px' }}>
      {confirmDelete && (
        <ConfirmModal name={confirmDelete.name} onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}

      {/* Page header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Roles & Permissions</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Define access roles and control module-level permissions for your team.</div>
        </div>
        <button onClick={() => { setSelected(null); setView('create'); }}
          style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
          + New Role
        </button>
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

      {/* Table card */}
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, ID or description…"
            style={{ ...SS.input, flex: '1 1 220px', minWidth: 180 }} />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ background: COLORS.surface, border: `1px solid ${statusFilter ? COLORS.accent : COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: statusFilter ? COLORS.accent : COLORS.muted, fontSize: 13, cursor: 'pointer', outline: 'none' }}>
            <option value="">All Statuses</option>
            {ROLE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {hasFilters && (
            <button onClick={() => { setSearch(''); setStatusFilter(''); setPage(1); }}
              style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${COLORS.red}`, background: 'transparent', color: COLORS.red, cursor: 'pointer', fontSize: 12 }}>
              Clear
            </button>
          )}
        </div>

        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 14 }}>
          Showing {paginated.length} of {visible.length} roles
          {hasFilters && <span style={{ color: COLORS.accent, marginLeft: 6 }}>· filtered</span>}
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
              {paginated.map(r => (
                <tr key={r.id}
                  onClick={() => { setSelected(r); setView('detail'); }}
                  style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                  onMouseEnter={ev => ev.currentTarget.style.background = COLORS.surface}
                  onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}>

                  <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{r.id}</td>

                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${COLORS.accent}22, #D9770622)`, border: `1px solid ${COLORS.accent}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>⊛</div>
                      <div>
                        <div style={{ color: COLORS.text, fontWeight: 600 }}>{r.name}</div>
                        {r.isSystem && <span style={{ fontSize: 10, color: COLORS.blue }}>System</span>}
                      </div>
                    </div>
                  </td>

                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 240 }}>
                      {(r.modules || []).slice(0, 3).map(m => (
                        <span key={m} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, background: COLORS.surface, color: COLORS.subtle, border: `1px solid ${COLORS.border}` }}>{m}</span>
                      ))}
                      {(r.modules || []).length > 3 && (
                        <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, background: 'rgba(245,158,11,0.08)', color: COLORS.accent, border: `1px solid rgba(245,158,11,0.2)` }}>
                          +{(r.modules || []).length - 3} more
                        </span>
                      )}
                    </div>
                  </td>

                  <td style={{ padding: '12px', color: COLORS.subtle, textAlign: 'center' }}>{(r.assignedUserIds || []).length}</td>

                  <td style={{ padding: '12px' }}><Badge label={r.status} colorFn={roleStatusColor} /></td>

                  <td style={{ padding: '12px', color: COLORS.muted, whiteSpace: 'nowrap' }}>{r.createdAt}</td>

                  <td style={{ padding: '12px' }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button onClick={() => { setSelected(r); setView('detail'); }} title="View"
                        style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button onClick={() => { setSelected(r); setView('edit'); }} title="Edit"
                        style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      {!r.isSystem && (
                        <button onClick={() => setConfirmDelete(r)} title="Delete"
                          style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.red}`, background: 'rgba(239,68,68,0.1)', color: COLORS.red, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={columns.length} style={{ padding: 48, textAlign: 'center', color: COLORS.muted }}>
                    <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>⊛</div>
                    <div>No roles found{hasFilters ? ' — try adjusting your filters' : ''}.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

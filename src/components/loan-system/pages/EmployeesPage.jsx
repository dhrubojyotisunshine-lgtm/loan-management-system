import React, { useState, useEffect, useMemo } from 'react';
import { Stat } from '../UI';
import { COLORS, mockEmployees, employeeStatusColor } from '../constants';

const STORAGE_KEY = 'employees_data_v1';
const PAGE_SIZE = 8;

const Badge = ({ label, colorFn }) => {
  const c = colorFn(label);
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{label.toUpperCase()}</span>;
};

const roleColor = (r) => {
  if (r === 'Branch Manager') return COLORS.accent;
  if (r === 'Credit Officer') return COLORS.blue;
  if (r === 'Field Agent') return COLORS.green;
  if (r === 'Recovery Agent') return COLORS.red;
  if (r === 'Sales Executive') return COLORS.purple;
  return COLORS.muted;
};

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const btnBase = { padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, fontSize: 12, cursor: 'pointer' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 16 }}>
      <button style={{ ...btnBase, opacity: page === 1 ? 0.4 : 1 }} disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {Array.from({ length: total }, (_, i) => i + 1).map(p => (
        <button key={p} onClick={() => onChange(p)} style={{ ...btnBase, background: p === page ? 'rgba(245,158,11,0.16)' : 'transparent', color: p === page ? COLORS.accent : COLORS.subtle, borderColor: p === page ? COLORS.accent : COLORS.border, fontWeight: p === page ? 700 : 400 }}>{p}</button>
      ))}
      <button style={{ ...btnBase, opacity: page === total ? 0.4 : 1 }} disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

const inputStyle = { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '9px 12px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' };
const labelStyle = { fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5, display: 'block' };

const ROLES = ['Branch Manager', 'Credit Officer', 'Field Agent', 'Recovery Agent', 'Sales Executive', 'Admin'];
const DEPARTMENTS = ['Operations', 'Collections', 'Credit', 'Recovery', 'Sales', 'IT'];
const BRANCHES = ['Main Branch', 'Vijay Nagar', 'Dewas Road', 'Pithampur', 'Palasia', 'Bhopal Central', 'Jabalpur', 'Gwalior'];

function EmployeeForm({ employee, onSave, onBack }) {
  const blank = { name: '', email: '', phone: '', gender: 'Male', role: 'Field Agent', department: 'Collections', branch: 'Main Branch', joiningDate: '', salary: '', status: 'Active', targets: 0, performance: 0 };
  const [form, setForm] = useState(employee ? { ...employee } : blank);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = true;
    if (!form.email.trim()) e.email = true;
    if (!form.phone.trim()) e.phone = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const field = (label, key, type = 'text', opts = null) => (
    <div>
      <label style={labelStyle}>{label}{errors[key] && <span style={{ color: COLORS.red, marginLeft: 4 }}>*</span>}</label>
      {opts ? (
        <select value={form[key]} onChange={e => set(key, e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => set(key, e.target.value)} style={{ ...inputStyle, borderColor: errors[key] ? COLORS.red : COLORS.border }} />
      )}
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{employee ? 'Edit Employee' : 'New Employee'}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{employee ? `Editing ${employee.name}` : 'Register a new team member'}</div>
        </div>
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Personal Information</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Full Name', 'name')}
          {field('Email Address', 'email', 'email')}
          {field('Phone Number', 'phone', 'tel')}
          {field('Gender', 'gender', 'text', ['Male', 'Female', 'Other'])}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Employment Details</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Role', 'role', 'text', ROLES)}
          {field('Department', 'department', 'text', DEPARTMENTS)}
          {field('Branch', 'branch', 'text', BRANCHES)}
          {field('Joining Date', 'joiningDate', 'date')}
          {field('Salary', 'salary')}
          {field('Status', 'status', 'text', ['Active', 'On Leave', 'Inactive'])}
          {field('Monthly Targets', 'targets', 'number')}
          {field('Performance (%)', 'performance', 'number')}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={() => { if (!validate()) return; onSave(form); }} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
            {employee ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EmployeeDetail({ employee, onBack, onEdit, onDelete }) {
  const sc = employeeStatusColor(employee.status);
  const perfColor = employee.performance >= 90 ? COLORS.green : employee.performance >= 75 ? COLORS.accent : COLORS.red;

  const InfoRow = ({ label, value }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      <span style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{value || '—'}</span>
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Employee Profile</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>ID: {employee.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
          <button onClick={() => onDelete(employee.id)} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg, ${roleColor(employee.role)}, ${COLORS.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff', margin: '0 auto 12px' }}>
              {employee.avatar || employee.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{employee.name}</div>
            <div style={{ fontSize: 12, color: roleColor(employee.role), fontWeight: 600, marginTop: 4 }}>{employee.role}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{employee.department}</div>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
              <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '3px 12px', borderRadius: 6 }}>{employee.status.toUpperCase()}</span>
            </div>
          </div>

          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Performance</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: perfColor }}>{employee.performance}%</div>
            <div style={{ marginTop: 8, height: 6, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${employee.performance}%`, height: '100%', background: perfColor, borderRadius: 3 }} />
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>TARGETS / MONTH</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{employee.targets}</div>
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>SALARY</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.accent }}>{employee.salary}</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Contact Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <InfoRow label="Email" value={employee.email} />
              <InfoRow label="Phone" value={employee.phone} />
              <InfoRow label="Gender" value={employee.gender} />
              <InfoRow label="Joining Date" value={employee.joiningDate} />
            </div>
          </div>

          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Assignment</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <InfoRow label="Role" value={employee.role} />
              <InfoRow label="Department" value={employee.department} />
              <InfoRow label="Branch" value={employee.branch} />
            </div>
          </div>

          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Performance Breakdown</div>
            {[
              { label: 'Target Achievement', value: employee.performance, color: perfColor },
              { label: 'Attendance', value: Math.min(100, employee.performance + 3), color: COLORS.blue },
              { label: 'Customer Satisfaction', value: Math.max(60, employee.performance - 5), color: COLORS.purple },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: COLORS.subtle }}>{m.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: m.color }}>{m.value}%</span>
                </div>
                <div style={{ height: 6, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${m.value}%`, height: '100%', background: m.color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EmployeesPage() {
  const [view, setView] = useState('list');
  const [employees, setEmployees] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : mockEmployees; } catch { return mockEmployees; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees)); }, [employees]);

  const filterOptions = ['All', 'Active', 'On Leave', 'Inactive', ...ROLES];

  const filtered = useMemo(() => employees.filter(e => {
    if (e.deleted) return false;
    const matchFilter = filter === 'All' || filter === e.status || filter === e.role;
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.id.toLowerCase().includes(search.toLowerCase()) || e.role.toLowerCase().includes(search.toLowerCase()) || e.branch.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }), [employees, filter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSave = (form) => {
    if (selected) {
      setEmployees(prev => prev.map(e => e.id === selected.id ? { ...e, ...form } : e));
      setSelected(prev => ({ ...prev, ...form }));
    } else {
      const newId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
      const initials = form.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
      setEmployees(prev => [{ ...form, id: newId, avatar: initials, targets: Number(form.targets) || 0, performance: Number(form.performance) || 0 }, ...prev]);
    }
    setView('list');
  };

  const handleDelete = (id) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, deleted: true } : e));
    setView('list');
  };

  const activeCount = employees.filter(e => !e.deleted && e.status === 'Active').length;
  const onLeave = employees.filter(e => !e.deleted && e.status === 'On Leave').length;
  const avgPerf = Math.round(employees.filter(e => !e.deleted && e.status === 'Active').reduce((s, e, _, arr) => s + e.performance / arr.length, 0));
  const total = employees.filter(e => !e.deleted).length;

  if (view === 'detail' && selected) return <EmployeeDetail employee={selected} onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={handleDelete} />;
  if (view === 'create' || view === 'edit') return <EmployeeForm employee={view === 'edit' ? selected : null} onSave={handleSave} onBack={() => setView('list')} />;

  const ths = ['Emp ID', 'Name', 'Role', 'Department', 'Branch', 'Performance', 'Status', 'Actions'];

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Employee Management</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage staff profiles, roles, branch assignments and performance tracking.</div>
        </div>
        <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '11px 20px', borderRadius: 12, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Employee</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Total Employees" value={String(total)} />
        <Stat label="Active" value={String(activeCount)} color={COLORS.green} />
        <Stat label="On Leave" value={String(onLeave)} color={COLORS.accent} />
        <Stat label="Avg Performance" value={`${avgPerf}%`} color={COLORS.blue} />
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <input placeholder="Search by name, ID, role or branch..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: 280 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {filterOptions.map(f => (
              <button key={f} onClick={() => { setFilter(f); setPage(1); }} style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`, background: filter === f ? 'rgba(245,158,11,0.16)' : 'transparent', color: filter === f ? COLORS.accent : COLORS.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 700 : 500 }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>Showing {paginated.length} of {filtered.length} employees</div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {ths.map(h => <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {paginated.map((e, i) => {
                const pc = e.performance >= 90 ? COLORS.green : e.performance >= 75 ? COLORS.accent : COLORS.red;
                return (
                  <tr key={i} onClick={() => { setSelected(e); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                    onMouseEnter={ev => ev.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace' }}>{e.id}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, ${roleColor(e.role)}, ${COLORS.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{e.avatar}</div>
                        <div>
                          <div style={{ color: COLORS.text, fontWeight: 500 }}>{e.name}</div>
                          <div style={{ fontSize: 11, color: COLORS.muted }}>{e.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ color: roleColor(e.role), fontSize: 12, fontWeight: 600 }}>{e.role}</span>
                    </td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{e.department}</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{e.branch}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 48, height: 5, background: COLORS.surface, borderRadius: 3 }}>
                          <div style={{ width: `${e.performance}%`, height: '100%', background: pc, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: pc }}>{e.performance}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px' }}><Badge label={e.status} colorFn={employeeStatusColor} /></td>
                    <td style={{ padding: '12px', display: 'flex', gap: 6 }}>
                      <button onClick={ev => { ev.stopPropagation(); setSelected(e); setView('edit'); }} style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                      <button onClick={ev => { ev.stopPropagation(); handleDelete(e.id); }} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: COLORS.red, color: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Del</button>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={ths.length} style={{ padding: 32, textAlign: 'center', color: COLORS.muted }}>No employees found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={p => setPage(p)} />
      </div>
    </div>
  );
}

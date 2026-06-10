import React, { useState, useEffect, useMemo } from 'react';
import { Stat } from '../UI';
import { COLORS, mockBranches, branchStatusColor } from '../constants';

const STORAGE_KEY = 'branches_data_v1';
const PAGE_SIZE = 6;

const Badge = ({ label, colorFn }) => {
  const c = colorFn(label);
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{label.toUpperCase()}</span>;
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

function BranchForm({ branch, onSave, onBack }) {
  const blank = { name: '', code: '', city: '', state: 'MP', address: '', phone: '', email: '', manager: '', status: 'Active' };
  const [form, setForm] = useState(branch ? { ...branch } : blank);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = true;
    if (!form.code.trim()) e.code = true;
    if (!form.city.trim()) e.city = true;
    if (!form.manager.trim()) e.manager = true;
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
          <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{branch ? 'Edit Branch' : 'New Branch'}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{branch ? `Editing ${branch.name}` : 'Register a new branch location'}</div>
        </div>
      </div>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Branch Information</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Branch Name', 'name')}
          {field('Branch Code', 'code')}
          {field('City', 'city')}
          {field('State', 'state')}
          {field('Phone', 'phone', 'tel')}
          {field('Email', 'email', 'email')}
          {field('Branch Manager', 'manager')}
          {field('Status', 'status', 'text', ['Active', 'Inactive'])}
          <div style={{ gridColumn: '1 / -1' }}>{field('Full Address', 'address')}</div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={() => { if (!validate()) return; onSave(form); }} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
            {branch ? 'Save Changes' : 'Create Branch'}
          </button>
        </div>
      </div>
    </div>
  );
}

function BranchDetail({ branch, onBack, onEdit, onDelete }) {
  const sc = branchStatusColor(branch.status);
  const targetColor = branch.target >= 90 ? COLORS.green : branch.target >= 75 ? COLORS.accent : COLORS.red;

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
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{branch.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>Code: {branch.code} · {branch.city}, {branch.state}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
          <button onClick={() => onDelete(branch.id)} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Staff', value: String(branch.staff), color: COLORS.blue },
          { label: 'Active Loans', value: String(branch.activeLoans), color: COLORS.text },
          { label: 'Monthly Collection', value: branch.collection, color: COLORS.green },
          { label: 'Target Achievement', value: `${branch.target}%`, color: targetColor },
        ].map(m => (
          <div key={m.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 18px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Branch Details</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <InfoRow label="Branch Manager" value={branch.manager} />
            <InfoRow label="Opened On" value={branch.openedDate} />
            <InfoRow label="Phone" value={branch.phone} />
            <InfoRow label="Email" value={branch.email} />
          </div>
          <div style={{ marginTop: 14 }}><InfoRow label="Address" value={branch.address} /></div>
          <div style={{ marginTop: 14 }}>
            <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>{branch.status.toUpperCase()}</span>
          </div>
        </div>

        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Target Performance</div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: COLORS.subtle }}>Monthly Target</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: targetColor }}>{branch.target}%</span>
            </div>
            <div style={{ height: 10, background: COLORS.surface, borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${branch.target}%`, height: '100%', background: targetColor, borderRadius: 5, transition: 'width 0.6s ease' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { label: '≥90% Excellent', color: COLORS.green },
              { label: '75–89% Good', color: COLORS.accent },
              { label: '<75% Needs Work', color: COLORS.red },
            ].map(b => (
              <span key={b.label} style={{ fontSize: 10, color: b.color, border: `1px solid ${b.color}`, padding: '3px 8px', borderRadius: 5 }}>{b.label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BranchesPage() {
  const [view, setView] = useState('list');
  const [branches, setBranches] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : mockBranches; } catch { return mockBranches; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(branches)); }, [branches]);

  const cities = ['All', 'Active', 'Inactive', ...Array.from(new Set(mockBranches.map(b => b.city)))];

  const filtered = useMemo(() => branches.filter(b => {
    if (b.deleted) return false;
    const matchFilter = filter === 'All' || filter === b.status || filter === b.city;
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.code.toLowerCase().includes(search.toLowerCase()) || b.city.toLowerCase().includes(search.toLowerCase()) || b.manager.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }), [branches, filter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSave = (form) => {
    if (selected) {
      setBranches(prev => prev.map(b => b.id === selected.id ? { ...b, ...form } : b));
      setSelected(prev => ({ ...prev, ...form }));
    } else {
      const newId = `BR-${String(branches.length + 1).padStart(3, '0')}`;
      setBranches(prev => [{ ...form, id: newId, staff: 0, activeLoans: 0, collection: '₹0', target: 0, openedDate: new Date().toISOString().split('T')[0] }, ...prev]);
    }
    setView('list');
  };

  const handleDelete = (id) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, deleted: true } : b));
    setView('list');
  };

  const active = branches.filter(b => !b.deleted && b.status === 'Active').length;
  const totalStaff = branches.filter(b => !b.deleted).reduce((s, b) => s + (b.staff || 0), 0);
  const avgTarget = Math.round(branches.filter(b => !b.deleted && b.status === 'Active').reduce((s, b, _, arr) => s + b.target / arr.length, 0));
  const total = branches.filter(b => !b.deleted).length;

  if (view === 'detail' && selected) return <BranchDetail branch={selected} onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={handleDelete} />;
  if (view === 'create' || view === 'edit') return <BranchForm branch={view === 'edit' ? selected : null} onSave={handleSave} onBack={() => setView('list')} />;

  const ths = ['Branch ID', 'Name', 'City', 'Manager', 'Staff', 'Active Loans', 'Collection', 'Target', 'Status', 'Actions'];

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Branch Management</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage branch locations, staff, portfolio and performance targets.</div>
        </div>
        <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '11px 20px', borderRadius: 12, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Branch</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Total Branches" value={String(total)} />
        <Stat label="Active Branches" value={String(active)} color={COLORS.green} />
        <Stat label="Total Staff" value={String(totalStaff)} color={COLORS.blue} />
        <Stat label="Avg Target Met" value={`${avgTarget}%`} color={COLORS.accent} />
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <input placeholder="Search by name, code or manager..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: 280 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {cities.map(f => (
              <button key={f} onClick={() => { setFilter(f); setPage(1); }} style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`, background: filter === f ? 'rgba(245,158,11,0.16)' : 'transparent', color: filter === f ? COLORS.accent : COLORS.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 700 : 500 }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>Showing {paginated.length} of {filtered.length} branches</div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {ths.map(h => <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {paginated.map((b, i) => {
                const tc = b.target >= 90 ? COLORS.green : b.target >= 75 ? COLORS.accent : COLORS.red;
                return (
                  <tr key={i} onClick={() => { setSelected(b); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace' }}>{b.id}</td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500 }}>{b.name}</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{b.city}</td>
                    <td style={{ padding: '12px', color: COLORS.text }}>{b.manager}</td>
                    <td style={{ padding: '12px', color: COLORS.text }}>{b.staff}</td>
                    <td style={{ padding: '12px', color: COLORS.text }}>{b.activeLoans}</td>
                    <td style={{ padding: '12px', color: COLORS.green, fontWeight: 600 }}>{b.collection}</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 48, height: 5, background: COLORS.surface, borderRadius: 3 }}>
                          <div style={{ width: `${b.target}%`, height: '100%', background: tc, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: tc }}>{b.target}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px' }}><Badge label={b.status} colorFn={branchStatusColor} /></td>
                    <td style={{ padding: '12px', display: 'flex', gap: 6 }}>
                      <button onClick={e => { e.stopPropagation(); setSelected(b); setView('edit'); }} title="Edit" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button onClick={e => { e.stopPropagation(); handleDelete(b.id); }} title="Delete" style={{ width: 28, height: 28, padding: 0, borderRadius: 6, border: `1px solid ${COLORS.red}`, background: 'rgba(239,68,68,0.1)', color: COLORS.red, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={ths.length} style={{ padding: 32, textAlign: 'center', color: COLORS.muted }}>No branches found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={p => setPage(p)} />
      </div>
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { Stat } from '../UI';
import { COLORS, mockCustomers, riskColor, kycColor } from '../constants';

const STORAGE_KEY = 'customers_data_v1';
const PAGE_SIZE = 8;

const custStatusColor = (s) => {
  if (s === 'Active') return { bg: '#064E3B', text: '#10B981' };
  return { bg: '#1E293B', text: '#94A3B8' };
};

const Badge = ({ label, colorFn }) => {
  const c = colorFn(label);
  return (
    <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
      {label.toUpperCase()}
    </span>
  );
};

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  const btnBase = { padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.subtle, fontSize: 12, cursor: 'pointer' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 16 }}>
      <button style={{ ...btnBase, opacity: page === 1 ? 0.4 : 1 }} disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {pages.map(p => (
        <button key={p} onClick={() => onChange(p)} style={{ ...btnBase, background: p === page ? `rgba(245,158,11,0.16)` : 'transparent', color: p === page ? COLORS.accent : COLORS.subtle, borderColor: p === page ? COLORS.accent : COLORS.border, fontWeight: p === page ? 700 : 400 }}>{p}</button>
      ))}
      <button style={{ ...btnBase, opacity: page === total ? 0.4 : 1 }} disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

const inputStyle = { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '9px 12px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' };
const labelStyle = { fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5, display: 'block' };
const selectStyle = { ...inputStyle, cursor: 'pointer' };

function CustomerForm({ customer, onSave, onBack }) {
  const blank = { name: '', phone: '', email: '', gender: 'Male', dob: '', occupation: 'Salaried', income: '', address: '', city: '', state: 'MP', creditScore: '', aadhaar: '', pan: '', kyc: 'Pending', risk: 'Low', branch: 'Main Branch', status: 'Active' };
  const [form, setForm] = useState(customer ? { ...customer } : blank);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const handleSave = () => { if (!validate()) return; onSave(form); };

  const field = (label, key, type = 'text', opts = null) => (
    <div>
      <label style={labelStyle}>{label}{errors[key] && <span style={{ color: COLORS.red, marginLeft: 4 }}>*</span>}</label>
      {opts ? (
        <select value={form[key]} onChange={e => set(key, e.target.value)} style={selectStyle}>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => set(key, e.target.value)}
          style={{ ...inputStyle, borderColor: errors[key] ? COLORS.red : COLORS.border }} />
      )}
    </div>
  );

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{customer ? 'Edit Customer' : 'New Customer'}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{customer ? `Editing ${customer.name}` : 'Fill in the details to register a new customer'}</div>
        </div>
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Personal Information</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Full Name', 'name')}
          {field('Phone Number', 'phone')}
          {field('Email Address', 'email', 'email')}
          {field('Date of Birth', 'dob', 'date')}
          {field('Gender', 'gender', 'text', ['Male', 'Female', 'Other'])}
          {field('Occupation', 'occupation', 'text', ['Salaried', 'Self-Employed', 'Business Owner', 'Government Employee', 'Student', 'Retired'])}
          {field('Monthly Income', 'income')}
          {field('Credit Score', 'creditScore', 'number')}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Address</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          <div style={{ gridColumn: '1 / -1' }}>{field('Full Address', 'address')}</div>
          {field('City', 'city')}
          {field('State', 'state')}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>KYC & Classification</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Aadhaar No.', 'aadhaar')}
          {field('PAN No.', 'pan')}
          {field('KYC Status', 'kyc', 'text', ['Pending', 'Verified'])}
          {field('Risk Level', 'risk', 'text', ['Low', 'Medium', 'High'])}
          {field('Branch', 'branch', 'text', ['Main Branch', 'Vijay Nagar', 'Dewas Road', 'Pithampur', 'Palasia', 'Bhopal Central', 'Jabalpur', 'Gwalior'])}
          {field('Status', 'status', 'text', ['Active', 'Inactive'])}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
            {customer ? 'Save Changes' : 'Create Customer'}
          </button>
        </div>
      </div>
    </div>
  );
}

function CustomerDetail({ customer, onBack, onEdit, onDelete }) {
  const sc = custStatusColor(customer.status);
  const rc = riskColor(customer.risk);
  const kc = kycColor(customer.kyc);
  const score = Number(customer.creditScore) || 0;
  const scoreColor = score >= 750 ? COLORS.green : score >= 650 ? COLORS.accent : COLORS.red;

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
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Customer Profile</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>ID: {customer.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
          <button onClick={() => onDelete(customer.id)} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg, ${COLORS.accent}, #D97706)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#000', margin: '0 auto 12px' }}>
              {customer.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.text }}>{customer.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{customer.occupation}</div>
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>{customer.status.toUpperCase()}</span>
              <span style={{ background: rc.bg, color: rc.text, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>{customer.risk.toUpperCase()} RISK</span>
              <span style={{ background: kc.bg, color: kc.text, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 6 }}>KYC {customer.kyc.toUpperCase()}</span>
            </div>
          </div>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Credit Score</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: scoreColor }}>{score || '—'}</div>
            {score > 0 && (
              <div style={{ marginTop: 8, height: 6, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${((score - 300) / 600) * 100}%`, height: '100%', background: scoreColor, borderRadius: 3 }} />
              </div>
            )}
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ background: COLORS.surface, borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: COLORS.muted }}>LOANS</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.text }}>{customer.loans}</div>
              </div>
              <div style={{ background: COLORS.surface, borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: COLORS.muted }}>OUTSTANDING</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.accent }}>{customer.outstanding}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Personal Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <InfoRow label="Phone" value={customer.phone} />
              <InfoRow label="Email" value={customer.email} />
              <InfoRow label="Gender" value={customer.gender} />
              <InfoRow label="Date of Birth" value={customer.dob} />
              <InfoRow label="Income" value={customer.income} />
              <InfoRow label="Joined Date" value={customer.joinedDate} />
            </div>
          </div>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Address</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}><InfoRow label="Full Address" value={customer.address} /></div>
              <InfoRow label="City" value={customer.city} />
              <InfoRow label="State" value={customer.state} />
              <InfoRow label="Branch" value={customer.branch} />
            </div>
          </div>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>KYC Documents</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <InfoRow label="Aadhaar Number" value={customer.aadhaar} />
              <InfoRow label="PAN Number" value={customer.pan} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [view, setView] = useState('list');
  const [customers, setCustomers] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : mockCustomers; } catch { return mockCustomers; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customers)); }, [customers]);

  const filters = ['All', 'Active', 'Inactive', 'KYC Verified', 'KYC Pending', 'High Risk'];

  const filtered = useMemo(() => customers.filter(c => {
    if (c.deleted) return false;
    const matchFilter = filter === 'All' || (filter === 'Active' && c.status === 'Active') || (filter === 'Inactive' && c.status === 'Inactive') || (filter === 'KYC Verified' && c.kyc === 'Verified') || (filter === 'KYC Pending' && c.kyc === 'Pending') || (filter === 'High Risk' && c.risk === 'High');
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    return matchFilter && matchSearch;
  }), [customers, filter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handlePageChange = (p) => setPage(p);
  const handleFilterChange = (f) => { setFilter(f); setPage(1); };
  const handleSearchChange = (v) => { setSearch(v); setPage(1); };

  const handleSave = (form) => {
    if (selected) {
      setCustomers(prev => prev.map(c => c.id === selected.id ? { ...c, ...form } : c));
      setSelected(prev => ({ ...prev, ...form }));
    } else {
      const newId = `C-${String(customers.length + 1).padStart(3, '0')}`;
      setCustomers(prev => [{ ...form, id: newId, loans: 0, outstanding: '₹0', joinedDate: new Date().toISOString().split('T')[0] }, ...prev]);
    }
    setView('list');
  };

  const handleDelete = (id) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, deleted: true } : c));
    setView('list');
  };

  const active = customers.filter(c => !c.deleted && c.status === 'Active').length;
  const kycVerified = customers.filter(c => !c.deleted && c.kyc === 'Verified').length;
  const highRisk = customers.filter(c => !c.deleted && c.risk === 'High').length;
  const total = customers.filter(c => !c.deleted).length;

  if (view === 'detail' && selected) return <CustomerDetail customer={selected} onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={handleDelete} />;
  if (view === 'create' || view === 'edit') return <CustomerForm customer={view === 'edit' ? selected : null} onSave={handleSave} onBack={() => setView('list')} />;

  const ths = ['Customer ID', 'Name', 'Phone', 'City', 'KYC', 'Risk', 'Loans', 'Outstanding', 'Branch', 'Status', 'Actions'];

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Customer Management</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage customer profiles, KYC status, and risk classification.</div>
        </div>
        <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '11px 20px', borderRadius: 12, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Customer</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Total Customers" value={String(total)} />
        <Stat label="Active Borrowers" value={String(active)} color={COLORS.blue} />
        <Stat label="KYC Verified" value={String(kycVerified)} color={COLORS.green} />
        <Stat label="High Risk" value={String(highRisk)} color={COLORS.red} />
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <input placeholder="Search by name, ID or phone..." value={search} onChange={e => handleSearchChange(e.target.value)}
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: 280 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {filters.map(f => (
              <button key={f} onClick={() => handleFilterChange(f)} style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`, background: filter === f ? 'rgba(245,158,11,0.16)' : 'transparent', color: filter === f ? COLORS.accent : COLORS.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 700 : 500 }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>Showing {paginated.length} of {filtered.length} customers</div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {ths.map(h => <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {paginated.map((c, i) => (
                <tr key={i} onClick={() => { setSelected(c); setView('detail'); }}
                  style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace' }}>{c.id}</td>
                  <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500 }}>{c.name}</td>
                  <td style={{ padding: '12px', color: COLORS.subtle }}>{c.phone}</td>
                  <td style={{ padding: '12px', color: COLORS.subtle }}>{c.city}</td>
                  <td style={{ padding: '12px' }}><Badge label={c.kyc} colorFn={kycColor} /></td>
                  <td style={{ padding: '12px' }}><Badge label={c.risk} colorFn={riskColor} /></td>
                  <td style={{ padding: '12px', color: COLORS.text }}>{c.loans}</td>
                  <td style={{ padding: '12px', color: COLORS.text, fontWeight: 600 }}>{c.outstanding}</td>
                  <td style={{ padding: '12px', color: COLORS.subtle }}>{c.branch}</td>
                  <td style={{ padding: '12px' }}><Badge label={c.status} colorFn={custStatusColor} /></td>
                  <td style={{ padding: '12px', display: 'flex', gap: 6 }}>
                    <button onClick={e => { e.stopPropagation(); setSelected(c); setView('edit'); }} style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                    <button onClick={e => { e.stopPropagation(); handleDelete(c.id); }} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: COLORS.red, color: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Del</button>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr><td colSpan={ths.length} style={{ padding: 32, textAlign: 'center', color: COLORS.muted }}>No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={handlePageChange} />
      </div>
    </div>
  );
}

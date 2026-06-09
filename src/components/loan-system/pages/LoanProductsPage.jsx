import React, { useState, useEffect, useMemo } from 'react';
import { Stat } from '../UI';
import { COLORS, mockLoanProducts, productStatusColor } from '../constants';

const STORAGE_KEY = 'loan_products_data_v1';
const PAGE_SIZE = 8;

const typeColors = { Personal: COLORS.accent, 'Gold Loan': COLORS.green, Business: COLORS.blue, Vehicle: COLORS.purple, Home: '#EF4444', Education: '#06B6D4', Salary: COLORS.muted };
const typeColor = (t) => typeColors[t] || COLORS.muted;

const Badge = ({ label, colorFn }) => {
  const c = colorFn(label);
  return <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>{label.toUpperCase()}</span>;
};

const TypeBadge = ({ type }) => (
  <span style={{ background: 'transparent', color: typeColor(type), border: `1px solid ${typeColor(type)}`, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap' }}>{type}</span>
);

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

function ProductForm({ product, onSave, onBack }) {
  const blank = { name: '', type: 'Personal', minAmount: '', maxAmount: '', interestRate: '', tenure: '', processingFee: '', eligibility: 'Salaried', description: '', status: 'Active' };
  const [form, setForm] = useState(product ? { ...product, minAmount: String(product.minAmount), maxAmount: String(product.maxAmount), interestRate: String(product.interestRate), processingFee: String(product.processingFee) } : blank);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = true;
    if (!form.minAmount) e.minAmount = true;
    if (!form.maxAmount) e.maxAmount = true;
    if (!form.interestRate) e.interestRate = true;
    if (!form.tenure.trim()) e.tenure = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({ ...form, minAmount: Number(form.minAmount), maxAmount: Number(form.maxAmount), interestRate: Number(form.interestRate), processingFee: Number(form.processingFee) });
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
          <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{product ? 'Edit Loan Product' : 'New Loan Product'}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{product ? `Editing ${product.name}` : 'Define a new loan product offering'}</div>
        </div>
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Product Details</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {field('Product Name', 'name')}
          {field('Loan Type', 'type', 'text', ['Personal', 'Gold Loan', 'Business', 'Vehicle', 'Home', 'Education', 'Salary'])}
          {field('Min Amount (₹)', 'minAmount', 'number')}
          {field('Max Amount (₹)', 'maxAmount', 'number')}
          {field('Interest Rate (% p.a.)', 'interestRate', 'number')}
          {field('Tenure (months)', 'tenure')}
          {field('Processing Fee (%)', 'processingFee', 'number')}
          {field('Eligibility', 'eligibility', 'text', ['Salaried', 'Self-Employed', 'Business Owner', 'Government Employee', 'All', 'Salaried / Self-Employed', 'Salaried / Government Employee', 'Students (18–35 years)', 'Salaried (min ₹15,000/mo)', 'Business Owner (2+ years)'])}
          {field('Status', 'status', 'text', ['Active', 'Inactive'])}
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Description</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} placeholder="Describe this loan product..." />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.muted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
            {product ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductDetail({ product, onBack, onEdit, onDelete }) {
  const sc = productStatusColor(product.status);
  const InfoRow = ({ label, value }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 500 }}>{value || '—'}</span>
    </div>
  );

  const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px', color: COLORS.text, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{product.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>ID: {product.id}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onEdit} style={{ padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Edit</button>
          <button onClick={() => onDelete(product.id)} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Interest Rate', value: `${product.interestRate}% p.a.`, color: COLORS.accent },
          { label: 'Tenure', value: `${product.tenure} months`, color: COLORS.blue },
          { label: 'Processing Fee', value: `${product.processingFee}%`, color: COLORS.purple },
          { label: 'Min Amount', value: fmt(product.minAmount), color: COLORS.text },
          { label: 'Max Amount', value: fmt(product.maxAmount), color: COLORS.text },
          { label: 'Total Disbursed', value: String(product.disbursedCount || 0), color: COLORS.green },
        ].map(m => (
          <div key={m.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 18px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 16 }}>Product Information</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 20 }}>
          <InfoRow label="Product Type" value={product.type} />
          <InfoRow label="Eligibility" value={product.eligibility} />
          <InfoRow label="Created On" value={product.createdAt} />
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <TypeBadge type={product.type} />
          <span style={{ background: sc.bg, color: sc.text, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6 }}>{product.status.toUpperCase()}</span>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Description</div>
          <div style={{ fontSize: 13, color: COLORS.subtle, lineHeight: 1.7 }}>{product.description || '—'}</div>
        </div>
      </div>
    </div>
  );
}

export default function LoanProductsPage() {
  const [view, setView] = useState('list');
  const [products, setProducts] = useState(() => {
    try { const s = window.localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : mockLoanProducts; } catch { return mockLoanProducts; }
  });
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); }, [products]);

  const loanTypes = ['All', 'Active', 'Inactive', 'Personal', 'Gold Loan', 'Business', 'Vehicle', 'Home', 'Education', 'Salary'];

  const filtered = useMemo(() => products.filter(p => {
    if (p.deleted) return false;
    const matchFilter = filter === 'All' || filter === p.status || filter === p.type;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()) || p.type.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }), [products, filter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSave = (form) => {
    if (selected) {
      setProducts(prev => prev.map(p => p.id === selected.id ? { ...p, ...form } : p));
      setSelected(prev => ({ ...prev, ...form }));
    } else {
      const newId = `LP-${String(products.length + 1).padStart(3, '0')}`;
      setProducts(prev => [{ ...form, id: newId, disbursedCount: 0, createdAt: new Date().toISOString().split('T')[0] }, ...prev]);
    }
    setView('list');
  };

  const handleDelete = (id) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, deleted: true } : p));
    setView('list');
  };

  const activeCount = products.filter(p => !p.deleted && p.status === 'Active').length;
  const totalDisbursed = products.filter(p => !p.deleted).reduce((s, p) => s + (p.disbursedCount || 0), 0);
  const avgRate = products.filter(p => !p.deleted && p.status === 'Active').reduce((s, p, _, arr) => s + p.interestRate / arr.length, 0).toFixed(1);
  const total = products.filter(p => !p.deleted).length;

  if (view === 'detail' && selected) return <ProductDetail product={selected} onBack={() => setView('list')} onEdit={() => setView('edit')} onDelete={handleDelete} />;
  if (view === 'create' || view === 'edit') return <ProductForm product={view === 'edit' ? selected : null} onSave={handleSave} onBack={() => setView('list')} />;

  const ths = ['Product ID', 'Name', 'Type', 'Interest Rate', 'Tenure', 'Amount Range', 'Proc. Fee', 'Disbursed', 'Status', 'Actions'];

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text }}>Loan Products</div>
          <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Manage loan product offerings, interest rates, and eligibility criteria.</div>
        </div>
        <button onClick={() => { setSelected(null); setView('create'); }} style={{ padding: '11px 20px', borderRadius: 12, border: 'none', background: COLORS.accent, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ New Product</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <Stat label="Total Products" value={String(total)} />
        <Stat label="Active Products" value={String(activeCount)} color={COLORS.green} />
        <Stat label="Avg Interest Rate" value={`${avgRate}%`} color={COLORS.accent} />
        <Stat label="Total Disbursed" value={String(totalDisbursed)} color={COLORS.blue} />
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <input placeholder="Search by name, ID or type..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', color: COLORS.text, fontSize: 13, outline: 'none', width: 280 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {loanTypes.map(f => (
              <button key={f} onClick={() => { setFilter(f); setPage(1); }} style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`, background: filter === f ? 'rgba(245,158,11,0.16)' : 'transparent', color: filter === f ? COLORS.accent : COLORS.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 700 : 500 }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>Showing {paginated.length} of {filtered.length} products</div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {ths.map(h => <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: COLORS.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {paginated.map((p, i) => {
                const fmt = (n) => `₹${(n / 1000).toFixed(0)}K`;
                return (
                  <tr key={i} onClick={() => { setSelected(p); setView('detail'); }}
                    style={{ borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', color: COLORS.accent, fontWeight: 600, fontFamily: 'monospace' }}>{p.id}</td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: '12px' }}><TypeBadge type={p.type} /></td>
                    <td style={{ padding: '12px', color: COLORS.green, fontWeight: 700 }}>{p.interestRate}%</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{p.tenure} mo</td>
                    <td style={{ padding: '12px', color: COLORS.text }}>{fmt(p.minAmount)} – {fmt(p.maxAmount)}</td>
                    <td style={{ padding: '12px', color: COLORS.subtle }}>{p.processingFee}%</td>
                    <td style={{ padding: '12px', color: COLORS.text }}>{p.disbursedCount}</td>
                    <td style={{ padding: '12px' }}><Badge label={p.status} colorFn={productStatusColor} /></td>
                    <td style={{ padding: '12px', display: 'flex', gap: 6 }}>
                      <button onClick={e => { e.stopPropagation(); setSelected(p); setView('edit'); }} style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.accent}`, background: 'transparent', color: COLORS.accent, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                      <button onClick={e => { e.stopPropagation(); handleDelete(p.id); }} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: COLORS.red, color: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Del</button>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={ths.length} style={{ padding: 32, textAlign: 'center', color: COLORS.muted }}>No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={totalPages} onChange={p => setPage(p)} />
      </div>
    </div>
  );
}

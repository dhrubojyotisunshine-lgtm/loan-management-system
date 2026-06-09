import React, { useState } from 'react';
import { COLORS } from '../../constants';
import { WizardSection } from '../WizardField';

export function validate(data) {
  const e = {};
  const required = ['identityProof', 'addressProof', 'incomeProof'];
  required.forEach(k => {
    if (!data.docs?.[k]?.uploaded) e[k] = 'This document is required';
  });
  return e;
}

const DOC_CONFIG = [
  {
    key: 'identityProof', label: 'Identity Proof', required: true, icon: '🪪',
    accepted: ['Aadhaar Card', 'PAN Card', 'Passport', 'Voter ID', 'Driving License'],
    desc: 'Any government-issued photo ID',
  },
  {
    key: 'addressProof', label: 'Address Proof', required: true, icon: '🏠',
    accepted: ['Aadhaar Card', 'Utility Bill', 'Bank Statement', 'Rent Agreement', 'Passport'],
    desc: 'Document showing current residential address',
  },
  {
    key: 'incomeProof', label: 'Income Proof', required: true, icon: '💰',
    accepted: ['Salary Slips (3 months)', 'ITR (2 years)', 'Form 16', 'P&L Statement', 'Bank Statement (6 months)'],
    desc: 'Documents proving your income',
  },
  {
    key: 'bankStatement', label: 'Bank Statement', required: false, icon: '🏦',
    accepted: ['Last 6 months bank statement'],
    desc: 'Latest 6 months account statement',
  },
  {
    key: 'photo', label: 'Passport Photo', required: false, icon: '📷',
    accepted: ['Recent passport-size photograph'],
    desc: 'Clear recent photograph on white background',
  },
  {
    key: 'collateralDoc', label: 'Collateral Documents', required: false, icon: '📋',
    accepted: ['Property Papers', 'Vehicle RC', 'Gold Valuation Certificate', 'FD Certificate'],
    desc: 'If applicable to your loan type',
  },
];

function DocUploadCard({ config, uploaded, onUpload, onRemove, error }) {
  const [dragging, setDragging] = useState(false);

  const simulateUpload = () => {
    onUpload(config.key, { uploaded: true, fileName: `${config.key}_document.pdf`, size: '1.2 MB', uploadedAt: new Date().toLocaleTimeString() });
  };

  return (
    <div style={{ background: COLORS.surface, border: `2px solid ${error ? COLORS.red : uploaded ? COLORS.green : dragging ? COLORS.accent : COLORS.border}`, borderRadius: 12, padding: 16, transition: 'border-color 0.15s' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>{config.icon}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>
              {config.label}
              {config.required && <span style={{ color: COLORS.red, marginLeft: 4 }}>*</span>}
            </div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{config.desc}</div>
          </div>
        </div>
        {uploaded && (
          <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.green, background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: 6 }}>✓ UPLOADED</span>
        )}
      </div>

      {uploaded ? (
        <div style={{ background: 'rgba(16,185,129,0.08)', border: `1px solid rgba(16,185,129,0.2)`, borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 12, color: COLORS.green, fontWeight: 600 }}>📄 {uploaded.fileName}</div>
            <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 2 }}>Size: {uploaded.size} · Uploaded at {uploaded.uploadedAt}</div>
          </div>
          <button onClick={() => onRemove(config.key)} style={{ background: 'transparent', border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '4px 10px', color: COLORS.muted, fontSize: 11, cursor: 'pointer' }}>Remove</button>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); simulateUpload(); }}
          onClick={simulateUpload}
          style={{ border: `2px dashed ${dragging ? COLORS.accent : COLORS.border}`, borderRadius: 8, padding: '16px 12px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s', background: dragging ? 'rgba(245,158,11,0.05)' : 'transparent' }}
        >
          <div style={{ fontSize: 20, marginBottom: 6 }}>📁</div>
          <div style={{ fontSize: 12, color: COLORS.subtle }}>Click to upload or drag & drop</div>
          <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 4 }}>PDF, JPG, PNG · Max 5MB</div>
        </div>
      )}

      {error && <div style={{ fontSize: 11, color: COLORS.red, marginTop: 8 }}>{error}</div>}

      <div style={{ marginTop: 10 }}>
        <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>ACCEPTED DOCUMENTS:</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {config.accepted.map(a => (
            <span key={a} style={{ fontSize: 9, color: COLORS.subtle, background: COLORS.card, border: `1px solid ${COLORS.border}`, padding: '2px 6px', borderRadius: 4 }}>{a}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Step10Documents({ data, onChange, errors }) {
  const docs = data.docs || {};

  const handleUpload = (key, fileData) => {
    onChange({ docs: { ...docs, [key]: fileData } });
  };

  const handleRemove = (key) => {
    const updated = { ...docs };
    delete updated[key];
    onChange({ docs: updated });
  };

  const uploadedCount = DOC_CONFIG.filter(c => docs[c.key]?.uploaded).length;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Document Upload</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Upload clear scanned copies or photos of your documents.</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '12px 16px' }}>
        <div style={{ flex: 1, height: 6, background: COLORS.surface, borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ width: `${(uploadedCount / DOC_CONFIG.length) * 100}%`, height: '100%', background: COLORS.green, borderRadius: 3, transition: 'width 0.4s' }} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{uploadedCount}/{DOC_CONFIG.length}</span>
        <span style={{ fontSize: 12, color: COLORS.muted }}>documents uploaded</span>
      </div>

      <WizardSection title="Required Documents">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
          {DOC_CONFIG.filter(c => c.required).map(config => (
            <DocUploadCard key={config.key} config={config} uploaded={docs[config.key]} onUpload={handleUpload} onRemove={handleRemove} error={errors[config.key]} />
          ))}
        </div>
      </WizardSection>

      <WizardSection title="Optional Documents">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {DOC_CONFIG.filter(c => !c.required).map(config => (
            <DocUploadCard key={config.key} config={config} uploaded={docs[config.key]} onUpload={handleUpload} onRemove={handleRemove} error={errors[config.key]} />
          ))}
        </div>
      </WizardSection>
    </div>
  );
}

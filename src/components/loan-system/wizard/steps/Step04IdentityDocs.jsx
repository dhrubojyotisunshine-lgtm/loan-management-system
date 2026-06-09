import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect, WizardField } from '../WizardField';

export function validate(data) {
  const e = {};
  if (!data.aadhaar?.trim()) e.aadhaar = 'Required';
  else if (!/^\d{12}$/.test(data.aadhaar.replace(/\s/g, ''))) e.aadhaar = 'Enter valid 12-digit Aadhaar number';
  if (!data.pan?.trim()) e.pan = 'Required';
  else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.pan.toUpperCase())) e.pan = 'Enter valid PAN (e.g. ABCDE1234F)';
  return e;
}

function DocStatusBadge({ verified }) {
  if (!verified) return null;
  return <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.green, marginLeft: 8 }}>✓ VALID FORMAT</span>;
}

export default function Step04IdentityDocs({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });

  const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test((data.pan || '').toUpperCase());
  const aadhaarValid = /^\d{12}$/.test((data.aadhaar || '').replace(/\s/g, ''));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Identity Verification</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Provide your KYC document details. All information is encrypted and secure.</div>
      </div>

      <div style={{ background: 'rgba(59,130,246,0.08)', border: `1px solid rgba(59,130,246,0.3)`, borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 12, color: '#93C5FD' }}>
        🔒 Your document details are encrypted using 256-bit SSL and stored securely in compliance with RBI guidelines.
      </div>

      <WizardSection title="Mandatory Documents">
        <WizardGrid cols={2}>
          <WizardField label={<span>Aadhaar Number <DocStatusBadge verified={aadhaarValid && data.aadhaar} /></span>} error={errors.aadhaar}>
            <input
              type="text"
              maxLength={14}
              value={data.aadhaar || ''}
              onChange={e => set('aadhaar', e.target.value.replace(/[^0-9 ]/g, ''))}
              placeholder="XXXX XXXX XXXX"
              style={{ background: COLORS.surface, border: `1px solid ${errors.aadhaar ? COLORS.red : aadhaarValid && data.aadhaar ? COLORS.green : COLORS.border}`, borderRadius: 8, padding: '10px 13px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'monospace', letterSpacing: '0.1em' }}
            />
          </WizardField>

          <WizardField label={<span>PAN Number <DocStatusBadge verified={panValid && data.pan} /></span>} error={errors.pan}>
            <input
              type="text"
              maxLength={10}
              value={(data.pan || '').toUpperCase()}
              onChange={e => set('pan', e.target.value.toUpperCase())}
              placeholder="ABCDE1234F"
              style={{ background: COLORS.surface, border: `1px solid ${errors.pan ? COLORS.red : panValid && data.pan ? COLORS.green : COLORS.border}`, borderRadius: 8, padding: '10px 13px', color: COLORS.text, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'monospace', letterSpacing: '0.15em' }}
            />
          </WizardField>
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Additional Identity Document (Optional)">
        <WizardGrid cols={2}>
          <WizardSelect label="Document Type" value={data.addlDocType || ''} onChange={e => set('addlDocType', e.target.value)}
            options={['', 'Voter ID', 'Passport', 'Driving License']} />
          {data.addlDocType && (
            <WizardInput label={`${data.addlDocType} Number`} value={data.addlDocNumber || ''} onChange={e => set('addlDocNumber', e.target.value.toUpperCase())} placeholder="Document number" />
          )}
          {data.addlDocType === 'Passport' && (
            <WizardInput label="Passport Expiry Date" type="date" value={data.passportExpiry || ''} onChange={e => set('passportExpiry', e.target.value)} />
          )}
        </WizardGrid>
      </WizardSection>

      <WizardSection title="Declaration">
        <div style={{ background: COLORS.surface, borderRadius: 10, padding: 16 }}>
          {[
            { key: 'declareTruth', label: 'I declare that all information provided is true and accurate to the best of my knowledge.' },
            { key: 'consentKYC', label: 'I consent to verification of my KYC documents with UIDAI / Income Tax Department as applicable.' },
          ].map(item => (
            <label key={item.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginBottom: 12, fontSize: 12, color: COLORS.subtle, lineHeight: 1.5 }}>
              <input type="checkbox" checked={!!data[item.key]} onChange={e => set(item.key, e.target.checked)}
                style={{ width: 14, height: 14, accentColor: COLORS.accent, cursor: 'pointer', marginTop: 1, flexShrink: 0 }} />
              {item.label}
            </label>
          ))}
        </div>
      </WizardSection>
    </div>
  );
}

import React from 'react';
import { COLORS } from '../constants';

export const inputStyle = {
  background: COLORS.surface,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 8,
  padding: '10px 13px',
  color: COLORS.text,
  fontSize: 13,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

export const labelStyle = {
  fontSize: 11,
  color: COLORS.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  marginBottom: 5,
  display: 'block',
};

export const sectionTitle = {
  fontSize: 13,
  fontWeight: 600,
  color: COLORS.accent,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  marginBottom: 16,
  paddingBottom: 8,
  borderBottom: `1px solid ${COLORS.border}`,
};

export function WizardField({ label, error, children, span = 1 }) {
  return (
    <div style={{ gridColumn: span === 2 ? '1 / -1' : undefined }}>
      {label && <label style={{ ...labelStyle, color: error ? COLORS.red : COLORS.muted }}>{label}{error && ' *'}</label>}
      {children}
      {error && <div style={{ fontSize: 11, color: COLORS.red, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

export function WizardInput({ label, error, span, ...props }) {
  return (
    <WizardField label={label} error={error} span={span}>
      <input {...props} style={{ ...inputStyle, borderColor: error ? COLORS.red : COLORS.border, ...props.style }} />
    </WizardField>
  );
}

export function WizardSelect({ label, error, span, options, ...props }) {
  return (
    <WizardField label={label} error={error} span={span}>
      <select {...props} style={{ ...inputStyle, borderColor: error ? COLORS.red : COLORS.border, cursor: 'pointer', ...props.style }}>
        {options.map(o => (
          <option key={typeof o === 'object' ? o.value : o} value={typeof o === 'object' ? o.value : o}>
            {typeof o === 'object' ? o.label : o}
          </option>
        ))}
      </select>
    </WizardField>
  );
}

export function WizardTextarea({ label, error, span, ...props }) {
  return (
    <WizardField label={label} error={error} span={span}>
      <textarea {...props} style={{ ...inputStyle, borderColor: error ? COLORS.red : COLORS.border, resize: 'vertical', lineHeight: 1.6, minHeight: 80, ...props.style }} />
    </WizardField>
  );
}

export function WizardGrid({ children, cols = 2 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16 }}>
      {children}
    </div>
  );
}

export function WizardSection({ title, children, style = {} }) {
  return (
    <div style={{ marginBottom: 28, ...style }}>
      {title && <div style={sectionTitle}>{title}</div>}
      {children}
    </div>
  );
}

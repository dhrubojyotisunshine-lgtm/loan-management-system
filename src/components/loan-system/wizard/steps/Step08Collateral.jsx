import React from 'react';
import { COLORS } from '../../constants';
import { WizardSection, WizardGrid, WizardInput, WizardSelect, WizardTextarea, WizardField } from '../WizardField';

export function validate(data) {
  const e = {};
  if (data.hasCollateral) {
    if (!data.collateralType) e.collateralType = 'Required';
    if (!data.collateralValue || Number(data.collateralValue) < 1) e.collateralValue = 'Required';
    if (!data.collateralDescription?.trim()) e.collateralDescription = 'Required';
  }
  return e;
}

const COLLATERAL_TYPES = [
  { id: 'Gold', icon: '🪙', desc: 'Gold jewelry, coins, bars' },
  { id: 'Property', icon: '🏠', desc: 'Residential / commercial property' },
  { id: 'Vehicle', icon: '🚗', desc: 'Car, two-wheeler, commercial vehicle' },
  { id: 'FD / Savings', icon: '🏦', desc: 'Fixed deposit, NSC, savings' },
  { id: 'Shares / Bonds', icon: '📈', desc: 'Equity shares, bonds, mutual funds' },
  { id: 'Other', icon: '📦', desc: 'Any other tangible asset' },
];

export default function Step08Collateral({ data, onChange, errors }) {
  const set = (k, v) => onChange({ [k]: v });
  const loanType = data.loanType || '';
  const isCollateralRequired = ['Gold Loan', 'Home', 'Vehicle'].includes(loanType);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>Collateral Details</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>
          {isCollateralRequired ? 'Your selected loan product requires collateral.' : 'Providing collateral may help you get a lower interest rate and higher loan amount.'}
        </div>
      </div>

      {!isCollateralRequired && (
        <WizardSection>
          <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', background: COLORS.surface, borderRadius: 10, padding: '14px 16px', border: `2px solid ${data.hasCollateral ? COLORS.accent : COLORS.border}`, transition: 'all 0.15s' }}>
            <input type="checkbox" checked={!!data.hasCollateral} onChange={e => set('hasCollateral', e.target.checked)}
              style={{ width: 18, height: 18, accentColor: COLORS.accent, cursor: 'pointer', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>I want to provide collateral (optional)</div>
              <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>Secured loans typically have lower interest rates and higher approval chances.</div>
            </div>
          </label>
        </WizardSection>
      )}

      {(data.hasCollateral || isCollateralRequired) && (
        <>
          <WizardSection title="Collateral Type">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: errors.collateralType ? 8 : 0 }}>
              {COLLATERAL_TYPES.map(t => {
                const isActive = data.collateralType === t.id;
                return (
                  <div key={t.id} onClick={() => set('collateralType', t.id)} style={{ background: isActive ? 'rgba(245,158,11,0.1)' : COLORS.surface, border: `2px solid ${isActive ? COLORS.accent : COLORS.border}`, borderRadius: 10, padding: '14px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.15s' }}>
                    <span style={{ fontSize: 22 }}>{t.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: isActive ? COLORS.accent : COLORS.text }}>{t.id}</div>
                      <div style={{ fontSize: 10, color: COLORS.muted, marginTop: 2 }}>{t.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.collateralType && <div style={{ fontSize: 11, color: COLORS.red }}>{errors.collateralType}</div>}
          </WizardSection>

          <WizardSection title="Collateral Information">
            <WizardGrid cols={2}>
              <WizardInput label="Estimated Market Value (₹)" type="number" value={data.collateralValue || ''} onChange={e => set('collateralValue', e.target.value)} placeholder="Current market value" error={errors.collateralValue} />
              <WizardInput label="Ownership Type" value={data.collateralOwnership || 'Self'} onChange={e => set('collateralOwnership', e.target.value)} />
              {data.collateralType === 'Property' && (
                <>
                  <WizardSelect label="Property Type" value={data.propertyType || ''} onChange={e => set('propertyType', e.target.value)} options={['', 'Residential Flat', 'Independent House', 'Commercial Shop', 'Office Space', 'Plot / Land']} />
                  <WizardInput label="Property Area (sq ft)" type="number" value={data.propertyArea || ''} onChange={e => set('propertyArea', e.target.value)} />
                  <WizardInput label="Property Location" value={data.propertyLocation || ''} onChange={e => set('propertyLocation', e.target.value)} placeholder="City / area" />
                </>
              )}
              {data.collateralType === 'Gold' && (
                <>
                  <WizardInput label="Weight (grams)" type="number" value={data.goldWeight || ''} onChange={e => set('goldWeight', e.target.value)} />
                  <WizardSelect label="Purity" value={data.goldPurity || '22K'} onChange={e => set('goldPurity', e.target.value)} options={['18K', '20K', '22K', '24K']} />
                </>
              )}
              {data.collateralType === 'Vehicle' && (
                <>
                  <WizardInput label="Vehicle Make & Model" value={data.vehicleModel || ''} onChange={e => set('vehicleModel', e.target.value)} placeholder="e.g. Maruti Swift 2020" />
                  <WizardInput label="Registration Number" value={data.vehicleReg || ''} onChange={e => set('vehicleReg', e.target.value.toUpperCase())} placeholder="e.g. MP09AB1234" />
                </>
              )}
              <WizardTextarea label="Description" value={data.collateralDescription || ''} onChange={e => set('collateralDescription', e.target.value)} placeholder="Describe the collateral in detail" error={errors.collateralDescription} span={2} />
            </WizardGrid>
          </WizardSection>
        </>
      )}

      {!data.hasCollateral && !isCollateralRequired && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: COLORS.muted }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔓</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.subtle }}>No Collateral Required</div>
          <div style={{ fontSize: 12, marginTop: 6 }}>Your selected loan type is unsecured. You may still opt-in above to potentially get better terms.</div>
        </div>
      )}
    </div>
  );
}

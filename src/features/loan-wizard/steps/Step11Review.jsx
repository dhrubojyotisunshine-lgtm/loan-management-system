import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { STEPS_CONFIG } from '../config/steps.config';
import { mockBranches, mockEmployees, mockLoanProducts } from '@/components/loan-system/constants';

function ReviewSection({ title, stepIndex, onEdit, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <div
        className="flex items-center justify-between p-3 cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={(e) => { e.stopPropagation(); onEdit(stepIndex); }}
          >
            Edit
          </Button>
          <span className="text-muted-foreground text-xs">{open ? '▲' : '▼'}</span>
        </div>
      </div>
      {open && <div className="p-4 space-y-2">{children}</div>}
    </div>
  );
}

function Row({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground font-medium text-right max-w-[60%]">{String(value)}</span>
    </div>
  );
}

export default function Step11Review({ allData, onEdit }) {
  const { getValues } = useFormContext();
  const data = { ...allData, ...getValues() };

  const branch  = mockBranches.find((b) => b.id === data.branchId);
  const officer = mockEmployees.find((e) => e.id === data.loanOfficerId);
  const product = mockLoanProducts.find((p) => p.id === data.loanProductId);

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
        Please review all information before proceeding. Click "Edit" on any section to make changes.
      </div>

      <ReviewSection title="Application Information" stepIndex={0} onEdit={onEdit}>
        <Row label="Application ID"   value={data.applicationId} />
        <Row label="Application Date" value={data.applicationDate} />
        <Row label="Branch"           value={branch?.name} />
        <Row label="Loan Officer"     value={officer ? `${officer.name} (${officer.role})` : ''} />
        <Row label="Lead Source"      value={data.leadSource} />
        <Row label="Loan Product"     value={product ? `${product.name} · ${product.type}` : data.loanProductId} />
      </ReviewSection>

      <ReviewSection title="Personal Information" stepIndex={1} onEdit={onEdit}>
        <Row label="Full Name" value={`${data.firstName || ''} ${data.lastName || ''}`.trim()} />
        <Row label="Date of Birth" value={data.dob} />
        <Row label="Gender" value={data.gender} />
        <Row label="Marital Status" value={data.maritalStatus} />
        <Row label="Father's Name" value={data.fatherName} />
      </ReviewSection>

      <ReviewSection title="Contact & Address" stepIndex={2} onEdit={onEdit}>
        <Row label="Mobile" value={data.phone} />
        <Row label="Email" value={data.email} />
        <Row label="Current City" value={data.currentAddress?.city} />
        <Row label="Current State" value={data.currentAddress?.state} />
        <Row label="Pincode" value={data.currentAddress?.pincode} />
        <Row label="Residence Type" value={data.residenceType} />
      </ReviewSection>

      <ReviewSection title="Identity Documents" stepIndex={3} onEdit={onEdit}>
        <Row label="Aadhaar" value={data.aadhaar ? `XXXX XXXX ${data.aadhaar.slice(-4)}` : ''} />
        <Row label="PAN" value={data.pan} />
        {data.voterId && <Row label="Voter ID" value={data.voterId} />}
        {data.passport && <Row label="Passport" value={data.passport} />}
      </ReviewSection>

      <ReviewSection title="Employment" stepIndex={4} onEdit={onEdit}>
        <Row label="Employment Type" value={data.employmentType} />
        {data.employmentType === 'salaried' && (
          <>
            <Row label="Employer" value={data.salaried?.employerName} />
            <Row label="Designation" value={data.salaried?.designation} />
          </>
        )}
        {(data.employmentType === 'self-employed' || data.employmentType === 'business') && (
          <Row label="Business Name" value={data.selfEmployed?.businessName || data.business?.businessName} />
        )}
      </ReviewSection>

      <ReviewSection title="Income & Banking" stepIndex={5} onEdit={onEdit}>
        <Row label="Monthly Income" value={data.monthlyIncome ? `₹${Number(data.monthlyIncome).toLocaleString()}` : ''} />
        <Row label="Other Income" value={data.otherIncome ? `₹${Number(data.otherIncome).toLocaleString()}` : ''} />
        <Row label="Existing Obligations" value={data.monthlyObligations ? `₹${Number(data.monthlyObligations).toLocaleString()}` : '₹0'} />
        <Row label="Bank" value={data.bankName} />
        <Row label="Account Type" value={data.accountType} />
        <Row label="IFSC" value={data.ifsc} />
      </ReviewSection>

      <ReviewSection title="Loan Purpose" stepIndex={6} onEdit={onEdit}>
        <Row label="Purpose" value={data.purpose} />
        <Row label="Details" value={data.purposeDetails} />
      </ReviewSection>

      <ReviewSection title="Collateral" stepIndex={7} onEdit={onEdit}>
        <Row label="Has Collateral" value={data.hasCollateral ? 'Yes' : 'No'} />
        {data.hasCollateral && (
          <>
            <Row label="Type" value={data.collateralType} />
            <Row label="Value" value={data.collateralValue ? `₹${Number(data.collateralValue).toLocaleString()}` : ''} />
          </>
        )}
      </ReviewSection>

      <ReviewSection title="References" stepIndex={8} onEdit={onEdit}>
        <Row label="Reference 1" value={`${data.reference1?.name || ''} (${data.reference1?.relationship || ''})`} />
        <Row label="Reference 2" value={`${data.reference2?.name || ''} (${data.reference2?.relationship || ''})`} />
      </ReviewSection>

      <ReviewSection title="Documents" stepIndex={9} onEdit={onEdit}>
        <Row label="Aadhaar" value={data.aadhaarUploaded ? '✓ Uploaded' : '✗ Pending'} />
        <Row label="PAN" value={data.panUploaded ? '✓ Uploaded' : '✗ Pending'} />
        <Row label="Photo" value={data.photoUploaded ? '✓ Uploaded' : '✗ Pending'} />
        <Row label="Income Proof" value={data.incomeProofUploaded ? '✓ Uploaded' : '✗ Pending'} />
        <Row label="Address Proof" value={data.addressProofUploaded ? '✓ Uploaded' : '✗ Pending'} />
      </ReviewSection>
    </div>
  );
}

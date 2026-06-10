import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

const REQUIRED_DOCS = [
  { key: 'aadhaarUploaded', label: 'Aadhaar Card', desc: 'Front and back of Aadhaar card' },
  { key: 'panUploaded', label: 'PAN Card', desc: 'Clear photo of PAN card' },
  { key: 'photoUploaded', label: 'Applicant Photo', desc: 'Recent passport-size photo of the applicant' },
  { key: 'incomeProofUploaded', label: 'Income Proof', desc: 'Salary slips, ITR, or P&L statement' },
  { key: 'addressProofUploaded', label: 'Address Proof', desc: 'Utility bill, rent agreement, or bank statement' },
];

const OPTIONAL_DOCS = [
  { key: 'bankStatementsUploaded', label: 'Bank Statements', desc: 'Last 6 months bank statements' },
  { key: 'itrUploaded', label: 'ITR (Last 2 Years)', desc: 'Income tax return documents' },
  { key: 'salarySlipsUploaded', label: 'Salary Slips', desc: 'Last 3 months salary slips' },
  { key: 'propertyDocsUploaded', label: 'Property Documents', desc: 'Sale deed, title document (for secured loans)' },
  { key: 'businessProofUploaded', label: 'Business Proof', desc: 'GST certificate, business license' },
  { key: 'signatureUploaded', label: 'Signature Specimen', desc: 'Signed white paper scan' },
];

function DocCard({ doc, error, control }) {
  return (
    <Controller name={doc.key} control={control} render={({ field }) => (
      <div
        className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
          field.value ? 'border-green-500 bg-green-500/5' : 'border-border hover:border-primary/50'
        }`}
        onClick={() => field.onChange(!field.value)}
      >
        <Checkbox
          checked={field.value}
          onCheckedChange={field.onChange}
          className="mt-0.5"
          onClick={(e) => e.stopPropagation()}
        />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-foreground">{doc.label}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{doc.desc}</div>
          {field.value && <div className="text-xs text-green-500 mt-1">✓ Marked as uploaded</div>}
        </div>
      </div>
    )} />
  );
}

export default function Step10Documents() {
  const { control, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
        Please check each document after uploading. In the final system, file uploads will be available here.
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-foreground">Required Documents</h3>
          <Badge variant="destructive" className="text-[10px]">Mandatory</Badge>
        </div>
        <div className="space-y-2">
          {REQUIRED_DOCS.map((doc) => (
            <div key={doc.key}>
              <DocCard doc={doc} control={control} />
              {errors[doc.key] && <p className="text-xs text-destructive mt-1 pl-1">{errors[doc.key]?.message}</p>}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-foreground">Optional Documents</h3>
          <Badge variant="secondary" className="text-[10px]">Improves approval chances</Badge>
        </div>
        <div className="space-y-2">
          {OPTIONAL_DOCS.map((doc) => (
            <DocCard key={doc.key} doc={doc} control={control} />
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { STEP_SCHEMAS } from '../schemas';
import { STEPS_CONFIG, TOTAL_STEPS } from '../config/steps.config';
import { useDraftSave } from '../hooks/useDraftSave';
import { ProgressIndicator } from './ProgressIndicator';
import { NavigationButtons } from './NavigationButtons';

import Step01 from '../steps/Step01LoanDetails';
import Step02 from '../steps/Step02PersonalInfo';
import Step03 from '../steps/Step03ContactAddress';
import Step04 from '../steps/Step04IdentityDocs';
import Step05 from '../steps/Step05Employment';
import Step06 from '../steps/Step06IncomeBanking';
import Step07 from '../steps/Step07LoanPurpose';
import Step08 from '../steps/Step08Collateral';
import Step09 from '../steps/Step09References';
import Step10 from '../steps/Step10Documents';
import Step11 from '../steps/Step11Review';
import Step12 from '../steps/Step12Declaration';

const STEP_COMPONENTS = [Step01, Step02, Step03, Step04, Step05, Step06, Step07, Step08, Step09, Step10, Step11, Step12];

function makeInitialData() {
  return {
  // Step 1 — Application Information
  applicationId: '',
  applicationDate: new Date().toISOString().split('T')[0],
  branchId: '',
  loanOfficerId: '',
  leadSource: '',
  loanProductId: '',
  // Shared loan amount / tenure (used by later steps)
  loanAmount: '', tenure: '', loanPurposeCategory: '',
  // Step 2
  firstName: '', lastName: '', dob: '', gender: '', maritalStatus: '', dependents: 0,
  fatherName: '', motherName: '', spouseName: '', nationality: 'Indian', religion: '', category: '',
  // Step 3
  phone: '', altPhone: '', email: '',
  currentAddress: { line1: '', line2: '', city: '', state: '', pincode: '' },
  sameAsCurrent: false,
  permanentAddress: { line1: '', line2: '', city: '', state: '', pincode: '' },
  residenceType: '', yearsAtAddress: 0,
  // Step 4
  aadhaar: '', pan: '', voterId: '', passport: '', drivingLicense: '', aadhaarLinkedMobile: '',
  // Step 5
  employmentType: '',
  salaried: { employerName: '', designation: '', employmentSince: '', officeAddress: '', employeeId: '' },
  selfEmployed: { businessName: '', businessType: '', businessSince: '', gstNumber: '', businessAddress: '' },
  business: { businessName: '', businessType: '', businessSince: '', gstNumber: '', businessAddress: '' },
  retiredFrom: '', retiredYear: '',
  // Step 6
  monthlyIncome: '', otherIncome: 0, monthlyObligations: 0,
  bankName: '', accountNumber: '', confirmAccountNumber: '', ifsc: '', accountType: '', bankBranch: '',
  // Step 7
  purpose: '', purposeDetails: '', propertyLocation: '', vehicleMake: '', vehicleModel: '',
  vehicleYear: '', educationInstitution: '', courseName: '',
  // Step 8
  hasCollateral: false, collateralType: '', collateralValue: '', collateralDescription: '',
  propertyAddress: '', propertyArea: '', vehicleRegNo: '', vehicleOwner: '',
  fdNumber: '', fdBank: '', fdAmount: '', fdMaturityDate: '',
  // Step 9
  reference1: { name: '', relationship: '', phone: '', address: '', occupation: '', knownFor: '' },
  reference2: { name: '', relationship: '', phone: '', address: '', occupation: '', knownFor: '' },
  // Step 10
  aadhaarUploaded: false, panUploaded: false, photoUploaded: false,
  incomeProofUploaded: false, addressProofUploaded: false,
  bankStatementsUploaded: false, itrUploaded: false, salarySlipsUploaded: false,
  propertyDocsUploaded: false, businessProofUploaded: false, signatureUploaded: false,
  // Step 11
  reviewConfirmed: false,
  // Step 12
  consentDataAccuracy: false, consentCreditCheck: false, consentTerms: false,
  consentCommunication: false, eSignature: '', signatureDate: new Date().toISOString().split('T')[0],
  };
}

export function WizardEngine({ onComplete, title = 'New Loan Application' }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [allData, setAllData] = useState(() => {
    try {
      const draft = JSON.parse(localStorage.getItem('loan_wizard_draft_v1') || 'null');
      return draft?.data || makeInitialData();
    } catch {
      return makeInitialData();
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm({
    resolver: zodResolver(STEP_SCHEMAS[currentStep]),
    defaultValues: allData,
    mode: 'onSubmit',
  });

  const { saveDraft } = useDraftSave({ data: null, enabled: false });

  const handleSaveDraft = useCallback(() => {
    const current = methods.getValues();
    const merged = { ...allData, ...current };
    try {
      localStorage.setItem('loan_wizard_draft_v1', JSON.stringify({ data: merged, savedAt: new Date().toISOString() }));
    } catch {}
    alert('Draft saved successfully!');
  }, [methods, allData]);

  const goToStep = useCallback((index) => {
    if (completedSteps.has(index) || index < currentStep) {
      const current = methods.getValues();
      setAllData((prev) => ({ ...prev, ...current }));
      setCurrentStep(index);
      setTimeout(() => methods.reset({ ...allData, ...current }), 0);
    }
  }, [completedSteps, currentStep, methods, allData]);

  const onSubmit = useCallback(async (stepData) => {
    const merged = { ...allData, ...stepData };
    setAllData(merged);
    setCompletedSteps((prev) => new Set([...prev, currentStep]));

    if (currentStep === TOTAL_STEPS - 1) {
      setIsSubmitting(true);
      try {
        await onComplete?.(merged);
        localStorage.removeItem('loan_wizard_draft_v1');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setTimeout(() => methods.reset(merged), 0);
    }
  }, [allData, currentStep, methods, onComplete]);

  const handleBack = useCallback(() => {
    const current = methods.getValues();
    setAllData((prev) => ({ ...prev, ...current }));
    setCurrentStep((s) => Math.max(0, s - 1));
    setTimeout(() => methods.reset({ ...allData, ...current }), 0);
  }, [methods, allData]);

  const handleReset = useCallback(() => {
    const fresh = makeInitialData();
    localStorage.removeItem('loan_wizard_draft_v1');
    setAllData(fresh);
    setCurrentStep(0);
    setCompletedSteps(new Set());
    setTimeout(() => methods.reset(fresh), 0);
  }, [methods]);

  const StepComponent = STEP_COMPONENTS[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === TOTAL_STEPS - 1;

  return (
    <FormProvider {...methods}>
      <div className="wizard-root bg-background text-foreground">
        <div className="mx-auto max-w-5xl px-4 pt-5 pb-4">
          {/* Header */}
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {STEPS_CONFIG[currentStep].description}
            </p>
          </div>

          {/* Progress */}
          <div className="rounded-lg border border-border bg-card mb-4">
            <ProgressIndicator
              currentStep={currentStep}
              completedSteps={completedSteps}
              onStepClick={goToStep}
            />
          </div>

          {/* Step content */}
          <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
            <div className="rounded-lg border border-border bg-card p-6 mb-4">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Step {currentStep + 1}: {STEPS_CONFIG[currentStep].title}
              </h2>
              <StepComponent allData={allData} onEdit={goToStep} />
            </div>

            <NavigationButtons
              isFirstStep={isFirstStep}
              isLastStep={isLastStep}
              onBack={handleBack}
              onSaveDraft={handleSaveDraft}
              onReset={handleReset}
              isSubmitting={isSubmitting}
            />
          </form>
        </div>
      </div>
    </FormProvider>
  );
}

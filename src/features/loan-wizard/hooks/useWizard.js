import { useState, useCallback } from 'react';
import { STEPS_CONFIG } from '../config/steps.config';

export function useWizard({ totalSteps, onComplete, onDraftSave }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());

  const goToStep = useCallback((index) => {
    if (index >= 0 && index < totalSteps) {
      setCurrentStep(index);
    }
  }, [totalSteps]);

  const goNext = useCallback(() => {
    setCompletedSteps((prev) => new Set([...prev, currentStep]));
    if (currentStep === totalSteps - 1) {
      onComplete?.();
    } else {
      setCurrentStep((s) => s + 1);
    }
  }, [currentStep, totalSteps, onComplete]);

  const goBack = useCallback(() => {
    setCurrentStep((s) => Math.max(0, s - 1));
  }, []);

  const saveDraft = useCallback((data) => {
    onDraftSave?.(data);
  }, [onDraftSave]);

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;
  const progress = Math.round(((currentStep + 1) / totalSteps) * 100);
  const stepConfig = STEPS_CONFIG[currentStep];

  return {
    currentStep,
    completedSteps,
    isFirstStep,
    isLastStep,
    progress,
    stepConfig,
    goNext,
    goBack,
    goToStep,
    saveDraft,
  };
}

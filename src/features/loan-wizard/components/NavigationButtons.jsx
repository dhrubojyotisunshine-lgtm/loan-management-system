import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

export function NavigationButtons({ isFirstStep, isLastStep, onBack, onSaveDraft, onReset, isSubmitting }) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleConfirm = () => {
    setConfirmReset(false);
    onReset?.();
  };

  return (
    <div className="space-y-3 mt-4">

      {/* Inline confirmation banner — only visible after clicking Reset */}
      {confirmReset && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive font-medium leading-snug">
            ⚠ All form data will be cleared and you'll return to Step 1. This cannot be undone.
          </p>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleConfirm}
            >
              Yes, Reset All
            </Button>
          </div>
        </div>
      )}

      {/* Navigation bar */}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isFirstStep}
          className="min-w-[100px]"
        >
          ← Back
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setConfirmReset(true)}
            disabled={confirmReset}
            className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            Reset Form
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onSaveDraft}
            className="min-w-[110px]"
          >
            Save Draft
          </Button>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-w-[140px]"
        >
          {isSubmitting ? 'Submitting…' : isLastStep ? 'Submit Application' : 'Next →'}
        </Button>
      </div>

    </div>
  );
}

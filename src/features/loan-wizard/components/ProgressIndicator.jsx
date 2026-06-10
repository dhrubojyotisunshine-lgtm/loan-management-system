import React from 'react';
import { cn } from '@/lib/utils';
import { STEPS_CONFIG } from '../config/steps.config';

export function ProgressIndicator({ currentStep, completedSteps, onStepClick }) {
  return (
    <div className="w-full px-4 py-4">
      {/* Progress bar */}
      <div className="relative mb-5">
        <div className="h-1.5 w-full rounded-full bg-muted">
          <div
            className="h-1.5 rounded-full bg-primary transition-all duration-500"
            style={{ width: `${((currentStep + 1) / STEPS_CONFIG.length) * 100}%` }}
          />
        </div>
        <div className="absolute -top-1 right-0 text-xs text-muted-foreground">
          Step {currentStep + 1} of {STEPS_CONFIG.length}
        </div>
      </div>

      {/* Step dots */}
      <div className="flex items-start justify-between overflow-x-auto pb-2">
        {STEPS_CONFIG.map((step, index) => {
          const isDone = completedSteps.has(index);
          const isActive = index === currentStep;
          const isPast = index < currentStep;
          const canClick = isDone || isPast;

          return (
            <div
              key={step.id}
              className="flex flex-col items-center gap-1.5"
              style={{ minWidth: '60px' }}
            >
              <button
                type="button"
                onClick={() => canClick && onStepClick?.(index)}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all duration-200',
                  isActive && 'border-primary bg-primary text-primary-foreground scale-110',
                  isDone && !isActive && 'border-green-500 bg-green-500 text-white cursor-pointer',
                  !isActive && !isDone && index <= currentStep && 'border-primary/50 bg-primary/10 text-primary',
                  !isActive && !isDone && index > currentStep && 'border-muted bg-muted text-muted-foreground cursor-not-allowed',
                  canClick && !isActive && 'hover:scale-105'
                )}
              >
                {isDone && !isActive ? '✓' : index + 1}
              </button>
              <span
                className={cn(
                  'text-center text-[10px] leading-tight',
                  isActive ? 'text-primary font-medium' : 'text-muted-foreground'
                )}
                style={{ maxWidth: '56px' }}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

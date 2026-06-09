import { useEffect, useRef, useCallback } from 'react';

const DRAFT_KEY = 'loan_wizard_draft_v1';

export function useDraftSave({ data, enabled = true, intervalMs = 30000 }) {
  const intervalRef = useRef(null);

  const saveDraft = useCallback((formData) => {
    try {
      const draft = {
        data: formData,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {
      console.warn('Draft save failed:', e);
    }
  }, []);

  const loadDraft = useCallback(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const clearDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    intervalRef.current = setInterval(() => {
      if (data) saveDraft(data);
    }, intervalMs);
    return () => clearInterval(intervalRef.current);
  }, [data, enabled, intervalMs, saveDraft]);

  return { saveDraft, loadDraft, clearDraft };
}

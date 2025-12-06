'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  DocumentData,
  EnabledFields,
  DEFAULT_DOCUMENT_DATA,
  DEFAULT_ENABLED_FIELDS,
} from './types';

const STORAGE_KEY = 'invoice-generator-draft';
const DEBOUNCE_MS = 500;

interface SavedDraft {
  data: DocumentData;
  enabledFields: EnabledFields;
  savedAt: string;
}

interface UseAutoSaveReturn {
  data: DocumentData;
  enabledFields: EnabledFields;
  setData: (data: DocumentData) => void;
  setEnabledFields: (fields: EnabledFields) => void;
  clearDraft: () => void;
  hasDraft: boolean;
  lastSaved: Date | null;
  isLoaded: boolean;
}

export function useAutoSave(): UseAutoSaveReturn {
  const [data, setDataState] = useState<DocumentData>(DEFAULT_DOCUMENT_DATA);
  const [enabledFields, setEnabledFieldsState] = useState<EnabledFields>(DEFAULT_ENABLED_FIELDS);
  const [hasDraft, setHasDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: SavedDraft = JSON.parse(saved);
        setDataState(parsed.data);
        setEnabledFieldsState(parsed.enabledFields);
        setHasDraft(true);
        setLastSaved(new Date(parsed.savedAt));
      }
    } catch {
      // Invalid data in localStorage, ignore
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage (debounced)
  const saveToStorage = useCallback((newData: DocumentData, newEnabledFields: EnabledFields) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      try {
        const draft: SavedDraft = {
          data: newData,
          enabledFields: newEnabledFields,
          savedAt: new Date().toISOString(),
        };
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        setHasDraft(true);
        setLastSaved(new Date());
      } catch {
        // localStorage might be full or unavailable
      }
    }, DEBOUNCE_MS);
  }, []);

  const setData = useCallback((newData: DocumentData) => {
    setDataState(newData);
    saveToStorage(newData, enabledFields);
  }, [enabledFields, saveToStorage]);

  const setEnabledFields = useCallback((newFields: EnabledFields) => {
    setEnabledFieldsState(newFields);
    saveToStorage(data, newFields);
  }, [data, saveToStorage]);

  const clearDraft = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore errors
    }
    setDataState(DEFAULT_DOCUMENT_DATA);
    setEnabledFieldsState(DEFAULT_ENABLED_FIELDS);
    setHasDraft(false);
    setLastSaved(null);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return {
    data,
    enabledFields,
    setData,
    setEnabledFields,
    clearDraft,
    hasDraft,
    lastSaved,
    isLoaded,
  };
}

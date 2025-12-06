'use client';

import { useState } from 'react';
import {
  FieldKey,
  ValidationErrors,
  validateDocumentData,
  hasValidationErrors,
} from '@/lib/types';
import { useAutoSave } from '@/lib/useAutoSave';
import DocumentPreview from '@/components/DocumentPreview';
import FieldPanel from '@/components/FieldPanel';
import DownloadButtons from '@/components/DownloadButtons';

export default function Home() {
  const {
    data,
    enabledFields,
    setData,
    setEnabledFields,
    clearDraft,
    hasDraft,
    isLoaded,
  } = useAutoSave();
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  const handleFieldToggle = (field: FieldKey, enabled: boolean) => {
    setEnabledFields({ ...enabledFields, [field]: enabled });
  };

  const handleDataChange = (newData: typeof data) => {
    setData(newData);
    // Clear validation errors when data changes
    if (hasValidationErrors(validationErrors)) {
      setValidationErrors({});
    }
  };

  const handleValidate = (): boolean => {
    const errors = validateDocumentData(data);
    setValidationErrors(errors);
    return hasValidationErrors(errors);
  };

  // Show loading state while hydrating from localStorage
  if (!isLoaded) {
    return (
      <main className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading...</div>
      </main>
    );
  }

  return (
    <main className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Invoice Generator
            </h1>
            <p className="text-xs md:text-sm text-gray-500 truncate">
              Create professional invoices
              {hasDraft && (
                <span className="ml-2 text-green-600">
                  (Draft saved)
                </span>
              )}
            </p>
          </div>
          {hasDraft && (
            <button
              onClick={clearDraft}
              className="px-2 md:px-3 py-1.5 text-xs md:text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors whitespace-nowrap"
            >
              Clear Draft
            </button>
          )}
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="md:hidden flex border-b border-gray-200 bg-white">
        <button
          onClick={() => setActiveTab('edit')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'edit'
              ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Edit
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'preview'
              ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Preview
        </button>
      </div>

      {/* Main Content - Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side - Field Panel (40% on desktop, full width on mobile) */}
        <div className={`w-full md:w-2/5 overflow-hidden ${activeTab === 'edit' ? 'block' : 'hidden md:block'}`}>
          <FieldPanel
            data={data}
            enabledFields={enabledFields}
            onDataChange={handleDataChange}
            onFieldToggle={handleFieldToggle}
            validationErrors={validationErrors}
          />
        </div>

        {/* Right Side - Document Preview (60% on desktop, full width on mobile) */}
        <div className={`w-full md:w-3/5 overflow-hidden ${activeTab === 'preview' ? 'block' : 'hidden md:block'}`}>
          <DocumentPreview data={data} enabledFields={enabledFields} />
        </div>
      </div>

      {/* Download Buttons */}
      <DownloadButtons
        data={data}
        enabledFields={enabledFields}
        validationErrors={validationErrors}
        onValidate={handleValidate}
      />
    </main>
  );
}

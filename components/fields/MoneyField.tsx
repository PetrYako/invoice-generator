'use client';

import { useState } from 'react';

interface MoneyFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
}

// Sanitize and limit decimal places to 2
function sanitizeValue(value: string, min: number, max?: number): number {
  const parsed = parseFloat(value);
  if (isNaN(parsed)) return min;
  const clamped = max !== undefined ? Math.min(Math.max(parsed, min), max) : Math.max(parsed, min);
  return Math.round(clamped * 100) / 100;
}

export default function MoneyField({
  label,
  value,
  onChange,
  suffix,
  min = 0,
  max,
}: MoneyFieldProps) {
  const [rawValue, setRawValue] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setRawValue(inputValue);

    // Update with parsed value if valid
    const parsed = parseFloat(inputValue);
    if (!isNaN(parsed)) {
      const inRange = parsed >= min && (max === undefined || parsed <= max);
      if (inRange) {
        const sanitized = Math.round(parsed * 100) / 100;
        onChange(sanitized);
      }
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setRawValue(null);

    const parsed = parseFloat(inputValue);
    const isEmpty = inputValue === '';
    const isInvalidNumber = !isEmpty && isNaN(parsed);
    const isBelowMin = !isEmpty && !isNaN(parsed) && parsed < min;
    const isAboveMax = !isEmpty && !isNaN(parsed) && max !== undefined && parsed > max;

    if (isInvalidNumber || isBelowMin) {
      setWarning(`Must be at least ${min}`);
      setTimeout(() => setWarning(null), 3000);
      onChange(min);
    } else if (isAboveMax) {
      setWarning(`Must be at most ${max}`);
      setTimeout(() => setWarning(null), 3000);
      onChange(max!);
    } else if (isEmpty) {
      onChange(min);
    }
  };

  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type="number"
          step="0.01"
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 pr-8 ${
            warning
              ? 'border-amber-500 focus:ring-amber-500 bg-amber-50'
              : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
          }`}
          value={rawValue ?? value}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
            {suffix}
          </span>
        )}
      </div>
      {warning && (
        <p className="text-xs text-amber-600 mt-1">{warning}</p>
      )}
    </div>
  );
}

'use client';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  error?: string;
}

export default function TextField({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
  error,
}: TextFieldProps) {
  const baseClasses = `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-500 focus:ring-red-500 bg-red-50'
      : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
  }`;

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {multiline ? (
        <textarea
          className={`${baseClasses} resize-none`}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          type="text"
          className={baseClasses}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

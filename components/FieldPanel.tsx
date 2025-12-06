'use client';

import {
  DocumentData,
  EnabledFields,
  FieldKey,
  Currency,
  DateFormat,
  DiscountType,
  CURRENCY_NAMES,
  CURRENCY_SYMBOLS,
  DATE_FORMAT_LABELS,
  FIELD_CONFIGS,
  LineItem,
  ValidationErrors,
  REQUIRED_FIELDS,
} from '@/lib/types';
import TextField from './fields/TextField';
import DateField from './fields/DateField';
import MoneyField from './fields/MoneyField';
import LineItemsField from './fields/LineItemsField';

interface FieldPanelProps {
  data: DocumentData;
  enabledFields: EnabledFields;
  onDataChange: (data: DocumentData) => void;
  onFieldToggle: (field: FieldKey, enabled: boolean) => void;
  validationErrors?: ValidationErrors;
}

const SECTIONS = [
  { key: 'sender', label: 'Sender Information' },
  { key: 'recipient', label: 'Recipient Information' },
  { key: 'document', label: 'Document Details' },
  { key: 'items', label: 'Items' },
  { key: 'totals', label: 'Totals' },
  { key: 'additional', label: 'Additional Information' },
] as const;

export default function FieldPanel({
  data,
  enabledFields,
  onDataChange,
  onFieldToggle,
  validationErrors,
}: FieldPanelProps) {
  const updateField = <K extends keyof DocumentData>(
    field: K,
    value: DocumentData[K]
  ) => {
    onDataChange({ ...data, [field]: value });
  };

  const renderFieldInput = (fieldKey: FieldKey) => {
    const config = FIELD_CONFIGS.find((f) => f.key === fieldKey);
    if (!config) return null;

    // Get error for this field if it exists
    const fieldError = validationErrors?.[fieldKey as keyof ValidationErrors] as string | undefined;

    switch (config.type) {
      case 'text':
        return (
          <TextField
            label=""
            value={data[fieldKey as keyof DocumentData] as string}
            onChange={(v) => updateField(fieldKey as keyof DocumentData, v)}
            placeholder={`Enter ${config.label.toLowerCase()}`}
            error={fieldError}
          />
        );
      case 'textarea':
        return (
          <TextField
            label=""
            value={data[fieldKey as keyof DocumentData] as string}
            onChange={(v) => updateField(fieldKey as keyof DocumentData, v)}
            multiline
            placeholder={`Enter ${config.label.toLowerCase()}`}
          />
        );
      case 'date':
        return (
          <DateField
            label=""
            value={data[fieldKey as keyof DocumentData] as string}
            onChange={(v) => updateField(fieldKey as keyof DocumentData, v)}
          />
        );
      case 'number': {
        const predefinedLabels = ['Tax', 'VAT', 'GST', 'HST', 'Sales Tax', 'Service Tax'];
        const isCustomLabel = !predefinedLabels.includes(data.taxLabel);
        return (
          <div>
            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">
                Tax Label
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={isCustomLabel ? '__custom__' : data.taxLabel}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    updateField('taxLabel', '');
                  } else {
                    updateField('taxLabel', e.target.value);
                  }
                }}
              >
                <option value="Tax">Tax</option>
                <option value="VAT">VAT</option>
                <option value="GST">GST</option>
                <option value="HST">HST</option>
                <option value="Sales Tax">Sales Tax</option>
                <option value="Service Tax">Service Tax</option>
                <option value="__custom__">Custom...</option>
              </select>
              {isCustomLabel && (
                <input
                  type="text"
                  placeholder="Enter custom label"
                  value={data.taxLabel}
                  className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => updateField('taxLabel', e.target.value)}
                />
              )}
            </div>
            <MoneyField
              label="Rate"
              value={data.taxRate}
              onChange={(v) => updateField('taxRate', v)}
              suffix="%"
              min={0}
              max={100}
            />
          </div>
        );
      }
      case 'lineItems':
        return (
          <LineItemsField
            items={data.lineItems}
            onChange={(items: LineItem[]) => updateField('lineItems', items)}
            currency={data.currency}
            descriptionErrors={validationErrors?.lineItemDescriptions}
          />
        );
      case 'discount': {
        const symbol = CURRENCY_SYMBOLS[data.currency];
        return (
          <div>
            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">
                Discount Type
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={data.discountType}
                onChange={(e) => updateField('discountType', e.target.value as DiscountType)}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ({symbol})</option>
              </select>
            </div>
            <MoneyField
              label={data.discountType === 'percentage' ? 'Discount (%)' : `Discount (${symbol})`}
              value={data.discountValue}
              onChange={(v) => updateField('discountValue', v)}
              suffix={data.discountType === 'percentage' ? '%' : symbol}
              min={0}
              max={data.discountType === 'percentage' ? 100 : undefined}
            />
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <form
      id="invoice-form"
      className="h-full overflow-y-auto p-3 md:p-4 bg-white md:border-r border-gray-200"
      onSubmit={(e) => e.preventDefault()}
    >
      <h2 className="text-base md:text-lg font-semibold text-gray-900 mb-3 md:mb-4">
        Configure Invoice
      </h2>

      {/* Global Settings */}
      <div className="mb-6 p-3 bg-gray-50 rounded-lg space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Currency
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={data.currency}
            onChange={(e) => updateField('currency', e.target.value as Currency)}
          >
            {(Object.keys(CURRENCY_NAMES) as Currency[]).map((currency) => (
              <option key={currency} value={currency}>
                {currency} - {CURRENCY_NAMES[currency]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Brand Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={data.brandColor}
              onChange={(e) => updateField('brandColor', e.target.value)}
              className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={data.brandColor}
              onChange={(e) => updateField('brandColor', e.target.value)}
              placeholder="#2563eb"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {['#2563eb', '#059669', '#dc2626', '#7c3aed', '#ea580c', '#0891b2'].map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => updateField('brandColor', color)}
                className="w-6 h-6 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date Format
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={data.dateFormat}
            onChange={(e) => updateField('dateFormat', e.target.value as DateFormat)}
          >
            {(Object.keys(DATE_FORMAT_LABELS) as DateFormat[]).map((format) => (
              <option key={format} value={format}>
                {DATE_FORMAT_LABELS[format]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Field Sections */}
      {SECTIONS.map((section) => {
        const sectionFields = FIELD_CONFIGS.filter(
          (f) => f.section === section.key
        );
        if (sectionFields.length === 0) return null;

        return (
          <div key={section.key} className="mb-6">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
              {section.label}
            </h3>
            <div className="space-y-2">
              {sectionFields.map((field) => (
                <div
                  key={field.key}
                  className="border border-gray-200 rounded-lg overflow-hidden"
                >
                  <div
                    className={`flex items-center px-3 py-2 bg-gray-50 ${
                      REQUIRED_FIELDS.includes(field.key)
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      if (!REQUIRED_FIELDS.includes(field.key)) {
                        onFieldToggle(field.key, !enabledFields[field.key]);
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={enabledFields[field.key]}
                      disabled={REQUIRED_FIELDS.includes(field.key)}
                      onChange={(e) => {
                        if (!REQUIRED_FIELDS.includes(field.key)) {
                          onFieldToggle(field.key, e.target.checked);
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className={`h-4 w-4 rounded border-gray-300 focus:ring-blue-500 ${
                        REQUIRED_FIELDS.includes(field.key)
                          ? 'text-blue-400 cursor-not-allowed'
                          : 'text-blue-600'
                      }`}
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">
                      {field.label}
                      {REQUIRED_FIELDS.includes(field.key) && (
                        <span className="text-red-500 ml-1" title="Required field">*</span>
                      )}
                    </span>
                  </div>
                  {enabledFields[field.key] && (
                    <div className="px-3 py-2 border-t border-gray-200">
                      {renderFieldInput(field.key)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </form>
  );
}

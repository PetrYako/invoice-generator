'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LineItem, Currency, CURRENCY_SYMBOLS, generateLineItemId } from '@/lib/types';

interface LineItemsFieldProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  currency: Currency;
  descriptionErrors?: string[]; // Index-based errors for each line item
}

// Validate and limit decimal places to 2
function sanitizePrice(value: string): number {
  const parsed = parseFloat(value);
  if (isNaN(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100) / 100; // Limit to 2 decimal places
}

// Validate quantity (must be positive integer)
function sanitizeQuantity(value: string): number {
  const parsed = parseInt(value);
  if (isNaN(parsed) || parsed < 1) return 1;
  return parsed;
}

// Track item pending deletion for confirmation
interface PendingDelete {
  id: string;
  description: string;
  position: number;
}

export default function LineItemsField({
  items,
  onChange,
  currency,
  descriptionErrors,
}: LineItemsFieldProps) {
  // Track which items are showing quantity warnings (by item ID)
  const [quantityWarnings, setQuantityWarnings] = useState<Record<string, boolean>>({});

  // Track item pending deletion (for confirmation dialog)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  // Track if component is mounted (for portal)
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const addItem = () => {
    onChange([
      ...items,
      { id: generateLineItemId(), description: '', quantity: 1, unitPrice: 0 },
    ]);
  };

  const requestRemoveItem = (id: string, description: string, position: number) => {
    if (items.length <= 1) return; // Prevent removing the last item
    setPendingDelete({ id, description, position });
  };

  const confirmRemoveItem = () => {
    if (!pendingDelete) return;

    const { id } = pendingDelete;

    // Remove the item
    onChange(items.filter((item) => item.id !== id));

    // Clear warning for removed item
    setQuantityWarnings(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    // Clear pending delete
    setPendingDelete(null);
  };

  const cancelRemoveItem = () => {
    setPendingDelete(null);
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  // Track raw input values while user is typing
  const [rawQuantities, setRawQuantities] = useState<Record<string, string>>({});

  const handleQuantityChange = (id: string, value: string) => {
    // Store raw value for display while typing
    setRawQuantities(prev => ({ ...prev, [id]: value }));

    // Update with parsed value (or keep current if empty/invalid)
    const parsed = parseInt(value);
    if (!isNaN(parsed) && parsed >= 1) {
      updateItem(id, 'quantity', parsed);
    }
  };

  const handleQuantityBlur = (id: string, value: string) => {
    // Clear raw value on blur
    setRawQuantities(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    // Sanitize and show warning if invalid
    const parsed = parseInt(value);
    const isInvalid = isNaN(parsed) || parsed < 1;

    if (isInvalid) {
      setQuantityWarnings(prev => ({ ...prev, [id]: true }));
      setTimeout(() => {
        setQuantityWarnings(prev => ({ ...prev, [id]: false }));
      }, 3000);
      updateItem(id, 'quantity', 1);
    }
  };

  // Track raw price values while user is typing
  const [rawPrices, setRawPrices] = useState<Record<string, string>>({});
  const [priceWarnings, setPriceWarnings] = useState<Record<string, boolean>>({});

  const handlePriceChange = (id: string, value: string) => {
    // Store raw value for display while typing
    setRawPrices(prev => ({ ...prev, [id]: value }));

    // Update with parsed value if valid
    const parsed = parseFloat(value);
    if (!isNaN(parsed) && parsed >= 0) {
      const sanitized = Math.round(parsed * 100) / 100;
      updateItem(id, 'unitPrice', sanitized);
    }
  };

  const handlePriceBlur = (id: string, value: string) => {
    // Clear raw value on blur
    setRawPrices(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    // Sanitize and show warning if invalid
    const parsed = parseFloat(value);
    const isInvalid = value !== '' && (isNaN(parsed) || parsed < 0);
    const isEmpty = value === '';

    if (isInvalid) {
      setPriceWarnings(prev => ({ ...prev, [id]: true }));
      setTimeout(() => {
        setPriceWarnings(prev => ({ ...prev, [id]: false }));
      }, 3000);
      updateItem(id, 'unitPrice', 0);
    } else if (isEmpty) {
      updateItem(id, 'unitPrice', 0);
    }
  };

  const symbol = CURRENCY_SYMBOLS[currency];

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Line Items
      </label>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="bg-gray-50 p-3 rounded-md border border-gray-200"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">
                Item {index + 1}
              </span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => requestRemoveItem(item.id, item.description, index + 1)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2">
              <div>
                <input
                  type="text"
                  placeholder="Description"
                  className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
                    descriptionErrors?.[index]
                      ? 'border-red-500 focus:ring-red-500 bg-red-50'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, 'description', e.target.value)
                  }
                />
                {descriptionErrors?.[index] && (
                  <p className="text-xs text-red-500 mt-1">{descriptionErrors[index]}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 items-start">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="1"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
                      quantityWarnings[item.id]
                        ? 'border-amber-500 focus:ring-amber-500 bg-amber-50'
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    value={rawQuantities[item.id] ?? item.quantity}
                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                    onBlur={(e) => handleQuantityBlur(item.id, e.target.value)}
                  />
                  {quantityWarnings[item.id] && (
                    <p className="text-xs text-amber-600 mt-1">
                      Min quantity is 1
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Unit Price ({symbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
                      priceWarnings[item.id]
                        ? 'border-amber-500 focus:ring-amber-500 bg-amber-50'
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    value={rawPrices[item.id] ?? item.unitPrice}
                    onChange={(e) => handlePriceChange(item.id, e.target.value)}
                    onBlur={(e) => handlePriceBlur(item.id, e.target.value)}
                  />
                  {priceWarnings[item.id] && (
                    <p className="text-xs text-amber-600 mt-1">Price cannot be negative</p>
                  )}
                </div>
              </div>
              <div className="text-right text-sm text-gray-600">
                Total: {symbol}
                {(item.quantity * item.unitPrice).toFixed(2)}
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addItem}
          className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors"
        >
          + Add Line Item
        </button>
      </div>

      {/* Confirmation Dialog - rendered via portal to avoid overflow clipping */}
      {isMounted && pendingDelete && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={cancelRemoveItem}
          />
          {/* Dialog */}
          <div className="relative bg-white rounded-lg shadow-xl p-4 sm:p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Remove Item {pendingDelete.position}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {pendingDelete.description
                ? `Are you sure you want to remove "${pendingDelete.description}"?`
                : 'Are you sure you want to remove this item?'}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={cancelRemoveItem}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                No
              </button>
              <button
                type="button"
                onClick={confirmRemoveItem}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors"
              >
                Yes
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

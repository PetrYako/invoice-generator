'use client';

import {
  DocumentData,
  EnabledFields,
  calculateSubtotal,
  calculateDiscount,
  calculateTax,
  calculateTotal,
  formatCurrency,
  formatDate,
} from '@/lib/types';

interface DocumentPreviewProps {
  data: DocumentData;
  enabledFields: EnabledFields;
}

export default function DocumentPreview({
  data,
  enabledFields,
}: DocumentPreviewProps) {
  const subtotal = calculateSubtotal(data.lineItems);
  const discount = enabledFields.discount
    ? calculateDiscount(subtotal, data.discountType, data.discountValue)
    : 0;
  const taxableAmount = subtotal - discount;
  const tax = calculateTax(taxableAmount, data.taxRate);
  const total = calculateTotal(subtotal, discount, tax);

  return (
    <div className="h-full overflow-y-auto bg-gray-100 p-3 md:p-6">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Invoice Header */}
        <div
          className="text-white px-4 md:px-8 py-4 md:py-6"
          style={{ backgroundColor: data.brandColor }}
        >
          <h1 className="text-2xl md:text-3xl font-bold">INVOICE</h1>
          {enabledFields.documentNumber && (
            <p className={`mt-1 ${data.documentNumber ? 'opacity-80' : 'opacity-50'}`}>
              {data.documentNumber || '—'}
            </p>
          )}
        </div>

        <div className="px-4 md:px-8 py-4 md:py-6">
          {/* Sender and Recipient Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mb-6 md:mb-8">
            {/* Sender */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                From
              </h3>
              {enabledFields.companyName && (
                <p className={`text-lg font-semibold ${data.companyName ? 'text-gray-900' : 'text-gray-400'}`}>
                  {data.companyName || '—'}
                </p>
              )}
              {enabledFields.companyAddress && (
                <p className={`whitespace-pre-line mt-1 ${data.companyAddress ? 'text-gray-600' : 'text-gray-400'}`}>
                  {data.companyAddress || '—'}
                </p>
              )}
            </div>

            {/* Recipient */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Bill To
              </h3>
              {enabledFields.recipientName && (
                <p className={`text-lg font-semibold ${data.recipientName ? 'text-gray-900' : 'text-gray-400'}`}>
                  {data.recipientName || '—'}
                </p>
              )}
              {enabledFields.recipientAddress && (
                <p className={`whitespace-pre-line mt-1 ${data.recipientAddress ? 'text-gray-600' : 'text-gray-400'}`}>
                  {data.recipientAddress || '—'}
                </p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4 md:gap-8 mb-6 md:mb-8">
            {enabledFields.documentDate && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Invoice Date
                </h3>
                <p className="text-gray-900">
                  {formatDate(data.documentDate, data.dateFormat) || '—'}
                </p>
              </div>
            )}
            {enabledFields.dueDate && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Due Date
                </h3>
                <p className="text-gray-900">
                  {formatDate(data.dueDate, data.dateFormat) || '—'}
                </p>
              </div>
            )}
          </div>

          {/* Line Items */}
          {enabledFields.lineItems && (
            <div className="mb-6 md:mb-8 -mx-4 md:mx-0 overflow-x-auto">
              <table className="w-full min-w-[400px] md:min-w-0">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-2 md:py-3 pl-4 md:pl-0 text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="text-right py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider w-16 md:w-24">
                      Qty
                    </th>
                    <th className="text-right py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider w-20 md:w-32">
                      Price
                    </th>
                    <th className="text-right py-2 md:py-3 pr-4 md:pr-0 text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider w-20 md:w-32">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.lineItems.length > 0 ? (
                    data.lineItems.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100">
                        <td className={`py-2 md:py-3 pl-4 md:pl-0 text-sm md:text-base ${item.description ? 'text-gray-900' : 'text-gray-400'}`}>
                          {item.description || '—'}
                        </td>
                        <td className="py-2 md:py-3 text-right text-sm md:text-base text-gray-900">
                          {item.quantity}
                        </td>
                        <td className="py-2 md:py-3 text-right text-sm md:text-base text-gray-900">
                          {formatCurrency(item.unitPrice, data.currency)}
                        </td>
                        <td className="py-2 md:py-3 pr-4 md:pr-0 text-right text-sm md:text-base text-gray-900">
                          {formatCurrency(
                            item.quantity * item.unitPrice,
                            data.currency
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-b border-gray-100">
                      <td className="py-2 md:py-3 pl-4 md:pl-0 text-gray-400 italic" colSpan={4}>
                        No items added yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          <div className="flex justify-end mb-6 md:mb-8">
            <div className="w-full sm:w-64">
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">
                  {formatCurrency(subtotal, data.currency)}
                </span>
              </div>
              {enabledFields.discount && (
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">
                    Discount
                    {discount > 0 && data.discountType === 'percentage' && ` (${data.discountValue}%)`}
                  </span>
                  {discount > 0 ? (
                    <span className="text-green-600">
                      -{formatCurrency(discount, data.currency)}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </div>
              )}
              {enabledFields.taxRate && (
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">
                    {data.taxLabel || 'Tax'}
                    {data.taxRate > 0 && ` (${data.taxRate}%)`}
                  </span>
                  {data.taxRate > 0 ? (
                    <span className="text-gray-900">
                      {formatCurrency(tax, data.currency)}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </div>
              )}
              <div className="flex justify-between py-3 border-t-2 border-gray-200 font-semibold">
                <span className="text-gray-900">Total</span>
                <span className="text-xl" style={{ color: data.brandColor }}>
                  {formatCurrency(total, data.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          {enabledFields.paymentDetails && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Payment Details
              </h3>
              <p className={`whitespace-pre-line ${data.paymentDetails ? 'text-gray-700' : 'text-gray-400'}`}>
                {data.paymentDetails || '—'}
              </p>
            </div>
          )}

          {/* Notes */}
          {enabledFields.notes && (
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Notes
              </h3>
              <p className={`whitespace-pre-line ${data.notes ? 'text-gray-700' : 'text-gray-400'}`}>
                {data.notes || '—'}
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

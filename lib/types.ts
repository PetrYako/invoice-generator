export type Currency =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'CHF'
  | 'CAD'
  | 'AUD'
  | 'CNY'
  | 'INR'
  | 'RUB'
  | 'BRL'
  | 'MXN'
  | 'KRW'
  | 'SGD'
  | 'HKD'
  | 'SEK'
  | 'NOK'
  | 'DKK'
  | 'PLN'
  | 'ZAR';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CHF: 'CHF',
  CAD: 'C$',
  AUD: 'A$',
  CNY: '¥',
  INR: '₹',
  RUB: '₽',
  BRL: 'R$',
  MXN: 'MX$',
  KRW: '₩',
  SGD: 'S$',
  HKD: 'HK$',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  ZAR: 'R',
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  JPY: 'Japanese Yen',
  CHF: 'Swiss Franc',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  CNY: 'Chinese Yuan',
  INR: 'Indian Rupee',
  RUB: 'Russian Ruble',
  BRL: 'Brazilian Real',
  MXN: 'Mexican Peso',
  KRW: 'South Korean Won',
  SGD: 'Singapore Dollar',
  HKD: 'Hong Kong Dollar',
  SEK: 'Swedish Krona',
  NOK: 'Norwegian Krone',
  DKK: 'Danish Krone',
  PLN: 'Polish Zloty',
  ZAR: 'South African Rand',
};

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export type DiscountType = 'percentage' | 'fixed';

export type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'Month DD, YYYY' | 'DD Month YYYY';

export const DATE_FORMAT_LABELS: Record<DateFormat, string> = {
  'MM/DD/YYYY': 'MM/DD/YYYY (12/06/2025)',
  'DD/MM/YYYY': 'DD/MM/YYYY (06/12/2025)',
  'YYYY-MM-DD': 'YYYY-MM-DD (2025-12-06)',
  'Month DD, YYYY': 'Month DD, YYYY (December 6, 2025)',
  'DD Month YYYY': 'DD Month YYYY (6 December 2025)',
};

export interface DocumentData {
  currency: Currency;
  brandColor: string;
  dateFormat: DateFormat;
  companyName: string;
  companyAddress: string;
  recipientName: string;
  recipientAddress: string;
  documentNumber: string;
  documentDate: string;
  dueDate: string;
  lineItems: LineItem[];
  discountType: DiscountType;
  discountValue: number;
  taxRate: number;
  taxLabel: string;
  paymentDetails: string;
  notes: string;
}

export type FieldKey =
  | 'companyName'
  | 'companyAddress'
  | 'recipientName'
  | 'recipientAddress'
  | 'documentNumber'
  | 'documentDate'
  | 'dueDate'
  | 'lineItems'
  | 'discount'
  | 'taxRate'
  | 'paymentDetails'
  | 'notes';

export type EnabledFields = Record<FieldKey, boolean>;

export interface FieldConfig {
  key: FieldKey;
  label: string;
  section: 'sender' | 'recipient' | 'document' | 'items' | 'totals' | 'additional';
  type: 'text' | 'textarea' | 'date' | 'number' | 'lineItems' | 'discount';
}

export const FIELD_CONFIGS: FieldConfig[] = [
  { key: 'companyName', label: 'Company Name', section: 'sender', type: 'text' },
  { key: 'companyAddress', label: 'Company Address', section: 'sender', type: 'textarea' },
  { key: 'recipientName', label: 'Recipient Name', section: 'recipient', type: 'text' },
  { key: 'recipientAddress', label: 'Recipient Address', section: 'recipient', type: 'textarea' },
  { key: 'documentNumber', label: 'Invoice Number', section: 'document', type: 'text' },
  { key: 'documentDate', label: 'Invoice Date', section: 'document', type: 'date' },
  { key: 'dueDate', label: 'Due Date', section: 'document', type: 'date' },
  { key: 'lineItems', label: 'Line Items', section: 'items', type: 'lineItems' },
  { key: 'discount', label: 'Discount', section: 'totals', type: 'discount' },
  { key: 'taxRate', label: 'Tax', section: 'totals', type: 'number' },
  { key: 'paymentDetails', label: 'Payment Details', section: 'additional', type: 'textarea' },
  { key: 'notes', label: 'Notes', section: 'additional', type: 'textarea' },
];

export const DEFAULT_DOCUMENT_DATA: DocumentData = {
  currency: 'USD',
  brandColor: '#2563eb',
  dateFormat: 'Month DD, YYYY',
  companyName: '',
  companyAddress: '',
  recipientName: '',
  recipientAddress: '',
  documentNumber: '',
  documentDate: '',
  dueDate: '',
  lineItems: [{ id: generateLineItemId(), description: '', quantity: 1, unitPrice: 0 }],
  discountType: 'percentage',
  discountValue: 0,
  taxRate: 0,
  taxLabel: 'Tax',
  paymentDetails: '',
  notes: '',
};

export const DEFAULT_ENABLED_FIELDS: EnabledFields = {
  companyName: true,
  companyAddress: true,
  recipientName: true,
  recipientAddress: true,
  documentNumber: true,
  documentDate: true,
  dueDate: true,
  lineItems: true,
  discount: false,
  taxRate: false,
  paymentDetails: true,
  notes: false,
};

export function calculateSubtotal(lineItems: LineItem[]): number {
  return lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function calculateDiscount(
  subtotal: number,
  discountType: DiscountType,
  discountValue: number
): number {
  if (discountValue <= 0) return 0;
  if (discountType === 'percentage') {
    return subtotal * (discountValue / 100);
  }
  return Math.min(discountValue, subtotal); // Fixed amount, but not more than subtotal
}

export function calculateTax(amountAfterDiscount: number, taxRate: number): number {
  return amountAfterDiscount * (taxRate / 100);
}

export function calculateTotal(subtotal: number, discount: number, tax: number): number {
  return subtotal - discount + tax;
}

export function formatCurrency(amount: number, currency: Currency): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  return `${symbol}${amount.toFixed(2)}`;
}

export function formatDate(dateString: string, format: DateFormat): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const pad = (n: number) => n.toString().padStart(2, '0');

  switch (format) {
    case 'MM/DD/YYYY':
      return `${pad(month + 1)}/${pad(day)}/${year}`;
    case 'DD/MM/YYYY':
      return `${pad(day)}/${pad(month + 1)}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${pad(month + 1)}-${pad(day)}`;
    case 'Month DD, YYYY':
      return `${monthNames[month]} ${day}, ${year}`;
    case 'DD Month YYYY':
      return `${day} ${monthNames[month]} ${year}`;
    default:
      return `${monthNames[month]} ${day}, ${year}`;
  }
}

export function generateLineItemId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Validation
export const REQUIRED_FIELDS: FieldKey[] = ['companyName', 'recipientName', 'lineItems'];

export interface ValidationErrors {
  companyName?: string;
  recipientName?: string;
  lineItems?: string;
  lineItemDescriptions?: string[]; // Index-based errors for each line item
}

export function validateDocumentData(data: DocumentData): ValidationErrors {
  const errors: ValidationErrors = {};

  // Validate company name
  if (!data.companyName.trim()) {
    errors.companyName = 'Company name is required';
  }

  // Validate recipient name
  if (!data.recipientName.trim()) {
    errors.recipientName = 'Recipient name is required';
  }

  // Validate line items
  if (data.lineItems.length === 0) {
    errors.lineItems = 'At least one line item is required';
  } else {
    // Check for empty descriptions
    const emptyDescriptions: string[] = [];
    data.lineItems.forEach((item, index) => {
      if (!item.description.trim()) {
        emptyDescriptions[index] = 'Description is required';
      }
    });
    if (emptyDescriptions.length > 0) {
      errors.lineItemDescriptions = emptyDescriptions;
      errors.lineItems = 'All line items must have descriptions';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

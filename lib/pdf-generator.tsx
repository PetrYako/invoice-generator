import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer';
import {
  DocumentData,
  EnabledFields,
  calculateSubtotal,
  calculateDiscount,
  calculateTax,
  calculateTotal,
  formatCurrency,
  formatDate,
} from './types';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
  },
  header: {
    color: 'white',
    padding: 20,
    marginBottom: 20,
    marginLeft: -40,
    marginRight: -40,
    marginTop: -40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  invoiceNumber: {
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  col: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  companyName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  text: {
    color: '#4b5563',
    lineHeight: 1.4,
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableHeaderCell: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 8,
  },
  descriptionCol: {
    flex: 3,
  },
  qtyCol: {
    flex: 1,
    textAlign: 'right',
  },
  priceCol: {
    flex: 1,
    textAlign: 'right',
  },
  totalCol: {
    flex: 1,
    textAlign: 'right',
  },
  totalsContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  totalsBox: {
    width: 200,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  totalsFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
    marginTop: 4,
  },
  totalsLabel: {
    color: '#6b7280',
  },
  totalsValue: {
    fontWeight: 'bold',
  },
  finalTotal: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoBox: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 4,
    marginBottom: 12,
  },
  notesBox: {
    backgroundColor: '#fefce8',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#fef08a',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  placeholder: {
    color: '#9ca3af',
  },
  invoiceNumberPlaceholder: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  discountValue: {
    fontWeight: 'bold',
    color: '#16a34a',
  },
});

interface InvoicePDFProps {
  data: DocumentData;
  enabledFields: EnabledFields;
}

function InvoicePDF({ data, enabledFields }: InvoicePDFProps) {
  const subtotal = calculateSubtotal(data.lineItems);
  const discount = enabledFields.discount
    ? calculateDiscount(subtotal, data.discountType, data.discountValue)
    : 0;
  const taxableAmount = subtotal - discount;
  const tax = calculateTax(taxableAmount, data.taxRate);
  const total = calculateTotal(subtotal, discount, tax);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: data.brandColor }]}>
          <Text style={styles.title}>INVOICE</Text>
          {enabledFields.documentNumber && (
            <Text style={data.documentNumber ? styles.invoiceNumber : styles.invoiceNumberPlaceholder}>
              {data.documentNumber || '—'}
            </Text>
          )}
        </View>

        {/* Sender and Recipient */}
        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>From</Text>
            {enabledFields.companyName && (
              <Text style={data.companyName ? styles.companyName : [styles.companyName, styles.placeholder]}>
                {data.companyName || '—'}
              </Text>
            )}
            {enabledFields.companyAddress && (
              <Text style={data.companyAddress ? styles.text : styles.placeholder}>
                {data.companyAddress || '—'}
              </Text>
            )}
          </View>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            {enabledFields.recipientName && (
              <Text style={data.recipientName ? styles.companyName : [styles.companyName, styles.placeholder]}>
                {data.recipientName || '—'}
              </Text>
            )}
            {enabledFields.recipientAddress && (
              <Text style={data.recipientAddress ? styles.text : styles.placeholder}>
                {data.recipientAddress || '—'}
              </Text>
            )}
          </View>
        </View>

        {/* Dates */}
        <View style={styles.row}>
          {enabledFields.documentDate && (
            <View style={styles.col}>
              <Text style={styles.sectionTitle}>Invoice Date</Text>
              <Text>{formatDate(data.documentDate, data.dateFormat) || '—'}</Text>
            </View>
          )}
          {enabledFields.dueDate && (
            <View style={styles.col}>
              <Text style={styles.sectionTitle}>Due Date</Text>
              <Text>{formatDate(data.dueDate, data.dateFormat) || '—'}</Text>
            </View>
          )}
        </View>

        {/* Line Items Table */}
        {enabledFields.lineItems && (
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, styles.descriptionCol]}>
                Description
              </Text>
              <Text style={[styles.tableHeaderCell, styles.qtyCol]}>Qty</Text>
              <Text style={[styles.tableHeaderCell, styles.priceCol]}>
                Unit Price
              </Text>
              <Text style={[styles.tableHeaderCell, styles.totalCol]}>
                Total
              </Text>
            </View>
            {data.lineItems.length > 0 ? (
              data.lineItems.map((item) => (
                <View key={item.id} style={styles.tableRow}>
                  <Text style={item.description ? styles.descriptionCol : [styles.descriptionCol, styles.placeholder]}>
                    {item.description || '—'}
                  </Text>
                  <Text style={styles.qtyCol}>{item.quantity}</Text>
                  <Text style={styles.priceCol}>
                    {formatCurrency(item.unitPrice, data.currency)}
                  </Text>
                  <Text style={styles.totalCol}>
                    {formatCurrency(item.quantity * item.unitPrice, data.currency)}
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.tableRow}>
                <Text style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                  No items added yet
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Totals */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsValue}>
                {formatCurrency(subtotal, data.currency)}
              </Text>
            </View>
            {enabledFields.discount && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>
                  Discount{discount > 0 && data.discountType === 'percentage' ? ` (${data.discountValue}%)` : ''}
                </Text>
                {discount > 0 ? (
                  <Text style={styles.discountValue}>
                    -{formatCurrency(discount, data.currency)}
                  </Text>
                ) : (
                  <Text style={styles.placeholder}>—</Text>
                )}
              </View>
            )}
            {enabledFields.taxRate && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>
                  {data.taxLabel || 'Tax'}{data.taxRate > 0 ? ` (${data.taxRate}%)` : ''}
                </Text>
                {data.taxRate > 0 ? (
                  <Text style={styles.totalsValue}>
                    {formatCurrency(tax, data.currency)}
                  </Text>
                ) : (
                  <Text style={styles.placeholder}>—</Text>
                )}
              </View>
            )}
            <View style={styles.totalsFinal}>
              <Text style={styles.totalsLabel}>Total</Text>
              <Text style={[styles.finalTotal, { color: data.brandColor }]}>
                {formatCurrency(total, data.currency)}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        {enabledFields.paymentDetails && (
          <View style={styles.infoBox}>
            <Text style={styles.sectionTitle}>Payment Details</Text>
            <Text style={data.paymentDetails ? styles.text : styles.placeholder}>
              {data.paymentDetails || '—'}
            </Text>
          </View>
        )}

        {/* Notes */}
        {enabledFields.notes && (
          <View style={styles.notesBox}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={data.notes ? styles.text : styles.placeholder}>{data.notes || '—'}</Text>
          </View>
        )}

      </Page>
    </Document>
  );
}

export async function generatePDF(
  data: DocumentData,
  enabledFields: EnabledFields
): Promise<Blob> {
  const doc = <InvoicePDF data={data} enabledFields={enabledFields} />;
  const blob = await pdf(doc).toBlob();
  return blob;
}

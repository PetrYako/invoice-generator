import {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  Packer,
  ShadingType,
} from 'docx';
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

// Convert hex color from #RRGGBB to RRGGBB format for docx
function toDocxColor(hexColor: string): string {
  return hexColor.replace('#', '');
}

export async function generateDOCX(
  data: DocumentData,
  enabledFields: EnabledFields
): Promise<Blob> {
  const subtotal = calculateSubtotal(data.lineItems);
  const discount = enabledFields.discount
    ? calculateDiscount(subtotal, data.discountType, data.discountValue)
    : 0;
  const taxableAmount = subtotal - discount;
  const tax = calculateTax(taxableAmount, data.taxRate);
  const total = calculateTotal(subtotal, discount, tax);

  const children: (Paragraph | Table)[] = [];

  // Title
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'INVOICE',
          bold: true,
          size: 56,
          color: toDocxColor(data.brandColor),
        }),
      ],
      spacing: { after: 100 },
    })
  );

  // Invoice Number
  if (enabledFields.documentNumber) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: data.documentNumber || '—',
            color: data.documentNumber ? '6b7280' : '9ca3af',
            size: 24,
          }),
        ],
        spacing: { after: 400 },
      })
    );
  }

  // Sender Info
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'FROM',
          bold: true,
          size: 18,
          color: '6b7280',
        }),
      ],
      spacing: { after: 100 },
    })
  );

  if (enabledFields.companyName) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: data.companyName || '—',
            bold: true,
            size: 28,
            color: data.companyName ? '000000' : '9ca3af',
          }),
        ],
        spacing: { after: 50 },
      })
    );
  }

  if (enabledFields.companyAddress) {
    if (data.companyAddress) {
      const addressLines = data.companyAddress.split('\n');
      addressLines.forEach((line) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                color: '4b5563',
                size: 22,
              }),
            ],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '—',
              color: '9ca3af',
              size: 22,
            }),
          ],
        })
      );
    }
  }

  children.push(new Paragraph({ spacing: { after: 200 } }));

  // Recipient Info
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'BILL TO',
          bold: true,
          size: 18,
          color: '6b7280',
        }),
      ],
      spacing: { after: 100 },
    })
  );

  if (enabledFields.recipientName) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: data.recipientName || '—',
            bold: true,
            size: 28,
            color: data.recipientName ? '000000' : '9ca3af',
          }),
        ],
        spacing: { after: 50 },
      })
    );
  }

  if (enabledFields.recipientAddress) {
    if (data.recipientAddress) {
      const addressLines = data.recipientAddress.split('\n');
      addressLines.forEach((line) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                color: '4b5563',
                size: 22,
              }),
            ],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '—',
              color: '9ca3af',
              size: 22,
            }),
          ],
        })
      );
    }
  }

  children.push(new Paragraph({ spacing: { after: 200 } }));

  // Dates
  if (enabledFields.documentDate) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Invoice Date: ',
            bold: true,
            size: 22,
          }),
          new TextRun({
            text: formatDate(data.documentDate, data.dateFormat) || '—',
            size: 22,
          }),
        ],
        spacing: { after: 50 },
      })
    );
  }

  if (enabledFields.dueDate) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Due Date: ',
            bold: true,
            size: 22,
          }),
          new TextRun({
            text: formatDate(data.dueDate, data.dateFormat) || '—',
            size: 22,
          }),
        ],
        spacing: { after: 200 },
      })
    );
  }

  // Line Items Table
  if (enabledFields.lineItems) {
    const tableRows: TableRow[] = [];

    // Header row
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Description', bold: true, size: 20 }),
                ],
              }),
            ],
            shading: { type: ShadingType.SOLID, color: 'f3f4f6' },
            width: { size: 50, type: WidthType.PERCENTAGE },
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'Qty', bold: true, size: 20 })],
                alignment: AlignmentType.RIGHT,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: 'f3f4f6' },
            width: { size: 15, type: WidthType.PERCENTAGE },
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Unit Price', bold: true, size: 20 }),
                ],
                alignment: AlignmentType.RIGHT,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: 'f3f4f6' },
            width: { size: 17, type: WidthType.PERCENTAGE },
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Total', bold: true, size: 20 }),
                ],
                alignment: AlignmentType.RIGHT,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: 'f3f4f6' },
            width: { size: 18, type: WidthType.PERCENTAGE },
          }),
        ],
      })
    );

    // Item rows
    if (data.lineItems.length > 0) {
      data.lineItems.forEach((item) => {
        tableRows.push(
          new TableRow({
            children: [
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: item.description || '—',
                        size: 22,
                        color: item.description ? '000000' : '9ca3af',
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({ text: item.quantity.toString(), size: 22 }),
                    ],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: formatCurrency(item.unitPrice, data.currency),
                        size: 22,
                      }),
                    ],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: formatCurrency(
                          item.quantity * item.unitPrice,
                          data.currency
                        ),
                        size: 22,
                      }),
                    ],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
              }),
            ],
          })
        );
      });
    } else {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: 'No items added yet',
                      italics: true,
                      color: '9ca3af',
                      size: 22,
                    }),
                  ],
                }),
              ],
              columnSpan: 4,
            }),
          ],
        })
      );
    }

    children.push(
      new Table({
        rows: tableRows,
        width: { size: 100, type: WidthType.PERCENTAGE },
      })
    );

    children.push(new Paragraph({ spacing: { after: 200 } }));
  }

  // Totals
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: 'Subtotal: ', size: 22 }),
        new TextRun({
          text: formatCurrency(subtotal, data.currency),
          bold: true,
          size: 22,
        }),
      ],
      alignment: AlignmentType.RIGHT,
      spacing: { after: 50 },
    })
  );

  if (enabledFields.discount) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Discount${discount > 0 && data.discountType === 'percentage' ? ` (${data.discountValue}%)` : ''}: `,
            size: 22,
          }),
          discount > 0
            ? new TextRun({
                text: `-${formatCurrency(discount, data.currency)}`,
                bold: true,
                size: 22,
                color: '16a34a',
              })
            : new TextRun({
                text: '—',
                size: 22,
                color: '9ca3af',
              }),
        ],
        alignment: AlignmentType.RIGHT,
        spacing: { after: 50 },
      })
    );
  }

  if (enabledFields.taxRate) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${data.taxLabel || 'Tax'}${data.taxRate > 0 ? ` (${data.taxRate}%)` : ''}: `,
            size: 22,
          }),
          data.taxRate > 0
            ? new TextRun({
                text: formatCurrency(tax, data.currency),
                bold: true,
                size: 22,
              })
            : new TextRun({
                text: '—',
                size: 22,
                color: '9ca3af',
              }),
        ],
        alignment: AlignmentType.RIGHT,
        spacing: { after: 50 },
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: 'Total: ', bold: true, size: 28 }),
        new TextRun({
          text: formatCurrency(total, data.currency),
          bold: true,
          size: 32,
          color: toDocxColor(data.brandColor),
        }),
      ],
      alignment: AlignmentType.RIGHT,
      spacing: { after: 300 },
    })
  );

  // Payment Details
  if (enabledFields.paymentDetails) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'PAYMENT DETAILS',
            bold: true,
            size: 18,
            color: '6b7280',
          }),
        ],
        spacing: { after: 100 },
      })
    );

    if (data.paymentDetails) {
      const paymentLines = data.paymentDetails.split('\n');
      paymentLines.forEach((line) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                size: 22,
                color: '4b5563',
              }),
            ],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '—',
              size: 22,
              color: '9ca3af',
            }),
          ],
        })
      );
    }

    children.push(new Paragraph({ spacing: { after: 200 } }));
  }

  // Notes
  if (enabledFields.notes) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'NOTES',
            bold: true,
            size: 18,
            color: '6b7280',
          }),
        ],
        spacing: { after: 100 },
      })
    );

    if (data.notes) {
      const noteLines = data.notes.split('\n');
      noteLines.forEach((line) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                size: 22,
                color: '4b5563',
              }),
            ],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: '—',
              size: 22,
              color: '9ca3af',
            }),
          ],
        })
      );
    }

    children.push(new Paragraph({ spacing: { after: 200 } }));
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return blob;
}

import { jsPDF } from 'jspdf';
import type { Invoice, InvoiceTotals } from '../types/invoice';
import { formatCurrency } from './currency';

export function getInvoicePdfFilename(invoice: Invoice): string {
  const cleanBusiness = invoice.business.name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const fallbackNum = (invoice.invoiceNumber || 'invoice')
    .trim()
    .replace(/[^a-zA-Z0-9-_]+/g, '-');

  const base = cleanBusiness || fallbackNum || 'invoice';
  return `${base}.pdf`;
}

export function exportInvoicePdf(invoice: Invoice, totals: InvoiceTotals): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;
  const rightEdge = pageWidth - marginX;

  const isEditorial = invoice.templateStyle === 'editorial';
  const isMonograph = invoice.templateStyle === 'monograph';
  const isStudio = invoice.templateStyle === 'studio';
  const accent: [number, number, number] = isEditorial
    ? [224, 79, 45]
    : isMonograph
    ? [154, 107, 50]
    : isStudio
    ? [15, 15, 17]
    : invoice.templateStyle === 'ledger'
    ? [15, 23, 42]
    : [39, 39, 42];

  const hasLogo = Boolean(
    invoice.business.logoUrl && invoice.business.logoUrl.startsWith('data:image/')
  );
  const studioHeaderHeight = hasLogo ? 118 : 92;

  // Full-page warm ivory paper tint for Monograph template
  if (isMonograph) {
    doc.setFillColor(250, 247, 242);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  }

  // Top hairline bar or full Studio dark header
  if (isStudio) {
    doc.setFillColor(15, 15, 17);
    doc.rect(0, 0, pageWidth, studioHeaderHeight, 'F');
  } else if (invoice.templateStyle !== 'minimal') {
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, 0, pageWidth, 6, 'F');
  }

  let y = isStudio ? 42 : 52;

  // Optional embedded logo
  if (hasLogo) {
    try {
      const format = invoice.business.logoUrl.includes('image/jpeg') ? 'JPEG' : 'PNG';
      doc.addImage(invoice.business.logoUrl, format, marginX, y - 12, 38, 38, undefined, 'FAST');
      y += 46;
    } catch {
      // Ignore unsupported image encodings gracefully
    }
  }

  // Left: Business title & info
  if (isStudio) {
    doc.setTextColor(244, 243, 238);
  } else {
    doc.setTextColor(18, 18, 20);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(invoice.business.name || 'Your Business', marginX, y);

  // Right: INVOICE title & number
  if (isEditorial || isMonograph || isStudio) {
    doc.setFont('times', 'italic');
    doc.setFontSize(26);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
  }
  doc.setTextColor(
    isStudio ? 244 : accent[0],
    isStudio ? 243 : accent[1],
    isStudio ? 238 : accent[2]
  );
  doc.text(isEditorial || isMonograph || isStudio ? 'Invoice' : 'INVOICE', rightEdge, 48, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(isStudio ? 204 : 90, isStudio ? 204 : 90, isStudio ? 210 : 96);
  doc.text(invoice.invoiceNumber || 'DRAFT', rightEdge, 66, { align: 'right' });
  if (invoice.poNumber) {
    doc.text(`PO: ${invoice.poNumber}`, rightEdge, 80, { align: 'right' });
  }

  y = isStudio ? studioHeaderHeight + 24 : y + 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);

  if (invoice.business.address) {
    const addrLines = doc.splitTextToSize(invoice.business.address, 220);
    doc.text(addrLines, marginX, y);
    y += addrLines.length * 13;
  }
  if (invoice.business.email) {
    doc.text(invoice.business.email, marginX, y);
    y += 13;
  }
  if (invoice.business.phone) {
    doc.text(invoice.business.phone, marginX, y);
    y += 13;
  }
  if (invoice.business.taxId) {
    doc.text(`Tax ID: ${invoice.business.taxId}`, marginX, y);
    y += 13;
  }

  y = Math.max(y + 18, 146);

  // Subtle horizontal divider
  doc.setDrawColor(228, 228, 231);
  doc.setLineWidth(0.75);
  doc.line(marginX, y, rightEdge, y);
  y += 22;

  // Bill To + Invoice Metadata columns
  const billStartY = y;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(113, 113, 122);
  doc.text('BILL TO', marginX, billStartY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(18, 18, 20);
  doc.text(invoice.client.name || 'Client Name', marginX, billStartY + 17);

  let clientY = billStartY + 32;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);
  if (invoice.client.address) {
    const cAddr = doc.splitTextToSize(invoice.client.address, 240);
    doc.text(cAddr, marginX, clientY);
    clientY += cAddr.length * 13;
  }
  if (invoice.client.email) {
    doc.text(invoice.client.email, marginX, clientY);
    clientY += 13;
  }
  if (invoice.client.taxId) {
    doc.text(`Tax ID: ${invoice.client.taxId}`, marginX, clientY);
    clientY += 13;
  }

  // Right metadata block
  const metaLabelX = rightEdge - 180;
  const drawMetaRow = (label: string, val: string, rowY: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(113, 113, 122);
    doc.text(label, metaLabelX, rowY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 24, 27);
    doc.text(val, rightEdge, rowY, { align: 'right' });
  };

  drawMetaRow('Issue Date', invoice.issueDate || '—', billStartY + 12);
  drawMetaRow('Due Date', invoice.dueDate || '—', billStartY + 29);
  drawMetaRow('Payment Terms', invoice.paymentTerms, billStartY + 46);
  drawMetaRow('Currency', invoice.currency, billStartY + 63);

  y = Math.max(clientY, billStartY + 78) + 22;

  // Table Header styled to match the selected template
  const drawTableHeader = (headerY: number) => {
    if (invoice.templateStyle === 'ledger') {
      doc.setFillColor(241, 245, 249);
      doc.rect(marginX, headerY - 14, contentWidth, 24, 'F');
    } else if (isMonograph) {
      doc.setDrawColor(214, 204, 184);
      doc.setLineWidth(0.8);
      doc.line(marginX, headerY + 9, rightEdge, headerY + 9);
    } else {
      doc.setDrawColor(228, 228, 231);
      doc.setLineWidth(0.75);
      doc.line(marginX, headerY + 9, rightEdge, headerY + 9);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(63, 63, 70);
    doc.text('DESCRIPTION', marginX + 8, headerY + 1);
    doc.text('QTY', rightEdge - 205, headerY + 1, { align: 'right' });
    doc.text('RATE', rightEdge - 125, headerY + 1, { align: 'right' });
    doc.text('TAX', rightEdge - 78, headerY + 1, { align: 'right' });
    doc.text('AMOUNT', rightEdge - 8, headerY + 1, { align: 'right' });
  };

  drawTableHeader(y);
  y += 28;

  // Line Items with automatic page break protection
  for (const item of invoice.items) {
    const descLines = doc.splitTextToSize(item.description || 'Untitled line item', 240);
    const rowHeight = Math.max(24, descLines.length * 13 + 12);

    if (y + rowHeight > pageHeight - 130) {
      doc.addPage();
      if (isMonograph) {
        doc.setFillColor(250, 247, 242);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
      }
      y = 56;
      drawTableHeader(y);
      y += 28;
    }

    const row = totals.lineTotals[item.id] ?? { base: 0, tax: 0, total: 0 };

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(24, 24, 27);
    doc.text(descLines, marginX + 8, y);

    doc.text(String(item.quantity), rightEdge - 205, y, { align: 'right' });
    doc.text(formatCurrency(item.price, invoice.currency), rightEdge - 125, y, {
      align: 'right',
    });
    doc.text(`${item.taxRate || 0}%`, rightEdge - 78, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(row.base, invoice.currency), rightEdge - 8, y, {
      align: 'right',
    });

    y += rowHeight - 8;
    doc.setDrawColor(238, 238, 240);
    doc.setLineWidth(0.5);
    doc.line(marginX, y, rightEdge, y);
    y += 16;
  }

  // Ensure summary block stays together
  if (y + 135 > pageHeight - 60) {
    doc.addPage();
    y = 60;
  }

  y += 12;
  const sumLabelX = rightEdge - 200;
  const drawSumRow = (label: string, val: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 12 : 9.5);
    doc.setTextColor(bold ? 18 : 82, bold ? 18 : 82, bold ? 20 : 91);
    doc.text(label, sumLabelX, y);
    doc.text(val, rightEdge - 8, y, { align: 'right' });
    y += bold ? 22 : 18;
  };

  drawSumRow('Subtotal', formatCurrency(totals.subtotal, invoice.currency));
  if (totals.discountAmount > 0) {
    drawSumRow(
      `Discount (${invoice.discountRate}%)`,
      `-${formatCurrency(totals.discountAmount, invoice.currency)}`
    );
  }
  drawSumRow('Tax', formatCurrency(totals.taxAmount, invoice.currency));
  if (totals.shipping > 0) {
    drawSumRow('Shipping', formatCurrency(totals.shipping, invoice.currency));
  }

  doc.setDrawColor(24, 24, 27);
  doc.setLineWidth(1);
  doc.line(sumLabelX, y - 6, rightEdge, y - 6);
  y += 12;
  drawSumRow('Total Due', formatCurrency(totals.grandTotal, invoice.currency), true);

  // Notes section
  if (invoice.notes.trim()) {
    y += 22;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(113, 113, 122);
    doc.text('NOTES & PAYMENT INSTRUCTIONS', marginX, y);
    y += 15;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(82, 82, 91);
    const noteLines = doc.splitTextToSize(invoice.notes, contentWidth);
    doc.text(noteLines, marginX, y);
  }

  // Quiet Footer
  const footerY = pageHeight - 32;
  doc.setDrawColor(232, 232, 236);
  doc.setLineWidth(0.5);
  doc.line(marginX, footerY - 12, rightEdge, footerY - 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(135, 135, 145);
  doc.text(
    `${invoice.business.name || 'Invoice'} · ${invoice.invoiceNumber}`,
    marginX,
    footerY
  );
  doc.text('Generated client-side with zero server uploads', rightEdge, footerY, {
    align: 'right',
  });

  const filename = getInvoicePdfFilename(invoice);
  doc.save(filename);
  return filename;
}

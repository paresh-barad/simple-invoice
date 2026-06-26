import {
  calculateInvoiceAmounts,
  isDueDateOnOrAfterInvoiceDate,
  resolveDisplayStatus,
} from './invoice-calculations';
import { InvoiceStatus } from './enums/invoice-status.enum';

describe('invoice calculations', () => {
  it('calculates totals correctly', () => {
    const result = calculateInvoiceAmounts({
      quantity: 2,
      rate: 1000,
      taxPercent: 10,
      discount: 20,
      totalPaid: 1451.34,
    });

    expect(result.invoiceSubTotal).toBe(2000);
    expect(result.totalTax).toBe(200);
    expect(result.totalDiscount).toBe(20);
    expect(result.totalAmount).toBe(2180);
    expect(result.balanceAmount).toBe(728.66);
  });

  it('derives overdue status at read time', () => {
    const status = resolveDisplayStatus(
      InvoiceStatus.Pending,
      '2020-01-01',
      new Date('2026-06-25'),
    );

    expect(status).toBe('Overdue');
  });

  it('keeps draft status even when due date passed', () => {
    const status = resolveDisplayStatus(
      InvoiceStatus.Draft,
      '2020-01-01',
      new Date('2026-06-25'),
    );

    expect(status).toBe(InvoiceStatus.Draft);
  });

  it('keeps paid status even when due date passed', () => {
    const status = resolveDisplayStatus(
      InvoiceStatus.Paid,
      '2020-01-01',
      new Date('2026-06-25'),
    );

    expect(status).toBe(InvoiceStatus.Paid);
  });

  it('validates due date is on or after invoice date', () => {
    expect(isDueDateOnOrAfterInvoiceDate('2026-06-03', '2026-06-03')).toBe(
      true,
    );
    expect(isDueDateOnOrAfterInvoiceDate('2026-06-03', '2026-06-02')).toBe(
      false,
    );
  });

  it('computes negative total when discount exceeds subtotal plus tax', () => {
    const result = calculateInvoiceAmounts({
      quantity: 1,
      rate: 100,
      taxPercent: 10,
      discount: 200,
    });

    expect(result.totalAmount).toBe(-90);
  });
});

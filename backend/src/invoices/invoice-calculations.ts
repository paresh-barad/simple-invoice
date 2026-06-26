import {
  DisplayInvoiceStatus,
  InvoiceStatus,
} from './enums/invoice-status.enum';

export interface InvoiceAmountsInput {
  quantity: number;
  rate: number;
  taxPercent: number;
  discount: number;
  totalPaid?: number;
}

export interface InvoiceAmountsResult {
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
}

export function calculateInvoiceAmounts(
  input: InvoiceAmountsInput,
): InvoiceAmountsResult {
  const invoiceSubTotal = roundMoney(input.quantity * input.rate);
  const totalTax = roundMoney(invoiceSubTotal * (input.taxPercent / 100));
  const totalDiscount = roundMoney(input.discount);
  const totalAmount = roundMoney(invoiceSubTotal + totalTax - totalDiscount);
  const totalPaid = roundMoney(input.totalPaid ?? 0);
  const balanceAmount = roundMoney(totalAmount - totalPaid);

  return {
    invoiceSubTotal,
    totalTax,
    totalDiscount,
    totalAmount,
    totalPaid,
    balanceAmount,
  };
}

export function resolveDisplayStatus(
  status: InvoiceStatus,
  dueDate: string,
  referenceDate: Date = new Date(),
): DisplayInvoiceStatus {
  if (status === InvoiceStatus.Pending) {
    const due = parseDateOnly(dueDate);
    const today = parseDateOnly(formatDateOnly(referenceDate));
    if (due < today) {
      return 'Overdue';
    }
  }
  return status;
}

export function isDueDateOnOrAfterInvoiceDate(
  invoiceDate: string,
  dueDate: string,
): boolean {
  return parseDateOnly(dueDate) >= parseDateOnly(invoiceDate);
}

export function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  AUD: 'AU$',
  USD: '$',
  GBP: '£',
  EUR: '€',
};

export function getCurrencySymbol(currency: string): string {
  return CURRENCY_SYMBOLS[currency.toUpperCase()] ?? currency;
}

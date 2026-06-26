export enum InvoiceStatus {
  Draft = 'Draft',
  Pending = 'Pending',
  Paid = 'Paid',
}

export type DisplayInvoiceStatus = InvoiceStatus | 'Overdue';

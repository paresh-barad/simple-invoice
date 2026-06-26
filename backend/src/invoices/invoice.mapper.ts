import { Invoice } from './entities/invoice.entity';
import { resolveDisplayStatus } from './invoice-calculations';
import {
  InvoiceDetailResponseDto,
  InvoiceListItemDto,
} from './dto/invoice-response.dto';

function toNumber(value: string | number): number {
  return typeof value === 'number' ? value : parseFloat(value);
}

export function mapInvoiceToListItem(invoice: Invoice): InvoiceListItemDto {
  return {
    invoiceId: invoice.invoiceId,
    invoiceNumber: invoice.invoiceNumber,
    customer: {
      fullname: invoice.customerFullname,
      email: invoice.customerEmail,
      mobileNumber: invoice.customerMobile,
      address: invoice.customerAddress,
    },
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    totalAmount: toNumber(invoice.totalAmount),
    currency: invoice.currency,
    currencySymbol: invoice.currencySymbol,
    status: resolveDisplayStatus(invoice.status, invoice.dueDate),
  };
}

export function mapInvoiceToDetail(invoice: Invoice): InvoiceDetailResponseDto {
  return {
    invoiceId: invoice.invoiceId,
    invoiceNumber: invoice.invoiceNumber,
    invoiceReference: invoice.invoiceReference,
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    currency: invoice.currency,
    currencySymbol: invoice.currencySymbol,
    description: invoice.description,
    status: resolveDisplayStatus(invoice.status, invoice.dueDate),
    invoiceSubTotal: toNumber(invoice.invoiceSubTotal),
    totalTax: toNumber(invoice.totalTax),
    totalDiscount: toNumber(invoice.totalDiscount),
    totalAmount: toNumber(invoice.totalAmount),
    totalPaid: toNumber(invoice.totalPaid),
    balanceAmount: toNumber(invoice.balanceAmount),
    taxPercent: toNumber(invoice.taxPercent),
    customer: {
      fullname: invoice.customerFullname,
      email: invoice.customerEmail,
      mobileNumber: invoice.customerMobile,
      address: invoice.customerAddress,
    },
    items: (invoice.items ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      rate: toNumber(item.rate),
    })),
    createdAt: invoice.createdAt.toISOString(),
  };
}

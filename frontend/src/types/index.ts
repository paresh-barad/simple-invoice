export interface UserProfile {
  id: string;
  email: string;
  fullname: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
}

export type InvoiceStatus = 'Draft' | 'Pending' | 'Paid' | 'Overdue';

export interface Customer {
  fullname: string;
  email: string;
  mobileNumber?: string | null;
  address?: string | null;
}

export interface InvoiceListItem {
  invoiceId: string;
  invoiceNumber: string;
  customer: Customer;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  currency: string;
  currencySymbol: string;
  status: InvoiceStatus;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  rate: number;
}

export interface InvoiceDetail {
  invoiceId: string;
  invoiceNumber: string;
  invoiceReference?: string | null;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  description?: string | null;
  status: InvoiceStatus;
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
  taxPercent: number;
  customer: Customer;
  items: InvoiceItem[];
  createdAt: string;
}

export interface PaginatedInvoices {
  data: InvoiceListItem[];
  paging: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface CreateInvoicePayload {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  invoiceReference?: string;
  description?: string;
  customer: {
    fullname: string;
    email: string;
    mobileNumber?: string;
    address?: string;
  };
  item: {
    name: string;
    quantity: number;
    rate: number;
  };
  taxPercent?: number;
  discount?: number;
}

export interface InvoiceListParams {
  page?: number;
  pageSize?: number;
  sortBy?: 'invoiceDate' | 'dueDate' | 'totalAmount';
  ordering?: 'ASC' | 'DESC';
  status?: InvoiceStatus | '';
  keyword?: string;
  fromDate?: string;
  toDate?: string;
}

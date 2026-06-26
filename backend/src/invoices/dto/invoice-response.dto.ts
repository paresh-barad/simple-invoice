import { ApiProperty } from '@nestjs/swagger';
import { DisplayInvoiceStatus } from '../enums/invoice-status.enum';

export class CustomerResponseDto {
  @ApiProperty()
  fullname: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false, nullable: true })
  mobileNumber?: string | null;

  @ApiProperty({ required: false, nullable: true })
  address?: string | null;
}

export class InvoiceItemResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  rate: number;
}

export class InvoiceListItemDto {
  @ApiProperty()
  invoiceId: string;

  @ApiProperty()
  invoiceNumber: string;

  @ApiProperty({ type: CustomerResponseDto })
  customer: CustomerResponseDto;

  @ApiProperty()
  invoiceDate: string;

  @ApiProperty()
  dueDate: string;

  @ApiProperty()
  totalAmount: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  currencySymbol: string;

  @ApiProperty({ enum: ['Draft', 'Pending', 'Paid', 'Overdue'] })
  status: DisplayInvoiceStatus;
}

export class PagingDto {
  @ApiProperty()
  page: number;

  @ApiProperty()
  pageSize: number;

  @ApiProperty()
  total: number;
}

export class PaginatedInvoicesResponseDto {
  @ApiProperty({ type: [InvoiceListItemDto] })
  data: InvoiceListItemDto[];

  @ApiProperty({ type: PagingDto })
  paging: PagingDto;
}

export class InvoiceDetailResponseDto {
  @ApiProperty()
  invoiceId: string;

  @ApiProperty()
  invoiceNumber: string;

  @ApiProperty({ required: false, nullable: true })
  invoiceReference?: string | null;

  @ApiProperty()
  invoiceDate: string;

  @ApiProperty()
  dueDate: string;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  currencySymbol: string;

  @ApiProperty({ required: false, nullable: true })
  description?: string | null;

  @ApiProperty({ enum: ['Draft', 'Pending', 'Paid', 'Overdue'] })
  status: DisplayInvoiceStatus;

  @ApiProperty()
  invoiceSubTotal: number;

  @ApiProperty()
  totalTax: number;

  @ApiProperty()
  totalDiscount: number;

  @ApiProperty()
  totalAmount: number;

  @ApiProperty()
  totalPaid: number;

  @ApiProperty()
  balanceAmount: number;

  @ApiProperty()
  taxPercent: number;

  @ApiProperty({ type: CustomerResponseDto })
  customer: CustomerResponseDto;

  @ApiProperty({ type: [InvoiceItemResponseDto] })
  items: InvoiceItemResponseDto[];

  @ApiProperty()
  createdAt: string;
}

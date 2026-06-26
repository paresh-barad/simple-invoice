import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { escapeLikePattern } from '../common/utils/escape-like.util';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { ListInvoicesQueryDto } from './dto/list-invoices-query.dto';
import { Invoice } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { InvoiceStatus } from './enums/invoice-status.enum';
import {
  calculateInvoiceAmounts,
  getCurrencySymbol,
} from './invoice-calculations';
import {
  mapInvoiceToDetail,
  mapInvoiceToListItem,
} from './invoice.mapper';
import {
  InvoiceDetailResponseDto,
  PaginatedInvoicesResponseDto,
} from './dto/invoice-response.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private readonly invoiceItemRepository: Repository<InvoiceItem>,
  ) {}

  async findAll(query: ListInvoicesQueryDto): Promise<PaginatedInvoicesResponseDto> {
    if (query.fromDate && query.toDate && query.fromDate > query.toDate) {
      throw new BadRequestException('fromDate must be on or before toDate');
    }

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const qb = this.invoiceRepository.createQueryBuilder('invoice');

    if (query.keyword) {
      const keyword = `%${escapeLikePattern(query.keyword)}%`;
      qb.andWhere(
        '(LOWER(invoice.invoice_number) LIKE LOWER(:keyword) ESCAPE \'\\\' OR LOWER(invoice.customer_fullname) LIKE LOWER(:keyword) ESCAPE \'\\\')',
        { keyword },
      );
    }

    if (query.fromDate) {
      qb.andWhere('invoice.invoice_date >= :fromDate', {
        fromDate: query.fromDate,
      });
    }

    if (query.toDate) {
      qb.andWhere('invoice.invoice_date <= :toDate', { toDate: query.toDate });
    }

    if (query.status) {
      if (query.status === 'Overdue') {
        qb.andWhere('invoice.status = :pendingStatus', {
          pendingStatus: InvoiceStatus.Pending,
        });
        qb.andWhere('invoice.due_date < CURRENT_DATE');
      } else if (query.status === InvoiceStatus.Pending) {
        qb.andWhere('invoice.status = :status', { status: query.status });
        qb.andWhere('invoice.due_date >= CURRENT_DATE');
      } else {
        qb.andWhere('invoice.status = :status', { status: query.status });
      }
    }

    const sortColumnMap = {
      invoiceDate: 'invoice.invoice_date',
      dueDate: 'invoice.due_date',
      totalAmount: 'invoice.total_amount',
    } as const;

    if (query.sortBy) {
      const column = sortColumnMap[query.sortBy];
      const direction = query.ordering === 'DESC' ? 'DESC' : 'ASC';
      qb.orderBy(column, direction);
    } else {
      qb.orderBy('invoice.created_at', 'DESC');
    }

    qb.skip((page - 1) * pageSize).take(pageSize);

    const [invoices, total] = await qb.getManyAndCount();

    return {
      data: invoices.map(mapInvoiceToListItem),
      paging: {
        page,
        pageSize,
        total,
      },
    };
  }

  async findOne(id: string): Promise<InvoiceDetailResponseDto> {
    const invoice = await this.invoiceRepository.findOne({
      where: { invoiceId: id },
      relations: ['items'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return mapInvoiceToDetail(invoice);
  }

  async create(
    dto: CreateInvoiceDto,
    userId: string,
  ): Promise<InvoiceDetailResponseDto> {
    const existing = await this.invoiceRepository.findOne({
      where: { invoiceNumber: dto.invoiceNumber },
    });

    if (existing) {
      throw new ConflictException('Invoice number must be unique');
    }

    const taxPercent = dto.taxPercent ?? 10;
    const discount = dto.discount ?? 0;
    const amounts = calculateInvoiceAmounts({
      quantity: dto.item.quantity,
      rate: dto.item.rate,
      taxPercent,
      discount,
      totalPaid: 0,
    });

    const invoice = this.invoiceRepository.create({
      invoiceNumber: dto.invoiceNumber,
      invoiceReference: dto.invoiceReference ?? null,
      invoiceDate: dto.invoiceDate,
      dueDate: dto.dueDate,
      currency: dto.currency.toUpperCase(),
      currencySymbol: getCurrencySymbol(dto.currency),
      description: dto.description ?? null,
      status: InvoiceStatus.Draft,
      invoiceSubTotal: amounts.invoiceSubTotal.toFixed(2),
      totalTax: amounts.totalTax.toFixed(2),
      totalDiscount: amounts.totalDiscount.toFixed(2),
      totalAmount: amounts.totalAmount.toFixed(2),
      totalPaid: amounts.totalPaid.toFixed(2),
      balanceAmount: amounts.balanceAmount.toFixed(2),
      taxPercent: taxPercent.toFixed(2),
      customerFullname: dto.customer.fullname,
      customerEmail: dto.customer.email,
      customerMobile: dto.customer.mobileNumber ?? null,
      customerAddress: dto.customer.address ?? null,
      createdBy: userId,
      items: [
        this.invoiceItemRepository.create({
          name: dto.item.name,
          quantity: dto.item.quantity,
          rate: dto.item.rate.toFixed(2),
        }),
      ],
    });

    try {
      const saved = await this.invoiceRepository.save(invoice);
      return mapInvoiceToDetail(saved);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Invoice number must be unique');
      }
      throw error;
    }
  }
}

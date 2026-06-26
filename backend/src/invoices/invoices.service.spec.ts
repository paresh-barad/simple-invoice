import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { InvoicesService } from './invoices.service';

describe('InvoicesService', () => {
  let service: InvoicesService;
  let invoiceRepository: jest.Mocked<Repository<Invoice>>;

  beforeEach(async () => {
    invoiceRepository = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((value) => value),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<Invoice>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvoicesService,
        {
          provide: getRepositoryToken(Invoice),
          useValue: invoiceRepository,
        },
        {
          provide: getRepositoryToken(InvoiceItem),
          useValue: {
            create: jest.fn((value) => value),
          },
        },
      ],
    }).compile();

    service = module.get(InvoicesService);
  });

  it('throws when invoice number already exists', async () => {
    invoiceRepository.findOne.mockResolvedValue({ invoiceId: 'existing' } as Invoice);

    await expect(
      service.create(
        {
          invoiceNumber: 'IV-DUP',
          invoiceDate: '2026-06-01',
          dueDate: '2026-06-10',
          currency: 'AUD',
          customer: {
            fullname: 'Paul',
            email: 'paul@example.com',
          },
          item: {
            name: 'Service',
            quantity: 1,
            rate: 100,
          },
        },
        'user-id',
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws when invoice detail is missing', async () => {
    invoiceRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

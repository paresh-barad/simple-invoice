import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { InvoiceItem } from '../invoices/entities/invoice-item.entity';
import { InvoiceStatus } from '../invoices/enums/invoice-status.enum';
import {
  calculateInvoiceAmounts,
  getCurrencySymbol,
} from '../invoices/invoice-calculations';

const DEFAULT_USER_ID = 'ad1e0902-1928-4345-b513-60c86c94fc91';
const APPENDIX_INVOICE_ID = '099ca7da-a290-40fa-93b9-1c43ae7bb887';
const APPENDIX_ITEM_ID = 'b1c2d3e4-0000-0000-0000-000000000001';
const DEFAULT_EMAIL = 'reviewer@simpleinvoice.com';
const DEFAULT_PASSWORD = 'Reviewer@123';

const customerNames = [
  'Alice Johnson',
  'Bob Smith',
  'Carol White',
  'David Lee',
  'Emma Brown',
  'Frank Miller',
  'Grace Wilson',
  'Henry Davis',
  'Ivy Martinez',
];

const itemNames = [
  'Consulting Services',
  'Web Development',
  'Cloud Hosting',
  'Design Package',
  'Support Retainer',
  'Training Session',
  'Hardware Kit',
];

const currencies = ['AUD', 'USD', 'GBP'];

type SeedRecord = {
  invoiceId?: string;
  itemId?: string;
  createdAt?: Date;
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  description?: string;
  status: InvoiceStatus;
  customerFullname: string;
  customerEmail: string;
  customerMobile?: string;
  customerAddress?: string;
  item: { name: string; quantity: number; rate: number };
  taxPercent: number;
  discount: number;
  totalPaid: number;
};

function randomFrom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: Number(process.env.DATABASE_PORT ?? 5432),
    username: process.env.DATABASE_USER ?? 'simpleinvoice',
    password: process.env.DATABASE_PASSWORD ?? 'simpleinvoice',
    database: process.env.DATABASE_NAME ?? 'simpleinvoice',
    entities: [User, Invoice, InvoiceItem],
    synchronize: true,
  });

  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const invoiceRepo = dataSource.getRepository(Invoice);
  const itemRepo = dataSource.getRepository(InvoiceItem);

  await dataSource.query(
    'TRUNCATE TABLE invoice_items, invoices, users RESTART IDENTITY CASCADE',
  );

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  await userRepo.save({
    id: DEFAULT_USER_ID,
    email: DEFAULT_EMAIL,
    passwordHash,
    fullname: 'Assessment Reviewer',
  });

  const seedRecords: SeedRecord[] = [
    {
      invoiceId: APPENDIX_INVOICE_ID,
      itemId: APPENDIX_ITEM_ID,
      createdAt: new Date('2026-06-03T12:03:26.995Z'),
      invoiceNumber: 'IV1780488206995',
      invoiceReference: '#5721662',
      invoiceDate: '2026-06-03',
      dueDate: '2026-07-03',
      currency: 'AUD',
      description: 'Invoice is issued to Kanglee',
      status: InvoiceStatus.Pending,
      customerFullname: 'Paul',
      customerEmail: 'paul@101digital.io',
      customerMobile: '947717364111',
      customerAddress: 'Singapore',
      item: { name: 'Honda RC150', quantity: 2, rate: 1000 },
      taxPercent: 10,
      discount: 20,
      totalPaid: 1451.34,
    },
  ];

  for (let i = 0; i < 35; i += 1) {
    const invoiceDate = addDays(
      new Date('2025-01-01'),
      Math.floor(Math.random() * 500),
    );
    const dueOffset = Math.floor(Math.random() * 90);
    const dueDate = addDays(invoiceDate, Math.max(0, dueOffset));
    const quantity = Math.floor(Math.random() * 5) + 1;
    const rate = Math.floor(Math.random() * 2000) + 100;
    const taxPercent = 10;
    const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 50) : 0;
    const currency = randomFrom(currencies);
    const status = randomFrom([
      InvoiceStatus.Draft,
      InvoiceStatus.Pending,
      InvoiceStatus.Paid,
    ]);
    const amounts = calculateInvoiceAmounts({
      quantity,
      rate,
      taxPercent,
      discount,
      totalPaid:
        status === InvoiceStatus.Paid
          ? calculateInvoiceAmounts({ quantity, rate, taxPercent, discount })
              .totalAmount
          : Math.random() > 0.5
            ? Math.floor(Math.random() * quantity * rate)
            : 0,
    });

    seedRecords.push({
      invoiceNumber: `IV${Date.now()}${i}`,
      invoiceReference: `#${Math.floor(Math.random() * 9000000) + 1000000}`,
      invoiceDate: formatDate(invoiceDate),
      dueDate: formatDate(dueDate),
      currency,
      description: `Generated invoice ${i + 1}`,
      status,
      customerFullname: randomFrom(customerNames),
      customerEmail: `customer${i}@example.com`,
      customerMobile:
        Math.random() > 0.3 ? `9${Math.floor(Math.random() * 1e9)}` : undefined,
      customerAddress: Math.random() > 0.4 ? 'Singapore' : undefined,
      item: { name: randomFrom(itemNames), quantity, rate },
      taxPercent,
      discount,
      totalPaid: amounts.totalPaid,
    });
  }

  for (const record of seedRecords) {
    const amounts = calculateInvoiceAmounts({
      quantity: record.item.quantity,
      rate: record.item.rate,
      taxPercent: record.taxPercent,
      discount: record.discount,
      totalPaid: record.totalPaid,
    });

    const invoice = await invoiceRepo.save({
      invoiceId: record.invoiceId,
      invoiceNumber: record.invoiceNumber,
      invoiceReference: record.invoiceReference ?? null,
      invoiceDate: record.invoiceDate,
      dueDate: record.dueDate,
      currency: record.currency,
      currencySymbol: getCurrencySymbol(record.currency),
      description: record.description ?? null,
      status: record.status,
      invoiceSubTotal: amounts.invoiceSubTotal.toFixed(2),
      totalTax: amounts.totalTax.toFixed(2),
      totalDiscount: amounts.totalDiscount.toFixed(2),
      totalAmount: amounts.totalAmount.toFixed(2),
      totalPaid: amounts.totalPaid.toFixed(2),
      balanceAmount: amounts.balanceAmount.toFixed(2),
      taxPercent: record.taxPercent.toFixed(2),
      customerFullname: record.customerFullname,
      customerEmail: record.customerEmail,
      customerMobile: record.customerMobile ?? null,
      customerAddress: record.customerAddress ?? null,
      createdBy: DEFAULT_USER_ID,
      createdAt: record.createdAt,
    });

    await itemRepo.save({
      id: record.itemId,
      invoiceId: invoice.invoiceId,
      name: record.item.name,
      quantity: record.item.quantity,
      rate: record.item.rate.toFixed(2),
    });
  }

  await dataSource.destroy();
  console.log('Seed completed successfully.');
  console.log(`Reviewer login: ${DEFAULT_EMAIL} / ${DEFAULT_PASSWORD}`);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});

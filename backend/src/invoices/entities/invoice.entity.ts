import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import { InvoiceItem } from './invoice-item.entity';

@Entity('invoices')
@Index(['invoiceNumber'], { unique: true })
@Index(['status'])
@Index(['invoiceDate'])
@Index(['dueDate'])
@Index(['totalAmount'])
@Index(['customerFullname'])
export class Invoice {
  @PrimaryGeneratedColumn('uuid', { name: 'invoice_id' })
  invoiceId: string;

  @Column({ name: 'invoice_number', unique: true })
  invoiceNumber: string;

  @Column({ name: 'invoice_reference', type: 'varchar', nullable: true })
  invoiceReference: string | null;

  @Column({ name: 'invoice_date', type: 'date' })
  invoiceDate: string;

  @Column({ name: 'due_date', type: 'date' })
  dueDate: string;

  @Column({ length: 3 })
  currency: string;

  @Column({ name: 'currency_symbol' })
  currencySymbol: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'enum', enum: InvoiceStatus })
  status: InvoiceStatus;

  @Column({ name: 'invoice_sub_total', type: 'decimal', precision: 12, scale: 2 })
  invoiceSubTotal: string;

  @Column({ name: 'total_tax', type: 'decimal', precision: 12, scale: 2 })
  totalTax: string;

  @Column({ name: 'total_discount', type: 'decimal', precision: 12, scale: 2 })
  totalDiscount: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2 })
  totalAmount: string;

  @Column({ name: 'total_paid', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalPaid: string;

  @Column({ name: 'balance_amount', type: 'decimal', precision: 12, scale: 2 })
  balanceAmount: string;

  @Column({ name: 'tax_percent', type: 'decimal', precision: 5, scale: 2, default: 10 })
  taxPercent: string;

  @Column({ name: 'customer_fullname' })
  customerFullname: string;

  @Column({ name: 'customer_email' })
  customerEmail: string;

  @Column({ name: 'customer_mobile', type: 'varchar', nullable: true })
  customerMobile: string | null;

  @Column({ name: 'customer_address', type: 'text', nullable: true })
  customerAddress: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User, (user) => user.invoices)
  @JoinColumn({ name: 'created_by' })
  createdByUser: User;

  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true })
  items: InvoiceItem[];
}

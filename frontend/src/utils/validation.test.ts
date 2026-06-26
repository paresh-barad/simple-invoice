import { describe, expect, it } from 'vitest';
import { validateCreateInvoiceForm, validateEmail } from './validation';

describe('validateEmail', () => {
  it('rejects invalid email addresses', () => {
    expect(validateEmail('')).toBe('Email is required');
    expect(validateEmail('not-an-email')).toBe('Please enter a valid email address');
    expect(validateEmail('user@example.com')).toBeNull();
  });
});

describe('validateCreateInvoiceForm', () => {
  it('rejects due dates before invoice date', () => {
    const error = validateCreateInvoiceForm({
      customerFullname: 'Paul',
      customerEmail: 'paul@example.com',
      invoiceNumber: 'IV001',
      invoiceDate: '2026-06-10',
      dueDate: '2026-06-01',
      itemName: 'Service',
      itemQuantity: '1',
      itemRate: '100',
    });

    expect(error).toBe('Due date must be on or after invoice date');
  });
});

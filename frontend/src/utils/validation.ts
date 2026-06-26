export interface CreateInvoiceFormValues {
  customerFullname: string;
  customerEmail: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  itemName: string;
  itemQuantity: string;
  itemRate: string;
  taxPercent?: string;
  discount?: string;
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return 'Email is required';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Please enter a valid email address';
  }

  return null;
}

export function validateCreateInvoiceForm(
  form: CreateInvoiceFormValues,
): string | null {
  if (!form.customerFullname.trim()) return 'Customer name is required';

  const emailError = validateEmail(form.customerEmail);
  if (emailError) return 'Customer email must be valid';

  if (!form.invoiceNumber.trim()) return 'Invoice number is required';
  if (!form.invoiceDate) return 'Invoice date is required';
  if (!form.dueDate) return 'Due date is required';
  if (form.dueDate < form.invoiceDate) {
    return 'Due date must be on or after invoice date';
  }
  if (!form.itemName.trim()) return 'Item name is required';
  if (
    !form.itemQuantity ||
    Number(form.itemQuantity) <= 0 ||
    !Number.isInteger(Number(form.itemQuantity))
  ) {
    return 'Item quantity must be a positive integer';
  }
  if (!form.itemRate || Number(form.itemRate) <= 0) {
    return 'Item rate must be a positive number';
  }
  if (form.taxPercent !== undefined && !Number.isFinite(Number(form.taxPercent))) {
    return 'Tax must be a valid number';
  }
  if (Number(form.taxPercent) < 0) return 'Tax must be non-negative';
  if (form.discount !== undefined && !Number.isFinite(Number(form.discount))) {
    return 'Discount must be a valid number';
  }
  if (Number(form.discount) < 0) return 'Discount must be non-negative';
  return null;
}

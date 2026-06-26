import { FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createInvoice, getErrorMessage } from '../api/client';
import { validateCreateInvoiceForm } from '../utils/validation';

const CURRENCIES = ['AUD', 'USD', 'GBP'];

export function CreateInvoicePage() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    invoiceNumber: '',
    invoiceDate: '',
    dueDate: '',
    currency: 'AUD',
    invoiceReference: '',
    description: '',
    customerFullname: '',
    customerEmail: '',
    customerMobile: '',
    customerAddress: '',
    itemName: '',
    itemQuantity: '1',
    itemRate: '',
    taxPercent: '10',
    discount: '0',
  });

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateCreateInvoiceForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await createInvoice({
        invoiceNumber: form.invoiceNumber.trim(),
        invoiceDate: form.invoiceDate,
        dueDate: form.dueDate,
        currency: form.currency,
        invoiceReference: form.invoiceReference || undefined,
        description: form.description || undefined,
        customer: {
          fullname: form.customerFullname.trim(),
          email: form.customerEmail.trim(),
          mobileNumber: form.customerMobile || undefined,
          address: form.customerAddress || undefined,
        },
        item: {
          name: form.itemName.trim(),
          quantity: Number(form.itemQuantity),
          rate: Number(form.itemRate),
        },
        taxPercent: Number(form.taxPercent),
        discount: Number(form.discount),
      });
      setSuccess('Invoice created successfully.');
      redirectTimerRef.current = setTimeout(() => navigate('/invoices'), 800);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  return (
    <section className="card">
      <div className="page-heading">
        <h1>Create Invoice</h1>
        <p className="muted">New invoices are saved as Draft with server-calculated totals.</p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      <form className="form-grid" onSubmit={handleSubmit}>
        <fieldset>
          <legend>Customer</legend>
          <label>
            Name *
            <input
              value={form.customerFullname}
              onChange={(event) => updateField('customerFullname', event.target.value)}
            />
          </label>
          <label>
            Email *
            <input
              type="email"
              value={form.customerEmail}
              onChange={(event) => updateField('customerEmail', event.target.value)}
            />
          </label>
          <label>
            Mobile
            <input
              value={form.customerMobile}
              onChange={(event) => updateField('customerMobile', event.target.value)}
            />
          </label>
          <label>
            Address
            <input
              value={form.customerAddress}
              onChange={(event) => updateField('customerAddress', event.target.value)}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend>Invoice</legend>
          <label>
            Invoice Number *
            <input
              value={form.invoiceNumber}
              onChange={(event) => updateField('invoiceNumber', event.target.value)}
            />
          </label>
          <label>
            Invoice Date *
            <input
              type="date"
              value={form.invoiceDate}
              onChange={(event) => updateField('invoiceDate', event.target.value)}
            />
          </label>
          <label>
            Due Date *
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => updateField('dueDate', event.target.value)}
            />
          </label>
          <label>
            Currency *
            <select
              value={form.currency}
              onChange={(event) => updateField('currency', event.target.value)}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </label>
          <label>
            Reference
            <input
              value={form.invoiceReference}
              onChange={(event) => updateField('invoiceReference', event.target.value)}
            />
          </label>
          <label className="full-width">
            Description
            <textarea
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              rows={3}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend>Line Item</legend>
          <label>
            Item Name *
            <input
              value={form.itemName}
              onChange={(event) => updateField('itemName', event.target.value)}
            />
          </label>
          <label>
            Quantity *
            <input
              type="number"
              min="1"
              step="1"
              value={form.itemQuantity}
              onChange={(event) => updateField('itemQuantity', event.target.value)}
            />
          </label>
          <label>
            Rate *
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.itemRate}
              onChange={(event) => updateField('itemRate', event.target.value)}
            />
          </label>
          <label>
            Tax (%)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.taxPercent}
              onChange={(event) => updateField('taxPercent', event.target.value)}
            />
          </label>
          <label>
            Discount
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discount}
              onChange={(event) => updateField('discount', event.target.value)}
            />
          </label>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </section>
  );
}

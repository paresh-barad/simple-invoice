import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchInvoice, getErrorMessage } from '../api/client';
import type { InvoiceDetail } from '../types';
import { formatCurrency, formatDate, statusClass } from '../utils/format';

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError('Invoice ID is missing');
      return;
    }

    const invoiceId = id;

    async function loadInvoice() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchInvoice(invoiceId);
        setInvoice(data);
      } catch (loadError) {
        setError(getErrorMessage(loadError));
      } finally {
        setLoading(false);
      }
    }

    loadInvoice();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state" aria-live="polite">
        Loading invoice details...
      </div>
    );
  }

  if (error) {
    return (
      <section className="card">
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/invoices" className="button button-secondary">
          Back to list
        </Link>
      </section>
    );
  }

  if (!invoice) {
    return <div className="empty-state">Invoice not found.</div>;
  }

  return (
    <section className="card detail-page">
      <div className="page-heading">
        <div>
          <Link to="/invoices" className="back-link">
            ← Back to invoices
          </Link>
          <h1>{invoice.invoiceNumber}</h1>
          <span className={statusClass(invoice.status)}>{invoice.status}</span>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-panel">
          <h2>Invoice Information</h2>
          <dl>
            <div>
              <dt>Invoice Date</dt>
              <dd>{formatDate(invoice.invoiceDate)}</dd>
            </div>
            <div>
              <dt>Due Date</dt>
              <dd>{formatDate(invoice.dueDate)}</dd>
            </div>
            <div>
              <dt>Currency</dt>
              <dd>{invoice.currency}</dd>
            </div>
            {invoice.invoiceReference && (
              <div>
                <dt>Reference</dt>
                <dd>{invoice.invoiceReference}</dd>
              </div>
            )}
            {invoice.description && (
              <div>
                <dt>Description</dt>
                <dd>{invoice.description}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="detail-panel">
          <h2>Customer</h2>
          <dl>
            <div>
              <dt>Name</dt>
              <dd>{invoice.customer.fullname}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{invoice.customer.email}</dd>
            </div>
            {invoice.customer.mobileNumber && (
              <div>
                <dt>Mobile</dt>
                <dd>{invoice.customer.mobileNumber}</dd>
              </div>
            )}
            {invoice.customer.address && (
              <div>
                <dt>Address</dt>
                <dd>{invoice.customer.address}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="detail-panel">
        <h2>Line Items</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>
                    {formatCurrency(item.rate, invoice.currency, invoice.currencySymbol)}
                  </td>
                  <td>
                    {formatCurrency(
                      item.quantity * item.rate,
                      invoice.currency,
                      invoice.currencySymbol,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="totals-panel">
        <div>
          <span>Subtotal</span>
          <strong>
            {formatCurrency(
              invoice.invoiceSubTotal,
              invoice.currency,
              invoice.currencySymbol,
            )}
          </strong>
        </div>
        <div>
          <span>Tax ({invoice.taxPercent}%)</span>
          <strong>
            {formatCurrency(invoice.totalTax, invoice.currency, invoice.currencySymbol)}
          </strong>
        </div>
        <div>
          <span>Discount</span>
          <strong>
            {formatCurrency(
              invoice.totalDiscount,
              invoice.currency,
              invoice.currencySymbol,
            )}
          </strong>
        </div>
        <div>
          <span>Total</span>
          <strong>
            {formatCurrency(
              invoice.totalAmount,
              invoice.currency,
              invoice.currencySymbol,
            )}
          </strong>
        </div>
        <div>
          <span>Paid</span>
          <strong>
            {formatCurrency(invoice.totalPaid, invoice.currency, invoice.currencySymbol)}
          </strong>
        </div>
        <div className="balance-row">
          <span>Outstanding Balance</span>
          <strong>
            {formatCurrency(
              invoice.balanceAmount,
              invoice.currency,
              invoice.currencySymbol,
            )}
          </strong>
        </div>
      </div>
    </section>
  );
}

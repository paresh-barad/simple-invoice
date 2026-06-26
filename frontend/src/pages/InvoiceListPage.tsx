import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchInvoices, getErrorMessage } from '../api/client';
import type { InvoiceListItem, InvoiceStatus } from '../types';
import { formatCurrency, formatDate, statusClass } from '../utils/format';

const STATUS_OPTIONS: Array<InvoiceStatus | ''> = [
  '',
  'Draft',
  'Pending',
  'Paid',
  'Overdue',
];

export function InvoiceListPage() {
  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<InvoiceStatus | ''>('');
  const [sortBy, setSortBy] = useState<'invoiceDate' | 'dueDate' | 'totalAmount'>(
    'invoiceDate',
  );
  const [ordering, setOrdering] = useState<'ASC' | 'DESC'>('DESC');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInvoices() {
      setLoading(true);
      setError('');
      try {
        const response = await fetchInvoices(
          {
            page,
            pageSize,
            keyword: keyword || undefined,
            status: status || undefined,
            sortBy,
            ordering,
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
          },
          controller.signal,
        );
        setInvoices(response.data);
        setTotal(response.paging.total);
      } catch (loadError) {
        if (controller.signal.aborted) {
          return;
        }
        setError(getErrorMessage(loadError));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadInvoices();
    return () => controller.abort();
  }, [page, pageSize, keyword, status, sortBy, ordering, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const showPagination = !loading && !error && total > 0;

  return (
    <section className="card">
      <div className="page-heading">
        <div>
          <h1>Invoices</h1>
          <p className="muted">Search, filter, and manage your invoices</p>
        </div>
      </div>

      <div className="filters-grid">
        <label>
          Search
          <input
            type="search"
            placeholder="Invoice number or customer name"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setPage(1);
            }}
          />
        </label>

        <label>
          Status
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as InvoiceStatus | '');
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option || 'all'} value={option}>
                {option || 'All statuses'}
              </option>
            ))}
          </select>
        </label>

        <label>
          Sort by
          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as 'invoiceDate' | 'dueDate' | 'totalAmount')
            }
          >
            <option value="invoiceDate">Invoice Date</option>
            <option value="dueDate">Due Date</option>
            <option value="totalAmount">Total Amount</option>
          </select>
        </label>

        <label>
          Order
          <select
            value={ordering}
            onChange={(event) => setOrdering(event.target.value as 'ASC' | 'DESC')}
          >
            <option value="ASC">Ascending</option>
            <option value="DESC">Descending</option>
          </select>
        </label>

        <label>
          From date
          <input
            type="date"
            value={fromDate}
            onChange={(event) => {
              setFromDate(event.target.value);
              setPage(1);
            }}
          />
        </label>

        <label>
          To date
          <input
            type="date"
            value={toDate}
            onChange={(event) => {
              setToDate(event.target.value);
              setPage(1);
            }}
          />
        </label>

        <label>
          Page size
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state" aria-live="polite">
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <div className="empty-state">No invoices match your criteria.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th scope="col">Invoice Number</th>
                <th scope="col">Customer Name</th>
                <th scope="col">Invoice Date</th>
                <th scope="col">Due Date</th>
                <th scope="col">Total Amount</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.invoiceId}>
                  <td>
                    <Link to={`/invoices/${invoice.invoiceId}`}>
                      {invoice.invoiceNumber}
                    </Link>
                  </td>
                  <td>{invoice.customer.fullname}</td>
                  <td>{formatDate(invoice.invoiceDate)}</td>
                  <td>{formatDate(invoice.dueDate)}</td>
                  <td>
                    {formatCurrency(
                      invoice.totalAmount,
                      invoice.currency,
                      invoice.currencySymbol,
                    )}
                  </td>
                  <td>
                    <span className={statusClass(invoice.status)}>{invoice.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPagination && (
        <div className="pagination">
          <button
            type="button"
            className="button button-secondary"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages} ({total} total)
          </span>
          <button
            type="button"
            className="button button-secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

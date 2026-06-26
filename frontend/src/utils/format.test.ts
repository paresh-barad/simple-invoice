import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate } from '../utils/format';

describe('format helpers', () => {
  it('formats currency values', () => {
    expect(formatCurrency(2180, 'AUD', 'AU$')).toContain('AU$');
    expect(formatCurrency(2180, 'AUD', 'AU$')).toContain('2,180.00');
  });

  it('formats dates', () => {
    expect(formatDate('2026-06-03')).toBeTruthy();
  });
});

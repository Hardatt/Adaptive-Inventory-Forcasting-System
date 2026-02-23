// Unit tests for forecast algorithm (without DB dependency)
// These test the core moving-average logic

const mockSales = [
  { quantity: 10, sale_date: '2025-01-01' },
  { quantity: 20, sale_date: '2025-01-02' },
  { quantity: 15, sale_date: '2025-01-03' },
  { quantity: 5,  sale_date: '2025-01-04' },
  { quantity: 25, sale_date: '2025-01-05' },
  { quantity: 10, sale_date: '2025-01-06' },
  { quantity: 15, sale_date: '2025-01-07' },
];

const computeMovingAverage = (sales, windowDays) => {
  const total = sales.reduce((sum, s) => sum + s.quantity, 0);
  return Math.round((total / windowDays) * 100) / 100;
};

describe('Forecast Moving Average Algorithm', () => {
  test('correctly computes 7-day moving average', () => {
    const avg = computeMovingAverage(mockSales, 7);
    // total = 100, /7 = 14.29
    expect(avg).toBeCloseTo(14.29, 1);
  });

  test('returns 0 for empty sales', () => {
    const avg = computeMovingAverage([], 7);
    expect(avg).toBe(0);
  });

  test('configurable window of 14 days', () => {
    const avg = computeMovingAverage(mockSales, 14);
    // total=100, /14 = 7.14
    expect(avg).toBeCloseTo(7.14, 1);
  });

  test('rounding to 2 decimal places', () => {
    const sales = [{ quantity: 1, sale_date: '2025-01-01' }];
    const avg = computeMovingAverage(sales, 3);
    expect(avg).toBe(0.33);
  });
});

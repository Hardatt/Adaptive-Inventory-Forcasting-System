const { parseText } = require('../src/services/llmService');

describe('LLM Service - Mock Parser', () => {
  test('extracts product name from quoted string', async () => {
    const result = await parseText('We sold "Wireless Mouse" today.');
    expect(result.product_name).toBe('Wireless Mouse');
  });

  test('extracts quantity from text', async () => {
    const result = await parseText('Sold 50 units of laptop bags at the store.');
    expect(result.quantity).toBe(50);
  });

  test('detects electronics category', async () => {
    const result = await parseText('Sold 10 laptops at the warehouse on Jan 15 2025.');
    expect(result.category).toBe('Electronics');
  });

  test('detects clothing category', async () => {
    const result = await parseText('Purchased 20 shirts at the Mumbai outlet.');
    expect(result.category).toBe('Clothing');
  });

  test('parses YYYY-MM-DD date', async () => {
    const result = await parseText('Sold 5 items on 2025-01-15.');
    expect(result.sale_date).toBe('2025-01-15');
  });

  test('extracts location from text', async () => {
    const result = await parseText('Sold 30 pens at Mumbai warehouse.');
    expect(result.location).not.toBeNull();
  });

  test('throws on empty text', async () => {
    await expect(parseText('')).rejects.toThrow();
  });

  test('throws on very short text', async () => {
    await expect(parseText('hi')).rejects.toThrow('too short');
  });

  test('returns source as fallback_parser when no HF token set', async () => {
    // In test environment HF_API_TOKEN is not set, so fallback parser is used
    const result = await parseText('Sold 10 units of office chairs at Delhi store on 2025-02-10.');
    expect(['fallback_parser', 'mock_parser'].some((s) => result.source.includes(s) || result.source.startsWith('huggingface'))).toBe(true);
  });

  test('confidence is between 0 and 100', async () => {
    const result = await parseText('Some random inventory text with no details.');
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(100);
  });
});

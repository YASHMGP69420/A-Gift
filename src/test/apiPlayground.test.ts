import { describe, expect, it } from 'vitest';
import { MISSING_WAREHOUSE_ID, runQuote, type QuoteRequest } from '../data/apiPlayground';

const base: QuoteRequest = {
  warehouse_id: 1,
  pricing_plan: 'weekly',
  start_date: '2027-01-04',
  end_date: '2027-01-17',
  requested_sqft: 240,
};

describe('runQuote', () => {
  it('prices two weeks of half the space', () => {
    expect(runQuote(base)).toEqual({
      status: 200,
      body: { quote: { durationDays: 14, utilizationSharePct: 50, totalAmount: 4100 } },
    });
  });

  it('applies the 25% floor', () => {
    expect(runQuote({ ...base, requested_sqft: 40 }).body).toMatchObject({
      quote: { utilizationSharePct: 25 },
    });
  });

  it('returns 404 for an unknown listing and 400 for reversed dates', () => {
    expect(runQuote({ ...base, warehouse_id: MISSING_WAREHOUSE_ID }).status).toBe(404);
    expect(runQuote({ ...base, end_date: '2027-01-01' }).status).toBe(400);
  });
});

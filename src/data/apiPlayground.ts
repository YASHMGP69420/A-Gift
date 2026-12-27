/**
 * Browser-only replay of MicroHub's POST /api/bookings/quote.
 * Pricing and error messages mirror the server code; listings are sample seed data.
 */
export type PricingPlan = 'daily' | 'weekly' | 'monthly';

export interface QuoteRequest {
  warehouse_id: number;
  pricing_plan: PricingPlan;
  start_date: string;
  end_date: string;
  requested_sqft: number;
}

export interface QuoteResponse {
  status: 200 | 400 | 404;
  body:
    | { quote: { durationDays: number; utilizationSharePct: number; totalAmount: number } }
    | { error: string };
}

export const SAMPLE_WAREHOUSES = [
  { id: 1, name: 'Koramangala backroom', totalSqft: 480, availableSqft: 360, daily: 650, weekly: 4100, monthly: 15500 },
  { id: 2, name: 'Indiranagar mezzanine', totalSqft: 620, availableSqft: 620, daily: 850, weekly: 5400, monthly: 20500 },
  { id: 3, name: 'HSR cold room', totalSqft: 320, availableSqft: 220, daily: 1100, weekly: 7100, monthly: 27500 },
] as const;

/** An id with no listing, so viewers can try the 404 path. */
export const MISSING_WAREHOUSE_ID = 999;

export function runQuote(request: QuoteRequest): QuoteResponse {
  const warehouse = SAMPLE_WAREHOUSES.find((w) => w.id === request.warehouse_id);
  if (!warehouse) {
    return { status: 404, body: { error: 'Micro-warehouse not found.' } };
  }

  const start = new Date(request.start_date).getTime();
  const end = new Date(request.end_date).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { status: 400, body: { error: 'Invalid start or end date' } };
  }

  const durationDays = Math.floor((end - start) / 86_400_000) + 1;
  if (durationDays < 1) {
    return { status: 400, body: { error: 'End date must be on or after start date' } };
  }

  const sqft = request.requested_sqft || warehouse.availableSqft;
  // Proportional to space used, with a 25% floor to cover store overhead.
  const ratio = Math.max(0.25, Math.min(1, sqft / warehouse.totalSqft));
  const units = {
    daily: durationDays,
    weekly: Math.max(1, durationDays / 7),
    monthly: Math.max(1, durationDays / 30),
  }[request.pricing_plan];

  return {
    status: 200,
    body: {
      quote: {
        durationDays,
        utilizationSharePct: Math.round(ratio * 100),
        totalAmount: Math.round(units * warehouse[request.pricing_plan] * ratio),
      },
    },
  };
}

export type get_createAShortLivedExchangeRateQuoteForAPayment = {
  quote_id: string;
  source_amount: string;
  source_currency: string;
  source_type: "fiat" | "crypto";
  target_amount: string;
  target_amount_raw: string;
  target_currency: string;
  route_cost?: string | null;
  route_cost_usd?: string | null;
  rate: string;
  // The service fee in the token the payer pays with ("0.013281"). It's taken
  // out of the payment, not added to it
  service_fee?: string | null;
  service_fee_currency?: string | null;
  // true for swaps, whose fee is an estimate: show it with "≈"
  service_fee_approximate?: boolean;
  expires_at: string;
};
